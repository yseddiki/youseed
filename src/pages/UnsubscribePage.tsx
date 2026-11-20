import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { apiPost } from '../lib/api'
import { useI18n } from '../i18n/useI18n'
import { useSeo } from '../lib/seo'
import form from './FormPage.module.css'

export function UnsubscribePage() {
  const { t } = useI18n()
  const [params] = useSearchParams()
  const [done, setDone] = useState(false)
  const sent = useRef(false)

  useSeo({ title: t.seo.unsubscribe.title, description: t.seo.unsubscribe.description, path: '/desinscription', noindex: true })

  useEffect(() => {
    if (sent.current) return
    sent.current = true
    // The API never reveals whether the token existed: always "done".
    apiPost('/unsubscribe', { t: params.get('t') ?? '' })
      .catch(() => undefined)
      .finally(() => setDone(true))
  }, [params])

  return (
    <div className={`wrap ${form.page}`}>
      <div className={`${form.card} ${form.narrow}`} role="status">
        <h1 style={{ fontSize: 'var(--step-3)' }}>{t.unsubscribe.title}</h1>
        <p className="lead">{done ? t.unsubscribe.done : t.unsubscribe.working}</p>
      </div>
    </div>
  )
}
