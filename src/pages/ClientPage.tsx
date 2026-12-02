import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Composer, Messages, QuoteCard, type ThreadLabels } from '../components/thread/Thread'
import { formatWhen, type Quote, type ThreadMessage } from '../components/thread/types'
import { REGIONS, findSector } from '../data/sectors'
import { ApiError, apiGet, apiPost, errorText } from '../lib/api'
import { useI18n } from '../i18n/useI18n'
import { useSeo } from '../lib/seo'
import form from './FormPage.module.css'
import styles from './ClientPage.module.css'

interface Pro {
  matchId: string
  company: string
  city: string
  thread: { state: 'open' | 'accepted' | 'closed'; messages: ThreadMessage[]; quote: Quote | null }
  /** Only for the pro whose quote was accepted. */
  contact: { company: string; contactName: string; phone: string; email: string; website: string; vat: string } | null
}

interface ClientData {
  request: { title: string; description: string; sector: string; region: string; postalCode: string; createdAt: string; decided: boolean; replacementsLeft: number }
  pros: Pro[]
}

/** While the page is open and visible, new messages and quotes show up without a manual reload. */
const REFRESH_MS = 45_000

/**
 * The requester's private page, reached by the link in their e-mail (no
 * account). Pros write and post their quote here; phone and e-mail stay hidden
 * on both sides until a quote is accepted.
 */
export function ClientPage() {
  const { t, tr, locale } = useI18n()
  const [params] = useSearchParams()
  const token = params.get('t') ?? ''
  const [data, setData] = useState<ClientData | null>(null)
  const [invalid, setInvalid] = useState(!token)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // One confirmation at a time: accepting a quote is final.
  const [confirming, setConfirming] = useState<string | null>(null)
  // What happened to the last « another pro instead » request, said in a sentence.
  const [notice, setNotice] = useState('')

  useSeo({ title: t.seo.client.title, description: t.seo.client.description, path: '/ma-demande', noindex: true })

  const fail = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && (err.code === 'invalid_link' || err.code === 'link_expired')) setInvalid(true)
      else setError(errorText(err, t.errors, t.common.genericError))
    },
    [t],
  )

  const load = useCallback(() => {
    if (!token) return
    apiGet<ClientData>('/client/request', { t: token })
      .then((res) => {
        setData(res)
        setError('')
      })
      .catch(fail)
  }, [token, fail])

  useEffect(load, [load])

  useEffect(() => {
    const timer = window.setInterval(() => document.visibilityState === 'visible' && load(), REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [load])

  async function post(path: string, body: object) {
    setBusy(true)
    setError('')
    try {
      await apiPost(path, { t: token, ...body })
      load()
      return true
    } catch (err) {
      fail(err)
      // Someone else may have moved first (quote replaced, thread closed): show the current state.
      load()
      return false
    } finally {
      setBusy(false)
    }
  }

  /** After declining a quote: close that conversation and let another pro take the place. */
  async function replace(matchId: string) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { replaced } = await apiPost<{ replaced: boolean }>('/client/replace', { t: token, matchId })
      setNotice(replaced ? t.clientArea.replaced : t.clientArea.replaceLater)
      load()
      return true
    } catch (err) {
      fail(err)
      load()
      return false
    } finally {
      setBusy(false)
    }
  }

  if (invalid) {
    return (
      <div className={`wrap ${form.page}`}>
        <div className={`${form.card} ${form.narrow}`}>
          <h1 className={styles.invalidTitle}>{t.clientArea.invalidTitle}</h1>
          <p className="lead">{t.clientArea.invalidBody}</p>
          <div>
            <Link to="/contact?sujet=demande" className="btn btn-ink">
              {t.clientArea.invalidCta}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className={`wrap ${form.page}`}>
        {error ? (
          <p className="notice notice-error" role="alert">
            {error}
          </p>
        ) : (
          <p className="muted" role="status">
            {t.common.loading}
          </p>
        )}
      </div>
    )
  }

  const { request, pros } = data
  const quotes = pros.filter((p) => p.thread.quote).length
  const pending = pros.filter((p) => p.thread.state === 'open' && p.thread.quote?.status === 'pending').length
  // Four moments, ticked as they happen; the sentence under them says what is expected of the client now.
  // Pros the client is still talking to: one swapped for another no longer counts.
  const talking = pros.filter((p) => p.thread.state !== 'closed').length
  const reached = [true, pros.length > 0, quotes > 0, request.decided]
  const counts = ['', pros.length ? `${Math.min(3, request.decided ? pros.length : talking)}/3` : '', quotes ? String(quotes) : '', '']
  const current = reached.lastIndexOf(true)
  const now = request.decided ? t.clientArea.nowDecided : pending > 0 ? t.clientArea.nowQuotes(pending) : talking > 0 ? t.clientArea.nowWaiting(talking) : t.clientArea.nowSearching
  const sector = findSector(request.sector)
  const region = REGIONS.find((r) => r.slug === request.region)

  return (
    <div className={`wrap ${form.page}`}>
     <div className={styles.page}>
      <header className={styles.head}>
        <h1>{t.clientArea.title}</h1>
        <p className="lead">{t.clientArea.lead}</p>
      </header>

      <section className={styles.recap} aria-label={request.title}>
        <p className={styles.recapMeta}>
          {[sector ? tr(sector.short) : request.sector, `${region ? tr(region.name) : request.region}${request.postalCode ? ` ${request.postalCode}` : ''}`, formatWhen(request.createdAt, locale)].join(' · ')}
        </p>
        <h2>{request.title}</h2>
        {request.description !== request.title && <p className={styles.recapText}>{request.description}</p>}
      </section>

      <section className={styles.journey} aria-label={t.clientArea.journeyLabel}>
        <ol className={styles.track}>
          {t.clientArea.journey.map((label, i) => (
            <li key={label} className={styles.stage} data-done={reached[i]} aria-current={i === current ? 'step' : undefined}>
              <span className={styles.mark} aria-hidden="true">
                {reached[i] ? '✓' : i + 1}
              </span>
              <span>
                {label}
                {counts[i] && <strong> {counts[i]}</strong>}
              </span>
            </li>
          ))}
        </ol>
        <div className={styles.now} role="status">
          <strong>{t.clientArea.nowTitle}</strong>
          <p>{now}</p>
        </div>
      </section>

      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="notice notice-ok" role="status">
          {notice}
        </p>
      )}
      {request.decided && <p className="notice notice-ok">{t.clientArea.decidedNote}</p>}

      {pros.length === 0 ? null : (
        <section className={styles.pros} aria-labelledby="client-pros">
          <h2 id="client-pros">{t.clientArea.prosTitle}</h2>
          {pros.map((pro) => (
            <ProBlock
              key={pro.matchId}
              pro={pro}
              busy={busy}
              confirming={confirming === pro.matchId}
              onConfirm={(open) => setConfirming(open ? pro.matchId : null)}
              onMessage={(text) => post('/client/messages', { matchId: pro.matchId, text })}
              onDecide={async (accept) => {
                const ok = await post('/client/quote', { matchId: pro.matchId, accept })
                setConfirming(null)
                return ok
              }}
              onReplace={request.replacementsLeft > 0 && !request.decided ? () => replace(pro.matchId) : undefined}
            />
          ))}
        </section>
      )}
     </div>
    </div>
  )
}

interface ProBlockProps {
  pro: Pro
  busy: boolean
  confirming: boolean
  onConfirm: (open: boolean) => void
  onMessage: (text: string) => Promise<boolean>
  onDecide: (accept: boolean) => Promise<boolean>
  /** Set while the client may still swap this pro for another one (after declining their quote). */
  onReplace?: () => Promise<boolean>
}

function ProBlock({ pro, busy, confirming, onConfirm, onMessage, onDecide, onReplace }: ProBlockProps) {
  const { t } = useI18n()
  const [replacing, setReplacing] = useState(false)
  const c = t.clientArea
  const { thread, contact } = pro
  const quote = thread.quote
  const open = thread.state === 'open'
  const labels: ThreadLabels = { mine: c.you, theirs: pro.company, quote: c.quoteLabel, exclVat: c.exclVat, system: c.system, maskedHint: c.maskedHint, empty: c.noMessages }
  const site = contact?.website ? (/^https?:\/\//i.test(contact.website) ? contact.website : `https://${contact.website}`) : ''

  return (
    <article className={styles.pro} data-state={thread.state}>
      <div className={styles.proHead}>
        <h3>{pro.company}</h3>
        {pro.city && <span className="muted">{pro.city}</span>}
        {thread.state !== 'open' && (
          <span className={styles.state} data-state={thread.state}>
            {c.states[thread.state]}
          </span>
        )}
      </div>

      {contact && (
        <div className={styles.contact}>
          <h4>{c.contactTitle(contact.company || pro.company)}</h4>
          <dl>
            {contact.contactName && (
              <>
                <dt>{c.contactName}</dt>
                <dd>{contact.contactName}</dd>
              </>
            )}
            {contact.phone && (
              <>
                <dt>{c.phone}</dt>
                <dd>
                  <a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>{contact.phone}</a>
                </dd>
              </>
            )}
            {contact.email && (
              <>
                <dt>{c.email}</dt>
                <dd>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </dd>
              </>
            )}
            {site && (
              <>
                <dt>{c.website}</dt>
                <dd>
                  <a href={site} target="_blank" rel="noreferrer">
                    {contact.website}
                  </a>
                </dd>
              </>
            )}
            {contact.vat && (
              <>
                <dt>{c.vat}</dt>
                <dd>{contact.vat}</dd>
              </>
            )}
          </dl>
        </div>
      )}

      <Messages messages={thread.messages} me="client" labels={labels} />

      {quote && (
        <QuoteCard quote={quote} title={c.quoteLabel} exclVat={c.exclVat} status={c.quoteStatus[quote.status]}>
          {open &&
            quote.status === 'pending' &&
            (confirming ? (
              <div className={styles.confirm} role="group" aria-label={c.confirmTitle}>
                <p className={styles.confirmTitle}>{c.confirmTitle}</p>
                <p>{c.confirmBody(pro.company)}</p>
                <div className={styles.actions}>
                  <button type="button" className="btn btn-pollen" disabled={busy} onClick={() => onDecide(true)}>
                    {c.confirmYes}
                  </button>
                  <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => onConfirm(false)}>
                    {c.confirmNo}
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.actions}>
                <button type="button" className="btn btn-ink btn-small" disabled={busy} onClick={() => onConfirm(true)}>
                  {c.accept}
                </button>
                <button type="button" className="btn btn-ghost btn-small" disabled={busy} onClick={() => onDecide(false)}>
                  {c.decline}
                </button>
              </div>
            ))}
          {/* Quote declined: the pro may send a better one, or the client can ask for someone else. */}
          {open &&
            quote.status === 'declined' &&
            onReplace &&
            (replacing ? (
              <div className={styles.confirm} role="group" aria-label={c.replaceCta}>
                <p>{c.replaceHint(pro.company)}</p>
                <div className={styles.actions}>
                  <button type="button" className="btn btn-ink btn-small" disabled={busy} onClick={() => onReplace().then(() => setReplacing(false))}>
                    {c.replaceYes}
                  </button>
                  <button type="button" className="btn btn-ghost btn-small" disabled={busy} onClick={() => setReplacing(false)}>
                    {c.replaceNo}
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.actions}>
                <button type="button" className="btn btn-ghost btn-small" disabled={busy} onClick={() => setReplacing(true)}>
                  {c.replaceCta}
                </button>
              </div>
            ))}
        </QuoteCard>
      )}

      {open && <Composer label={c.messageLabel} placeholder={c.messagePlaceholder} send={c.send} disabled={busy} onSend={onMessage} suggestions={c.suggestions} suggestLabel={c.suggestLabel} />}
    </article>
  )
}
