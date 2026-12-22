import { Suspense, lazy, useState } from 'react'
import { COUNTRIES, REGIONS, SECTORS, euros } from '../../data/sectors'
import styles from '../AdminPage.module.css'
import { CLIENT_STAGES, NOTHING, PRO_STAGES, StageIcon, type Growth } from './growth'
import { ToContact } from './ToContact'
import { countryName, day, regionName, sectorName, useAdmin, type PanelProps, type View } from './lib'

// The map's outlines are heavy: they load only when the dashboard opens.
const EuropeMap = lazy(() => import('./EuropeMap'))

interface Figures {
  requests30d: number
  waiting: number
  /** Public tenders found by the watch and passed on to pros: not client requests. */
  tenders30d?: number
  matches30d: number
  partnersActive: number
  partnersPending: number
  revenue30dCents: number
  revenueAllCents: number
  disputed: number
  deals30d: number
  dealsValue30dCents: number
  commissionDueCents: number
  /** Prospects by status (queued, contacted, replied, converted…). */
  prospects: Record<string, number>
}
/** A request waiting for a pro now: from a client, or a public tender found by the watch. */
interface OpenRequest {
  id: string
  tender: boolean
  sector: string
  region: string
  title: string
  buyer: string
  deadline: string
  sourceUrl: string
  createdAt: string
}
interface Overview {
  country: string
  stats: Figures
  /** Of the chosen country, every sector. The same list as the morning call sheet. */
  open: OpenRequest[]
  /** Only the countries where something exists: requests, active pros or prospects. */
  countries: ({ code: string; prospects: number } & Growth)[]
  /** Per region of the selected country. */
  regions: ({ slug: string } & Growth)[]
}
interface Summary {
  summary: { tasksOpen: number; tasksDue: number; drafts: number; replied: number; problems7d: number; sentToday: number }
}
interface Insights {
  cells: { sector: string; region: string; requests30d: number; tenders30d: number; waiting: number; activePartners: number; prospectsInPipe: number; gap: number }[]
  /** Countries where prospecting e-mails may leave. */
  open?: string[]
}

/** The stages of the plan that open the garden's lists: plants, flowers, nourrisseurs. */
const GARDEN: Partial<Record<string, 'plant' | 'flower' | 'growers'>> = { plant: 'plant', flower: 'flower', farmer: 'growers' }

/** What a place is short of, in three words — the answer to « where is YouSeed missing? ». */
function verdict(row: Growth): { label: string; tone: 'bloom' | 'indigo' | 'leaf' | 'pollen' | 'none'; rank: number } {
  const asking = row.requests30d + row.clientLeads
  if (asking > 0 && row.partnersActive === 0) return { label: 'Il manque des pros', tone: 'bloom', rank: 0 }
  if (row.partnersActive > 0 && asking === 0) return { label: 'Il manque des demandes', tone: 'indigo', rank: 1 }
  if (row.partnersActive > 0) return { label: 'Ça tourne', tone: 'leaf', rank: 2 }
  if (row.prosContacted || row.prosTalking || row.clientSeeds) return { label: 'Semé, on attend', tone: 'pollen', rank: 3 }
  return { label: 'Rien encore', tone: 'none', rank: 4 }
}

/**
 * Inside one country: every region, with those who ask on one side and those
 * who supply on the other, and what is missing. The regions short of pros come
 * first — that is where a client is waiting.
 */
function Balance({ country, rows, sector }: { country: string; rows: ({ slug: string } & Growth)[]; sector: string }) {
  const bySlug = new Map(rows.map((row) => [row.slug, row]))
  const lines = REGIONS.filter((r) => r.country === country)
    .map((r) => {
      const row = bySlug.get(r.slug) ?? NOTHING
      return { slug: r.slug, row, verdict: verdict(row) }
    })
    .sort((a, b) => a.verdict.rank - b.verdict.rank || b.row.requests30d - a.row.requests30d || regionName(a.slug).localeCompare(regionName(b.slug), 'fr'))
  const small = (n: number, one: string, many: string) => (n > 0 ? `${n} ${n > 1 ? many : one}` : '')
  return (
    <section className={styles.panel} aria-labelledby="dash-balance">
      <h2 id="dash-balance">
        {countryName(country)} : qui demande, qui fournit{sector ? ` — ${sectorName(sector)}` : ''}
      </h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Région</th>
            <th>Ceux qui demandent</th>
            <th>Les fournisseurs</th>
            <th>Ce qu’il manque</th>
          </tr>
        </thead>
        <tbody>
          {lines.map(({ slug, row, verdict: v }) => (
            <tr key={slug}>
              <td>{regionName(slug)}</td>
              <td>
                <StageIcon stage={row.requestsQuoted > 0 ? 'flower' : 'plant'} size={18} /> <strong>{row.requests30d}</strong> demande{row.requests30d > 1 ? 's' : ''}
                <span className="muted">{[small(row.requestsQuoted, 'avec devis', 'avec devis'), small(row.clientLeads, 'a répondu', 'ont répondu'), small(row.clientSeeds, 'contacté', 'contactés')].filter(Boolean).map((text) => ` · ${text}`)}</span>
              </td>
              <td>
                <StageIcon stage="farmer" size={18} /> <strong>{row.partnersActive}</strong> pro{row.partnersActive > 1 ? 's' : ''} actif{row.partnersActive > 1 ? 's' : ''}
                <span className="muted">{[small(row.prosTalking, 'en discussion', 'en discussion'), small(row.prosContacted, 'contacté', 'contactés')].filter(Boolean).map((text) => ` · ${text}`)}</span>
              </td>
              <td>
                {v.tone === 'none' ? (
                  <span className="muted">{v.label}</span>
                ) : (
                  <span className={styles.pill} data-tone={v.tone}>
                    {v.label}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">Demandes des 30 derniers jours. « Il manque des pros » : quelqu’un demande et personne ne peut répondre — c’est là que la prospection doit aller en premier.</p>
    </section>
  )
}

const SHOWN = 5

/** What waits for a pro now: clients on one side, public tenders on the other, never one total. */
function Waiting({ open, stats, country, sector, go }: { open: OpenRequest[]; stats: Figures; country: string; sector: string; go: PanelProps['go'] }) {
  const mine = open.filter((r) => !sector || r.sector === sector)
  // Clients: the one who has waited longest first. Tenders: the first to close first, those without a date last.
  const clients = mine.filter((r) => !r.tender).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const tenders = mine.filter((r) => r.tender).sort((a, b) => (a.deadline || '9').localeCompare(b.deadline || '9'))
  const filters = { status: 'open', ...(country ? { country } : {}), ...(sector ? { sector } : {}) }
  // The stats cover 30 days and every sector: the difference is what pros no longer find in their list.
  const late = sector ? 0 : stats.waiting - clients.length
  const groups = [
    { source: 'client', title: 'Demandes de clients', rows: clients, none: 'Aucun client n’attend un pro en ce moment.' },
    { source: 'tender', title: 'Marchés publics', rows: tenders, none: 'Aucun marché public ouvert en ce moment.' },
  ]
  return (
    <section className={styles.panel} aria-labelledby="dash-waiting">
      <h2 id="dash-waiting">En attente d’un pro{sector ? ` — ${sectorName(sector)}` : ''}</h2>
      <div className={styles.waiting}>
        {groups.map((group) => (
          <div key={group.source}>
            <h3>
              {group.title} <strong>{group.rows.length}</strong>
            </h3>
            {group.rows.length === 0 && <p className="muted">{group.none}</p>}
            <ul>
              {group.rows.slice(0, SHOWN).map((r) => (
                <li key={r.id}>
                  {r.sourceUrl ? (
                    <a href={r.sourceUrl} target="_blank" rel="noreferrer">
                      {r.title}
                    </a>
                  ) : (
                    <strong>{r.title}</strong>
                  )}
                  <span className="muted">{[r.buyer, sectorName(r.sector), regionName(r.region), r.deadline ? `date limite ${r.deadline}` : `${r.tender ? 'repéré' : 'reçue'} le ${day(r.createdAt)}`].filter(Boolean).join(' · ')}</span>
                </li>
              ))}
            </ul>
            {group.rows.length > 0 && (
              <button className="btn btn-ghost btn-small" onClick={() => go('requests', { ...filters, source: group.source })}>
                {group.rows.length > 1 ? `Voir les ${group.rows.length}` : 'Voir la demande'}
              </button>
            )}
          </div>
        ))}
      </div>
      <p className="muted">
        Un marché public est un avis officiel repéré par la veille, pas un client venu sur YouSeed. Les marchés clos, les doublons et les demandes de plus de 9 jours ne sont pas comptés, comme dans l’e-mail d’appels.
        {late > 0 && ` ${late} demande${late > 1 ? 's' : ''} de client plus ancienne${late > 1 ? 's' : ''} rest${late > 1 ? 'ent' : 'e'} sans assez de pros.`}
      </p>
    </section>
  )
}

export function Dashboard(props: PanelProps) {
  // '' = every country together; a code narrows every figure of the screen to that market.
  const [country, setCountry] = useState('')
  const [world, setWorld] = useState(false)
  const [allCells, setAllCells] = useState(false)
  // A country that only the world map draws (United States, Canada, Australia) opens the world map.
  const worldView = world || ['us', 'ca', 'au'].includes(country)
  // '' = every market; a sector narrows the map and the two journeys (not the money) to that market.
  const [sector, setSector] = useState('')
  const { data, error } = useAdmin<Overview>(props, '/admin/overview', country || sector ? { ...(country ? { country } : {}), ...(sector ? { sector } : {}) } : undefined)
  const crm = useAdmin<Summary>(props, '/admin/crm/summary')
  const insights = useAdmin<Insights>(props, '/admin/insights', { country: country || 'all' })
  const funnel = useAdmin<{ total: Record<string, number> }>(props, '/admin/funnel', { days: '14' })
  if (error) return <p className="notice notice-error">{error}</p>
  if (!data) return <p className="muted">Chargement…</p>
  const s = data.stats
  const c = crm.data?.summary

  // What needs a human today — each tile opens the screen where it is handled.
  const todo: [string, number, View, Record<string, string>][] = c
    ? [
        ['Tâches à faire', c.tasksDue, 'tasks', {}],
        ['E-mails à valider', c.drafts, 'emails', { status: 'draft' }],
        ['Prospects qui ont répondu', c.replied, 'contacts', { stage: 'replied' }],
        ['E-mails en échec (7 j)', c.problems7d, 'emails', { status: 'problem' }],
      ]
    : []

  // The plan in numbers: the client from seed to flower, the pro from a first e-mail to the one who feeds the plants.
  const total = (country ? data.countries.filter((row) => row.code === country) : data.countries).reduce<Growth>(
    (sum, row) => Object.fromEntries(Object.keys(NOTHING).map((k) => [k, sum[k as keyof Growth] + row[k as keyof Growth]])) as unknown as Growth,
    NOTHING,
  )
  const journeys = [
    { line: 'client', title: 'Le client : de la graine à la fleur', stages: CLIENT_STAGES },
    { line: 'pro', title: 'Le pro : du premier e-mail au nourrisseur', stages: PRO_STAGES },
  ]

  const regions = new Set(REGIONS.filter((r) => !country || r.country === country).map((r) => r.slug))
  const cells = (insights.data?.cells ?? []).filter((cell) => regions.has(cell.region)).slice(0, 12)

  return (
    <div className={styles.stack}>
      <div className={styles.market}>
        <label className={styles.marketPick}>
          <span className={styles.code}>{country ? country.toUpperCase() : 'EU'}</span>
          <select value={country} onChange={(e) => setCountry(e.target.value)} aria-label="Marché">
            <option value="">Tous les pays — les {COUNTRIES.length}</option>
            {[...COUNTRIES]
              .sort((a, b) => a.name.fr.localeCompare(b.name.fr, 'fr'))
              .map((item) => (
                <option key={item.code} value={item.code}>
                  {item.name.fr}
                </option>
              ))}
          </select>
        </label>
        <label className={styles.marketPick}>
          <select value={sector} onChange={(e) => setSector(e.target.value)} aria-label="Secteur">
            <option value="">Tous les secteurs</option>
            {SECTORS.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.short.fr}
              </option>
            ))}
          </select>
        </label>
        <span className="muted">30 derniers jours{c ? ` · ${c.sentToday} e-mail${c.sentToday > 1 ? 's' : ''} parti${c.sentToday > 1 ? 's' : ''} aujourd’hui` : ''}</span>
      </div>

      <Waiting open={data.open} stats={s} country={country} sector={sector} go={props.go} />
      {data.open.length > 0 && <ToContact {...props} />}

      <div className={styles.segmented} role="group" aria-label="Carte">
        <button
          aria-pressed={!worldView}
          onClick={() => {
            setWorld(false)
            if (['us', 'ca', 'au'].includes(country)) setCountry('')
          }}
        >
          Europe
        </button>
        <button aria-pressed={worldView} onClick={() => setWorld(true)}>
          Monde
        </button>
      </div>
      <Suspense fallback={<p className="muted">Chargement de la carte…</p>}>
        <EuropeMap world={worldView} countries={Object.fromEntries(data.countries.map((row) => [row.code, row]))} regions={Object.fromEntries((data.regions ?? []).map((row) => [row.slug, row]))} selected={country} onSelect={setCountry} />
      </Suspense>

      {country && <Balance country={country} rows={data.regions ?? []} sector={sector} />}

      <div className={styles.lead}>
        <div className={styles.cash}>
          <span>Encaissé sur 30 jours{country ? ` — ${countryName(country)}` : ''}</span>
          <strong>{euros(s.revenue30dCents, 'fr')}</strong>
          <dl>
            <div>
              <dt>Depuis le début</dt>
              <dd>{euros(s.revenueAllCents, 'fr')}</dd>
            </div>
            <div>
              <dt>Commissions à encaisser</dt>
              <dd>{euros(s.commissionDueCents, 'fr')}</dd>
            </div>
          </dl>
        </div>
        <div className={styles.kpis}>
          <div className={styles.kpi}>
            <span>Demandes de clients</span>
            <strong>{s.requests30d}</strong>
            <small>
              {s.requests30d === 0 ? 'aucune reçue' : s.waiting > 0 ? `${s.waiting} en attente de pros` : 'toutes servies'}
              {s.tenders30d ? ` · à part, ${s.tenders30d} marché${s.tenders30d > 1 ? 's' : ''} public${s.tenders30d > 1 ? 's' : ''} repéré${s.tenders30d > 1 ? 's' : ''}` : ''}
            </small>
          </div>
          <div className={styles.kpi}>
            <span>Contacts vendus</span>
            <strong>{s.matches30d}</strong>
            <small>{s.disputed > 0 ? `${s.disputed} litige${s.disputed > 1 ? 's' : ''} ouvert${s.disputed > 1 ? 's' : ''}` : 'aucun litige'}</small>
          </div>
          <div className={styles.kpi}>
            <span>Devis acceptés</span>
            <strong>{s.deals30d}</strong>
            <small>{s.deals30d > 0 ? euros(s.dealsValue30dCents, 'fr') : 'pas encore'}</small>
          </div>
          <div className={styles.kpi}>
            <span>Pros actifs</span>
            <strong>{s.partnersActive}</strong>
            <small>{s.partnersPending > 0 ? `${s.partnersPending} à confirmer` : 'aucun en attente'}</small>
          </div>
        </div>
      </div>

      {todo.length > 0 && (
        <>
          <h2>À traiter</h2>
          <div className={styles.tiles}>
            {todo.map(([label, value, view, preset]) => (
              <button key={label} className={styles.tile} data-alert={value > 0} onClick={() => props.go(view, preset)}>
                <span>{label}</span>
                <strong>{value}</strong>
              </button>
            ))}
          </div>
        </>
      )}

      <div className={styles.split}>
        <section className={styles.panel} aria-labelledby="dash-plan">
          <h2 id="dash-plan">Le plan{sector ? ` — ${sectorName(sector)}` : ''}</h2>
          {journeys.map((journey) => {
            const widest = Math.max(1, ...journey.stages.map((st) => total[st.field]))
            return (
              <div key={journey.line}>
                <h3 className={styles.journeyTitle}>{journey.title}</h3>
                <ol className={styles.journey} data-line={journey.line}>
                  {journey.stages.map((st) => (
                    <li key={st.stage}>
                      <StageIcon stage={st.stage} size={24} />
                      <span>
                        {GARDEN[st.stage] ? (
                          <button className={styles.linkButton} onClick={() => props.go(GARDEN[st.stage] === 'growers' ? 'growers' : 'plants', { ...(GARDEN[st.stage] === 'growers' ? {} : { stage: GARDEN[st.stage] as string, days: '30' }), ...(country ? { country } : {}), ...(sector ? { sector } : {}) })}>
                            {st.label}
                          </button>
                        ) : (
                          st.label
                        )}
                        <small>{st.hint}</small>
                      </span>
                      <span className={styles.bar}>
                        <span style={{ width: `${Math.max(total[st.field] > 0 ? 3 : 0, (total[st.field] / widest) * 100)}%` }} />
                      </span>
                      <strong>{total[st.field]}</strong>
                    </li>
                  ))}
                </ol>
              </div>
            )
          })}
        </section>

        <section className={styles.panel} aria-labelledby="dash-countries">
          <h2 id="dash-countries">Par pays</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Pays</th>
                {[...CLIENT_STAGES, ...PRO_STAGES].map((st) => (
                  <th key={st.stage} className={styles.stageHead} title={`${st.label} : ${st.hint}`}>
                    <StageIcon stage={st.stage} size={20} title={`${st.label} : ${st.hint}`} />
                  </th>
                ))}
                <th>Ce qu’il manque</th>
              </tr>
            </thead>
            <tbody>
              {data.countries.map((row) => (
                <tr key={row.code} className={styles.rowLink} data-selected={country === row.code} onClick={() => setCountry(country === row.code ? '' : row.code)}>
                  <td>
                    <span className={styles.code}>{row.code.toUpperCase()}</span> {countryName(row.code)}
                  </td>
                  {[...CLIENT_STAGES, ...PRO_STAGES].map((st) => (
                    <td key={st.stage} className={styles.stageCell} data-zero={row[st.field] === 0}>
                      {row[st.field]}
                    </td>
                  ))}
                  <td>
                    <span className={styles.pill} data-tone={verdict(row).tone === 'none' ? undefined : verdict(row).tone}>
                      {verdict(row).label}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted">
            Seuls les pays où il se passe quelque chose sont listés. Le site est ouvert dans les {COUNTRIES.length} pays ; la prospection par e-mail part dans {insights.data?.open?.length ?? '…'} d’entre eux
            {insights.data?.open ? ` (${insights.data.open.map((code) => code.toUpperCase()).join(', ')})` : ''}, là où la loi du pays le permet.
          </p>
        </section>
      </div>

      {funnel.data && <FunnelPanel total={funnel.data.total} />}

      <h2>Où prospecter en priorité{country ? ` — ${countryName(country)}` : ''}</h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Secteur et zone</th>
            <th>Clients 30 j</th>
            <th>Marchés publics 30 j</th>
            <th>À pourvoir</th>
            <th>Pros actifs</th>
            <th>Prospects en cours</th>
            <th>Priorité</th>
          </tr>
        </thead>
        <tbody>
          {(allCells ? cells : cells.slice(0, 8)).map((cell) => (
            <tr key={`${cell.sector}-${cell.region}`}>
              <td className={styles.cardTitle}>
                <strong>{sectorName(cell.sector)}</strong> · {regionName(cell.region)}
              </td>
              <td>
                {cell.requests30d > cell.tenders30d ? (
                  <button className={styles.linkButton} title="Voir ces plantes" onClick={() => props.go('plants', { sector: cell.sector, region: cell.region, days: '30' })}>
                    {cell.requests30d - cell.tenders30d}
                  </button>
                ) : (
                  0
                )}
              </td>
              <td>
                {cell.tenders30d > 0 ? (
                  <button className={styles.linkButton} title="Voir les marchés publics de ce secteur" onClick={() => props.go('requests', { source: 'tender', sector: cell.sector, ...(country ? { country } : {}) })}>
                    {cell.tenders30d}
                  </button>
                ) : (
                  0
                )}
              </td>
              <td>{data.open.filter((r) => r.sector === cell.sector && r.region === cell.region).length}</td>
              <td>
                {cell.activePartners > 0 ? (
                  <button className={styles.linkButton} title="Voir ces nourrisseurs" onClick={() => props.go('growers', { sector: cell.sector, region: cell.region })}>
                    {cell.activePartners}
                  </button>
                ) : (
                  0
                )}
              </td>
              <td>{cell.prospectsInPipe}</td>
              <td>{cell.gap}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {cells.length > 8 && (
        <button className="btn btn-ghost btn-small" onClick={() => setAllCells(!allCells)}>
          {allCells ? 'Voir seulement les 8 premières' : `Voir les ${cells.length - 8} autres`}
        </button>
      )}
    </div>
  )
}

/** The anonymous counters of /demande (POST /funnel): where visitors leave the form, over 14 days. */
const FUNNEL_STEPS: [string, string][] = [
  ['open', 'Formulaire ouvert'],
  ['step2', 'Étape 2 : où et quand'],
  ['step3', 'Étape 3 : coordonnées'],
  ['submit', 'Bouton « Envoyer » pressé'],
  ['sent', 'Demande reçue'],
]
const FUNNEL_ERRORS: Record<string, string> = {
  error_need_choice: 'Aucun besoin choisi (étape 1)',
  error_field_region: 'Région manquante',
  error_field_timing: '« Quand ? » manquant',
  error_field_name: 'Nom manquant',
  error_field_email: 'E-mail manquant ou mal écrit',
  error_field_phone: 'Téléphone manquant',
  error_field_consent: 'Case d’accord non cochée',
  error_invalid_phone: 'Téléphone refusé',
  error_invalid_email: 'E-mail refusé',
  error_invalid_postal: 'Code postal refusé',
  error_rate_limited: 'Trop d’essais',
  error_server_error: 'Erreur du serveur',
}

function FunnelPanel({ total }: { total: Record<string, number> }) {
  const open = Math.max(1, total.open ?? 0)
  const errors = Object.entries(total)
    .filter(([key, value]) => key.startsWith('error_') && value > 0)
    .sort((a, b) => b[1] - a[1])
  return (
    <section className={styles.panel} aria-labelledby="dash-funnel">
      <h2 id="dash-funnel">Formulaire de demande — 14 jours</h2>
      <ol className={styles.journey}>
        {FUNNEL_STEPS.map(([key, label], i) => (
          <li key={key}>
            <span aria-hidden="true">{i + 1}</span>
            <span>{label}</span>
            <span className={styles.bar}>
              <span style={{ width: `${((total[key] ?? 0) / open) * 100}%` }} />
            </span>
            <strong>{total[key] ?? 0}</strong>
          </li>
        ))}
      </ol>
      {errors.length > 0 && (
        <p className="muted">
          Ce qui a arrêté les visiteurs : {errors.map(([key, value]) => `${FUNNEL_ERRORS[key] ?? key.slice(6)} (${value})`).join(', ')}.
        </p>
      )}
      <p className="muted">Compté sans cookie ni donnée personnelle, une fois par étape et par visite ; les robots qui n’exécutent pas le site ne sont pas comptés.</p>
    </section>
  )
}
