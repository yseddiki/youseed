import { Suspense, lazy, useState } from 'react'
import { COUNTRIES, REGIONS, euros } from '../../data/sectors'
import styles from '../AdminPage.module.css'
import { countryName, regionName, sectorName, useAdmin, type PanelProps, type View } from './lib'

// The map's outlines are heavy: they load only when the dashboard opens.
const EuropeMap = lazy(() => import('./EuropeMap'))

interface Figures {
  requests30d: number
  waiting: number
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
interface Overview {
  country: string
  stats: Figures
  /** Only the countries where something exists: requests, active pros or prospects. */
  countries: { code: string; requests30d: number; partnersActive: number; prospects: number; mails: number; talking: number }[]
  /** Per region of the selected country. */
  regions: { slug: string; requests30d: number; partnersActive: number; mails: number; talking: number }[]
}
interface Summary {
  summary: { tasksOpen: number; tasksDue: number; drafts: number; replied: number; problems7d: number; sentToday: number }
}
interface Insights {
  cells: { sector: string; region: string; requests30d: number; waiting: number; activePartners: number; prospectsInPipe: number; gap: number }[]
}

export function Dashboard(props: PanelProps) {
  // '' = every country together; a code narrows every figure of the screen to that market.
  const [country, setCountry] = useState('')
  const { data, error } = useAdmin<Overview>(props, '/admin/overview', country ? { country } : undefined)
  const crm = useAdmin<Summary>(props, '/admin/crm/summary')
  const insights = useAdmin<Insights>(props, '/admin/insights', { country: country || 'all' })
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

  const p = s.prospects
  const contacted = Object.entries(p).reduce((sum, [status, n]) => (status === 'queued' ? sum : sum + n), 0)
  // From a cold e-mail to a signed quote: where the market narrows.
  const funnel: [string, number][] = [
    ['Prospects contactés', contacted],
    ['Ont répondu', (p.replied ?? 0) + (p.converted ?? 0)],
    ['Pros actifs', s.partnersActive],
    ['Demandes (30 j)', s.requests30d],
    ['Contacts vendus (30 j)', s.matches30d],
    ['Devis acceptés (30 j)', s.deals30d],
  ]
  const widest = Math.max(1, ...funnel.map(([, n]) => n))

  const regions = new Set(REGIONS.filter((r) => !country || r.country === country).map((r) => r.slug))
  const cells = (insights.data?.cells ?? []).filter((cell) => regions.has(cell.region)).slice(0, 12)

  return (
    <div className={styles.stack}>
      <div className={styles.market}>
        <label className={styles.marketPick}>
          <span className={styles.code}>{country ? country.toUpperCase() : 'EU'}</span>
          <select value={country} onChange={(e) => setCountry(e.target.value)} aria-label="Marché">
            <option value="">Union européenne — les {COUNTRIES.length} pays</option>
            {[...COUNTRIES]
              .sort((a, b) => a.name.fr.localeCompare(b.name.fr, 'fr'))
              .map((item) => (
                <option key={item.code} value={item.code}>
                  {item.name.fr}
                </option>
              ))}
          </select>
        </label>
        <span className="muted">30 derniers jours{c ? ` · ${c.sentToday} e-mail${c.sentToday > 1 ? 's' : ''} parti${c.sentToday > 1 ? 's' : ''} aujourd’hui` : ''}</span>
      </div>

      <Suspense fallback={<p className="muted">Chargement de la carte…</p>}>
        <EuropeMap countries={Object.fromEntries(data.countries.map((row) => [row.code, row]))} regions={Object.fromEntries((data.regions ?? []).map((row) => [row.slug, row]))} selected={country} onSelect={setCountry} />
      </Suspense>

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
            <span>Demandes</span>
            <strong>{s.requests30d}</strong>
            <small>{s.waiting > 0 ? `${s.waiting} en attente de pros` : 'toutes servies'}</small>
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
        <section className={styles.panel} aria-labelledby="dash-funnel">
          <h2 id="dash-funnel">Du premier e-mail au devis signé</h2>
          <ol className={styles.funnel}>
            {funnel.map(([label, value]) => (
              <li key={label}>
                <span>{label}</span>
                <span className={styles.bar}>
                  <span style={{ width: `${Math.max(value > 0 ? 3 : 0, (value / widest) * 100)}%` }} />
                </span>
                <strong>{value}</strong>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.panel} aria-labelledby="dash-countries">
          <h2 id="dash-countries">Par pays</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Pays</th>
                <th>E-mails envoyés</th>
                <th>Réponses</th>
                <th>Pros actifs</th>
                <th>Demandes 30 j</th>
              </tr>
            </thead>
            <tbody>
              {data.countries.map((row) => (
                <tr key={row.code} className={styles.rowLink} data-selected={country === row.code} onClick={() => setCountry(country === row.code ? '' : row.code)}>
                  <td>
                    <span className={styles.code}>{row.code.toUpperCase()}</span> {countryName(row.code)}
                  </td>
                  <td>{row.mails}</td>
                  <td>{row.talking}</td>
                  <td>{row.partnersActive}</td>
                  <td>{row.requests30d}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted">Seuls les pays où il se passe quelque chose sont listés. Le site est ouvert dans les {COUNTRIES.length} pays ; la prospection par e-mail ne part qu’en Belgique tant que les règles des autres pays ne sont pas vérifiées.</p>
        </section>
      </div>

      <h2>Où prospecter en priorité{country ? ` — ${countryName(country)}` : ''}</h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Secteur</th>
            <th>Province</th>
            <th>Demandes 30 j</th>
            <th>En attente</th>
            <th>Pros actifs</th>
            <th>Prospects en cours</th>
            <th>Priorité</th>
          </tr>
        </thead>
        <tbody>
          {cells.map((cell) => (
            <tr key={`${cell.sector}-${cell.region}`}>
              <td>{sectorName(cell.sector)}</td>
              <td>{regionName(cell.region)}</td>
              <td>{cell.requests30d}</td>
              <td>{cell.waiting}</td>
              <td>{cell.activePartners}</td>
              <td>{cell.prospectsInPipe}</td>
              <td>{cell.gap}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
