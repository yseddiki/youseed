import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClosingCta } from '../components/common/ClosingCta'
import { Compare } from '../components/common/Compare'
import { Founder } from '../components/common/Founder'
import { Faq } from '../components/common/Faq'
import { Hero } from '../components/home/Hero'
import { NetworkPulse } from '../components/home/NetworkPulse'
import { PagePreview } from '../components/home/PagePreview'
import { PopularProjects } from '../components/home/PopularProjects'
import { Reviews } from '../components/home/Reviews'
import { SectorPacket } from '../components/home/SectorPacket'
import { StickyCta } from '../components/home/StickyCta'
import { COMPANY_NAME, COMPANY_VAT, SITE_URL, SOCIAL_URLS } from '../data/company'
import { SEASON_FREE_UNTIL, SECTORS, UNIVERSES, commissionLabel, euros, guessCountry, leadPriceFor } from '../data/sectors'
import { useI18n } from '../i18n/useI18n'
import { inSeason } from '../lib/season'
import { faqJsonLd, useSeo } from '../lib/seo'
import styles from './HomePage.module.css'

export function HomePage() {
  const { t, locale } = useI18n()
  // Prices follow the visitor's country (the full list per country is on the pros page).
  const country = guessCountry()
  const cheapest = Math.min(...SECTORS.map((s) => leadPriceFor(s, country)))
  // The pros' Christmas offer, decided after mount like every seasonal block.
  const [prosXmas, setProsXmas] = useState(false)
  useEffect(() => {
    const now = new Date()
    setProsXmas(inSeason(now) && now.getTime() < SEASON_FREE_UNTIL)
  }, [])

  useSeo({
    title: t.meta.title,
    description: t.meta.description,
    path: '/',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'YouSeed',
        legalName: COMPANY_NAME,
        vatID: COMPANY_VAT,
        url: SITE_URL,
        sameAs: SOCIAL_URLS,
        logo: `${SITE_URL}/logo-mark.svg`,
        description: t.meta.description,
        areaServed: { '@type': 'Place', name: 'European Union' },
      },
      { '@context': 'https://schema.org', '@type': 'WebSite', name: 'YouSeed', url: SITE_URL, inLanguage: ['fr-BE', 'nl-BE', 'en'] },
      faqJsonLd(t.faq.items),
    ],
  })

  return (
    <>
      <Hero />


      <PopularProjects />

      <NetworkPulse />

      <PagePreview />

      <Compare />

      <Reviews />

      <section className={styles.sectors} aria-labelledby="sectors-title">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <h2 id="sectors-title">{t.sectors.title}</h2>
            <p className="lead">{t.sectors.lead}</p>
          </div>
          <div className={styles.universes}>
            {UNIVERSES.map((u) => (
              <div key={u}>
                <h3 className={styles.universeTitle}>{t.sectors.universes[u]}</h3>
                <div className={styles.packets}>
                  {SECTORS.filter((s) => s.universe === u).map((s) => (
                    <SectorPacket key={s.slug} sector={s} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.pros} aria-labelledby="pros-title">
        <div className={`wrap ${styles.prosGrid}`}>
          <div>
            {prosXmas && <p className={styles.xmas}>{t.boost.prosXmas}</p>}
            <h2 id="pros-title">{t.prosBand.title}</h2>
            <ul className={styles.points}>
              {t.prosBand.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <Link to="/pros" className="btn btn-light">
              {t.prosBand.cta}
            </Link>
          </div>
          <div className={styles.prices}>
            <span className={styles.prosPhoto} aria-hidden="true" />
            <p className={styles.priceFrom}>{t.prosBand.from}</p>
            <p className={styles.priceBig}>
              {euros(cheapest, locale)} <span>{t.prosBand.perLead}</span>
            </p>
            <p className={styles.priceFoot}>{t.prosBand.commission(commissionLabel(locale))}</p>
            <Link to="/pros#prix" className={styles.priceLink}>
              {t.prosBand.allPrices}
            </Link>
          </div>
        </div>
      </section>

      <Founder variant="short" />

      <section className={styles.faq} aria-labelledby="faq-title">
        <div className="wrap">
          <h2 id="faq-title">{t.faq.title}</h2>
          <Faq items={t.faq.items} />
        </div>
      </section>

      <ClosingCta title={t.closing.title} lead={t.closing.lead} cta={t.hero.cta} to="/demande" note={t.closing.note} image="/photos/confiance/poignee-de-main.webp" />

      <StickyCta />
    </>
  )
}
