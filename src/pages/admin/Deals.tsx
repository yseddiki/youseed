import { useState } from 'react'
import { apiGet } from '../../lib/api'
import { euros } from '../../data/sectors'
import styles from '../AdminPage.module.css'
import { date, day, errorLabel, regionName, sectorName, useAdmin, type PanelProps } from './lib'

interface Deal {
  matchId: string
  company: string
  partnerEmail: string
  title: string
  clientEmail: string
  sector: string
  region: string
  quote: { amountCents: number; description: string; status: string; at: string } | null
  deal: { amountCents: number; commissionCents: number; commissionStatus: string; commissionDueAt: string; acceptedAt: string } | null
  /** Phone numbers, e-mail addresses or links the server hid in this conversation. */
  maskedCount: number
  review: { rating: number; text: string; publishOk: boolean; featured: boolean } | null
  at: string
}

interface Message {
  id: string
  from: 'pro' | 'client' | 'system'
  kind: string
  text: string
  amountCents?: number
  masked: boolean
  at: string
}

const QUOTE: Record<string, string> = { pending: 'en attente', accepted: 'accepté', declined: 'décliné' }
const COMMISSION: Record<string, [string, string | undefined]> = { due: ['à encaisser', 'pollen'], paid: ['payée', 'leaf'], waived: ['annulée', undefined] }
const SYSTEM: Record<string, string> = { accepted: 'Le client a accepté ce devis.', declined: 'Le client a décliné le devis.', closed: 'Le client a choisi un autre professionnel.' }
const FROM: Record<string, string> = { pro: 'Pro', client: 'Client', system: 'YouSeed' }

/**
 * Quotes and deals. Pro and client never see each other's phone or e-mail
 * before a quote is accepted here: that acceptance is what the commission is
 * charged on. « Masqués » counts the contact details the server hid in the
 * conversation — a high number means someone is trying to go around.
 */
export function Deals(props: PanelProps) {
  const { data, error, post } = useAdmin<{ deals: Deal[] }>(props, '/admin/deals')
  const [open, setOpen] = useState<string | null>(null)
  const [thread, setThread] = useState<Message[] | null>(null)
  const [threadError, setThreadError] = useState('')

  function toggle(matchId: string) {
    setThread(null)
    setThreadError('')
    if (open === matchId) return setOpen(null)
    setOpen(matchId)
    apiGet<{ messages: Message[] }>('/admin/thread', { matchId }, props.adminKey)
      .then((res) => setThread(res.messages))
      .catch((err) => setThreadError(errorLabel(err)))
  }

  // Only a mark of 4 or 5 whose client agreed to publication can go on the home page (threads.adminFeatureReview).
  const feature = (deal: Deal, featured: boolean) => void post('/admin/reviews/feature', { matchId: deal.matchId, featured })

  const settle = (deal: Deal, action: 'waive' | 'paid') => {
    const amount = euros(deal.deal?.commissionCents ?? 0, 'fr')
    const question = action === 'waive' ? `Annuler la commission de ${amount} ? À faire seulement si le chantier ne s’est pas fait.` : `Marquer la commission de ${amount} comme payée hors Stripe (virement) ?`
    if (window.confirm(question)) void post('/admin/deals/update', { matchId: deal.matchId, action })
  }

  return (
    <div className={styles.stack}>
      <p className="muted">Les devis envoyés sur YouSeed et ceux que les clients ont acceptés. Les coordonnées ne s’échangent qu’à l’acceptation : c’est elle qui déclenche la commission. « Mettre en avant » publie un avis (4 ou 5 sur 5, client d’accord) sur la page d’accueil, sans nom ; la note continue de compter dans la moyenne du pro.</p>
      {error && <p className="notice notice-error">{error}</p>}
      {data?.deals.length === 0 && <p className="muted">Aucun devis pour l’instant.</p>}
      {data && data.deals.length > 0 && (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Demande</th>
              <th>Pro</th>
              <th>Devis</th>
              <th>Commission</th>
              <th>Masqués</th>
              <th>Avis</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.deals.map((d) => (
              <DealRows key={d.matchId} deal={d} open={open === d.matchId} thread={open === d.matchId ? thread : null} threadError={open === d.matchId ? threadError : ''} toggle={() => toggle(d.matchId)} settle={settle} feature={feature} openContact={props.openContact} />
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

interface RowProps {
  deal: Deal
  open: boolean
  thread: Message[] | null
  threadError: string
  toggle: () => void
  settle: (deal: Deal, action: 'waive' | 'paid') => void
  feature: (deal: Deal, featured: boolean) => void
  openContact: (email: string) => void
}

function DealRows({ deal: d, open, thread, threadError, toggle, settle, feature, openContact }: RowProps) {
  const commission = d.deal ? COMMISSION[d.deal.commissionStatus] : undefined
  return (
    <>
      <tr>
        <td>
          <button className={styles.linkButton} onClick={() => openContact(d.clientEmail)}>
            {d.title}
          </button>
          <br />
          <span className="muted">
            {sectorName(d.sector)} — {regionName(d.region)} — {date(d.at)}
          </span>
        </td>
        <td>
          <button className={styles.linkButton} onClick={() => openContact(d.partnerEmail)}>
            {d.company}
          </button>
        </td>
        <td>
          {d.quote ? (
            <>
              {euros(d.quote.amountCents, 'fr')}
              <br />
              <span className="muted" style={{ whiteSpace: 'nowrap' }}>
                {QUOTE[d.quote.status] ?? d.quote.status}
              </span>
            </>
          ) : (
            '—'
          )}
        </td>
        <td>
          {d.deal && commission ? (
            <>
              {euros(d.deal.commissionCents, 'fr')}{' '}
              <span className={styles.pill} data-tone={commission[1]}>
                {commission[0]}
              </span>
              {d.deal.commissionStatus === 'due' && (
                <>
                  <br />
                  <span className="muted">avant le {day(d.deal.commissionDueAt)}</span>
                </>
              )}
            </>
          ) : (
            '—'
          )}
        </td>
        <td>{d.maskedCount > 0 ? <span className={styles.pill} data-tone={d.maskedCount > 2 ? 'bloom' : undefined}>{d.maskedCount}</span> : '—'}</td>
        <td>
          {d.review ? (
            <>
              {d.review.rating}/5{' '}
              {d.review.featured && (
                <span className={styles.pill} data-tone="leaf">
                  en avant
                </span>
              )}
              {d.review.text && (
                <>
                  <br />
                  <span className="muted">« {d.review.text} »{d.review.publishOk ? '' : ' (privé)'}</span>
                </>
              )}
            </>
          ) : (
            '—'
          )}
        </td>
        <td className={styles.actionsCell}>
          <button className="btn btn-ghost btn-small" aria-expanded={open} onClick={toggle}>
            {open ? 'Fermer' : 'Lire'}
          </button>
          {d.review?.featured ? (
            <button className="btn btn-ghost btn-small" onClick={() => feature(d, false)}>
              Retirer
            </button>
          ) : (
            d.review?.publishOk &&
            d.review.rating >= 4 && (
              <button className="btn btn-ghost btn-small" onClick={() => feature(d, true)}>
                Mettre en avant
              </button>
            )
          )}
          {d.deal?.commissionStatus === 'due' && (
            <>
              <button className="btn btn-ghost btn-small" onClick={() => settle(d, 'paid')}>
                Payée
              </button>
              <button className="btn btn-ghost btn-small" onClick={() => settle(d, 'waive')}>
                Annuler
              </button>
            </>
          )}
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={7}>
            {threadError && <p className="notice notice-error">{threadError}</p>}
            {!thread && !threadError && <p className="muted">Chargement…</p>}
            {thread && thread.length === 0 && <p className="muted">Aucun message.</p>}
            {thread && thread.length > 0 && (
              <ol className={styles.timeline}>
                {thread.map((m) => (
                  <li key={m.id} className={styles.event} data-type={m.from === 'client' ? 'inbound' : m.from === 'pro' ? 'email' : 'won'}>
                    <div className={styles.eventHead}>
                      <strong>
                        {FROM[m.from]}
                        {m.kind === 'quote' && m.amountCents !== undefined && ` — devis de ${euros(m.amountCents, 'fr')} HTVA`}
                      </strong>
                      {m.masked && (
                        <span className={styles.pill} data-tone="bloom">
                          coordonnées masquées
                        </span>
                      )}
                    </div>
                    <p className={styles.eventMeta}>{date(m.at)}</p>
                    <p className={styles.eventBody}>{m.from === 'system' ? (SYSTEM[m.kind] ?? m.kind) : m.text}</p>
                  </li>
                ))}
              </ol>
            )}
          </td>
        </tr>
      )}
    </>
  )
}
