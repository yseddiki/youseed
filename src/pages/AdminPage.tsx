import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { REGIONS, SECTORS, euros } from '../data/sectors'
import { ApiError, apiGet, apiPost, store } from '../lib/api'
import styles from './AdminPage.module.css'

// Internal tool: French only, not translated.

const KEY = 'youseed-admin'

const TABS = [
  ['overview', 'Aperçu'],
  ['requests', 'Demandes'],
  ['partners', 'Pros'],
  ['prospects', 'Prospection'],
  ['disputes', 'Litiges'],
  ['keys', 'Clés agents'],
] as const
type Tab = (typeof TABS)[number][0]

const sectorName = (slug: string) => SECTORS.find((s) => s.slug === slug)?.short.fr ?? slug
const regionName = (slug: string) => REGIONS.find((r) => r.slug === slug)?.name.fr ?? slug
const date = (value: string | null) => (value ? new Intl.DateTimeFormat('fr-BE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(value)) : '—')

export function AdminPage() {
  const [key, setKey] = useState<string | null>(() => store.get(KEY))
  const [tab, setTab] = useState<Tab>('overview')

  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  if (!key) return <AdminLogin onKey={(k) => (store.set(KEY, k), setKey(k))} />

  const logout = () => {
    store.set(KEY, null)
    setKey(null)
  }

  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.head}>
        <h1>Pilotage</h1>
        <button className="btn btn-ghost btn-small" onClick={logout}>
          Se déconnecter
        </button>
      </div>
      <div className={styles.tabs} role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={styles.tab} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {tab === 'overview' && <Overview adminKey={key} onExpired={logout} />}
        {tab === 'requests' && <Requests adminKey={key} onExpired={logout} />}
        {tab === 'partners' && <Partners adminKey={key} onExpired={logout} />}
        {tab === 'prospects' && <Prospects adminKey={key} onExpired={logout} />}
        {tab === 'disputes' && <Disputes adminKey={key} onExpired={logout} />}
        {tab === 'keys' && <Keys adminKey={key} onExpired={logout} />}
      </div>
    </div>
  )
}

function AdminLogin({ onKey }: { onKey: (key: string) => void }) {
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const key = String(new FormData(event.currentTarget).get('key') ?? '').trim()
    try {
      await apiGet('/admin/overview', undefined, key)
      onKey(key)
    } catch {
      setError('Clé refusée.')
    }
  }
  return (
    <div className={`wrap ${styles.page}`}>
      <form className={styles.login} onSubmit={submit}>
        <h1>Pilotage</h1>
        <label className="field">
          <span>Clé d’administration (ADMIN_KEY)</span>
          <input name="key" type="password" className="input" required autoComplete="current-password" />
        </label>
        {error && <p className="notice notice-error">{error}</p>}
        <button className="btn btn-ink">Entrer</button>
      </form>
    </div>
  )
}

interface PanelProps {
  adminKey: string
  onExpired: () => void
}

function useAdmin<T>({ adminKey, onExpired }: PanelProps, path: string, query?: Record<string, string>) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const q = JSON.stringify(query ?? {})
  const load = useCallback(() => {
    apiGet<T>(path, JSON.parse(q), adminKey)
      .then(setData)
      .catch((err) => {
        if (err instanceof ApiError && err.code === 'unauthorized') onExpired()
        else setError(err instanceof ApiError ? err.code : 'erreur')
      })
  }, [adminKey, onExpired, path, q])
  useEffect(load, [load])
  const post = useCallback(
    async (p: string, body: object) => {
      try {
        const res = await apiPost<Record<string, unknown>>(p, body, adminKey)
        load()
        return res
      } catch (err) {
        setError(err instanceof ApiError ? err.code : 'erreur')
        return null
      }
    },
    [adminKey, load],
  )
  return { data, error, load, post }
}

function Overview(props: PanelProps) {
  type Stats = { stats: { requests30d: number; waiting: number; matches30d: number; partnersActive: number; partnersPending: number; revenue30dCents: number; revenueAllCents: number; disputed: number; prospects: Record<string, number> } }
  const { data, error } = useAdmin<Stats>(props, '/admin/overview')
  const insights = useAdmin<{ cells: { sector: string; region: string; requests30d: number; waiting: number; activePartners: number; prospectsInPipe: number; gap: number }[] }>(props, '/admin/insights')
  if (error) return <p className="notice notice-error">{error}</p>
  if (!data) return <p className="muted">Chargement…</p>
  const s = data.stats
  const tiles: [string, string | number][] = [
    ['Encaissé (30 j)', euros(s.revenue30dCents, 'fr')],
    ['Encaissé (total)', euros(s.revenueAllCents, 'fr')],
    ['Demandes (30 j)', s.requests30d],
    ['Contacts vendus (30 j)', s.matches30d],
    ['En attente de pros', s.waiting],
    ['Pros actifs', s.partnersActive],
    ['Pros à activer', s.partnersPending],
    ['Prospects contactés', (s.prospects.contacted ?? 0) + (s.prospects.done ?? 0)],
  ]
  return (
    <div className={styles.stack}>
      <div className={styles.tiles}>
        {tiles.map(([label, value]) => (
          <div key={label} className={styles.tile}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <h2>Où prospecter en priorité</h2>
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
          {(insights.data?.cells ?? []).slice(0, 12).map((c) => (
            <tr key={`${c.sector}-${c.region}`}>
              <td>{sectorName(c.sector)}</td>
              <td>{regionName(c.region)}</td>
              <td>{c.requests30d}</td>
              <td>{c.waiting}</td>
              <td>{c.activePartners}</td>
              <td>{c.prospectsInPipe}</td>
              <td>{c.gap}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Requests(props: PanelProps) {
  type Req = { id: string; source: string; sector: string; title: string; description: string; region: string; postalCode: string; name: string; email: string; phone: string; status: string; matchedCount: number; matches: { company: string }[]; createdAt: string; sourceUrl: string }
  const [status, setStatus] = useState('')
  const { data, error, post } = useAdmin<{ requests: Req[] }>(props, '/admin/requests', { status })
  return (
    <div className={styles.stack}>
      <div className={styles.toolbar}>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Statut">
          <option value="">Toutes</option>
          <option value="waiting">En attente de pros</option>
          <option value="partial">Partielles</option>
          <option value="matched">Complètes</option>
          <option value="spam">Spam</option>
        </select>
        <button className="btn btn-ink btn-small" onClick={() => post('/admin/requests/rematch', {})}>
          Relancer la mise en relation
        </button>
      </div>
      {error && <p className="notice notice-error">{error}</p>}
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Date</th>
            <th>Secteur</th>
            <th>Demande</th>
            <th>Contact</th>
            <th>Pros</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {(data?.requests ?? []).map((r) => (
            <tr key={r.id}>
              <td>{date(r.createdAt)}</td>
              <td>
                {sectorName(r.sector)}
                <br />
                <span className="muted">
                  {regionName(r.region)} {r.postalCode}
                </span>
              </td>
              <td>
                <strong>{r.title}</strong>
                {r.source === 'tender' && (
                  <>
                    {' '}
                    <a href={r.sourceUrl} target="_blank" rel="noreferrer">
                      (marché public)
                    </a>
                  </>
                )}
              </td>
              <td>
                {r.name}
                <br />
                <span className="muted">{r.email || '—'}</span>
              </td>
              <td>
                <span className={styles.pill} data-status={r.status}>
                  {r.matchedCount}/3
                </span>{' '}
                {r.matches.map((m) => m.company).join(', ')}
              </td>
              <td>
                <button className="btn btn-ghost btn-small" onClick={() => post('/admin/requests/spam', { id: r.id, spam: r.status !== 'spam' })}>
                  {r.status === 'spam' ? 'Pas spam' : 'Spam'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Partners(props: PanelProps) {
  type P = { id: string; company: string; email: string; phone: string; vat: string; sectors: string[]; regions: string[]; status: string; paused: boolean; freeLeads: number; balanceCents: number; leadsReceived: number; createdAt: string }
  const { data, error, post } = useAdmin<{ partners: P[] }>(props, '/admin/partners')
  return (
    <div className={styles.stack}>
      {error && <p className="notice notice-error">{error}</p>}
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Entreprise</th>
            <th>Zones</th>
            <th>Solde</th>
            <th>Contacts</th>
            <th>Statut</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {(data?.partners ?? []).map((p) => (
            <tr key={p.id}>
              <td>
                <strong>{p.company}</strong>
                <br />
                <span className="muted">
                  {p.email} — {p.vat}
                </span>
              </td>
              <td>
                {p.sectors.map(sectorName).join(', ')}
                <br />
                <span className="muted">{p.regions.length === REGIONS.length ? 'Toute la Belgique' : p.regions.map(regionName).join(', ')}</span>
              </td>
              <td>
                {euros(p.balanceCents, 'fr')}
                {p.freeLeads > 0 && <span className="muted"> + {p.freeLeads} offerts</span>}
              </td>
              <td>{p.leadsReceived}</td>
              <td>
                <span className={styles.pill} data-status={p.status}>
                  {p.paused ? 'pause' : p.status}
                </span>
              </td>
              <td className={styles.actionsCell}>
                <button className="btn btn-ghost btn-small" onClick={() => post('/admin/partners/update', { id: p.id, freeLeads: 1 })}>
                  +1 offert
                </button>
                <button
                  className="btn btn-ghost btn-small"
                  onClick={() => window.confirm(p.status === 'banned' ? 'Réactiver ce pro ?' : 'Suspendre ce pro ? Il ne recevra plus de demandes.') && post('/admin/partners/update', { id: p.id, status: p.status === 'banned' ? 'active' : 'banned' })}
                >
                  {p.status === 'banned' ? 'Réactiver' : 'Suspendre'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Prospects(props: PanelProps) {
  type Pr = { id: string; company: string; email: string; website: string; city: string; sector: string; region: string; audience: 'pro' | 'client'; segment: string; status: string; step: number; lastSentAt: string | null; nextSendAt: string | null }
  const [status, setStatus] = useState('')
  const [audience, setAudience] = useState('')
  const { data, error, post } = useAdmin<{ prospects: Pr[] }>(props, '/admin/prospects', { status, audience })
  const [result, setResult] = useState('')
  return (
    <div className={styles.stack}>
      <div className={styles.toolbar}>
        <select className="input" value={audience} onChange={(e) => setAudience(e.target.value)} aria-label="Cible">
          <option value="">Pros et clients</option>
          <option value="pro">Pros à recruter</option>
          <option value="client">Clients (syndics, entreprises)</option>
        </select>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Statut">
          <option value="">Tous</option>
          <option value="queued">À contacter</option>
          <option value="contacted">Contactés (relance prévue)</option>
          <option value="done">Séquence terminée</option>
          <option value="converted">Devenus pros</option>
          <option value="replied">Ont répondu</option>
          <option value="unsubscribed">Désinscrits</option>
          <option value="bounced">Adresse invalide</option>
          <option value="error">Erreur d’envoi</option>
        </select>
        <button
          className="btn btn-ink btn-small"
          onClick={async () => {
            const res = await post('/admin/prospects/send-due', {})
            if (res) setResult(`${String(res.sent ?? 0)} e-mail(s) envoyé(s)${res.skipped ? ` — ${String(res.skipped)}` : ''}`)
          }}
        >
          Envoyer les e-mails dus
        </button>
        {result && <span className="muted">{result}</span>}
      </div>
      {error && <p className="notice notice-error">{error}</p>}
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Entreprise</th>
            <th>Cible</th>
            <th>Statut</th>
            <th>Dernier envoi</th>
            <th>Prochain</th>
          </tr>
        </thead>
        <tbody>
          {(data?.prospects ?? []).map((p) => (
            <tr key={p.id}>
              <td>
                <strong>{p.company}</strong>
                <br />
                <span className="muted">{p.email}</span>
              </td>
              <td>
                {p.audience === 'client' ? `Client (${p.segment})` : 'Pro'}, {sectorName(p.sector)}
                <br />
                <span className="muted">
                  {regionName(p.region)} {p.city}
                </span>
              </td>
              <td>
                <span className={styles.pill} data-status={p.status}>
                  {p.status}
                </span>
              </td>
              <td>{date(p.lastSentAt)}</td>
              <td>{date(p.nextSendAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Disputes(props: PanelProps) {
  type D = { matchId: string; company: string; request: string; reason: string; at: string }
  const { data, error, post } = useAdmin<{ disputes: D[] }>(props, '/admin/disputes')
  return (
    <div className={styles.stack}>
      <p className="muted">Les signalements sous le quota (20 % des contacts du mois) sont recrédités automatiquement. Seuls ceux au-delà arrivent ici.</p>
      {error && <p className="notice notice-error">{error}</p>}
      {data?.disputes.length === 0 && <p className="muted">Aucun litige en attente.</p>}
      <table className={styles.table}>
        <tbody>
          {(data?.disputes ?? []).map((d) => (
            <tr key={d.matchId}>
              <td>{date(d.at)}</td>
              <td>
                <strong>{d.company}</strong>
              </td>
              <td>{d.request}</td>
              <td>{d.reason}</td>
              <td className={styles.actionsCell}>
                <button className="btn btn-ink btn-small" onClick={() => post('/admin/disputes/decide', { matchId: d.matchId, refund: true })}>
                  Recréditer
                </button>
                <button className="btn btn-ghost btn-small" onClick={() => post('/admin/disputes/decide', { matchId: d.matchId, refund: false })}>
                  Refuser
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Keys(props: PanelProps) {
  type K = { id: string; label: string; prefix: string; createdAt: string; lastUsedAt: string | null }
  const { data, error, post } = useAdmin<{ keys: K[] }>(props, '/admin/keys')
  const [created, setCreated] = useState('')
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const label = String(new FormData(event.currentTarget).get('label') ?? '')
    const res = await post('/admin/keys/create', { label })
    if (res && typeof res.key === 'string') setCreated(res.key)
  }
  return (
    <div className={styles.stack}>
      <p className="muted">Une clé par automatisation (GitHub Action, agent de prospection, veille des marchés publics). Elle ne donne pas accès à l’argent ni aux clés.</p>
      <form className={styles.toolbar} onSubmit={create}>
        <input name="label" className="input" placeholder="Nom (ex. agent-prospection)" required maxLength={60} />
        <button className="btn btn-ink btn-small">Créer une clé</button>
      </form>
      {created && (
        <p className="notice notice-ok">
          Copie-la maintenant, elle ne sera plus affichée : <code className={styles.code}>{created}</code>
        </p>
      )}
      {error && <p className="notice notice-error">{error}</p>}
      <table className={styles.table}>
        <tbody>
          {(data?.keys ?? []).map((k) => (
            <tr key={k.id}>
              <td>
                <strong>{k.label}</strong>
              </td>
              <td>
                <code>{k.prefix}…</code>
              </td>
              <td>Utilisée : {date(k.lastUsedAt)}</td>
              <td>
                <button className="btn btn-ghost btn-small" onClick={() => window.confirm('Révoquer cette clé ?') && post('/admin/keys/revoke', { id: k.id })}>
                  Révoquer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
