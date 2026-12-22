import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CountrySelect } from '../components/common/CountrySelect'
import { LocalPros } from '../components/sectors/LocalPros'
import { REGIONS, REQUESTER_TYPES, SECTORS, TIMINGS, euros, findSector, guessCountry, regionsOf, type CountryCode, type RequesterType, type Timing } from '../data/sectors'
import { API, ApiError, apiPost, errorText, store } from '../lib/api'
import { rememberClient } from '../lib/clientKey'
import { useI18n } from '../i18n/useI18n'
import { useSeo } from '../lib/seo'
import { Planting } from '../components/client/Planting'
import { FreePromise } from '../components/common/FreePromise'
import { belgianRegion, locate } from '../lib/locate'
import styles from './FormPage.module.css'

interface Form {
  sector: string
  services: string[]
  /** Optional answers to the sector's questions: question key → option key. */
  details: Record<string, string>
  description: string
  region: string
  postalCode: string
  timing: Timing | ''
  budget: string
  /** Empty until chosen: the trade then says who usually asks (see `who`). */
  requesterType: RequesterType | ''
  name: string
  organisation: string
  email: string
  phone: string
  consent: boolean
}

const TOTAL = 3

type IntakeModule = typeof import('../data/intake')

/** What to ask for the trade, downloaded once the form is on screen. If it never comes, the form works without. */
function useIntake(): IntakeModule | null {
  const [intake, setIntake] = useState<IntakeModule | null>(null)
  useEffect(() => {
    let alive = true
    import('../data/intake').then((mod) => alive && setIntake(mod)).catch(() => undefined)
    return () => {
      alive = false
    }
  }, [])
  return intake
}

/** Name, e-mail and phone kept on this device after a request went out, to fill the next one (« Effacer » forgets them). */
const CONTACT_KEY = 'youseed-contact'
type Contact = Pick<Form, 'requesterType' | 'name' | 'organisation' | 'email' | 'phone'>

function savedContact(): Partial<Contact> | null {
  try {
    const raw = store.get(CONTACT_KEY)
    return raw ? (JSON.parse(raw) as Partial<Contact>) : null
  } catch {
    return null
  }
}

export function RequestPage() {
  const { t, tr, locale } = useI18n()
  const [params] = useSearchParams()
  const [step, setStep] = useState(1)
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle')
  const [error, setError] = useState('')
  const [matched, setMatched] = useState<number | null>(null)
  const navigate = useNavigate()
  /** The request waits for its 1 € (« planter ») before reaching the pros. */
  const [pay, setPay] = useState<{ token: string; cents: number; expressCents?: number; formal: boolean } | null>(null)
  const [waiver, setWaiver] = useState(false)
  const [where, setWhere] = useState<'idle' | 'busy' | 'fail'>('idle')
  const fillFromPosition = async () => {
    setWhere('busy')
    const found = await locate()
    if (!found) return setWhere('fail')
    setCountry(found.country)
    setForm((f) => ({ ...f, region: found.region || (regionsOf(found.country).length === 1 ? regionsOf(found.country)[0].slug : ''), postalCode: found.postalCode || f.postalCode }))
    setWhere(found.region ? 'idle' : 'fail')
  }
  // Only narrows the list of regions: the request itself carries its region.
  const [country, setCountry] = useState<CountryCode>(() => (REGIONS.find((x) => x.slug === params.get('r'))?.country as CountryCode | undefined) ?? guessCountry())
  const [form, setForm] = useState<Form>(() => {
    const type = params.get('type')
    // The home page hands over the sector and the need already picked there.
    const start = findSector(params.get('s') ?? undefined) ?? SECTORS[0]
    const preset = start.services.some((s) => s.key === params.get('sv')) ? [params.get('sv') as string] : []
    return {
      // No sector picked for the visitor: a leak should not open on heat-pump questions.
      sector: findSector(params.get('s') ?? undefined)?.slug ?? '',
      services: preset,
      details: {},
      description: params.get('q') ?? '',
      // A province page hands over its province (/secteurs/:slug/:region → ?r=).
      region: REGIONS.some((x) => x.slug === params.get('r')) ? (params.get('r') as string) : '',
      postalCode: '',
      timing: '',
      budget: '',
      requesterType: REQUESTER_TYPES.includes(type as RequesterType) ? (type as RequesterType) : '',
      name: '',
      organisation: '',
      email: '',
      phone: '',
      consent: false,
    }
  })
  const chosen = Boolean(findSector(form.sector))
  // Read only after the first render: the pre-rendered page has to match what the browser draws.
  const [remembered, setRemembered] = useState(false)
  useEffect(() => {
    const saved = savedContact()
    if (!saved?.email) return
    setForm((f) => ({
      ...f,
      // A type given by the link (?type=) wins over the one remembered.
      requesterType: params.get('type') ? f.requesterType : REQUESTER_TYPES.includes(saved.requesterType as RequesterType) ? (saved.requesterType as RequesterType) : f.requesterType,
      name: f.name || (saved.name ?? ''),
      organisation: f.organisation || (saved.organisation ?? ''),
      email: f.email || (saved.email ?? ''),
      phone: f.phone || (saved.phone ?? ''),
    }))
    setRemembered(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function forget() {
    store.set(CONTACT_KEY, null)
    setRemembered(false)
    setForm((f) => ({ ...f, name: '', organisation: '', email: '', phone: '' }))
  }

  /** A Belgian postal code names its province: the list follows what is typed. */
  function setPostal(value: string) {
    const postalCode = value.toUpperCase()
    const region = country === 'be' && /^\d{4}$/.test(postalCode.trim()) ? belgianRegion(postalCode.trim()) : ''
    setForm((f) => ({ ...f, postalCode, region: region || f.region }))
  }
  // A visitor sent here with the trade already chosen (home tile, trade page, ad) sees it folded to one line:
  // the needs, and « Continuer », come up to the first screen. « Changer » opens the full list again.
  const [pickTrade, setPickTrade] = useState(() => !findSector(params.get('s') ?? undefined))
  const sector = findSector(form.sector) ?? SECTORS[0]
  const intake = useIntake()
  // Only what matters for the needs ticked: four questions at most, none while nothing is ticked.
  const questions = chosen && intake ? intake.questionsFor(sector.slug, form.services) : []
  const guide = chosen ? intake?.INTAKE[sector.slug] : undefined
  const budgetExample = chosen && intake ? intake.budgetExample(sector.slug, form.services) : null
  // Office cleaning, catering, websites: a company asks, most of the time. The choice stays on the last step.
  const who: RequesterType = form.requesterType || (chosen && sector.universe === 'entreprises' ? 'entreprise' : 'particulier')
  /** Answers to questions still on screen: a need unticked takes its answers away. */
  const answers = Object.fromEntries(questions.filter((q) => form.details[q.key]).map((q) => [q.key, form.details[q.key]]))

  useSeo({ title: t.seo.request.title, description: t.seo.request.description, path: '/demande' })

  // Anonymous step counters (POST /funnel): where visitors leave the form. Each step once per visit.
  const tracked = useRef(new Set<string>())
  function track(step: string) {
    if (tracked.current.has(step)) return
    tracked.current.add(step)
    void fetch(`${API}/funnel`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ step }), keepalive: true }).catch(() => {})
  }
  useEffect(() => {
    track(step === 1 ? 'open' : `step${step}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  // On a phone « Continuer » sits at the bottom of the card: bring the next step, and the result, back into view.
  const cardTop = useRef<HTMLFormElement>(null)
  useEffect(() => {
    const card = cardTop.current
    if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: 'start' })
  }, [step])
  useEffect(() => {
    if (matched !== null || pay) window.scrollTo({ top: 0 })
  }, [matched, pay])

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  /** A trade picked from the list: the list folds to one line, so on a phone the needs show up right under it. */
  function pickSector(slug: string) {
    setForm((f) => ({ ...f, sector: slug, services: [], details: {} }))
    setPickTrade(false)
    requestAnimationFrame(() => {
      const card = cardTop.current
      if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: 'start' })
    })
  }

  function toggleService(key: string) {
    setForm((f) => ({ ...f, services: f.services.includes(key) ? f.services.filter((s) => s !== key) : [...f.services, key] }))
  }

  /** One answer per question; choosing it again clears it (every question is optional). */
  function toggleDetail(question: string, option: string) {
    setForm((f) => {
      const details = { ...f.details }
      if (details[question] === option) delete details[question]
      else details[question] = option
      return { ...f, details }
    })
  }

  function next(event: FormEvent) {
    event.preventDefault()
    setError('')
    const element = event.currentTarget as HTMLFormElement
    const missing = element.querySelector<HTMLInputElement>('input:invalid, select:invalid, textarea:invalid')
    if (missing) {
      // Counted like the other errors (GET /admin/funnel): which field stops people.
      track(`error:field_${['region', 'timing', 'name', 'email', 'phone', 'consent'].includes(missing.name) ? missing.name : 'other'}`)
      missing.scrollIntoView({ block: 'center' })
      element.reportValidity()
      return
    }
    // Step 1 is guided: a ticked need or answer is enough, the sentence is a bonus.
    if (step === 1 && !chosen) {
      track('error:need_choice')
      return setError(t.errors.need_choice)
    }
    if (step === 1 && form.description.trim().length < 15 && !form.services.length) {
      track('error:need_choice')
      return setError(t.errors.need_choice)
    }
    // A lockout or a leak doesn't wait: « Au plus vite » is ticked in advance, one tap changes it.
    if (step === 1 && !form.timing && form.services.some((s) => guide?.urgent?.includes(s))) set('timing', 'urgent')
    if (step < TOTAL) return setStep(step + 1)
    void submit(event.currentTarget as HTMLFormElement)
  }

  /** What the pros read as the project: the client's sentence, or one built from the ticked needs. */
  function describe() {
    const text = form.description.trim()
    if (text.length >= 15) return text
    const needs = sector.services.filter((s) => form.services.includes(s.key)).map((s) => tr(s.label))
    // Also the title of the request, in the pros' list and in the subject of their e-mails: the need comes first.
    const auto = needs.length ? `${needs.join(', ')} — ${tr(sector.short)}` : `${t.request.autoPrefix} — ${tr(sector.name)}`
    return text ? `${auto}. ${text}` : auto
  }

  async function submit(element: HTMLFormElement) {
    const honeypot = (element.elements.namedItem('website') as HTMLInputElement | null)?.value ?? ''
    setStatus('sending')
    track('submit')
    try {
      const res = await apiPost<{ matched: number; t?: string; pay?: { token: string; cents: number; expressCents?: number; formal: boolean } }>('/requests', { ...form, requesterType: who, details: answers, budget: budgetExample === null ? '' : form.budget, description: describe(), locale, website: honeypot })
      store.set(CONTACT_KEY, JSON.stringify({ requesterType: who, name: form.name, organisation: form.organisation, email: form.email, phone: form.phone } satisfies Contact))
      track('sent')
      if (res.pay) setPay(res.pay)
      else if (res.t) {
        // Their space opens at once (no password): the request planted, the pros' answers to come, all their requests.
        rememberClient(res.t)
        navigate(`/ma-demande?t=${encodeURIComponent(res.t)}&planted=1`, { replace: true })
        return
      } else setMatched(res.matched)
      setStatus('idle')
    } catch (err) {
      track(`error:${err instanceof ApiError ? err.code : 'server_error'}`)
      // A postal code of another country: back to « Où et quand », where it is typed.
      if (err instanceof ApiError && err.code === 'invalid_postal') setStep(2)
      setStatus('error')
      setError(errorText(err, t.errors, t.common.genericError))
    }
  }

  async function plant(event: FormEvent | null, express = false) {
    event?.preventDefault()
    if (!pay) return
    setStatus('sending')
    try {
      const res = await apiPost<{ url: string }>('/requests/checkout', { token: pay.token, waiver, express })
      window.location.assign(res.url)
    } catch (err) {
      setStatus('error')
      setError(errorText(err, t.errors, t.common.genericError))
    }
  }

  if (pay) {
    const p = pay.formal ? t.request.payFormal : t.request.pay
    const price = euros(pay.cents, locale)
    return (
      <div className={`wrap ${styles.page}`}>
        <form className={`${styles.card} ${styles.narrow}`} onSubmit={plant}>
          <h2>{p.title}</h2>
          <p className="lead">{p.lead(price)}</p>
          <p className="muted">{p.refund}</p>
          <label className="check">
            <input type="checkbox" required checked={waiver} onChange={(e) => setWaiver(e.target.checked)} />
            <span>{p.waiver}</span>
          </label>
          {status === 'error' && error && (
            <p className="notice notice-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn btn-pollen" disabled={status === 'sending' || !waiver}>
            {status === 'sending' ? t.common.sending : p.button(price)}
          </button>
          {pay.expressCents ? (
            <>
              <p className="muted">{p.expressHint}</p>
              <button type="button" className="btn btn-ink" disabled={status === 'sending' || !waiver} onClick={() => plant(null, true)}>
                {p.express(euros(pay.expressCents, locale))}
              </button>
            </>
          ) : null}
        </form>
      </div>
    )
  }

  if (matched !== null) {
    return (
      <div className={`wrap ${styles.page}`}>
        <div className={`${styles.card} ${styles.narrow}`}>
          <div className={styles.done} role="status">
            <h2>{t.request.doneTitle}</h2>
            {/* Reaching this screen means nothing was paid: the request is free for this client. */}
            <Planting
              steps={who === 'particulier' ? t.request.plant.steps : t.request.plant.stepsFormal}
              free={who === 'particulier' ? t.request.plant.free : t.request.plant.freeFormal}
              label={t.request.plant.label}
            />
            <p className="lead">{matched > 0 ? t.request.doneMatched(matched) : t.request.doneWaiting}</p>
            <Link to="/" className="btn btn-ghost">
              {t.request.another}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.paper}>
    <div className={`wrap ${styles.page}`}>
      <div className={styles.requestLayout}>
        <div className={styles.requestIntro}>
          <h1>{t.request.title}</h1>
          <p className={`lead ${styles.requestLead}`}>{t.hero.lead}</p>
          <FreePromise compact className={styles.introPromise} />
        </div>

        <form ref={cardTop} className={`${styles.card} ${styles.requestForm}`} onSubmit={next} noValidate>
          {params.get('unpaid') === '1' && <p className="notice notice-error">{t.request.pay.cancelled}</p>}
          {/* The three steps named on top of the card, the current one inked: the visitor always knows where they are. */}
          <ol className={styles.stepper} aria-label={t.request.stepOf(step, TOTAL)}>
            {t.request.steps.map((name, i) => (
              <li key={name} data-state={i + 1 < step ? 'done' : i + 1 === step ? 'current' : 'next'} aria-current={i + 1 === step ? 'step' : undefined}>
                <span className={styles.stepBar} aria-hidden="true" />
                <span className={styles.stepName}>
                  <span className={styles.stepNum} aria-hidden="true">
                    {i + 1}
                  </span>
                  {name}
                </span>
              </li>
            ))}
          </ol>
          <h2 className={styles.stepTitle}>{t.request.steps[step - 1]}</h2>

          {step === 1 && (
            <>
              {chosen && !pickTrade ? (
                <div className={styles.tradePicked}>
                  <span className="legend">{t.request.sector}</span>
                  <span className={styles.tradePickedName}>
                    <span className={styles.tradeThumb} style={{ backgroundImage: `url(/photos/metiers/${sector.slug}-s.webp)` }} aria-hidden="true" />
                    {tr(sector.short)}
                  </span>
                  <button type="button" className={styles.tradeChange} onClick={() => setPickTrade(true)}>
                    {t.request.changeTrade}
                  </button>
                </div>
              ) : (
              <fieldset>
                <legend className="legend">{t.request.sector}</legend>
                <div className="chips">
                  {SECTORS.map((s) => (
                    <label key={s.slug} className={`chip ${styles.tradeChip}`}>
                      <input type="radio" name="sector" checked={form.sector === s.slug} onChange={() => pickSector(s.slug)} />
                      <span className={styles.tradeThumb} style={{ backgroundImage: `url(/photos/metiers/${s.slug}-s.webp)` }} aria-hidden="true" />
                      {tr(s.short)}
                    </label>
                  ))}
                </div>
              </fieldset>
              )}
              {chosen && (
              <>
              <fieldset>
                <legend className="legend">
                  {t.request.services} <span className="hint">({t.request.servicesHint})</span>
                </legend>
                <div className="chips">
                  {sector.services.map((s) => (
                    <label key={s.key} className="chip">
                      <input type="checkbox" checked={form.services.includes(s.key)} onChange={() => toggleService(s.key)} />
                      {tr(s.label)}
                    </label>
                  ))}
                </div>
              </fieldset>
              {questions.length > 0 && (
                <div className={styles.details}>
                  <div>
                    <p className="legend">{t.request.details}</p>
                    <p className="hint">{t.request.detailsHint}</p>
                  </div>
                  {questions.map((question) => (
                    <fieldset key={question.key}>
                      <legend className={styles.question}>{tr(question.label)}</legend>
                      <div className="chips">
                        {question.options.map((option) => (
                          <label key={option.key} className="chip">
                            <input type="checkbox" checked={form.details[question.key] === option.key} onChange={() => toggleDetail(question.key, option.key)} />
                            {tr(option.label)}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  ))}
                </div>
              )}
              <label className="field">
                <span>
                  {t.request.description} <small>({t.common.optional})</small>
                </span>
                <textarea className={`input ${styles.short}`} maxLength={3000} value={form.description} placeholder={tr(sector.example)} onChange={(e) => set('description', e.target.value)} />
                <small>{guide ? tr(guide.tell) : t.request.descriptionHint}</small>
              </label>
              </>
              )}
            </>
          )}

          {step === 2 && (
            <>
              {/* Remote work is matched in the client's country: no position, no postal code to give. */}
              {!sector.remote && (
              <div>
                <button type="button" className="btn btn-ghost" disabled={where === 'busy'} onClick={fillFromPosition}>
                  {where === 'busy' ? t.request.locating : t.request.locate}
                </button>
                {where === 'fail' && (
                  <p className="hint" role="status">
                    {t.request.locateFail}
                  </p>
                )}
              </div>
              )}
              <CountrySelect
                value={country}
                onChange={(next) => {
                  setCountry(next)
                  const only = regionsOf(next)
                  setForm((f) => ({ ...f, region: only.length === 1 ? only[0].slug : '', postalCode: '' }))
                }}
              />
              <div className={styles.row}>
                {!sector.remote && (
                <label className="field">
                  <span>
                    {t.request.postalCode} <small>({t.common.optional})</small>
                  </span>
                  <input className="input" maxLength={10} autoComplete="postal-code" inputMode={country === 'be' || country === 'fr' ? 'numeric' : undefined} value={form.postalCode} onChange={(e) => setPostal(e.target.value)} />
                </label>
                )}
                <label className="field">
                  <span>{t.request.region}</span>
                  <select className="input" name="region" required value={form.region} onChange={(e) => set('region', e.target.value)}>
                    <option value="" disabled>
                      {t.request.regionPlaceholder}
                    </option>
                    {regionsOf(country).map((r) => (
                      <option key={r.slug} value={r.slug}>
                        {tr(r.name)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {form.region && <LocalPros sector={sector.slug} region={form.region} heading={false} />}
              <fieldset>
                <legend className="legend">{guide?.timing?.legend ? tr(guide.timing.legend) : t.request.timing}</legend>
                <div className="chips">
                  {TIMINGS.map((key) => (
                    <label key={key} className="chip">
                      <input type="radio" name="timing" required checked={form.timing === key} onChange={() => set('timing', key)} />
                      {guide?.timing?.labels[key] ? tr(guide.timing.labels[key]) : t.request.timings[key]}
                    </label>
                  ))}
                </div>
              </fieldset>
              {budgetExample !== null && (
              <label className="field">
                <span>
                  {t.request.budget} <small>({t.common.optional})</small>
                </span>
                <input className="input" maxLength={60} value={form.budget} placeholder={t.request.budgetPlaceholder(euros(budgetExample * 100, locale))} onChange={(e) => set('budget', e.target.value)} />
              </label>
              )}
            </>
          )}

          {step === 3 && (
            <>
              {remembered && (
                <p className={`hint ${styles.remembered}`}>
                  {t.request.remembered}{' '}
                  <button type="button" className={styles.tradeChange} onClick={forget}>
                    {t.request.forget}
                  </button>
                </p>
              )}
              <fieldset>
                <legend className="legend">{t.request.requesterType}</legend>
                <div className="chips">
                  {REQUESTER_TYPES.map((key) => (
                    <label key={key} className="chip">
                      <input type="radio" name="requesterType" checked={who === key} onChange={() => set('requesterType', key)} />
                      {t.request.requesterTypes[key]}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className={styles.row}>
                <label className="field">
                  <span>{t.request.name}</span>
                  <input className="input" name="name" required maxLength={120} autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} />
                </label>
                {who !== 'particulier' && (
                  <label className="field">
                    <span>{t.request.organisation}</span>
                    <input className="input" maxLength={160} autoComplete="organization" value={form.organisation} onChange={(e) => set('organisation', e.target.value)} />
                  </label>
                )}
              </div>
              <div className={styles.row}>
                <label className="field">
                  <span>{t.request.email}</span>
                  <input className="input" name="email" type="email" spellCheck={false} required maxLength={254} autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
                </label>
                <label className="field">
                  <span>{t.request.phone}</span>
                  <input className="input" name="phone" type="tel" required maxLength={25} autoComplete="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
                  <small>{t.request.phoneHint}</small>
                </label>
              </div>
              <label className="check">
                <input type="checkbox" name="consent" required checked={form.consent} onChange={(e) => set('consent', e.target.checked)} />
                <span>{t.request.consent}</span>
              </label>
              <div className="honeypot" aria-hidden="true">
                <label>
                  Website
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
            </>
          )}

          {error && (
            <p className="notice notice-error" role="alert">
              {error}
            </p>
          )}

          <div className={styles.actions}>
            {step > 1 ? (
              <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>
                {t.common.back}
              </button>
            ) : (
              <span />
            )}
            <button type="submit" className={step === TOTAL ? 'btn btn-pollen' : 'btn btn-ink'} disabled={status === 'sending'}>
              {status === 'sending' ? t.common.sending : step === TOTAL ? t.request.submit : t.common.next}
            </button>
          </div>
          {/* What the visitor keeps, said again next to the button: free, no commitment, the number hidden. */}
          <ul className={styles.reassure}>
            {t.boost.checks.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </form>
        <aside className={styles.requestSteps}>
          <ol className={styles.list}>
            {t.how.steps.map((s) => (
              <li key={s.title}>
                <strong>{s.title}</strong>
                {s.body}
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
    </div>
  )
}
