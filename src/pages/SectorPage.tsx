import { Link, useParams } from 'react-router-dom'
import { ClosingCta } from '../components/common/ClosingCta'
import { Faq } from '../components/common/Faq'
import { Steps } from '../components/common/Steps'
import { COUNTRIES, euros, findSector, guessCountry, leadPriceFor, type Sector } from '../data/sectors'
import { useI18n } from '../i18n/useI18n'
import { faqJsonLd, useSeo } from '../lib/seo'
import { NotFoundPage } from './NotFoundPage'
import styles from './SectorPage.module.css'

export function SectorPage() {
  const { slug } = useParams()
  const sector = findSector(slug)
  return sector ? <SectorView sector={sector} /> : <NotFoundPage />
}

function SectorView({ sector }: { sector: Sector }) {
  const { t, tr, locale } = useI18n()
  // Landing copy lives in the dictionary; a sector added without it still gets the base page.
  const content = (t.sectorContent as Partial<Record<string, (typeof t.sectorContent)[keyof typeof t.sectorContent]>>)[sector.slug]

  useSeo({
    title: t.seo.sector(tr(sector.short)),
    description: tr(sector.pitch),
    path: `/secteurs/${sector.slug}`,
    jsonLd: content ? [faqJsonLd(content.faq)] : undefined,
  })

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
              <dd>{tr(sector.ticket)}</dd>
            </div>
            <div>
              <dt>{t.sectorPage.example}</dt>
              <dd className={styles.example}>“{tr(sector.example)}”</dd>
            </div>
          </dl>
        </div>
      </section>

      {content && (
        <>
          <section className={styles.section} aria-labelledby="sector-why">
            <div className={`wrap ${styles.why}`}>
              <h2 id="sector-why">{t.sectorPage.why}</h2>
              <p>{content.why}</p>
            </div>
          </section>

          <section className={styles.section} aria-labelledby="sector-how">
            <div className="wrap">
              <h2 id="sector-how">{t.sectorPage.howTitle}</h2>
              <Steps steps={content.steps} />
            </div>
          </section>
        </>
      )}

      <section className={styles.section} aria-labelledby="sector-coverage">
        <div className="wrap">
          <h2 id="sector-coverage">{t.sectorPage.coverageTitle}</h2>
          <p className={`lead ${styles.coverageLead}`}>{t.sectorPage.coverageLead}</p>
          <ul className={styles.regions}>
            {COUNTRIES.map((c) => (
              <li key={c.code}>{tr(c.name)}</li>
            ))}
          </ul>
        </div>
      </section>

      {content && (
        <section className={styles.section} aria-labelledby="sector-faq">
          <div className="wrap">
            <h2 id="sector-faq">{t.sectorPage.faqTitle}</h2>
            <Faq items={content.faq} />
          </div>
        </section>
      )}

      <section className={styles.section}>
        <div className="wrap">
          <div className={styles.pros}>
            <div>
              <h2>{t.sectorPage.prosTitle(tr(sector.short))}</h2>
              <p className="lead">
                {t.sectorPage.price}
                {locale === 'fr' ? ' : ' : ': '}
                <strong>{euros(leadPriceFor(sector, guessCountry()), locale)}</strong>
              </p>
            </div>
            <Link to={`/pros?s=${sector.slug}#signup`} className="btn btn-ink">
              {t.sectorPage.prosCta}
            </Link>
          </div>
        </div>
      </section>

      <ClosingCta title={t.closing.title} lead={t.closing.lead} cta={t.closing.cta} to={`/demande?s=${sector.slug}`} note={t.closing.note} />
    </>
  )
}
