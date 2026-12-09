import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { apiPost, errorText } from '../lib/api'
import { FounderBadge } from '../components/common/Founder'
import { useI18n } from '../i18n/useI18n'
import { useSeo } from '../lib/seo'
import form from './FormPage.module.css'
import styles from './ContactPage.module.css'

/** Canonical keys, validated by the API (POST /contact). */
const TOPICS = ['demande', 'pro', 'entreprise', 'presse', 'autre'] as const
type Topic = (typeof TOPICS)[number]

const MIN_MESSAGE = 15

export function ContactPage() {
  const { t, locale } = useI18n()
  const c = t.contact
  const [params] = useSearchParams()
  const [topic, setTopic] = useState<Topic | ''>(() => {
    const asked = params.get('sujet')
    return TOPICS.includes(asked as Topic) ? (asked as Topic) : ''
  })
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState('')

  useSeo({ title: t.seo.contact.title, description: t.seo.contact.description, path: '/contact' })

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const data = new FormData(event.currentTarget)
    const message = String(data.get('message') ?? '').trim()
    if (message.length < MIN_MESSAGE) return setError(t.errors.message_short)
    setStatus('sending')
    try {
      await apiPost('/contact', {
        name: data.get('name'),
        email: data.get('email'),
        phone: data.get('phone'),
        organisation: data.get('organisation'),
        topic,
        message,
        consent: data.get('consent') === 'on',
        locale,
        website: data.get('website'),
      })
      setStatus('done')
    } catch (err) {
      setStatus('idle')
      setError(errorText(err, t.errors, t.common.genericError))
    }
  }

  if (status === 'done') {
    return (
      <div className={`wrap ${form.page}`}>
        <div className={`${form.card} ${form.narrow}`}>
          <div className={form.done} role="status">
            <h1 className={styles.doneTitle}>{c.doneTitle}</h1>
            <p className="lead">{c.doneBody}</p>
            <Link to="/" className="btn btn-ghost">
              {c.doneCta}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={form.paper}>
      <div className={`wrap ${form.page}`}>
      <div className={form.layout}>
        <aside className={form.aside}>
          <h1>{c.title}</h1>
          <p className="lead">{c.lead}</p>
          <FounderBadge />
          <p>
            <Link to="/appel" className="btn btn-ghost btn-small">
              {c.callCta}
            </Link>
          </p>
          <p className={styles.hint}>
            {c.requestHint} <Link to="/demande">{c.requestCta}</Link>
          </p>
        </aside>

        <form className={form.card} onSubmit={onSubmit}>
          <fieldset>
            <legend className="legend">{c.topic}</legend>
            <div className="chips">
              {TOPICS.map((key) => (
                <label key={key} className="chip">
                  <input type="radio" name="topic" required checked={topic === key} onChange={() => setTopic(key)} />
                  {c.topics[key]}
                </label>
              ))}
            </div>
          </fieldset>
          <div className={form.row}>
            <label className="field">
              <span>{c.name}</span>
              <input name="name" className="input" required maxLength={120} autoComplete="name" />
            </label>
            <label className="field">
              <span>
                {c.organisation} <small>({t.common.optional})</small>
              </span>
              <input name="organisation" className="input" maxLength={160} autoComplete="organization" />
            </label>
          </div>
          <div className={form.row}>
            <label className="field">
              <span>{c.email}</span>
              <input name="email" type="email" spellCheck={false} className="input" required maxLength={254} autoComplete="email" />
            </label>
            <label className="field">
              <span>
                {c.phone} <small>({t.common.optional})</small>
              </span>
              <input name="phone" type="tel" className="input" maxLength={25} autoComplete="tel" />
            </label>
          </div>
          <label className="field">
            <span>{c.message}</span>
            <textarea name="message" className="input" required minLength={MIN_MESSAGE} maxLength={3000} />
            <small>{c.messageHint}</small>
          </label>
          <label className="check">
            <input type="checkbox" name="consent" required />
            <span>{c.consent}</span>
          </label>
          <div className="honeypot" aria-hidden="true">
            <label>
              Website
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          {error && (
            <p className="notice notice-error" role="alert">
              {error}
            </p>
          )}
          <div>
            <button type="submit" className="btn btn-pollen" disabled={status === 'sending'}>
              {status === 'sending' ? t.common.sending : c.submit}
            </button>
          </div>
        </form>
      </div>
      </div>
    </div>
  )
}
