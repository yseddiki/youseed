import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PACKS, REGIONS, SECTORS, euros, findSector } from '../data/sectors'
import { ApiError, apiGet, apiPost, errorText, store } from '../lib/api'
import { useI18n } from '../i18n/useI18n'
import form from './FormPage.module.css'
import styles from './ProAreaPage.module.css'

const SESSION_KEY = 'youseed-pro'

interface Partner {
  company: string
  sectors: string[]
  regions: string[]
  paused: boolean
  freeLeads: number
  balanceCents: number
  leadsReceived: number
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
    name: string
    organisation: string
    email: string
    phone: string
    deadline: string
    sourceUrl: string
  }
}

type Me = { partner: Partner; leads: Lead[] }
type DisputeReason = 'fake_contact' | 'unreachable' | 'off_topic' | 'duplicate'

export function ProAreaPage() {
  const { t } = useI18n()
  const [params, setParams] = useSearchParams()
  const [session, setSession] = useState<string | null>(() => store.get(SESSION_KEY))
  const [linkError, setLinkError] = useState('')
  const exchanged = useRef(false)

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
        setSectors(data.partner.sectors)
        setRegions(data.partner.regions)
      })
      .catch(fail)
  }, [session, fail])

  useEffect(load, [load])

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
      return false
    } finally {
      setBusy(false)
    }
  }

  async function topUp(pack: string) {
    setBusy(true)
    try {
      const res = await apiPost<{ url: string }>('/pros/checkout', { pack }, session)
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
  return (
    <div className={`wrap ${form.page} ${styles.dash}`}>
      <div className={styles.head}>
        <h1>{t.proArea.hello(partner.company)}</h1>
        <button type="button" className="btn btn-ghost btn-small" onClick={onExpired}>
          {t.proArea.logout}
        </button>
      </div>

      {paid && <p className="notice notice-ok">{t.proArea.paidThanks}</p>}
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
            <button key={p.id} type="button" className={styles.packBtn} disabled={busy} onClick={() => topUp(p.id)}>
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
              <LeadCard key={lead.matchId} lead={lead} busy={busy} onDispute={(reason) => post('/pros/dispute', { matchId: lead.matchId, reason })} />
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
            {REGIONS.map((r) => (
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

function LeadCard({ lead, busy, onDispute }: { lead: Lead; busy: boolean; onDispute: (reason: DisputeReason) => void }) {
  const { t, tr, locale } = useI18n()
  const r = lead.request
  const sector = findSector(r.sector)
  const region = REGIONS.find((x) => x.slug === r.region)
  const [reason, setReason] = useState<DisputeReason>('fake_contact')
  const date = new Intl.DateTimeFormat(locale === 'nl' ? 'nl-BE' : locale === 'en' ? 'en-GB' : 'fr-BE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(lead.at))

  return (
    <li className={styles.lead}>
      <div className={styles.leadTop}>
        <span className={styles.badge}>{r.source === 'tender' ? t.proArea.tender : sector ? tr(sector.short) : r.sector}</span>
        <span className="muted">
          {date}, {region ? tr(region.name) : r.region}
          {r.postalCode ? ` ${r.postalCode}` : ''}
        </span>
        <span className={styles.cost}>{lead.status === 'refunded' ? t.proArea.refunded : lead.status === 'disputed' ? t.proArea.disputed : lead.paidWith === 'free' ? t.proArea.free : euros(lead.priceCents, locale)}</span>
      </div>
      <h3 className={styles.leadTitle}>{r.title}</h3>
      <p className={styles.leadText}>{r.description}</p>
      <div className={styles.contact}>
        {r.source === 'tender' ? (
          <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="btn btn-ink btn-small">
            {t.proArea.official}
          </a>
        ) : (
          <>
            <strong>
              {r.name}
              {r.organisation ? `, ${r.organisation}` : ''}
            </strong>
            <a href={`tel:${r.phone.replace(/\s/g, '')}`}>{r.phone}</a>
            <a href={`mailto:${r.email}`}>{r.email}</a>
          </>
        )}
      </div>
      {lead.disputable && lead.status === 'sent' && (
        <div className={styles.dispute}>
          <select className="input" value={reason} onChange={(e) => setReason(e.target.value as DisputeReason)} aria-label={t.proArea.dispute}>
            {(Object.keys(t.proArea.disputeReasons) as DisputeReason[]).map((k) => (
              <option key={k} value={k}>
                {t.proArea.disputeReasons[k]}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-ghost btn-small" disabled={busy} onClick={() => onDispute(reason)}>
            {t.proArea.dispute}
          </button>
        </div>
      )}
    </li>
  )
}
