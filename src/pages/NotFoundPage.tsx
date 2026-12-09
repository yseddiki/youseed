import { Link } from 'react-router-dom'
import { SECTORS } from '../data/sectors'
import { useI18n } from '../i18n/useI18n'
import { useSeo } from '../lib/seo'
import form from './FormPage.module.css'
import styles from './NotFoundPage.module.css'

/** The trades people ask for most, so a dead link still leads somewhere useful. */
const FEATURED = ['plomberie', 'chauffagiste', 'toiture', 'electricite', 'pompe-a-chaleur', 'demenagement']

export function NotFoundPage() {
  const { t, tr } = useI18n()

  useSeo({ title: t.seo.notFound.title, description: t.seo.notFound.description, noindex: true })

  return (
    <div className={form.paper}>
      <div className={`wrap ${styles.page}`}>
        <p className={styles.code} aria-hidden="true">
          404
        </p>
        <h1 className={styles.title}>{t.notFound.title}</h1>
        <p className="lead">{t.notFound.body}</p>
        <div className={styles.actions}>
          <Link to="/" className="btn btn-ink">
            {t.notFound.cta}
          </Link>
          <Link to="/demande">{t.nav.request}</Link>
        </div>
        <h2 className={styles.subtitle}>{t.hero.chooseTrade}</h2>
        <ul className={styles.trades}>
          {SECTORS.filter((s) => FEATURED.includes(s.slug)).map((s) => (
            <li key={s.slug}>
              <Link to={`/secteurs/${s.slug}`}>
                <img src={`/photos/metiers/mini/${s.slug}.webp`} alt="" width={48} height={30} loading="lazy" decoding="async" />
                {tr(s.short)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
