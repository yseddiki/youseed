import { Link } from 'react-router-dom'
import { Hero } from '../components/home/Hero'
import { SectorPacket } from '../components/home/SectorPacket'
import { SECTORS, euros } from '../data/sectors'
import { useI18n } from '../i18n/useI18n'
import styles from './HomePage.module.css'

export function HomePage() {
  const { t, tr, locale } = useI18n()
  const cheapest = Math.min(...SECTORS.map((s) => s.leadPriceCents))

  return (
    <>
      <Hero />

      <section className={styles.how} aria-labelledby="how-title">
        <div className="wrap">
          <h2 id="how-title">{t.how.title}</h2>
          <ol className={styles.steps}>
            {t.how.steps.map((step, i) => (
              <li key={step.title} className={styles.step}>
                <span className={styles.stepNumber} aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles.sectors} aria-labelledby="sectors-title">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <h2 id="sectors-title">{t.sectors.title}</h2>
            <p className="lead">{t.sectors.lead}</p>
          </div>
          <div className={styles.packets}>
            {SECTORS.map((s) => (
              <SectorPacket key={s.slug} sector={s} />
            ))}
          </div>
        </div>
      </section>

      <section className={styles.pros} aria-labelledby="pros-title">
        <div className={`wrap ${styles.prosGrid}`}>
          <div>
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
                  <strong>{euros(s.leadPriceCents, locale)}</strong> {t.prosBand.perLead}
                </dd>
              </div>
            ))}
            <p className={styles.priceFoot}>
              {t.prosBand.from} {euros(cheapest, locale)} {t.prosBand.perLead}
            </p>
          </dl>
        </div>
      </section>

      <section className={styles.public} aria-labelledby="public-title">
        <div className={`wrap ${styles.publicInner}`}>
          <div>
            <h2 id="public-title">{t.publicBand.title}</h2>
            <p className="lead">{t.publicBand.body}</p>
          </div>
          <Link to="/demande?type=public" className="btn btn-ghost">
            {t.publicBand.cta}
          </Link>
        </div>
      </section>

      <section className={styles.faq} aria-labelledby="faq-title">
        <div className="wrap">
          <h2 id="faq-title">{t.faq.title}</h2>
          <div className={styles.faqList}>
            {t.faq.items.map((item) => (
              <details key={item.q} className={styles.faqItem}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
