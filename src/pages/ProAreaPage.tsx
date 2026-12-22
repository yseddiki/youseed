import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Composer, Messages, QuoteCard, type ThreadLabels } from '../components/thread/Thread'
import { dateLocale, type Quote, type ThreadMessage } from '../components/thread/types'
import { Photos } from '../components/common/Photos'
import { COMMISSION_BP, COMMISSION_STEPS_BP, COMMISSION_SUCCESS_BP, VISIT_CENTS, PACKS, TEST_PACK, REGIONS, SECTORS, commissionLabel, countryOfRegion, euros, findSector, regionsOf } from '../data/sectors'
import { ApiError, apiGet, apiPost, errorText, store } from '../lib/api'
import { INTAKE, timingLabel } from '../data/intake'
import { useI18n } from '../i18n/useI18n'
import { useSeo } from '../lib/seo'
import form from './FormPage.module.css'
import styles from './ProAreaPage.module.css'

const SESSION_KEY = 'youseed-pro'
/** While the dashboard is open and visible, new requests, messages and decisions show up on their own. */
const REFRESH_MS = 60_000

interface Partner {
  /** Company number and phone are there: quotes can be sent. */
  profileComplete?: boolean
  /** Marks given by clients who accepted one of this pro's quotes. */
  rating?: { average: number; count: number } | null
  contactName?: string
  phone?: string
  website?: string
  city?: string
  vat?: string
  company: string
  sectors: string[]
  regions: string[]
  paused: boolean
  freeLeads: number
  balanceCents: number
  leadsReceived: number
  /** Test account: the 1 € top-up is offered. */
  testPack?: boolean
  commissionDueCents?: number
  /** A commission is overdue: no new requests until it is paid. */
  commissionBlocked?: boolean
  /** Receives the requests nobody took from the list in time. */
  autoAssign?: boolean
  /** Weekly cap on those; null = none. */
  autoCap?: number | null
  /** Commission rate the pro chose, in basis points (500 = 5 %). */
  commissionBp?: number
  /** A call from the AI voice assistant when a request is given automatically. */
  callOptIn?: boolean
}

/** A request in the list (GET /pros/market): no client name, no contact details. */
interface MarketRequest {
  id: string
  sector: string
  title: string
  description: string
  services?: string[]
  details?: Record<string, string>
  region: string
  postalCode: string
  timing: string
  budget: string
  tender: boolean
  photoCount?: number
  express?: boolean
  pool?: number
  placesLeft: number
  priceCents: number
  openUntil: string | null
}

interface Lead {
  matchId: string
  at: string
  priceCents: number
  paidWith: 'free' | 'wallet' | 'success'
  status: 'sent' | 'refunded' | 'disputed'
  disputable: boolean
  /** The client's mark once the job was theirs. */
  review?: { rating: number; text: string } | null
  request: {
    source: 'site' | 'tender'
    sector: string
    services: string[]
    title: string
    description: string
    /** Ids of the photos the client added (fetched one by one). */
    photos?: string[]
    region: string
    postalCode: string
    timing: string
    budget: string
    /** "Marie L." — the client's phone and e-mail are never here. */
    firstName?: string
    /** Question key → option key, labelled with the sector's questions. */
    details?: Record<string, string>
    deadline: string
    sourceUrl: string
  }
  /** null for public tenders: there is nobody to write to. */
  thread: { state: 'open' | 'won' | 'lost' | 'closed'; messages: ThreadMessage[]; quote: Quote | null; visit?: 'asked' | 'accepted' | 'declined' | null; commissionBp?: number; smartPending?: boolean } | null
  /** The client's details, once they accepted this pro's quote. */
  contact: { name: string; organisation: string; email: string; phone: string } | null
  commission: { cents: number; status: 'due' | 'paid' | 'waived'; dueAt: string } | null
}

type Me = { partner: Partner; leads: Lead[] }
type DisputeReason = 'fake_contact' | 'unreachable' | 'off_topic' | 'duplicate'

export function ProAreaPage() {
  const { t } = useI18n()
  const [params, setParams] = useSearchParams()
  const [session, setSession] = useState<string | null>(() => store.get(SESSION_KEY))
  const [linkError, setLinkError] = useState('')
  const exchanged = useRef(false)

  useSeo({ title: t.seo.proArea.title, description: t.seo.proArea.description, path: '/espace-pro', noindex: true })

  // One-time link from the e-mail → 30-day session.
  useEffect(() => {
    const token = params.get('t')
    if (!token || exchanged.current) return
    exchanged.current = true
    apiPost<{ session: string }>('/pros/session', { token })
      .then((res) => {
        store.set(SESSION_KEY, res.session)
        setSession(res.session)
      })
      .catch((err) => setLinkError(errorText(err, t.errors, t.common.genericError)))
      .finally(() => {
        params.delete('t')
        setParams(params, { replace: true })
      })
  }, [params, setParams, t])

  const logout = useCallback(() => {
    if (session) void apiPost('/pros/logout', {}, session).catch(() => undefined)
    store.set(SESSION_KEY, null)
    setSession(null)
  }, [session])

  if (params.get('t')) {
    return (
      <div className={`wrap ${form.page}`}>
        <p className="lead" role="status">
          {t.proArea.signingIn}
        </p>
      </div>
    )
  }

  return session ? <Dashboard session={session} onExpired={logout} paid={params.get('paid') === '1'} /> : <Login initialError={linkError} />
}

/**
 * What an account opened in one click still lacks. Asked here, when it first
 * matters: the client receives the company number and the phone with the quote
 * they accept.
 */
function Profile({ partner, session, onDone }: { partner: Partner; session: string; onDone: () => void }) {
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      await apiPost('/pros/profile', { vat: data.get('vat'), phone: data.get('phone'), contactName: data.get('contactName') }, session)
      onDone()
    } catch (err) {
      setError(errorText(err, t.errors, t.common.genericError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form id="profile" className={`${form.card} ${styles.profile}`} onSubmit={onSubmit}>
      <div>
        <h2>{t.proArea.confirmTitle}</h2>
        <p className="muted">{t.proArea.confirmLead}</p>
      </div>
      <div className={form.row}>
        <label className="field">
          <span>{t.prosPage.vat}</span>
          <input name="vat" className="input" required maxLength={20} placeholder={t.prosPage.vatPlaceholder} defaultValue={partner.vat} />
        </label>
        <label className="field">
          <span>{t.prosPage.phone}</span>
          <input name="phone" type="tel" className="input" required maxLength={25} autoComplete="tel" defaultValue={partner.phone} />
        </label>
      </div>
      <label className="field">
        <span>
          {t.prosPage.contactName} <small>({t.common.optional})</small>
        </span>
        <input name="contactName" className="input" maxLength={120} autoComplete="name" defaultValue={partner.contactName} />
      </label>
      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}
      <div>
        <button type="submit" className="btn btn-ink" disabled={busy}>
          {busy ? t.common.sending : t.proArea.confirmSubmit}
        </button>
      </div>
    </form>
  )
}

function Login({ initialError }: { initialError: string }) {
  const { t, locale } = useI18n()
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState(initialError)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setState('sending')
    try {
      await apiPost('/pros/login', { email: new FormData(event.currentTarget).get('email'), locale })
      setState('sent')
    } catch (err) {
      setState('idle')
      setError(errorText(err, t.errors, t.common.genericError))
    }
  }

  return (
    <div className={`wrap ${form.page}`}>
      <form className={`${form.card} ${form.narrow}`} onSubmit={onSubmit}>
        <h1 className={styles.loginTitle}>{t.proArea.loginTitle}</h1>
        <p className="muted">{t.proArea.loginLead}</p>
        {state === 'sent' ? (
          <p className="notice notice-ok" role="status">
            {t.proArea.linkSent}
          </p>
        ) : (
          <>
            <label className="field">
              <span>{t.proArea.email}</span>
              <input name="email" type="email" spellCheck={false} className="input" required autoComplete="email" />
            </label>
            {error && (
              <p className="notice notice-error" role="alert">
                {error}
              </p>
            )}
            <div>
              <button className="btn btn-pollen" disabled={state === 'sending'}>
                {state === 'sending' ? t.common.sending : t.proArea.sendLink}
              </button>
            </div>
          </>
        )}
        <p className="muted">
          {t.proArea.noAccount} <Link to="/pros#signup">{t.proArea.signup}</Link>
        </p>
      </form>
    </div>
  )
}

function Dashboard({ session, onExpired, paid }: { session: string; onExpired: () => void; paid: boolean }) {
  const { t, tr, locale } = useI18n()
  const [me, setMe] = useState<Me | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const [sectors, setSectors] = useState<string[]>([])
  const [regions, setRegions] = useState<string[]>([])
  const [market, setMarket] = useState<MarketRequest[]>([])
  // The zone chips are only seeded from the server once: a background refresh must not undo unsaved ticks.
  const seeded = useRef(false)

  const fail = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.code === 'unauthorized') return onExpired()
      setError(errorText(err, t.errors, t.common.genericError))
    },
    [onExpired, t],
  )

  const load = useCallback(() => {
    apiGet<Me>('/pros/me', undefined, session)
      .then((data) => {
        setMe(data)
        if (!seeded.current) {
          seeded.current = true
          setSectors(data.partner.sectors)
          setRegions(data.partner.regions)
        }
      })
      .catch(fail)
    apiGet<{ requests: MarketRequest[] }>('/pros/market', undefined, session)
      .then((data) => setMarket(data.requests))
      .catch(() => setMarket([]))
  }, [session, fail])

  useEffect(load, [load])

  useEffect(() => {
    const timer = window.setInterval(() => document.visibilityState === 'visible' && load(), REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [load])

  // After Stripe, the webhook may land a second after the redirect.
  useEffect(() => {
    if (!paid) return
    const timer = window.setTimeout(load, 3000)
    return () => window.clearTimeout(timer)
  }, [paid, load])

  async function post(path: string, body: object) {
    setBusy(true)
    setError('')
    try {
      await apiPost(path, body, session)
      load()
      return true
    } catch (err) {
      fail(err)
      // The client may have moved first (quote decided, thread closed): show the current state.
      load()
      return false
    } finally {
      setBusy(false)
    }
  }

  /** Top-up or commission: both hand over to Stripe Checkout. */
  async function checkout(path: string, body: object) {
    setBusy(true)
    try {
      const res = await apiPost<{ url: string }>(path, body, session)
      window.location.assign(res.url)
    } catch (err) {
      fail(err)
      setBusy(false)
    }
  }

  function toggle(list: string[], value: string, setter: (v: string[]) => void) {
    setSaved(false)
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
  }

  if (!me) {
    return (
      <div className={`wrap ${form.page}`}>
        {error ? <p className="notice notice-error">{error}</p> : <p className="muted">{t.common.loading}</p>}
      </div>
    )
  }

  const { partner, leads } = me
  const commissionDue = partner.commissionDueCents ?? 0
  return (
    <div className={styles.sheet}>
    <div className={`wrap ${form.page} ${styles.dash}`}>
      <div className={styles.head}>
        <div>
          <h1>{t.proArea.hello(partner.company)}</h1>
          {partner.rating && <p className="muted">★ {t.proArea.ratingLine(partner.rating.average.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }), partner.rating.count)}</p>}
        </div>
        <button type="button" className="btn btn-ghost btn-small" onClick={onExpired}>
          {t.proArea.logout}
        </button>
      </div>

      {/* The title block of a plan: one frame, one cell per figure, the status last. */}
      <dl className={styles.cartouche}>
        <div>
          <dt>{t.proArea.balance}</dt>
          <dd>
            <strong>{euros(partner.balanceCents, locale)}</strong>
            {partner.freeLeads > 0 && <em>{t.proArea.freeLeads(partner.freeLeads)}</em>}
          </dd>
        </div>
        <div>
          <dt>{t.proArea.received}</dt>
          <dd>
            <strong>{partner.leadsReceived}</strong>
          </dd>
        </div>
        {commissionDue > 0 && (
          <div data-tone={partner.commissionBlocked ? 'alert' : undefined}>
            <dt>{t.proArea.commissionTile}</dt>
            <dd>
              <strong>{euros(commissionDue, locale)}</strong>
            </dd>
          </div>
        )}
        <div data-tone={partner.paused ? 'off' : 'on'}>
          <dt>{t.proArea.status}</dt>
          <dd>
            <strong className={styles.status}>{partner.paused ? t.proArea.paused : t.proArea.active}</strong>
            <button type="button" className="btn btn-ghost btn-small" disabled={busy} onClick={() => post('/pros/settings', { paused: !partner.paused })}>
              {partner.paused ? t.proArea.resume : t.proArea.pause}
            </button>
          </dd>
        </div>
      </dl>

      <nav className={styles.jump} aria-label={t.proArea.jumpLabel}>
        <a href="#market">{t.proArea.marketTitle}</a>
        <a href="#leads-block">{t.proArea.leadsTitle}</a>
        <a href="#topup-block">{t.proArea.topUp}</a>
        <a href="#zones-block">{t.proArea.settingsTitle}</a>
      </nav>

      {paid && <p className="notice notice-ok">{t.proArea.paidThanks}</p>}
      {partner.profileComplete === false && <Profile partner={partner} session={session} onDone={load} />}
      {partner.commissionBlocked && (
        <p className="notice notice-error" role="alert">
          {t.proArea.commissionBlocked}
        </p>
      )}
      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}

      <section className={styles.block} aria-labelledby="market-title" id="market">
        <h2 id="market-title">{t.proArea.marketTitle}</h2>
        <p className="muted">{t.proArea.marketLead}</p>
        {market.length === 0 ? (
          <p className={styles.empty}>{t.proArea.marketEmpty}</p>
        ) : (
          <ul className={styles.leads}>
            {market.map((r) => (
              <li key={r.id} className={styles.lead}>
                <div className={styles.marketHead}>
                  <strong>
                    {r.express && <span className={styles.express}>{t.proArea.expressBadge}</span>} {r.title || tr(findSector(r.sector)?.short ?? { fr: r.sector, nl: r.sector, en: r.sector })}
                  </strong>
                  <span className="muted">
                    {tr(REGIONS.find((x) => x.slug === r.region)?.name ?? { fr: r.region, nl: r.region, en: r.region })}
                    {r.postalCode ? ` — ${r.postalCode}` : ''}
                  </span>
                </div>
                {r.description && r.description !== r.title && <p className={styles.marketText}>{r.description}</p>}
                <Facts request={r} />
                {(r.photoCount ?? 0) > 0 && <p className="muted">{t.proArea.photoCount(r.photoCount ?? 0)}</p>}
                <div className={styles.marketFoot}>
                  <span className="muted">
                    {t.proArea.placesLeft(r.placesLeft, r.pool)}
                    {r.openUntil && new Date(r.openUntil) > new Date()
                      ? ` · ${t.proArea.closesAt(new Date(r.openUntil).toLocaleString(locale, { weekday: 'short', hour: '2-digit', minute: '2-digit' }))}`
                      : ''}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ink btn-small"
                    disabled={busy || partner.profileComplete === false || partner.commissionBlocked}
                    onClick={() => post('/pros/take', { requestId: r.id })}
                  >
                    {r.priceCents ? t.proArea.takePrice(euros(r.priceCents, locale)) : t.proArea.takeFree}
                  </button>
                </div>
                {partner.profileComplete === false && (
                  <p className={styles.hint}>
                    <a href="#profile">{t.proArea.takeNeedsProfile}</a>
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.block} aria-labelledby="leads" id="leads-block">
        <h2 id="leads">{t.proArea.leadsTitle}</h2>
        {leads.length === 0 ? (
          <p className={styles.empty}>{t.proArea.empty}</p>
        ) : (
          <ul className={styles.leads}>
            {leads.map((lead) => (
              <LeadCard
                key={lead.matchId}
                lead={lead}
                busy={busy}
                canQuote={partner.profileComplete !== false}
                onDispute={(reason) => post('/pros/dispute', { matchId: lead.matchId, reason })}
                onMessage={(text) => post('/pros/messages', { matchId: lead.matchId, text })}
                onQuote={(amount, description) => post('/pros/quote', { matchId: lead.matchId, amount, description })}
                onSmartQuote={(amount, hints) => post('/pros/quote/smart', { matchId: lead.matchId, amount, hints })}
                onPayCommission={() => checkout('/pros/commission/checkout', { matchId: lead.matchId })}
                onVisit={() => void post('/pros/visit', { matchId: lead.matchId })}
                loadPhoto={async (id) => (await apiGet<{ data: string }>('/pros/photo', { matchId: lead.matchId, id }, session)).data}
              />
            ))}
          </ul>
        )}
      </section>

      <section className={styles.block} aria-labelledby="topup" id="topup-block">
        <h2 id="topup">{t.proArea.topUp}</h2>
        <div className={styles.packRow}>
          {PACKS.map((p) => (
            <button key={p.id} type="button" className={styles.packBtn} disabled={busy} onClick={() => checkout('/pros/checkout', { pack: p.id })}>
              <strong>{euros(p.payCents, locale)}</strong>
              <span>
                {t.prosPage.get} {euros(p.creditCents, locale)}
              </span>
            </button>
          ))}
          {partner.testPack && (
            <button type="button" className={styles.packBtn} disabled={busy} onClick={() => checkout('/pros/checkout', { pack: TEST_PACK.id })}>
              <strong>{euros(TEST_PACK.payCents, locale)}</strong>
              <span>{t.proArea.testPack}</span>
            </button>
          )}
        </div>
      </section>

      <section className={styles.block} aria-labelledby="zones" id="zones-block">
        <h2 id="zones">{t.proArea.settingsTitle}</h2>
        <fieldset>
          <legend className="legend">{t.prosPage.sectors}</legend>
          <div className="chips">
            {SECTORS.map((s) => (
              <label key={s.slug} className="chip">
                <input type="checkbox" checked={sectors.includes(s.slug)} onChange={() => toggle(sectors, s.slug, setSectors)} />
                {tr(s.short)}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="legend">{t.prosPage.regions}</legend>
          <div className="chips">
            {regionsOf(countryOfRegion(partner.regions[0])).map((r) => (
              <label key={r.slug} className="chip">
                <input type="checkbox" checked={regions.includes(r.slug)} onChange={() => toggle(regions, r.slug, setRegions)} />
                {tr(r.name)}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <button
            type="button"
            className="btn btn-ink"
            disabled={busy || !sectors.length || !regions.length}
            onClick={async () => setSaved(await post('/pros/settings', { sectors, regions }))}
          >
            {saved ? t.proArea.saved : t.proArea.save}
          </button>
        </div>
      </section>

      <section className={styles.block} aria-labelledby="boost">
        <h2 id="boost">{t.proArea.boostTitle}</h2>
        <p className="muted">{t.proArea.boostHint}</p>
        <label className="field">
          <span>{t.proArea.boostLabel}</span>
          <select value={String(partner.commissionBp ?? COMMISSION_BP)} disabled={busy} onChange={(e) => post('/pros/settings', { commissionBp: Number(e.target.value) })}>
            {COMMISSION_STEPS_BP.map((bp) => (
              <option key={bp} value={bp}>
                {bp === COMMISSION_BP ? t.proArea.boostBase(commissionLabel(locale, bp)) : bp === COMMISSION_SUCCESS_BP ? t.proArea.boostSuccess(commissionLabel(locale, bp)) : t.proArea.boostFirst(commissionLabel(locale, bp))}
              </option>
            ))}
          </select>
        </label>
        <p className="muted">{t.proArea.boostNote}</p>
      </section>

      <section className={styles.block} aria-labelledby="auto">
        <h2 id="auto">{t.proArea.autoTitle}</h2>
        <label className={styles.check}>
          <input type="checkbox" checked={partner.autoAssign !== false} disabled={busy} onChange={(e) => post('/pros/settings', { autoAssign: e.target.checked })} />
          <span>
            {t.proArea.autoAssign}
            <small className="muted">{t.proArea.autoAssignHint}</small>
          </span>
        </label>
        {partner.autoAssign !== false && (
          <label className="field">
            <span>{t.proArea.autoCap}</span>
            <select
              value={partner.autoCap == null ? '' : String(partner.autoCap)}
              disabled={busy}
              onChange={(e) => post('/pros/settings', { autoCap: e.target.value === '' ? null : Number(e.target.value) })}
            >
              <option value="">{t.proArea.autoCapNone}</option>
              {[1, 2, 3, 5, 10, 20].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className={styles.check}>
          <input type="checkbox" checked={partner.callOptIn === true} disabled={busy || !partner.phone} onChange={(e) => post('/pros/settings', { callOptIn: e.target.checked })} />
          <span>
            {t.proArea.callOptIn}
            <small className="muted">{t.proArea.callOptInHint}</small>
          </span>
        </label>
      </section>
    </div>
    </div>
  )
}

interface LeadCardProps {
  /** False while the company number or the phone is missing. */
  canQuote: boolean
  lead: Lead
  busy: boolean
  onDispute: (reason: DisputeReason) => void
  onMessage: (text: string) => Promise<boolean>
  onQuote: (amount: number, description: string) => Promise<boolean>
  onSmartQuote: (amount: number, hints: string) => Promise<boolean>
  onPayCommission: () => void
  loadPhoto: (id: string) => Promise<string>
  onVisit: () => void
}

/** What a price depends on: the needs ticked, the answers to the trade's questions, when, the budget. Same before and after taking the request. */
function Facts({ request: r }: { request: Pick<MarketRequest, 'sector' | 'services' | 'details' | 'timing' | 'budget'> }) {
  const { t, tr } = useI18n()
  const needs = findSector(r.sector)?.services.filter((s) => r.services?.includes(s.key)) ?? []
  const answers = Object.entries(r.details ?? {}).flatMap(([key, value]) => {
    const question = INTAKE[r.sector]?.questions.find((q) => q.key === key)
    const option = question?.options.find((o) => o.key === value)
    return question && option ? [{ key, label: tr(question.label), value: tr(option.label) }] : []
  })
  const own = timingLabel(r.sector, r.timing)
  const when = own ? tr(own) : (t.request.timings[r.timing as keyof typeof t.request.timings] ?? '')
  const facts = [
    ...(needs.length ? [{ key: '_needs', label: t.proArea.needs, value: needs.map((s) => tr(s.label)).join(', ') }] : []),
    ...answers,
    ...(when ? [{ key: '_when', label: t.request.timing, value: when }] : []),
    ...(r.budget ? [{ key: '_budget', label: t.request.budget, value: r.budget }] : []),
  ]
  if (!facts.length) return null
  return (
    <dl className={styles.details} aria-label={t.proArea.details}>
      {facts.map((f) => (
        <div key={f.key}>
          <dt>{f.label}</dt>
          <dd>{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function LeadCard({ lead, busy, canQuote, onDispute, onMessage, onQuote, onSmartQuote, onPayCommission, loadPhoto, onVisit }: LeadCardProps) {
  const { t, tr, locale } = useI18n()
  const p = t.proArea
  const r = lead.request
  const sector = findSector(r.sector)
  const region = REGIONS.find((x) => x.slug === r.region)
  const [reason, setReason] = useState<DisputeReason>('unreachable')
  const date = new Intl.DateTimeFormat(dateLocale(locale), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(lead.at))

  const thread = lead.thread
  const open = thread?.state === 'open'
  const labels: ThreadLabels = { mine: p.you, theirs: r.firstName || p.client, quote: p.quoteLabel, exclVat: p.exclVat, system: p.system, maskedHint: p.maskedHint, empty: p.noMessages }

  return (
    <li className={styles.lead} data-state={thread?.state}>
      <div className={styles.leadTop}>
        <span className={styles.badge}>{r.source === 'tender' ? p.tender : sector ? tr(sector.short) : r.sector}</span>
        <span className="muted">
          {date}, {region ? tr(region.name) : r.region}
          {r.postalCode ? ` ${r.postalCode}` : ''}
        </span>
        {thread && thread.state !== 'open' && (
          <span className={styles.state} data-state={thread.state}>
            {p.states[thread.state]}
          </span>
        )}
        <span className={styles.cost}>{lead.status === 'refunded' ? p.refunded : lead.status === 'disputed' ? p.disputed : lead.paidWith === 'success' ? p.success : lead.paidWith === 'free' || !lead.priceCents ? p.free : euros(lead.priceCents, locale)}</span>
      </div>
      <h3 className={styles.leadTitle}>{r.title}</h3>
      {/* A short request is its own title: don't print it twice. */}
      {r.description !== r.title && <p className={styles.leadText}>{r.description}</p>}
      <Photos ids={r.photos ?? []} load={loadPhoto} labels={{ title: p.photosTitle, photo: p.photoN }} />

      <Facts request={r} />

      {r.source === 'tender' ? (
        <div className={styles.contact}>
          <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="btn btn-ink btn-small">
            {p.official}
          </a>
        </div>
      ) : lead.contact ? (
        <div className={styles.contact} data-open="true">
          <strong>
            {p.contactTitle} : {lead.contact.name}
            {lead.contact.organisation ? `, ${lead.contact.organisation}` : ''}
          </strong>
          {lead.contact.phone && <a href={`tel:${lead.contact.phone.replace(/[^+\d]/g, '')}`}>{lead.contact.phone}</a>}
          {lead.contact.email && <a href={`mailto:${lead.contact.email}`}>{lead.contact.email}</a>}
        </div>
      ) : (
        <p className={styles.contact}>
          <strong>
            {p.client} : {r.firstName || '—'}
          </strong>
          <span className="muted">{lead.thread?.state === 'won' ? p.payToSee : p.hiddenNote}</span>
        </p>
      )}

      {lead.commission && (
        <div className={styles.commission} data-status={lead.commission.status}>
          <div>
            <span>{p.commissionTitle}</span>
            <strong>{euros(lead.commission.cents, locale)}</strong> <span className="muted">{p.exclVat}</span>
          </div>
          {lead.commission.status === 'due' ? (
            <>
              <span>{p.commissionDue(new Intl.DateTimeFormat(dateLocale(locale), { day: 'numeric', month: 'long' }).format(new Date(lead.commission.dueAt)))}</span>
              <button type="button" className="btn btn-ink btn-small" disabled={busy} onClick={onPayCommission}>
                {p.commissionPay}
              </button>
            </>
          ) : (
            <span className={styles.state} data-state={lead.commission.status === 'paid' ? 'won' : 'closed'}>
              {lead.commission.status === 'paid' ? p.commissionPaid : p.commissionWaived}
            </span>
          )}
        </div>
      )}

      {thread && (
        <details className={styles.thread} open={thread.state === 'open' || thread.state === 'won'}>
          <summary>
            {p.threadTitle} <span className="muted">({thread.messages.length})</span>
          </summary>
          <div className={styles.threadBody}>
            <Messages messages={thread.messages} me="pro" labels={labels} />
            {thread.quote && <QuoteCard quote={thread.quote} title={p.quoteTitle} exclVat={p.exclVat} status={p.quoteStatus[thread.quote.status]} />}
            {lead.review && (
              <p className="notice notice-ok">
                <strong>★ {p.reviewFrom(lead.review.rating)}</strong>
                {lead.review.text && <> — {lead.review.text}</>}
              </p>
            )}
            {open && <Composer label={p.messageLabel} placeholder={p.messagePlaceholder} send={p.send} disabled={busy} onSend={onMessage} />}
            {open && thread.smartPending && <p className="notice">{p.smartPending}</p>}
            {/* Cannot price it from the description and the photos: ask to come and see (paid only if the client agrees). */}
            {open && canQuote && r.source !== 'tender' && !thread.visit && (
              <div>
                <p className="muted">{p.visitHint(euros(VISIT_CENTS, locale))}</p>
                <button type="button" className="btn btn-ghost btn-small" disabled={busy} onClick={onVisit}>
                  {p.visitButton(euros(VISIT_CENTS, locale))}
                </button>
              </div>
            )}
            {open && thread.visit === 'asked' && <p className="notice">{p.visitAsked}</p>}
            {open && thread.visit === 'declined' && <p className="muted">{p.visitDeclined}</p>}
            {open && !thread.smartPending && (canQuote ? <QuoteForm replacing={Boolean(thread.quote)} commissionBp={thread.commissionBp} busy={busy} onQuote={onQuote} onSmartQuote={onSmartQuote} /> : <p className="muted">{p.profileNeeded}</p>)}
          </div>
        </details>
      )}

      {lead.disputable && lead.status === 'sent' && (
        <div className={styles.dispute}>
          <select className="input" value={reason} onChange={(e) => setReason(e.target.value as DisputeReason)} aria-label={p.dispute}>
            {(Object.keys(p.disputeReasons) as DisputeReason[]).map((k) => (
              <option key={k} value={k}>
                {p.disputeReasons[k]}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-ghost btn-small" disabled={busy} onClick={() => onDispute(reason)}>
            {p.dispute}
          </button>
        </div>
      )}
    </li>
  )
}

/** Amount excl. VAT and what it covers. A new quote replaces the one on the table. */
function QuoteForm({ replacing, commissionBp, busy, onQuote, onSmartQuote }: { replacing: boolean; commissionBp?: number; busy: boolean; onQuote: (amount: number, description: string) => Promise<boolean>; onSmartQuote: (amount: number, hints: string) => Promise<boolean> }) {
  const { t, locale } = useI18n()
  const p = t.proArea
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  /** The paid way: only the price is needed, the text is written for the pro. */
  async function smart() {
    const value = Number(amount.replace(',', '.'))
    if (!Number.isFinite(value) || value < 50 || value > 1_000_000) return setError(t.errors.invalid_amount)
    setError('')
    if (await onSmartQuote(Math.round(value * 100) / 100, description.trim())) {
      setAmount('')
      setDescription('')
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const value = Number(amount.replace(',', '.'))
    if (!Number.isFinite(value) || value < 50 || value > 1_000_000) return setError(t.errors.invalid_amount)
    if (description.trim().length < 10) return setError(t.errors.description_required)
    setError('')
    if (await onQuote(Math.round(value * 100) / 100, description.trim())) {
      setAmount('')
      setDescription('')
    }
  }

  return (
    <form className={styles.quoteForm} onSubmit={submit}>
      <p className={styles.quoteFormTitle}>{replacing ? p.quoteReplace : p.quoteTitle}</p>
      <div className={styles.quoteRow}>
        <label className="field">
          <span>{p.quoteAmount}</span>
          <input className="input" inputMode="decimal" required maxLength={12} value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ''))} />
        </label>
        <label className="field">
          <span>{p.quoteDescription}</span>
          <textarea className="input" maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
      </div>
      <p className="muted">{p.quoteHint(commissionLabel(locale, commissionBp))}</p>
      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}
      <div>
        <button type="submit" className="btn btn-ink btn-small" disabled={busy}>
          {replacing ? p.quoteReplace : p.quoteSend}
        </button>
      </div>
      <p className="muted">{p.smartHint(euros(500, locale))}</p>
      <div>
        <button type="button" className="btn btn-ghost btn-small" disabled={busy} onClick={smart}>
          {p.smartButton(euros(500, locale))}
        </button>
      </div>
    </form>
  )
}
