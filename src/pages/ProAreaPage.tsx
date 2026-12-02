import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Composer, Messages, QuoteCard, type ThreadLabels } from '../components/thread/Thread'
import { dateLocale, type Quote, type ThreadMessage } from '../components/thread/types'
import { CountrySelect } from '../components/common/CountrySelect'
import { PACKS, REGIONS, SECTORS, commissionLabel, countryOfRegion, euros, findSector, regionsOf, type CountryCode } from '../data/sectors'
import { ApiError, apiGet, apiPost, errorText, store } from '../lib/api'
import { useI18n } from '../i18n/useI18n'
import { useSeo } from '../lib/seo'
import form from './FormPage.module.css'
import styles from './ProAreaPage.module.css'

const SESSION_KEY = 'youseed-pro'
/** While the dashboard is open and visible, new requests, messages and decisions show up on their own. */
const REFRESH_MS = 60_000

interface Partner {
  /** 'invited' = prepared for a prospect who said yes; inactive until they confirm it. */
  status?: 'active' | 'invited'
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
  commissionDueCents?: number
  /** A commission is overdue: no new requests until it is paid. */
  commissionBlocked?: boolean
}

interface Lead {
  matchId: string
  at: string
  priceCents: number
  paidWith: 'free' | 'wallet'
  status: 'sent' | 'refunded' | 'disputed'
  disputable: boolean
  request: {
    source: 'site' | 'tender'
    sector: string
    services: string[]
    title: string
    description: string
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
  thread: { state: 'open' | 'won' | 'lost' | 'closed'; messages: ThreadMessage[]; quote: Quote | null } | null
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

/** A prepared account (the pro said yes by e-mail): check, complete, accept the terms — then it is active. */
function Confirm({ partner, session, onDone }: { partner: Partner; session: string; onDone: () => void }) {
  const { t, tr, locale } = useI18n()
  const [sectors, setSectors] = useState<string[]>(partner.sectors)
  const [regions, setRegions] = useState<string[]>(partner.regions)
  const [country, setCountry] = useState<CountryCode>(() => countryOfRegion(partner.regions[0]))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function toggle(list: string[], value: string, setter: (v: string[]) => void) {
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!sectors.length || !regions.length) return setError(t.errors.invalid_choice)
    const data = new FormData(event.currentTarget)
    setBusy(true)
    try {
      await apiPost(
        '/pros/confirm',
        {
          company: data.get('company'),
          contactName: data.get('contactName'),
          vat: data.get('vat'),
          phone: data.get('phone'),
          site: data.get('site'),
          city: data.get('city'),
          sectors,
          regions,
          terms: data.get('terms') === 'on',
        },
        session,
      )
      onDone()
    } catch (err) {
      setBusy(false)
      setError(errorText(err, t.errors, t.common.genericError))
    }
  }

  return (
    <div className={`wrap ${form.page}`}>
      <form className={`${form.card} ${styles.confirm}`} onSubmit={onSubmit}>
        <div>
          <h1 className={styles.loginTitle}>{t.proArea.confirmTitle}</h1>
          <p className="muted">{t.proArea.confirmLead}</p>
        </div>
        <div className={form.row}>
          <label className="field">
            <span>{t.prosPage.company}</span>
            <input name="company" className="input" required maxLength={160} autoComplete="organization" defaultValue={partner.company} />
          </label>
          <label className="field">
            <span>{t.prosPage.vat}</span>
            <input name="vat" className="input" required maxLength={20} placeholder={t.prosPage.vatPlaceholder} defaultValue={partner.vat} />
          </label>
        </div>
        <div className={form.row}>
          <label className="field">
            <span>{t.prosPage.contactName}</span>
            <input name="contactName" className="input" required maxLength={120} autoComplete="name" defaultValue={partner.contactName} />
          </label>
          <label className="field">
            <span>{t.prosPage.phone}</span>
            <input name="phone" type="tel" className="input" required maxLength={25} autoComplete="tel" defaultValue={partner.phone} />
          </label>
        </div>
        <div className={form.row}>
          <label className="field">
            <span>{t.prosPage.city}</span>
            <input name="city" className="input" maxLength={80} autoComplete="address-level2" defaultValue={partner.city} />
          </label>
          <label className="field">
            <span>
              {t.prosPage.site} <small>({t.common.optional})</small>
            </span>
            <input name="site" className="input" maxLength={200} inputMode="url" defaultValue={partner.website} />
          </label>
        </div>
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
        <CountrySelect
          value={country}
          onChange={(next) => {
            setCountry(next)
            const only = regionsOf(next)
            setRegions(only.length === 1 ? [only[0].slug] : [])
          }}
        />
        <fieldset>
          <legend className="legend">{t.prosPage.regions}</legend>
          <div className="chips">
            {regionsOf(country).map((r) => (
              <label key={r.slug} className="chip">
                <input type="checkbox" checked={regions.includes(r.slug)} onChange={() => toggle(regions, r.slug, setRegions)} />
                {tr(r.name)}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="check">
          <input type="checkbox" name="terms" required />
          <span>{t.prosPage.terms(commissionLabel(locale))}</span>
        </label>
        {error && (
          <p className="notice notice-error" role="alert">
            {error}
          </p>
        )}
        <div>
          <button type="submit" className="btn btn-pollen" disabled={busy}>
            {busy ? t.common.sending : t.proArea.confirmSubmit}
          </button>
        </div>
      </form>
    </div>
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
              <input name="email" type="email" className="input" required autoComplete="email" />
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

  if (me.partner.status === 'invited') return <Confirm partner={me.partner} session={session} onDone={load} />

  const { partner, leads } = me
  const commissionDue = partner.commissionDueCents ?? 0
  return (
    <div className={`wrap ${form.page} ${styles.dash}`}>
      <div className={styles.head}>
        <h1>{t.proArea.hello(partner.company)}</h1>
        <button type="button" className="btn btn-ghost btn-small" onClick={onExpired}>
          {t.proArea.logout}
        </button>
      </div>

      {paid && <p className="notice notice-ok">{t.proArea.paidThanks}</p>}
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

      <div className={styles.tiles}>
        <div className={styles.tile} data-tone="pollen">
          <span>{t.proArea.balance}</span>
          <strong>{euros(partner.balanceCents, locale)}</strong>
          {partner.freeLeads > 0 && <em>{t.proArea.freeLeads(partner.freeLeads)}</em>}
        </div>
        <div className={styles.tile}>
          <span>{t.proArea.received}</span>
          <strong>{partner.leadsReceived}</strong>
        </div>
        {commissionDue > 0 && (
          <div className={styles.tile} data-tone={partner.commissionBlocked ? 'alert' : undefined}>
            <span>{t.proArea.commissionTile}</span>
            <strong>{euros(commissionDue, locale)}</strong>
          </div>
        )}
        <div className={styles.tile} data-tone={partner.paused ? 'off' : 'leaf'}>
          <span>{t.proArea.status}</span>
          <strong>{partner.paused ? t.proArea.paused : t.proArea.active}</strong>
          <button type="button" className="btn btn-light btn-small" disabled={busy} onClick={() => post('/pros/settings', { paused: !partner.paused })}>
            {partner.paused ? t.proArea.resume : t.proArea.pause}
          </button>
        </div>
      </div>

      <section className={styles.block} aria-labelledby="topup">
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
        </div>
      </section>

      <section className={styles.block} aria-labelledby="leads">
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
                onDispute={(reason) => post('/pros/dispute', { matchId: lead.matchId, reason })}
                onMessage={(text) => post('/pros/messages', { matchId: lead.matchId, text })}
                onQuote={(amount, description) => post('/pros/quote', { matchId: lead.matchId, amount, description })}
                onPayCommission={() => checkout('/pros/commission/checkout', { matchId: lead.matchId })}
              />
            ))}
          </ul>
        )}
      </section>

      <section className={styles.block} aria-labelledby="zones">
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
    </div>
  )
}

interface LeadCardProps {
  lead: Lead
  busy: boolean
  onDispute: (reason: DisputeReason) => void
  onMessage: (text: string) => Promise<boolean>
  onQuote: (amount: number, description: string) => Promise<boolean>
  onPayCommission: () => void
}

function LeadCard({ lead, busy, onDispute, onMessage, onQuote, onPayCommission }: LeadCardProps) {
  const { t, tr, locale } = useI18n()
  const p = t.proArea
  const r = lead.request
  const sector = findSector(r.sector)
  const region = REGIONS.find((x) => x.slug === r.region)
  const [reason, setReason] = useState<DisputeReason>('unreachable')
  const date = new Intl.DateTimeFormat(dateLocale(locale), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(lead.at))

  const thread = lead.thread
  const open = thread?.state === 'open'
  const details = Object.entries(r.details ?? {}).flatMap(([key, value]) => {
    const question = sector?.questions.find((q) => q.key === key)
    const option = question?.options.find((o) => o.key === value)
    return question && option ? [{ key, label: tr(question.label), value: tr(option.label) }] : []
  })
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
        <span className={styles.cost}>{lead.status === 'refunded' ? p.refunded : lead.status === 'disputed' ? p.disputed : lead.paidWith === 'free' ? p.free : euros(lead.priceCents, locale)}</span>
      </div>
      <h3 className={styles.leadTitle}>{r.title}</h3>
      {/* A short request is its own title: don't print it twice. */}
      {r.description !== r.title && <p className={styles.leadText}>{r.description}</p>}

      {details.length > 0 && (
        <dl className={styles.details} aria-label={p.details}>
          {details.map((d) => (
            <div key={d.key}>
              <dt>{d.label}</dt>
              <dd>{d.value}</dd>
            </div>
          ))}
        </dl>
      )}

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
          <span className="muted">{p.hiddenNote}</span>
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
            {open && <Composer label={p.messageLabel} placeholder={p.messagePlaceholder} send={p.send} disabled={busy} onSend={onMessage} />}
            {open && <QuoteForm replacing={Boolean(thread.quote)} busy={busy} onQuote={onQuote} />}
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
function QuoteForm({ replacing, busy, onQuote }: { replacing: boolean; busy: boolean; onQuote: (amount: number, description: string) => Promise<boolean> }) {
  const { t, locale } = useI18n()
  const p = t.proArea
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    const value = Number(amount.replace(',', '.'))
    if (!Number.isFinite(value) || value < 50 || value > 1_000_000) return setError(t.errors.invalid_amount)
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
          <textarea className="input" required maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
      </div>
      <p className="muted">{p.quoteHint(commissionLabel(locale))}</p>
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
    </form>
  )
}
