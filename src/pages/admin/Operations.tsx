import { useEffect, useState } from 'react'
import { apiGet } from '../../lib/api'
import { COUNTRIES, SECTORS, euros } from '../../data/sectors'
import styles from '../AdminPage.module.css'
import { PARTNER_STATUS, PROSPECT_STATUS, date, regionName, sectorName, splitLabel, useAdmin, zoneLabel, type PanelProps } from './lib'

// The day-to-day screens: requests, pros (the only place a balance is touched by hand), prospection queue, disputes.

const REQUEST_STATUSES: [string, string][] = [
  ['', 'Toutes'],
  ['open', 'À pourvoir'],
  ['waiting', 'En attente de pros'],
  ['partial', 'Partielles'],
  ['matched', 'Complètes'],
  ['won', 'Devis accepté'],
  ['spam', 'Spam'],
]

export function Requests(props: PanelProps) {
  type Req = { id: string; source: string; sector: string; title: string; description: string; region: string; postalCode: string; name: string; organisation: string; email: string; phone: string; status: string; matchedCount: number; matches: { company: string }[]; createdAt: string; sourceUrl: string; deadline: string }
  type Page = { requests: Req[]; total: number; tenders: number; counts: Record<string, number>; page: number; pageSize: number }
  const [status, setStatus] = useState(props.preset.status ?? '')
  const [source, setSource] = useState(props.preset.source ?? '')
  const [country, setCountry] = useState(props.preset.country ?? '')
  const [sector, setSector] = useState(props.preset.sector ?? '')
  const [typed, setTyped] = useState('')
  const [q, setQ] = useState('')
  // The search waits for a pause in typing: one call, not one per letter.
  useEffect(() => {
    const t = setTimeout(() => setQ(typed.trim()), 300)
    return () => clearTimeout(t)
  }, [typed])
  const query = { status, source, country, sector, q }
  const { data, error, post } = useAdmin<Page>(props, '/admin/requests', query)
  // Pages after the first, loaded on demand; cleared whenever the filters change.
  const [more, setMore] = useState<Req[]>([])
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(false)
  const key = JSON.stringify(query)
  useEffect(() => {
    setMore([])
    setPage(0)
  }, [key])
  const list = [...(data?.requests ?? []), ...more]
  const total = data?.total ?? 0

  async function loadMore() {
    setLoading(true)
    try {
      const next = await apiGet<Page>('/admin/requests', { ...query, page: String(page + 1) }, props.adminKey)
      setMore((m) => [...m, ...next.requests])
      setPage(page + 1)
    } finally {
      setLoading(false)
    }
  }

  async function toggleSpam(r: Req) {
    const spam = r.status !== 'spam'
    await post('/admin/requests/spam', { id: r.id, spam })
    setMore((m) => m.map((x) => (x.id === r.id ? { ...x, status: spam ? 'spam' : x.status === 'spam' ? 'waiting' : x.status } : x)))
  }

  return (
    <div className={styles.stack}>
      <div className={styles.filters}>
        <input className={`input ${styles.search}`} type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Rechercher : nom, e-mail, code postal…" aria-label="Rechercher une demande" />
        <div className={styles.chips} role="group" aria-label="Statut">
          {REQUEST_STATUSES.map(([id, label]) => (
            <button key={id || 'all'} aria-pressed={status === id} onClick={() => setStatus(id)}>
              {label}
              {data && <span>{data.counts[id || 'all'] ?? 0}</span>}
            </button>
          ))}
        </div>
        <div className={styles.toolbar}>
          <select className="input" value={source} onChange={(e) => setSource(e.target.value)} aria-label="Origine">
            <option value="">Clients et marchés publics</option>
            <option value="client">Clients seulement</option>
            <option value="tender">Marchés publics seulement</option>
          </select>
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
          <select className="input" value={sector} onChange={(e) => setSector(e.target.value)} aria-label="Secteur">
            <option value="">Tous les secteurs</option>
            {SECTORS.map((x) => (
              <option key={x.slug} value={x.slug}>
                {sectorName(x.slug)}
              </option>
            ))}
          </select>
          <button className="btn btn-ghost btn-small" onClick={() => post('/admin/requests/rematch', {})}>
            Relancer la mise en relation
          </button>
        </div>
      </div>
      {error && <p className="notice notice-error">{error}</p>}
      <p className="muted" aria-live="polite">
        {data ? `${splitLabel(source === 'tender' ? null : total - data.tenders, source === 'client' ? null : data.tenders)}${list.length < total ? ` · ${list.length} affichées` : ''}` : 'Chargement…'}
        {status === 'open' && ' — ce qu’un pro inscrit aujourd’hui trouverait : sans les marchés clos, les doublons ni les demandes de plus de 9 jours. Les mêmes chiffres que l’e-mail d’appels.'}
      </p>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Demande</th>
            <th>Date</th>
            <th>Secteur</th>
            <th>Contact</th>
            <th>Pros</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.id}>
              <td className={styles.cardTitle}>
                <strong>{r.title}</strong>
                {r.source === 'tender' && (
                  <>
                    {' '}
                    <a href={r.sourceUrl} target="_blank" rel="noreferrer">
                      (marché public)
                    </a>
                  </>
                )}
                {r.source === 'tender' && r.deadline && <span className="muted"> · date limite {r.deadline}</span>}
                {r.description && <span className={styles.clamp}>{r.description}</span>}
              </td>
              <td>{date(r.createdAt)}</td>
              <td>
                {sectorName(r.sector)}
                <br />
                <span className="muted">
                  {regionName(r.region)} {r.postalCode}
                </span>
              </td>
              <td>
                {r.email ? (
                  <button className={styles.linkButton} onClick={() => props.openContact(r.email)}>
                    {r.organisation || r.name || r.email}
                  </button>
                ) : (
                  r.organisation || r.name
                )}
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
                <button className="btn btn-ghost btn-small" onClick={() => toggleSpam(r)}>
                  {r.status === 'spam' ? 'Pas spam' : 'Spam'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {data && list.length === 0 && <p className="muted">Aucune demande avec ces filtres.</p>}
      {list.length < total && (
        <button className="btn btn-ghost" onClick={loadMore} disabled={loading}>
          {loading ? 'Chargement…' : `Voir les ${Math.min(data?.pageSize ?? 50, total - list.length)} suivantes`}
        </button>
      )}
    </div>
  )
}

/** What VIES, the European register of VAT numbers, said about a pro's company number. */
const VIES = {
  valid: { label: 'VIES ✓', tone: 'leaf', hint: 'Numéro connu de VIES.' },
  manual: { label: 'TVA vérifiée à la main', tone: 'leaf', hint: 'Numéro inconnu de VIES, vérifié par toi.' },
  outside: { label: 'hors UE', tone: 'pollen', hint: 'Pays hors Union européenne : seul le format du numéro est vérifié (pas de VIES). À contrôler dans le registre du pays.' },
  unlisted: { label: 'hors VIES', tone: 'pollen', hint: 'Numéro d’entreprise belge valable, mais absent de VIES (pas d’opérations intracommunautaires).' },
  unknown: { label: 'VIES à revérifier', tone: 'pollen', hint: 'VIES ne répondait pas à l’inscription : la vérification est refaite chaque jour ouvrable.' },
  invalid: { label: 'TVA introuvable', tone: 'bloom', hint: 'VIES ne connaît pas ce numéro : ce pro ne reçoit pas de demandes.' },
} as const

export function Partners(props: PanelProps) {
  type P = { id: string; company: string; email: string; phone: string; vat: string; vatCheck: { state: 'valid' | 'unlisted' | 'outside' | 'unknown' | 'invalid' | 'manual'; name: string } | null; sectors: string[]; regions: string[]; status: string; paused: boolean; freeLeads: number; balanceCents: number; leadsReceived: number; testPack: boolean; createdAt: string }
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
                <button className={styles.linkButton} onClick={() => props.openContact(p.email)}>
                  {p.company}
                </button>
                <br />
                <span className="muted">
                  {p.email} — {p.vat}
                </span>{' '}
                {p.vatCheck && (
                  <span className={styles.pill} data-tone={VIES[p.vatCheck.state].tone} title={p.vatCheck.name ? `Inscrit dans VIES sous le nom : ${p.vatCheck.name}` : VIES[p.vatCheck.state].hint}>
                    {VIES[p.vatCheck.state].label}
                  </span>
                )}
              </td>
              <td>
                {p.sectors.map(sectorName).join(', ')}
                <br />
                <span className="muted">{zoneLabel(p.regions)}</span>
              </td>
              <td>
                {euros(p.balanceCents, 'fr')}
                {p.freeLeads > 0 && <span className="muted"> + {p.freeLeads} offerts</span>}
              </td>
              <td>{p.leadsReceived}</td>
              <td>
                <span className={styles.pill} data-status={p.status}>
                  {p.paused ? 'en pause' : (PARTNER_STATUS[p.status] ?? p.status)}
                </span>
              </td>
              <td className={styles.actionsCell}>
                {p.vatCheck?.state === 'invalid' && (
                  <button
                    className="btn btn-ghost btn-small"
                    onClick={() => window.confirm(`VIES ne connaît pas le numéro ${p.vat}. Confirmer que tu l’as vérifié toi-même ? Ce pro recevra de nouveau des demandes.`) && post('/admin/partners/update', { id: p.id, vatOk: true })}
                  >
                    TVA vérifiée
                  </button>
                )}
                <button className="btn btn-ghost btn-small" onClick={() => post('/admin/partners/update', { id: p.id, freeLeads: 1 })}>
                  +1 offert
                </button>
                <button
                  className="btn btn-ghost btn-small"
                  onClick={() => {
                    const answer = window.prompt(`Créditer combien d’euros sur le solde de ${p.company} ? (ex. 500 ; négatif pour retirer)`)
                    const eurosAsked = answer ? Number(answer.replace(',', '.')) : NaN
                    if (Number.isFinite(eurosAsked) && eurosAsked !== 0 && window.confirm(`${eurosAsked > 0 ? 'Ajouter' : 'Retirer'} ${Math.abs(eurosAsked)} € ${eurosAsked > 0 ? 'au' : 'du'} solde de ${p.company} ? C’est noté dans le journal comme un ajustement, sans paiement.`)) post('/admin/partners/update', { id: p.id, creditCents: Math.round(eurosAsked * 100) })
                  }}
                >
                  Créditer…
                </button>
                <button className="btn btn-ghost btn-small" title="Affiche une recharge de 1 € dans l’espace de ce pro, pour tester le vrai paiement" onClick={() => post('/admin/partners/update', { id: p.id, testPack: !p.testPack })}>
                  {p.testPack ? 'Retirer la recharge test' : 'Recharge test 1 €'}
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

export function Prospects(props: PanelProps) {
  type Pr = { id: string; company: string; email: string; website: string; city: string; sector: string; region: string; audience: 'pro' | 'client'; segment: string; status: string; step: number; lastSentAt: string | null; nextSendAt: string | null }
  const [status, setStatus] = useState(props.preset.status ?? '')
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
          <option value="converted">Convertis</option>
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
                <button className={styles.linkButton} onClick={() => props.openContact(p.email)}>
                  {p.company}
                </button>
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
                  {PROSPECT_STATUS[p.status] ?? p.status}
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

export function Disputes(props: PanelProps) {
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
