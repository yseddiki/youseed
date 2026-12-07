import { Link } from 'react-router-dom'
import { LogoMark } from '../brand/Logo'
import { useI18n } from '../i18n/useI18n'
import { useSeo } from '../lib/seo'
import form from './FormPage.module.css'

export function NotFoundPage() {
  const { t } = useI18n()

  useSeo({ title: t.seo.notFound.title, description: t.seo.notFound.description, noindex: true })

  return (
    <div className={`wrap ${form.page}`}>
      <div className={form.done} style={{ alignItems: 'flex-start', gap: 20 }}>
        <LogoMark size={64} />
        <h1 style={{ color: 'var(--indigo)' }}>{t.notFound.title}</h1>
        <p className="lead">{t.notFound.body}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Link to="/demande" className="btn btn-ink">
            {t.nav.request}
          </Link>
          <Link to="/pros" className="btn btn-ghost">
            {t.nav.pros}
          </Link>
          <Link to="/" className="btn btn-ghost">
            {t.notFound.cta}
          </Link>
        </div>
      </div>
    </div>
  )
}
