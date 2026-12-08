import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClosingCta } from '../components/common/ClosingCta'
import { Faq } from '../components/common/Faq'
import { Compare } from '../components/home/Compare'
import { GrowStory } from '../components/home/GrowStory'
import { Hero } from '../components/home/Hero'
import { NetworkPulse } from '../components/home/NetworkPulse'
import { PagePreview } from '../components/home/PagePreview'
import { PopularProjects } from '../components/home/PopularProjects'
import { Reviews } from '../components/home/Reviews'
import { SeasonBanner } from '../components/home/SeasonBanner'
import { SectorPacket } from '../components/home/SectorPacket'
import { StickyCta } from '../components/home/StickyCta'
import { SITE_URL } from '../data/company'
import { SEASON_FREE_UNTIL, SECTORS, UNIVERSES, commissionLabel, euros, guessCountry, leadPriceFor } from '../data/sectors'
import { useI18n } from '../i18n/useI18n'
import { inSeason } from '../lib/season'
import { useReveal } from '../lib/useReveal'
import { faqJsonLd, useSeo } from '../lib/seo'
import styles from './HomePage.module.css'

/** Where each "who it's for" card leads, and the seed colour that goes with it. */
const AUDIENCES = [
  { to: '/demande', tone: 'indigo' },
  { to: '/entreprises', tone: 'leaf' },
  { to: '/demande?type=public', tone: 'pollen' },
] as const

export function HomePage() {
  const { t, tr, locale } = useI18n()
  // Prices follow the visitor's country (the full list per country is on the pros page).
  const country = guessCountry()
  const cheapest = Math.min(...SECTORS.map((s) => leadPriceFor(s, country)))
  useReveal()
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
        name: 'YouSeed',
        url: SITE_URL,
        logo: `${SITE_URL}/logo-mark.svg`,
        description: t.meta.description,
        areaServed: { '@type': 'Place', name: 'European Union' },
      },
      faqJsonLd(t.faq.items),
    ],
  })

  return (
    <>
      <Hero />

      <SeasonBanner />

      <section className={styles.trust} aria-labelledby="trust-title">
        <div className="wrap">
          <h2 id="trust-title" className="visually-hidden">
            {t.trust.title}
          </h2>
          <ul className={styles.trustList}>
            {t.trust.items.map((item) => (
              <li key={item.label} className={styles.trustItem}>
                <span className={styles.figure}>{item.figure}</span>
                <strong>{item.label}</strong>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PopularProjects />

      <NetworkPulse />

      <section className={styles.how} aria-labelledby="how-title">
        <div className="wrap">
          <h2 id="how-title">{t.how.title}</h2>
          <GrowStory steps={t.how.steps} note={t.how.note} />
          <div className={styles.sectionCta}>
            <Link to="/demande" className="btn btn-ink">
              {t.boost.howCta}
            </Link>
            <span>{t.hero.note}</span>
          </div>
        </div>
      </section>

      <PagePreview />

      <Compare />

      <Reviews />

      <section className={styles.sectors} aria-labelledby="sectors-title">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <h2 id="sectors-title">{t.sectors.title}</h2>
            <p className="lead">{t.sectors.lead}</p>
          </div>
          {UNIVERSES.map((u) => (
            <div key={u} className={styles.universe}>
              <h3 className={styles.universeTitle}>{t.sectors.universes[u]}</h3>
              <div className={styles.packets}>
                {SECTORS.filter((s) => s.universe === u).map((s) => (
                  <SectorPacket key={s.slug} sector={s} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.audiences} aria-labelledby="audiences-title">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <h2 id="audiences-title">{t.audiences.title}</h2>
            <p className="lead">{t.audiences.lead}</p>
          </div>
          <div className={styles.audienceGrid}>
            {t.audiences.items.map((item, i) => (
              <article key={item.title} className={styles.audience}>
                <span className={styles.seed} data-tone={AUDIENCES[i].tone} aria-hidden="true" />
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <Link to={AUDIENCES[i].to} className={styles.audienceLink}>
                  {item.cta}
                </Link>
              </article>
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
          <dl className={styles.prices}>
            {SECTORS.map((s) => (
              <div key={s.slug} className={styles.price}>
                <dt>{tr(s.short)}</dt>
                <dd>
                  <strong>{euros(leadPriceFor(s, country), locale)}</strong> {t.prosBand.perLead}
                </dd>
              </div>
            ))}
            <p className={styles.priceFoot}>
              {t.prosBand.from} {euros(cheapest, locale)} {t.prosBand.perLead}, {t.prosBand.commission(commissionLabel(locale))}
            </p>
          </dl>
        </div>
      </section>

      <section className={styles.faq} aria-labelledby="faq-title">
        <div className="wrap">
          <h2 id="faq-title">{t.faq.title}</h2>
          <Faq items={t.faq.items} />
        </div>
      </section>

      <ClosingCta title={t.closing.title} lead={t.closing.lead} cta={t.closing.cta} to="/demande" note={t.closing.note} />

      <StickyCta />
    </>
  )
}
