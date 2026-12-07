import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { COUNTRIES, SECTORS, euros } from '../../data/sectors'
import styles from '../AdminPage.module.css'
import { EmailPill } from './bits'
import { StageIcon } from './growth'
import { EMAIL_CATEGORY, PARTNER_STATUS, PROSPECT_STATUS, date, day, regionName, sectorName, useAdmin, zoneLabel, type PanelProps } from './lib'

// The garden one by one: each plant (a client's request) and each nourrisseur (an active pro), with their record.
// Same words as the dashboard (growth.tsx). Admin only: conversations and contact details of both sides are here.

type PlantStage = 'plant' | 'flower' | 'won' | 'dead'

const PLANT_STAGES: [PlantStage | '', string][] = [
  ['', 'Toutes'],
  ['plant', 'Plantes'],
  ['flower', 'Fleurs'],
  ['won', 'Devis accepté'],
  ['dead', 'Terminées'],
]
const STAGE_LABEL: Record<PlantStage, [string, string | undefined]> = {
  plant: ['Plante : attend un devis', 'pollen'],
  flower: ['Fleur : devis reçu', 'bloom'],
  won: ['Devis accepté', 'leaf'],
  dead: ['Terminée sans accord', undefined],
}
const PERIODS: [string, string][] = [
  ['30', '30 derniers jours'],
  ['90', '90 derniers jours'],
  ['365', '12 derniers mois'],
  ['all', 'Depuis le début'],
]
const REQUESTER: Record<string, string> = { particulier: 'Particulier', entreprise: 'Entreprise', syndic: 'Syndic', commune: 'Commune', association: 'Association' }
const MATCH_STATUS: Record<string, string> = { sent: 'en cours', released: 'libéré', refunded: 'recrédité', disputed: 'litige' }
const QUOTE: Record<string, string> = { pending: 'en attente', accepted: 'accepté', declined: 'décliné' }
const COMMISSION: Record<string, string> = { due: 'à encaisser', paid: 'payée', waived: 'annulée' }
const PAID_WITH: Record<string, string> = { wallet: 'payé sur le solde', free: 'offert', success: 'au succès' }
const SYSTEM: Record<string, string> = { accepted: 'Le client a accepté ce devis.', declined: 'Le client a décliné le devis.', closed: 'Le client a choisi un autre professionnel.', lapsed: 'L’accord est tombé.', reopened: 'Le client peut de nouveau choisir.' }
const CALL: Record<string, string> = { started: 'lancé', placed: 'passé', failed: 'échoué' }

const percent = (bp: number | null | undefined) => (bp ? `${(bp / 100).toLocaleString('fr-BE')} %` : '—')
const ago = (value: string | null | undefined) => {
  if (!value) return '—'
  const days = Math.floor((Date.now() - new Date(value).getTime()) / 86_400_000)
  return days <= 0 ? 'aujourd’hui' : days === 1 ? 'hier' : `il y a ${days} j`
}

interface Event {
  at: string
  type: string
  title: string
  detail: string
  amountCents?: number
  masked?: boolean
  status?: string
  category?: string
}

/** Which record is open over the list: one at a time, a plant or a nourrisseur, each can open the other. */
type Open = { kind: 'plant' | 'grower'; id: string } | null

function Drawer({ title, meta, onClose, children }: { title: string; meta?: React.ReactNode; onClose: () => void; children: React.ReactNode }) {
  const close = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    close.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className={styles.backdrop} onClick={(event: MouseEvent) => event.target === event.currentTarget && onClose()}>
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-label={title}>
        <div className={styles.drawerHead}>
          <div>
            <h2>{title}</h2>
            {meta && <div className={styles.drawerMeta}>{meta}</div>}
          </div>
          <button ref={close} className="btn btn-ghost btn-small" onClick={onClose}>
            Fermer
          </button>
        </div>
        {children}
      </aside>
    </div>
  )
}

function Timeline({ events }: { events: Event[] }) {
  if (events.length === 0) return <p className="muted">Rien encore.</p>
  return (
    <ol className={styles.timeline} style={{ marginTop: 16 }}>
      {events.map((e, i) => (
        <li key={`${e.at}-${i}`} className={styles.event} data-type={e.type === 'mail' ? 'email' : e.type === 'system' ? 'note' : e.type}>
          <div className={styles.eventHead}>
            <strong>
              {e.type === 'mail' ? `E-mail : ${e.title}` : e.title}
              {e.amountCents ? ` — ${euros(e.amountCents, 'fr')}` : ''}
            </strong>
            {e.type === 'mail' && e.status && <EmailPill status={e.status} />}
            {e.masked && (
              <span className={styles.pill} data-tone="bloom">
                coordonnées masquées
              </span>
            )}
          </div>
          <p className={styles.eventMeta}>{[date(e.at), e.category && (EMAIL_CATEGORY[e.category] ?? e.category)].filter(Boolean).join(' · ')}</p>
          {e.detail &&
            (e.type === 'call' ? (
              <p className={styles.eventBody}>{CALL[e.detail] ?? e.detail}</p>
            ) : e.detail.length > 280 ? (
              <details className={styles.eventBody}>
                <summary>Lire</summary>
                {SYSTEM[e.detail] ?? e.detail}
              </details>
            ) : (
              <p className={styles.eventBody}>{SYSTEM[e.detail] ?? e.detail}</p>
            ))}
        </li>
      ))}
    </ol>
  )
}

function StagePill({ stage }: { stage: PlantStage }) {
  const [label, tone] = STAGE_LABEL[stage]
  return (
    <span className={styles.pill} data-tone={tone}>
      {label}
    </span>
  )
}

/* ── A plant's record ────────────────────────────────────────────────────── */

interface PlantRecord {
  plant: {
    id: string
    stage: PlantStage
    status: string
    title: string
    description: string
    services: string[]
    sector: string
    region: string
    country: string
    postalCode: string
    timing: string
    budget: string
    requesterType: string
    name: string
    organisation: string
    email: string
    phone: string
    express: boolean
    feeCents: number
    photos: number
    calledCount: number
    createdAt: string
  }
  pros: {
    matchId: string
    partnerId: string
    company: string
    email: string
    status: string
    how: string
    paidWith: string
    priceCents: number
    commissionBp: number | null
    quote: { amountCents: number; description: string; status: string; at: string } | null
    deal: { amountCents: number; commissionCents: number; commissionStatus: string; acceptedAt: string } | null
    review: { rating: number; text: string; paidCents: number | null } | null
    messages: number
    createdAt: string
  }[]
  timeline: Event[]
}

function PlantDrawer({ id, panel, onOpen, onClose }: { id: string; panel: PanelProps; onOpen: (open: Open) => void; onClose: () => void }) {
  const { data, error } = useAdmin<PlantRecord>(panel, '/admin/garden/plant', { id })
  const p = data?.plant
  return (
    <Drawer
      title={p ? p.title : 'Plante'}
      onClose={onClose}
      meta={
        p && (
          <>
            <StageIcon stage={p.stage === 'plant' || p.stage === 'dead' ? 'plant' : 'flower'} size={20} />
            <StagePill stage={p.stage} />
            {p.express && (
              <span className={styles.pill} data-tone="bloom">
                Plante express
              </span>
            )}
            <span>
              {sectorName(p.sector)} · {regionName(p.region)} {p.postalCode}
            </span>
          </>
        )
      }
    >
      {error && <p className="notice notice-error">{error}</p>}
      {!data && !error && <p className="muted">Chargement…</p>}
      {p && data && (
        <>
          <dl className={styles.facts}>
            <dt>Client</dt>
            <dd>
              {[p.organisation, p.name].filter(Boolean).join(' — ') || '—'}
              {p.requesterType && <span className="muted"> · {REQUESTER[p.requesterType] ?? p.requesterType}</span>}
            </dd>
            <dt>E-mail</dt>
            <dd>
              {p.email ? (
                <button className={styles.linkButton} onClick={() => panel.openContact(p.email)}>
                  {p.email}
                </button>
              ) : (
                '—'
              )}
            </dd>
            {p.phone && (
              <>
                <dt>Téléphone</dt>
                <dd>
                  <a href={`tel:${p.phone.replace(/[^+\d]/g, '')}`}>{p.phone}</a>
                </dd>
              </>
            )}
            <dt>Déposée</dt>
            <dd>{date(p.createdAt)}</dd>
            {p.timing && (
              <>
                <dt>Quand</dt>
                <dd>{p.timing}</dd>
              </>
            )}
            {p.budget && (
              <>
                <dt>Budget</dt>
                <dd>{p.budget}</dd>
              </>
            )}
            <dt>Photos</dt>
            <dd>{p.photos}</dd>
            <dt>Pros appelés</dt>
            <dd>{p.calledCount}</dd>
            {p.feeCents > 0 && (
              <>
                <dt>Payé</dt>
                <dd>{euros(p.feeCents, 'fr')}</dd>
              </>
            )}
          </dl>
          {p.description && <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{p.description}</p>}

          <div>
            <h3>Les pros qui la nourrissent</h3>
            {data.pros.length === 0 ? (
              <p className="muted">Aucun pro ne l’a encore reçue.</p>
            ) : (
              <table className={styles.table} style={{ marginTop: 10 }}>
                <thead>
                  <tr>
                    <th>Pro</th>
                    <th>Devis</th>
                    <th>Échanges</th>
                  </tr>
                </thead>
                <tbody>
                  {data.pros.map((m) => (
                    <tr key={m.matchId}>
                      <td>
                        <button className={styles.linkButton} onClick={() => onOpen({ kind: 'grower', id: m.partnerId })}>
                          {m.company || 'pro'}
                        </button>
                        <br />
                        <span className="muted">
                          {MATCH_STATUS[m.status] ?? m.status} · {date(m.createdAt)} · {m.how === 'chosen' ? 'pris dans la liste' : 'attribuée'} · {PAID_WITH[m.paidWith] ?? m.paidWith}
                          {m.commissionBp ? ` · ${percent(m.commissionBp)}` : ''}
                        </span>
                      </td>
                      <td>
                        {m.deal ? (
                          <>
                            {euros(m.deal.amountCents, 'fr')}{' '}
                            <span className={styles.pill} data-tone="leaf">
                              accepté
                            </span>
                            <br />
                            <span className="muted">
                              commission {euros(m.deal.commissionCents, 'fr')} {COMMISSION[m.deal.commissionStatus] ?? m.deal.commissionStatus}
                            </span>
                          </>
                        ) : m.quote ? (
                          <>
                            {euros(m.quote.amountCents, 'fr')}
                            <br />
                            <span className="muted">{QUOTE[m.quote.status] ?? m.quote.status}</span>
                          </>
                        ) : (
                          <span className="muted">pas encore</span>
                        )}
                        {m.review && (
                          <>
                            <br />
                            <span className="muted">
                              avis {m.review.rating}/5{m.review.paidCents ? ` · payé ${euros(m.review.paidCents, 'fr')}` : ''}
                            </span>
                          </>
                        )}
                      </td>
                      <td>{m.messages}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div>
            <h3>Historique : envois et échanges</h3>
            <Timeline events={data.timeline} />
          </div>
        </>
      )}
    </Drawer>
  )
}

/* ── A nourrisseur's record ──────────────────────────────────────────────── */

interface GrowerRecord {
  grower: {
    id: string
    company: string
    contactName: string
    email: string
    phone: string
    website: string
    city: string
    vat: string
    sectors: string[]
    regions: string[]
    status: string
    paused: boolean
    autoAssign: boolean
    autoCap: number | null
    commissionBp: number
    callOptIn: boolean
    freeLeads: number
    balanceCents: number
    commissionDueCents: number
    createdAt: string
    activatedAt: string | null
    leads?: number
    quotes?: number
    unanswered?: number
    deals?: number
    dealsCents?: number
    rating?: number | null
    ratings?: number
  }
  prospect: { status: string; step: number; createdAt: string; lastSentAt: string | null; repliedAt: string | null; convertedAt: string | null; source: string } | null
  plants: { matchId: string; requestId: string; title: string; sector: string; region: string; stage: PlantStage; status: string; quote: { amountCents: number; status: string } | null; deal: { amountCents: number; commissionCents: number; commissionStatus: string } | null; review: { rating: number } | null; messages: number; createdAt: string; lastAt: string }[]
  timeline: Event[]
}

function GrowerDrawer({ id, panel, onOpen, onClose }: { id: string; panel: PanelProps; onOpen: (open: Open) => void; onClose: () => void }) {
  const { data, error } = useAdmin<GrowerRecord>(panel, '/admin/garden/grower', { id })
  const g = data?.grower
  const site = g?.website ? (/^https?:\/\//i.test(g.website) ? g.website : `https://${g.website}`) : ''
  return (
    <Drawer
      title={g ? g.company : 'Nourrisseur'}
      onClose={onClose}
      meta={
        g && (
          <>
            <StageIcon stage="farmer" size={20} />
            <span className={styles.pill} data-status={g.status}>
              {g.paused ? 'en pause' : g.status === 'active' ? 'nourrisseur' : (PARTNER_STATUS[g.status] ?? g.status)}
            </span>
            <span>{g.sectors.map(sectorName).join(', ')}</span>
          </>
        )
      }
    >
      {error && <p className="notice notice-error">{error}</p>}
      {!data && !error && <p className="muted">Chargement…</p>}
      {g && data && (
        <>
          <div className={styles.tiles}>
            {(
              [
                ['Contacts reçus', g.leads ?? 0],
                ['Devis envoyés', g.quotes ?? 0],
                ['Sans devis', g.unanswered ?? 0],
                ['Accords', g.deals ?? 0],
              ] as [string, number][]
            ).map(([label, value]) => (
              <div key={label} className={styles.tile} data-alert={label === 'Sans devis' && value > 0}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <dl className={styles.facts}>
            <dt>E-mail</dt>
            <dd>
              <button className={styles.linkButton} onClick={() => panel.openContact(g.email)}>
                {g.email}
              </button>
            </dd>
            {g.phone && (
              <>
                <dt>Téléphone</dt>
                <dd>
                  <a href={`tel:${g.phone.replace(/[^+\d]/g, '')}`}>{g.phone}</a>
                </dd>
              </>
            )}
            {g.contactName && (
              <>
                <dt>Contact</dt>
                <dd>{g.contactName}</dd>
              </>
            )}
            {site && (
              <>
                <dt>Site</dt>
                <dd>
                  <a href={site} target="_blank" rel="noreferrer">
                    {g.website}
                  </a>
                </dd>
              </>
            )}
            <dt>Zone</dt>
            <dd>
              {zoneLabel(g.regions)}
              {g.city ? ` · ${g.city}` : ''}
            </dd>
            <dt>TVA</dt>
            <dd>{g.vat || '—'}</dd>
            <dt>Commission</dt>
            <dd>{percent(g.commissionBp)}</dd>
            <dt>Solde</dt>
            <dd>
              {euros(g.balanceCents, 'fr')}
              {g.freeLeads > 0 ? ` + ${g.freeLeads} offert${g.freeLeads > 1 ? 's' : ''}` : ''}
              {g.commissionDueCents > 0 ? ` · ${euros(g.commissionDueCents, 'fr')} de commission due` : ''}
            </dd>
            <dt>Accords</dt>
            <dd>
              {g.deals ? euros(g.dealsCents ?? 0, 'fr') : '—'}
              {g.rating ? ` · note ${g.rating.toLocaleString('fr-BE')}/5 (${g.ratings} avis)` : ''}
            </dd>
            <dt>Réglages</dt>
            <dd>
              {[g.autoAssign ? `attribution automatique${g.autoCap ? ` (${g.autoCap}/sem.)` : ''}` : 'choisit lui-même', g.callOptIn ? 'appel vocal accepté' : ''].filter(Boolean).join(' · ')}
            </dd>
            <dt>Inscrit</dt>
            <dd>
              {day(g.createdAt)}
              {g.activatedAt ? ` · activé le ${day(g.activatedAt)}` : ''}
            </dd>
            <dt>Origine</dt>
            <dd>{data.prospect ? `prospection (${PROSPECT_STATUS[data.prospect.status] ?? data.prospect.status}${data.prospect.step ? `, ${data.prospect.step} e-mail${data.prospect.step > 1 ? 's' : ''}` : ''})` : 'inscrit de lui-même'}</dd>
          </dl>

          <div>
            <h3>Les plantes qu’il nourrit</h3>
            {data.plants.length === 0 ? (
              <p className="muted">Aucune demande reçue pour l’instant.</p>
            ) : (
              <table className={styles.table} style={{ marginTop: 10 }}>
                <thead>
                  <tr>
                    <th>Demande</th>
                    <th>Devis</th>
                    <th>Échanges</th>
                  </tr>
                </thead>
                <tbody>
                  {data.plants.map((m) => (
                    <tr key={m.matchId} className={styles.rowLink} onClick={() => onOpen({ kind: 'plant', id: m.requestId })}>
                      <td>
                        <StageIcon stage={m.stage === 'plant' || m.stage === 'dead' ? 'plant' : 'flower'} size={16} /> <strong>{m.title || 'demande'}</strong>
                        <br />
                        <span className="muted">
                          {sectorName(m.sector)} · {regionName(m.region)} · reçue le {day(m.createdAt)} · {MATCH_STATUS[m.status] ?? m.status}
                        </span>
                      </td>
                      <td>
                        {m.deal ? (
                          <>
                            {euros(m.deal.amountCents, 'fr')}{' '}
                            <span className={styles.pill} data-tone="leaf">
                              accepté
                            </span>
                            <br />
                            <span className="muted">commission {COMMISSION[m.deal.commissionStatus] ?? m.deal.commissionStatus}</span>
                          </>
                        ) : m.quote ? (
                          <>
                            {euros(m.quote.amountCents, 'fr')}
                            <br />
                            <span className="muted">{QUOTE[m.quote.status] ?? m.quote.status}</span>
                          </>
                        ) : m.status === 'sent' ? (
                          <span className={styles.pill} data-tone="pollen">
                            sans devis
                          </span>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td>
                        {m.messages}
                        <br />
                        <span className="muted">{ago(m.lastAt)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div>
            <h3>Historique : envois et échanges</h3>
            <Timeline events={data.timeline} />
          </div>
        </>
      )}
    </Drawer>
  )
}

function Records({ open, panel, setOpen }: { open: Open; panel: PanelProps; setOpen: (open: Open) => void }) {
  if (!open) return null
  const close = () => setOpen(null)
  return open.kind === 'plant' ? <PlantDrawer key={open.id} id={open.id} panel={panel} onOpen={setOpen} onClose={close} /> : <GrowerDrawer key={open.id} id={open.id} panel={panel} onOpen={setOpen} onClose={close} />
}

/** Country and sector pickers shared by both lists; a region handed over by the dashboard shows as a removable chip. */
function Place({ country, setCountry, sector, setSector, region, setRegion }: { country: string; setCountry: (v: string) => void; sector: string; setSector: (v: string) => void; region: string; setRegion: (v: string) => void }) {
  return (
    <>
      {region ? (
        <button className="btn btn-ghost btn-small" onClick={() => setRegion('')} title="Retirer ce filtre">
          {regionName(region)} ✕
        </button>
      ) : (
        <select className="input" value={country} onChange={(e) => setCountry(e.target.value)} aria-label="Pays">
          <option value="">Tous les pays</option>
          {[...COUNTRIES]
            .sort((a, b) => a.name.fr.localeCompare(b.name.fr, 'fr'))
            .map((c) => (
              <option key={c.code} value={c.code}>
                {c.name.fr}
              </option>
            ))}
        </select>
      )}
      <select className="input" value={sector} onChange={(e) => setSector(e.target.value)} aria-label="Secteur">
        <option value="">Tous les secteurs</option>
        {SECTORS.map((x) => (
          <option key={x.slug} value={x.slug}>
            {sectorName(x.slug)}
          </option>
        ))}
      </select>
    </>
  )
}

function useSearch() {
  const [typed, setTyped] = useState('')
  const [q, setQ] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setQ(typed.trim()), 300)
    return () => clearTimeout(t)
  }, [typed])
  return { typed, setTyped, q }
}

/* ── The plants ──────────────────────────────────────────────────────────── */

interface PlantRow {
  id: string
  title: string
  sector: string
  region: string
  country: string
  postalCode: string
  who: string
  requesterType: string
  email: string
  stage: PlantStage
  express: boolean
  pros: number
  quotes: number
  dealCents: number | null
  messages: number
  createdAt: string
  lastAt: string
}

export function Plants(props: PanelProps) {
  const [stage, setStage] = useState(props.preset.stage ?? '')
  const [country, setCountry] = useState(props.preset.country ?? '')
  const [region, setRegion] = useState(props.preset.region ?? '')
  const [sector, setSector] = useState(props.preset.sector ?? '')
  const [days, setDays] = useState(props.preset.days ?? '90')
  const { typed, setTyped, q } = useSearch()
  const [open, setOpen] = useState<Open>(null)
  const { data, error } = useAdmin<{ plants: PlantRow[]; counts: Record<string, number>; limited: boolean }>(props, '/admin/garden/plants', { stage, country, region, sector, days, q })
  const list = data?.plants ?? []
  return (
    <div className={styles.stack}>
      <p className="muted">Chaque demande de client, de la plante (elle attend un devis) à la fleur (un devis lui est arrivé). Clique une ligne pour sa fiche : le client, les pros qui l’ont reçue, leurs devis et tout ce qui a été envoyé et dit.</p>
      <div className={styles.filters}>
        <input className={`input ${styles.search}`} type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Rechercher : nom, e-mail, code postal…" aria-label="Rechercher une plante" />
        <div className={styles.chips} role="group" aria-label="Étape">
          {PLANT_STAGES.map(([id, label]) => (
            <button key={id || 'all'} aria-pressed={stage === id} onClick={() => setStage(id)}>
              {label}
              {data && <span>{data.counts[id || 'all'] ?? 0}</span>}
            </button>
          ))}
        </div>
        <div className={styles.toolbar}>
          <Place country={country} setCountry={setCountry} sector={sector} setSector={setSector} region={region} setRegion={setRegion} />
          <select className="input" value={days} onChange={(e) => setDays(e.target.value)} aria-label="Période">
            {PERIODS.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
      {error && <p className="notice notice-error">{error}</p>}
      {!data && !error && <p className="muted">Chargement…</p>}
      {data && list.length === 0 && <p className="muted">Aucune plante avec ces filtres.</p>}
      {list.length > 0 && (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Plante</th>
              <th>Secteur et zone</th>
              <th>Étape</th>
              <th>Pros</th>
              <th>Échanges</th>
              <th>Dernier mouvement</th>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id} className={styles.rowLink} onClick={() => setOpen({ kind: 'plant', id: r.id })}>
                <td className={styles.cardTitle}>
                  <StageIcon stage={r.stage === 'plant' || r.stage === 'dead' ? 'plant' : 'flower'} size={18} /> <strong>{r.title}</strong>
                  {r.express && (
                    <>
                      {' '}
                      <span className={styles.pill} data-tone="bloom">
                        express
                      </span>
                    </>
                  )}
                  <br />
                  <span className="muted">
                    {r.who || r.email} · {REQUESTER[r.requesterType] ?? 'client'} · {day(r.createdAt)}
                  </span>
                </td>
                <td>
                  {sectorName(r.sector)}
                  <br />
                  <span className="muted">
                    {regionName(r.region)} {r.postalCode}
                  </span>
                </td>
                <td>
                  <StagePill stage={r.stage} />
                  {r.dealCents !== null && (
                    <>
                      <br />
                      <span className="muted">{euros(r.dealCents, 'fr')}</span>
                    </>
                  )}
                </td>
                <td>
                  {r.pros} pro{r.pros > 1 ? 's' : ''}
                  <br />
                  <span className="muted">
                    {r.quotes} devis
                  </span>
                </td>
                <td>{r.messages}</td>
                <td>{ago(r.lastAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {data?.limited && <p className="muted">Les 300 plus récentes seulement : resserre les filtres pour voir les autres.</p>}
      <Records open={open} panel={props} setOpen={setOpen} />
    </div>
  )
}

/* ── The nourrisseurs ────────────────────────────────────────────────────── */

interface GrowerRow {
  id: string
  company: string
  email: string
  city: string
  country: string
  sectors: string[]
  regions: string[]
  status: string
  paused: boolean
  commissionBp: number
  balanceCents: number
  leads: number
  quotes: number
  unanswered: number
  deals: number
  dealsCents: number
  rating: number | null
  ratings: number
  createdAt: string
  lastAt: string | null
}

export function Growers(props: PanelProps) {
  const [status, setStatus] = useState(props.preset.status ?? 'active')
  const [country, setCountry] = useState(props.preset.country ?? '')
  const [region, setRegion] = useState(props.preset.region ?? '')
  const [sector, setSector] = useState(props.preset.sector ?? '')
  const { typed, setTyped, q } = useSearch()
  const [open, setOpen] = useState<Open>(null)
  const { data, error } = useAdmin<{ growers: GrowerRow[]; limited: boolean }>(props, '/admin/garden/growers', { status, country, region, sector, q })
  const list = data?.growers ?? []
  return (
    <div className={styles.stack}>
      <p className="muted">Les nourrisseurs : les pros actifs, qui reçoivent les demandes et les nourrissent de leurs devis. « Sans devis » : des demandes qu’il tient sans avoir encore répondu. Clique une ligne pour sa fiche.</p>
      <div className={styles.filters}>
        <input className={`input ${styles.search}`} type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Rechercher : entreprise, e-mail, ville, TVA…" aria-label="Rechercher un nourrisseur" />
        <div className={styles.toolbar}>
          <Place country={country} setCountry={setCountry} sector={sector} setSector={setSector} region={region} setRegion={setRegion} />
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Statut">
            <option value="active">Nourrisseurs (actifs)</option>
            <option value="pending">À activer</option>
            <option value="invited">Invités</option>
            <option value="banned">Suspendus</option>
            <option value="all">Tous les pros</option>
          </select>
        </div>
      </div>
      {error && <p className="notice notice-error">{error}</p>}
      {!data && !error && <p className="muted">Chargement…</p>}
      {data && <p className="muted">{`${list.length} pro${list.length > 1 ? 's' : ''}`}</p>}
      {list.length > 0 && (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Nourrisseur</th>
              <th>Métiers et zone</th>
              <th>Reçues</th>
              <th>Devis</th>
              <th>Sans devis</th>
              <th>Accords</th>
              <th>Commission</th>
              <th>Dernier mouvement</th>
            </tr>
          </thead>
          <tbody>
            {list.map((g) => (
              <tr key={g.id} className={styles.rowLink} onClick={() => setOpen({ kind: 'grower', id: g.id })}>
                <td className={styles.cardTitle}>
                  <StageIcon stage="farmer" size={18} /> <strong>{g.company}</strong>
                  {(g.paused || g.status !== 'active') && (
                    <>
                      {' '}
                      <span className={styles.pill} data-status={g.status}>
                        {g.paused ? 'en pause' : (PARTNER_STATUS[g.status] ?? g.status)}
                      </span>
                    </>
                  )}
                  <br />
                  <span className="muted">
                    {g.city ? `${g.city} · ` : ''}
                    {g.email}
                  </span>
                </td>
                <td>
                  {g.sectors.map(sectorName).join(', ')}
                  <br />
                  <span className="muted">{zoneLabel(g.regions)}</span>
                </td>
                <td>{g.leads}</td>
                <td>{g.quotes}</td>
                <td>
                  {g.unanswered > 0 ? (
                    <span className={styles.pill} data-tone="pollen">
                      {g.unanswered}
                    </span>
                  ) : (
                    0
                  )}
                </td>
                <td>
                  {g.deals}
                  {g.deals > 0 && (
                    <>
                      <br />
                      <span className="muted">{euros(g.dealsCents, 'fr')}</span>
                    </>
                  )}
                  {g.rating !== null && (
                    <>
                      <br />
                      <span className="muted">{g.rating.toLocaleString('fr-BE')}/5</span>
                    </>
                  )}
                </td>
                <td>{percent(g.commissionBp)}</td>
                <td>{ago(g.lastAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {data && list.length === 0 && <p className="muted">Aucun pro avec ces filtres.</p>}
      {data?.limited && <p className="muted">Les 300 plus récents seulement : resserre les filtres pour voir les autres.</p>}
      <Records open={open} panel={props} setOpen={setOpen} />
    </div>
  )
}
