import { Link, useParams } from 'react-router-dom'
import { ClosingCta } from '../components/common/ClosingCta'
import { Faq } from '../components/common/Faq'
import { GuideLinks } from '../components/guides/GuideLinks'
import { FreePromise } from '../components/common/FreePromise'
import { SITE_URL } from '../data/company'
import { REGIONS, findSector } from '../data/sectors'
import { guidesOf } from '../data/guides'
import { URGENT_PAGES } from '../data/urgent'
import { localizedPath } from '../i18n/types'
import { useI18n } from '../i18n/useI18n'
import { faqJsonLd, useSeo } from '../lib/seo'
import { NotFoundPage } from './NotFoundPage'
import sector from './SectorPage.module.css'
import styles from './UrgentPage.module.css'

const PROVINCES = REGIONS.filter((r) => r.country === 'be')

/**
 * An urgent problem (/urgences/:slug), as people search for it: what to do while waiting, what to write, then the
 * request already set on the trade and the need. Linked from the trade pages.
 */
export function UrgentPage() {
  const { slug } = useParams()
  const { t, tr, locale } = useI18n()
  const page = URGENT_PAGES.find((p) => p.slug === slug)
  const trade = page ? findSector(page.sector) : undefined
  const copy = page ? t.urgent.pages[page.slug] : undefined
  const path = `/urgences/${slug ?? ''}`
  const faq = copy ? [...copy.faq, t.faq.items[0]] : []
  const url = (p: string) => `${SITE_URL}${localizedPath(p, locale)}`
  useSeo({
    title: copy?.seoTitle ?? '',
    description: copy?.seoDescription ?? '',
    path,
    noindex: !copy,
    jsonLd: copy && trade
      ? [
          faqJsonLd(faq),
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: t.sectorPage.breadcrumbHome, item: url('/') },
              { '@type': 'ListItem', position: 2, name: tr(trade.name), item: url(`/secteurs/${trade.slug}`) },
              { '@type': 'ListItem', position: 3, name: copy.title, item: url(path) },
            ],
          },
        ]
      : undefined,
  })
  if (!page || !trade || !copy) return <NotFoundPage />

  const ask = `/demande?${new URLSearchParams({ s: trade.slug, sv: page.service }).toString()}`
  const pro = tr(trade.short)

  return (
    <>
      <section className={sector.hero} data-packet={trade.packet}>
        <div className={`wrap ${sector.heroInner}`}>
          <div className={sector.heroCopy}>
            <h1 className={sector.title}>{copy.title}</h1>
            <p className={sector.pitch}>{copy.lead}</p>
            <span className={sector.heroPhoto} style={{ backgroundImage: `url(/photos/metiers/${trade.slug}.webp)` }} aria-hidden="true" />
          </div>
          <div className={sector.start}>
            <Link to={ask} className="btn btn-pollen">
              {t.hero.cta}
            </Link>
            <FreePromise compact flat />
          </div>
        </div>
      </section>

      <section className={sector.section} aria-labelledby="urgent-wait">
        <div className={`wrap ${styles.columns}`}>
          <div>
            <h2 id="urgent-wait">{t.urgent.waitTitle}</h2>
            <ol className={styles.steps}>
              {copy.wait.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
          </div>
          <div>
            <h2 id="urgent-describe">{t.urgent.describeTitle}</h2>
            <ul className={styles.points}>
              {copy.describe.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <Link to={ask} className="btn btn-ink btn-small">
              {t.hero.cta}
            </Link>
          </div>
        </div>
      </section>

      <section className={sector.section} aria-labelledby="urgent-guides">
        <div className="wrap">
          <h2 id="urgent-guides">{t.guides.sectorTitle}</h2>
          <GuideLinks guides={guidesOf(trade.slug)} />
        </div>
      </section>

      <section className={sector.section} aria-labelledby="urgent-provinces">
        <div className="wrap">
          <h2 id="urgent-provinces">{t.urgent.regionsTitle(pro)}</h2>
          <ul className={sector.regions}>
            {PROVINCES.map((r) => (
              <li key={r.slug}>
                <Link to={`/secteurs/${trade.slug}/${r.slug}`}>{tr(r.name)}</Link>
              </li>
            ))}
          </ul>
          <p className={styles.tradeLink}>
            <Link to={`/secteurs/${trade.slug}`}>{t.urgent.sectorLink(pro)}</Link>
          </p>
        </div>
      </section>

      <section className={sector.section} aria-labelledby="urgent-faq">
        <div className="wrap">
          <h2 id="urgent-faq">{t.urgent.faqTitle}</h2>
          <Faq items={faq} />
        </div>
      </section>

      <ClosingCta title={t.closing.title} lead={t.closing.lead} cta={t.hero.cta} to={ask} note={t.closing.note} />
    </>
  )
}
