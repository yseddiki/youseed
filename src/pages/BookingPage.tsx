import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { apiGet, apiPost, errorText } from '../lib/api'
import { FounderBadge } from '../components/common/Founder'
import { useI18n } from '../i18n/useI18n'
import { useSeo } from '../lib/seo'
import type { Locale } from '../i18n/types'
import form from './FormPage.module.css'
import styles from './BookingPage.module.css'

/** Canonical keys, validated by the API (POST /booking). */
const TOPICS = ['pro', 'federation', 'entreprise', 'presse', 'autre'] as const
type Topic = (typeof TOPICS)[number]

const TZ = 'Europe/Brussels'
const TAG: Record<Locale, string> = { fr: 'fr-BE', nl: 'nl-BE', en: 'en-GB' }

interface Day {
  day: string
  starts: string[]
}

interface Own {
  start: string
  end: string
  name: string
  phone: string
  status: string
  past: boolean
}

const time = (iso: string, locale: Locale) => new Intl.DateTimeFormat(TAG[locale], { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso))
const dayName = (iso: string, locale: Locale) => new Intl.DateTimeFormat(TAG[locale], { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso))
const slotLabel = (start: string, end: string, locale: Locale) => `${dayName(start, locale)}, ${time(start, locale)} – ${time(end, locale)}`

/**
 * /appel — a call with Youssef, 12:00–14:00 Brussels time on working days.
 * The link sent by the reply agents. With `?t=` (the confirmation e-mail): the booking itself, which can be cancelled.
 */
export function BookingPage() {
  const { t, locale } = useI18n()
  const b = t.booking
  const [params] = useSearchParams()
  const token = params.get('t') ?? ''

  const [days, setDays] = useState<Day[] | null>(null)
  const [minutes, setMinutes] = useState(20)
  const [start, setStart] = useState('')
  const [topic, setTopic] = useState<Topic | ''>('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState('')
  const [own, setOwn] = useState<Own | null>(null)
  const [cancelled, setCancelled] = useState(false)

  useSeo({ title: t.seo.booking.title, description: t.seo.booking.description, path: '/appel', noindex: true })

  function loadSlots() {
    apiGet<{ days: Day[]; minutes: number }>('/booking/slots')
      .then((res) => {
        setDays(res.days)
        setMinutes(res.minutes)
      })
      .catch(() => setDays([]))
  }

  useEffect(loadSlots, [])

  useEffect(() => {
    if (!token) return
    apiGet<{ booking: Own }>('/booking', { t: token })
      .then((res) => setOwn(res.booking))
      .catch((err) => setError(errorText(err, t.errors, t.common.genericError)))
    // The error text follows the language; the booking itself does not change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const end = (iso: string) => new Date(new Date(iso).getTime() + minutes * 60 * 1000).toISOString()

  async function cancelOwn() {
    setError('')
    try {
      await apiPost('/booking/cancel', { t: token })
      setCancelled(true)
      setOwn((o) => (o ? { ...o, status: 'cancelled' } : o))
      loadSlots()
    } catch (err) {
      setError(errorText(err, t.errors, t.common.genericError))
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!start) return setError(b.pick)
    const data = new FormData(event.currentTarget)
    setStatus('sending')
    try {
      await apiPost('/booking', {
        start,
        topic,
        name: data.get('name'),
        organisation: data.get('organisation'),
        email: data.get('email'),
        phone: data.get('phone'),
        note: data.get('note'),
        consent: data.get('consent') === 'on',
        locale,
        website: data.get('website'),
      })
      setStatus('done')
    } catch (err) {
      setStatus('idle')
      setError(errorText(err, t.errors, t.common.genericError))
      if (err instanceof Error && err.message === 'slot_taken') {
        setStart('')
        loadSlots()
      }
    }
  }

  if (status === 'done') {
    return (
      <div className={`wrap ${form.page}`}>
        <div className={`${form.card} ${form.narrow}`}>
          <div className={form.done} role="status">
            <h1 className={styles.doneTitle}>{b.doneTitle}</h1>
            <p className="lead">{b.doneBody(slotLabel(start, end(start), locale))}</p>
          </div>
        </div>
      </div>
    )
  }

  const showOwn = own && own.status === 'booked' && !own.past

  return (
    <div className={`wrap ${form.page}`}>
      <div className={form.layout}>
        <aside className={form.aside}>
          <h1>{b.title}</h1>
          <p className="lead">{b.lead}</p>
          <FounderBadge />
        </aside>

        <div className={form.card}>
          {showOwn && (
            <div>
              <h2>{b.viewTitle}</h2>
              <p className="lead">{b.viewBody(slotLabel(own.start, own.end, locale), own.phone)}</p>
              <button type="button" className="btn btn-ghost" onClick={cancelOwn}>
                {b.cancel}
              </button>
            </div>
          )}
          {own && own.status === 'booked' && own.past && <p className="notice">{b.past}</p>}
          {cancelled && (
            <p className="notice" role="status">
              {b.cancelled}
            </p>
          )}

          {!showOwn && (
            <form className={styles.form} onSubmit={onSubmit}>
              {!start ? (
                <fieldset>
                  <legend className="legend">
                    {b.pick} <span className={styles.zone}>· {b.timezone}</span>
                  </legend>
                  {days === null && <p className="muted">{b.loading}</p>}
                  {days?.length === 0 && <p className="muted">{b.none}</p>}
                  <div className={styles.days}>
                    {(days ?? []).map((d) => (
                      <div key={d.day} className={styles.day}>
                        <h3>{dayName(d.starts[0], locale)}</h3>
                        <div className="chips">
                          {d.starts.map((s) => (
                            <label key={s} className="chip">
                              <input type="radio" name="slot" checked={start === s} onChange={() => setStart(s)} />
                              {time(s, locale)}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </fieldset>
              ) : (
                <div className={styles.form}>
                  <div className={styles.chosen}>
                    <span>
                      {b.chosen} · <strong>{slotLabel(start, end(start), locale)}</strong>
                    </span>
                    <button type="button" className="btn btn-ghost btn-small" onClick={() => setStart('')}>
                      {b.change}
                    </button>
                  </div>
                  <fieldset>
                    <legend className="legend">{b.topic}</legend>
                    <div className="chips">
                      {TOPICS.map((key) => (
                        <label key={key} className="chip">
                          <input type="radio" name="topic" required checked={topic === key} onChange={() => setTopic(key)} />
                          {b.topics[key]}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <div className={form.row}>
                    <label className="field">
                      <span>{b.name}</span>
                      <input name="name" className="input" required maxLength={120} autoComplete="name" />
                    </label>
                    <label className="field">
                      <span>
                        {b.organisation} <small>({t.common.optional})</small>
                      </span>
                      <input name="organisation" className="input" maxLength={160} autoComplete="organization" />
                    </label>
                  </div>
                  <div className={form.row}>
                    <label className="field">
                      <span>{b.email}</span>
                      <input name="email" type="email" spellCheck={false} className="input" required maxLength={254} autoComplete="email" />
                    </label>
                    <label className="field">
                      <span>{b.phone}</span>
                      <input name="phone" type="tel" className="input" required maxLength={25} autoComplete="tel" />
                    </label>
                  </div>
                  <label className="field">
                    <span>
                      {b.note} <small>({t.common.optional})</small>
                    </span>
                    <textarea name="note" className="input" maxLength={1000} rows={3} />
                  </label>
                  <label className="check">
                    <input type="checkbox" name="consent" required />
                    <span>{b.consent}</span>
                  </label>
                  <div className="honeypot" aria-hidden="true">
                    <label>
                      Website
                      <input name="website" tabIndex={-1} autoComplete="off" />
                    </label>
                  </div>
                  <div>
                    <button type="submit" className="btn btn-pollen" disabled={status === 'sending'}>
                      {status === 'sending' ? t.common.sending : b.submit}
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
          {error && (
            <p className="notice notice-error" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
