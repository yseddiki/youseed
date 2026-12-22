import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Composer, Messages, QuoteCard, type ThreadLabels } from '../components/thread/Thread'
import { formatWhen, type Quote, type ThreadMessage } from '../components/thread/types'
import { SeedSearch } from '../components/client/SeedSearch'
import { Photos } from '../components/common/Photos'
import { INTAKE } from '../data/intake'
import { REGIONS, euros, findSector } from '../data/sectors'
import { ApiError, apiGet, apiPost, errorText } from '../lib/api'
import { forgetClient, recallClient, rememberClient } from '../lib/clientKey'
import { formalClientArea, type Dictionary } from '../i18n/dictionary'
import { useI18n } from '../i18n/useI18n'
import { useSeo } from '../lib/seo'
import form from './FormPage.module.css'
import styles from './ClientPage.module.css'

interface Pro {
  matchId: string
  company: string
  city: string
  /** The pro's company number exists (checked in VIES). */
  verified: boolean
  /** Marks given by earlier clients of this pro. */
  rating: { average: number; count: number } | null
  /** The client's own mark for the pro they chose. */
  review: { rating: number; text: string } | null
  thread: { state: 'open' | 'accepted' | 'closed'; messages: ThreadMessage[]; quote: Quote | null; visit?: 'asked' | 'accepted' | 'declined' | null }
  /** Only for the pro whose quote was accepted. */
  contact: { company: string; contactName: string; phone: string; email: string; website: string; vat: string } | null
}

interface ClientData {
  request: { title: string; description: string; photos?: string[]; sector: string; region: string; postalCode: string; createdAt: string; decided: boolean; pool?: number; dead?: boolean; analysis?: { status: 'offer' | 'pending' | 'done'; cents?: number; text?: string } | null; formal: boolean; replacementsLeft: number; search?: { express?: boolean; notified: number; called?: number; paying: boolean; paid: boolean; openUntil: string | null } }
  pros: Pro[]
  /** The same person's requests (this one included), newest first. */
  plants?: { t: string; current: boolean; title: string; sector: string; region: string; createdAt: string; pros: number; state: 'searching' | 'talking' | 'chosen' | 'dead' }[]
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
  const [params, setParams] = useSearchParams()
  const token = params.get('t') ?? ''
  // Back from the 1 € payment: the seed is planted once, with its animation.
  const planted = params.get('planted') === '1'
  const [data, setData] = useState<ClientData | null>(null)
  // No key, or one that opens nothing: the page asks for the e-mail address and sends the link (« Mes demandes »).
  const [invalid, setInvalid] = useState(false)
  // This device keeps the key: « Mes demandes » opens the page without the e-mail.
  const [kept, setKept] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // One confirmation at a time: accepting a quote is final.
  const [confirming, setConfirming] = useState<string | null>(null)
  // What happened to the last « another pro instead » request, said in a sentence.
  const [notice, setNotice] = useState('')

  useSeo({ title: t.seo.client.title, description: t.seo.client.description, path: '/ma-demande', noindex: true })

  const fail = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && (err.code === 'invalid_link' || err.code === 'link_expired')) {
        if (recallClient() === token) forgetClient()
        setInvalid(true)
      } else setError(errorText(err, t.errors, t.common.genericError))
    },
    [t],
  )

  const load = useCallback(() => {
    if (!token) return
    apiGet<ClientData>('/client/request', { t: token })
      .then((res) => {
        setData(res)
        setError('')
        // Their « account »: the key stays in this browser, so they can come back from the site's header.
        rememberClient(token)
      })
      .catch(fail)
  }, [token, fail])

  useEffect(load, [load])

  // Reached without a key (header, footer): the one kept on this device, or the e-mail form.
  useEffect(() => {
    if (token) return
    const kept = recallClient()
    if (kept) setParams({ t: kept }, { replace: true })
    else setInvalid(true)
  }, [token, setParams])

  // Just paid: the request is planted within seconds (Stripe webhook, then the list), so look again soon.
  const paying = Boolean(data?.request.search?.paying) || data?.request.analysis?.status === 'pending'
  useEffect(() => {
    const timer = window.setInterval(() => document.visibilityState === 'visible' && load(), paying ? 4000 : REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [load, paying])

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
      const said = data?.request.formal ? formalClientArea(locale, t) : t.clientArea
      setNotice(replaced ? said.replaced : said.replaceLater)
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

  if (invalid) return <ClientLogin broken={Boolean(token)} />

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
  const plants = data.plants ?? []
  // A company, a property manager or a municipality reads the same page, addressed formally.
  const c = request.formal ? formalClientArea(locale, t) : t.clientArea
  const quotes = pros.filter((p) => p.thread.quote).length
  const pending = pros.filter((p) => p.thread.state === 'open' && p.thread.quote?.status === 'pending').length
  // Four moments, ticked as they happen; the sentence under them says what is expected of the client now.
  // Pros the client is still talking to: one swapped for another no longer counts.
  const talking = pros.filter((p) => p.thread.state !== 'closed').length
  const reached = [true, pros.length > 0, quotes > 0, request.decided]
  const counts = ['', pros.length ? `${Math.min(3, request.decided ? pros.length : talking)}/3` : '', quotes ? String(quotes) : '', '']
  const current = reached.lastIndexOf(true)
  // Accepted, but the pro has not paid the commission yet: no contact details to call with.
  // A visit also shows a pro's contact details: only the chosen pro's count here.
  const exchanged = pros.some((p) => p.contact && p.thread.state === 'accepted')
  const now = request.decided ? (exchanged ? c.nowDecided : c.nowCommission) : pending > 0 ? c.nowQuotes(pending) : talking > 0 ? c.nowWaiting(talking) : c.nowSearching
  // Prices still on the table (not declined, conversation not closed), cheapest first.
  const priced = pros.filter((p) => p.thread.quote && p.thread.quote.status !== 'declined' && p.thread.state !== 'closed').sort((x, y) => x.thread.quote!.amountCents - y.thread.quote!.amountCents)
  const sector = findSector(request.sector)
  const tip = INTAKE[request.sector]?.photo
  const region = REGIONS.find((r) => r.slug === request.region)

  return (
    <div className={styles.sheet}>
    <div className={`wrap ${form.page}`}>
     <div className={styles.page}>
      <header className={styles.head}>
        <h1>{c.title}</h1>
        <p className="lead">{c.lead}</p>
      </header>

      <section className={styles.recap} aria-label={request.title}>
        <p className={styles.recapMeta}>
          {[sector ? tr(sector.short) : request.sector, `${region ? tr(region.name) : request.region}${request.postalCode ? ` ${request.postalCode}` : ''}`, formatWhen(request.createdAt, locale)].join(' · ')}
        </p>
        <h2>{request.title}</h2>
        {request.description !== request.title && <p className={styles.recapText}>{request.description}</p>}
        {/* Photos of the job: a pro can give a price without coming over. */}
        {!request.dead && (
          <Photos
            ids={request.photos ?? []}
            load={async (id) => (await apiGet<{ data: string }>('/client/photo', { t: token, id })).data}
            onAdd={request.decided ? undefined : async (data) => void (await post('/client/photo', { data }))}
            onRemove={request.decided ? undefined : async (id) => void (await post('/client/photo/remove', { id }))}
            labels={{ title: c.photosTitle, hint: request.decided ? undefined : [c.photosHint, tip ? `${c.photosShow} ${tr(tip)}` : ''].filter(Boolean).join(' '), add: c.photosAdd, remove: c.photosRemove, photo: c.photoN, failed: c.photosFailed }}
          />
        )}
      </section>

      {/* Beside the conversation on a wide screen (sticky), above it on a phone: where things stand, the map, the prices. */}
      <aside className={styles.aside}>
      <section className={styles.journey} aria-label={c.journeyLabel}>
        <ol className={styles.track}>
          {c.journey.map((label, i) => (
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
          <strong>{c.nowTitle}</strong>
          <p>{now}</p>
        </div>
      </section>

      {/* The client's map: the seed in their zone and a root to each pro, whatever the stage. */}
      {!request.dead && (
        <section className={styles.search} aria-live="polite">
          {planted && <h2 className={styles.plantedTitle}>{c.plantedTitle}</h2>}
          <SeedSearch
            notified={request.search?.notified ?? 0}
            pros={pros.map((p) => ({
              name: p.company,
              tone: p.thread.state === 'accepted' ? 'accepted' : p.thread.state === 'closed' || p.thread.quote?.status === 'declined' ? 'out' : p.thread.quote ? 'quoted' : 'talking',
              price: p.thread.quote ? euros(p.thread.quote.amountCents, locale) : undefined,
            }))}
            zone={region ? tr(region.name) : request.region}
            animate={planted && !request.search?.paying}
            searching={!request.decided && talking < (request.pool ?? 3)}
            label={c.seedLabel(region ? tr(region.name) : request.region)}
          />
          {!request.decided && talking < (request.pool ?? 3) && <p>{request.search?.paying ? c.paying : c.seen(request.search?.notified ?? 0)}</p>}
          {!request.decided && !request.search?.paying && (request.search?.called ?? 0) > 0 && <p>{c.called(request.search?.called ?? 0)}</p>}
        </section>
      )}

      {/* Every price on the table, cheapest first. */}
      {priced.length > 1 && (
        <section className={styles.prices} aria-labelledby="client-prices">
          <h2 id="client-prices">{c.pricesTitle}</h2>
          <ul>
            {priced.map((p, i) => (
              <li key={p.matchId}>
                <span className={styles.priceName}>
                  {p.company}
                  {i === 0 && <em>{c.cheapest}</em>}
                </span>
                <strong>{euros(p.thread.quote!.amountCents, locale)}</strong>
                <a href={`#pro-${p.matchId}`}>{c.seePro}</a>
              </li>
            ))}
          </ul>
        </section>
      )}

      </aside>

      {request.dead && (
        <section className="notice">
          <p>{c.dead}</p>
          <Link to={`/demande?s=${request.sector}`} className="btn btn-pollen">
            {c.deadCta}
          </Link>
        </section>
      )}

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
      {request.decided && exchanged && <p className="notice notice-ok">{c.decidedNote}</p>}

      {pros.length === 0 ? null : (
        <section className={styles.pros} aria-labelledby="client-pros">
          <h2 id="client-pros">{c.prosTitle}</h2>
          <p className="muted">{c.rankNote}</p>
          {pros.map((pro) => (
            <ProBlock
              key={pro.matchId}
              pro={pro}
              c={c}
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
              onVisit={(accept) => post('/client/visit', { matchId: pro.matchId, accept })}
              onReview={(rating, text, paidAmount, publish) => post('/client/review', { matchId: pro.matchId, rating, text, publish, ...(paidAmount ? { paidAmount } : {}) })}
            />
          ))}
        </section>
      )}

      {request.analysis && <Analysis analysis={request.analysis} formalVoice={request.formal} token={token} />}

      {/* « Mes plantes »: every request of this person, and a way to plant another. */}
      <section className={styles.plants} aria-labelledby="client-plants">
        <h2 id="client-plants">{c.plantsTitle}</h2>
        <ul>
          {plants.map((plant) => (
            <li key={plant.t} data-current={plant.current || undefined}>
              <span className={styles.plantTitle}>
                {plant.current ? plant.title : <Link to={`/ma-demande?t=${encodeURIComponent(plant.t)}`}>{plant.title}</Link>}
                <small className="muted">
                  {tr(findSector(plant.sector)?.short ?? { fr: plant.sector, nl: plant.sector, en: plant.sector })} · {new Date(plant.createdAt).toLocaleDateString(locale, { day: 'numeric', month: 'short' })}
                </small>
              </span>
              <span className={styles.plantState} data-state={plant.state}>
                {plant.current ? c.plantHere : c.plantStates[plant.state]}
              </span>
            </li>
          ))}
        </ul>
        <Link to="/demande" className="btn btn-ink btn-small">
          {c.plantNew}
        </Link>
        {kept && (
          <p className={styles.device}>
            <span className="muted">{c.deviceNote}</span>{' '}
            <button
              type="button"
              className={styles.deviceForget}
              onClick={() => {
                forgetClient()
                setKept(false)
              }}
            >
              {c.deviceForget}
            </button>
          </p>
        )}
      </section>
     </div>
    </div>
    </div>
  )
}

interface ProBlockProps {
  pro: Pro
  /** The page's texts, in the voice this client is addressed in. */
  c: Dictionary['clientArea']
  busy: boolean
  confirming: boolean
  onConfirm: (open: boolean) => void
  onMessage: (text: string) => Promise<boolean>
  onDecide: (accept: boolean) => Promise<boolean>
  /** Set while the client may still swap this pro for another one (after declining their quote). */
  onReplace?: () => Promise<boolean>
  onVisit?: (accept: boolean) => Promise<boolean>
  onReview: (rating: number, text: string, paidAmount: number, publish: boolean) => Promise<boolean>
}

function ProBlock({ pro, c, busy, confirming, onConfirm, onMessage, onDecide, onReplace, onVisit, onReview }: ProBlockProps) {
  const { locale } = useI18n()
  const [stars, setStars] = useState(0)
  const [word, setWord] = useState('')
  // What the job cost in the end (optional, for YouSeed only).
  const [paid, setPaid] = useState('')
  // Off by default: the comment goes on the site only with the client's own tick.
  const [publish, setPublish] = useState(false)
  const [replacing, setReplacing] = useState(false)
  const { thread, contact } = pro
  const quote = thread.quote
  const open = thread.state === 'open'
  const labels: ThreadLabels = { mine: c.you, theirs: pro.company, quote: c.quoteLabel, exclVat: c.exclVat, system: c.system, maskedHint: c.maskedHint, empty: c.noMessages }
  const site = contact?.website ? (/^https?:\/\//i.test(contact.website) ? contact.website : `https://${contact.website}`) : ''

  return (
    <article className={styles.pro} data-state={thread.state} id={`pro-${pro.matchId}`}>
      <div className={styles.proHead}>
        <h3>{pro.company}</h3>
        {pro.city && <span className="muted">{pro.city}</span>}
        {pro.verified && (
          <span className={styles.verified} title={c.verifiedHint}>
            ✓ {c.verified}
          </span>
        )}
        {pro.rating && (
          <span className={styles.rating} title={c.ratingHint}>
            <span aria-hidden="true">★</span> {c.rating(pro.rating.average.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }), pro.rating.count)}
          </span>
        )}
        {thread.state !== 'open' && (
          <span className={styles.state} data-state={thread.state}>
            {c.states[thread.state]}
          </span>
        )}
      </div>

      {thread.state === 'accepted' && !contact && <p className="notice">{c.waitingContacts(pro.company)}</p>}

      {/* The pro asks to come and see before pricing: the client's yes exchanges the contact details with that pro only. */}
      {thread.state === 'open' && thread.visit === 'asked' && onVisit && (
        <div className="notice">
          <strong>{c.visitTitle(pro.company)}</strong>
          <p>{c.visitBody}</p>
          <div>
            <button type="button" className="btn btn-ink btn-small" disabled={busy} onClick={() => void onVisit(true)}>
              {c.visitYes}
            </button>{' '}
            <button type="button" className="btn btn-ghost btn-small" disabled={busy} onClick={() => void onVisit(false)}>
              {c.visitNo}
            </button>
          </div>
        </div>
      )}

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

      {/* The job is theirs: once it is done, a mark for the next clients — given once. */}
      {thread.state === 'accepted' &&
        contact &&
        (pro.review ? (
          <p className="notice notice-ok">{c.reviewDone(pro.review.rating)}</p>
        ) : (
          <form
            className={styles.review}
            onSubmit={(event) => {
              event.preventDefault()
              if (stars) void onReview(stars, word.trim(), Number(paid.replace(',', '.')) || 0, publish && Boolean(word.trim()))
            }}
          >
            <h4>{c.reviewTitle}</h4>
            <p className="muted">{c.reviewLead}</p>
            <div className={styles.stars} role="radiogroup" aria-label={c.reviewTitle}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={c.reviewStar(n)} data-on={n <= stars} onClick={() => setStars(n)}>
                  ★
                </button>
              ))}
            </div>
            <label className="field">
              <span className="visually-hidden">{c.reviewPlaceholder}</span>
              <textarea className="input" maxLength={600} value={word} placeholder={c.reviewPlaceholder} onChange={(e) => setWord(e.target.value)} />
            </label>
            {word.trim() && (
              <label className="check">
                <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} />
                <span>{c.reviewPublish}</span>
              </label>
            )}
            <label className="field">
              <span>{c.reviewPaid}</span>
              <input className="input" inputMode="decimal" maxLength={12} value={paid} onChange={(e) => setPaid(e.target.value.replace(/[^\d.,]/g, ''))} />
            </label>
            <div>
              <button type="submit" className="btn btn-ink btn-small" disabled={busy || !stars}>
                {c.reviewSend}
              </button>
            </div>
          </form>
        ))}

      <Messages messages={thread.messages} me="client" labels={labels} />

      {quote && (
        <QuoteCard quote={quote} title={c.quoteLabel} exclVat={c.exclVat} status={thread.state === 'closed' && quote.status === 'pending' ? '' : c.quoteStatus[quote.status]}>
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

/** The paid AI price analysis: the offer (with the immediate-delivery box), the wait, then the text. */
function Analysis({ analysis, formalVoice, token }: { analysis: NonNullable<ClientData['request']['analysis']>; formalVoice: boolean; token: string }) {
  const { t, locale } = useI18n()
  const a = (formalVoice ? formalClientArea(locale, t) : t.clientArea).analysis
  const [waiver, setWaiver] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function pay(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    try {
      const res = await apiPost<{ url: string }>('/client/analysis/checkout', { t: token, waiver })
      window.location.assign(res.url)
    } catch (err) {
      setBusy(false)
      setError(errorText(err, t.errors, t.common.genericError))
    }
  }

  return (
    <section className={styles.analysis} aria-labelledby="client-analysis">
      <h2 id="client-analysis">{a.title}</h2>
      {analysis.status === 'done' ? (
        <>
          <p className={styles.analysisText}>{analysis.text}</p>
          <p className="muted">{a.disclaimer}</p>
        </>
      ) : analysis.status === 'pending' ? (
        <p className="notice">{a.pending}</p>
      ) : (
        <form onSubmit={pay}>
          <p>{a.offer(euros(analysis.cents ?? 500, locale))}</p>
          <label className="check">
            <input type="checkbox" required checked={waiver} onChange={(e) => setWaiver(e.target.checked)} />
            <span>{a.waiver}</span>
          </label>
          {error && (
            <p className="notice notice-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn btn-ink" disabled={busy || !waiver}>
            {a.button(euros(analysis.cents ?? 500, locale))}
          </button>
        </form>
      )}
    </section>
  )
}

/**
 * « Mes demandes » without a key: the e-mail address of a request is enough, the link to the latest one (which lists
 * all the others) is sent there. No password, and the answer is the same whether the address is known or not.
 */
function ClientLogin({ broken }: { broken: boolean }) {
  const { t } = useI18n()
  const c = t.clientArea
  const [address, setAddress] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    setState('sending')
    setError('')
    try {
      await apiPost('/client/login', { email: address })
      setState('sent')
    } catch (err) {
      setState('idle')
      setError(errorText(err, t.errors, t.common.genericError))
    }
  }

  return (
    <div className={`wrap ${form.page}`}>
      <div className={`${form.card} ${form.narrow}`}>
        <h1 className={styles.invalidTitle}>{broken ? c.invalidTitle : c.loginTitle}</h1>
        <p className="lead">{c.loginBody}</p>
        {state === 'sent' ? (
          <p className="notice" role="status">
            {c.loginSent}
          </p>
        ) : (
          <form className={styles.login} onSubmit={submit}>
            <label className="field">
              <span>{c.loginLabel}</span>
              <input type="email" required autoComplete="email" inputMode="email" value={address} onChange={(e) => setAddress(e.target.value)} />
            </label>
            {error && (
              <p className="notice notice-error" role="alert">
                {error}
              </p>
            )}
            <div>
              <button type="submit" className="btn btn-ink" disabled={state === 'sending'}>
                {state === 'sending' ? t.common.sending : c.loginSubmit}
              </button>
            </div>
          </form>
        )}
        <p className={styles.loginMore}>
          {c.loginNone} <Link to="/demande">{t.nav.request}</Link>
          <span aria-hidden="true"> · </span>
          <Link to="/contact?sujet=demande">{c.invalidCta}</Link>
        </p>
      </div>
    </div>
  )
}
