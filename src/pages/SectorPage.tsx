import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { euros, findSector } from '../data/sectors'
import { useI18n } from '../i18n/useI18n'
import { NotFoundPage } from './NotFoundPage'
import styles from './SectorPage.module.css'

export function SectorPage() {
  const { slug } = useParams()
  const { t, tr, locale } = useI18n()
  const sector = findSector(slug)

  useEffect(() => {
    if (sector) document.title = `${tr(sector.name)} — YouSeed`
  }, [sector, tr])

  if (!sector) return <NotFoundPage />

  return (
    <>
      <section className={styles.hero} data-packet={sector.packet}>
        <div className={`wrap ${styles.heroInner}`}>
          <h1 className={styles.title}>{tr(sector.name)}</h1>
          <p className={styles.pitch}>{tr(sector.pitch)}</p>
          <Link to={`/demande?s=${sector.slug}`} className="btn btn-pollen">
            {t.sectorPage.cta}
          </Link>
        </div>
      </section>

      <section className={styles.section}>
        <div className={`wrap ${styles.grid}`}>
          <div>
            <h2>{t.sectorPage.services}</h2>
            <ul className={styles.services}>
              {sector.services.map((s) => (
                <li key={s.key}>{tr(s.label)}</li>
              ))}
            </ul>
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>{t.sectorPage.ticket}</dt>
              <dd>{sector.ticket}</dd>
            </div>
            <div>
              <dt>{t.sectors.ticket}</dt>
              <dd className={styles.example}>“{tr(sector.example)}”</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className={styles.section}>
        <div className={`wrap ${styles.pros}`}>
          <div>
            <h2>{t.sectorPage.prosTitle(tr(sector.short))}</h2>
            <p className="lead">
              {t.sectorPage.price} : <strong>{euros(sector.leadPriceCents, locale)}</strong>
            </p>
          </div>
          <Link to={`/pros?s=${sector.slug}#signup`} className="btn btn-ink">
            {t.sectorPage.prosCta}
          </Link>
        </div>
      </section>
    </>
  )
}
