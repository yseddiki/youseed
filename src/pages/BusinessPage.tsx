import { Link } from 'react-router-dom'
import { ClosingCta } from '../components/common/ClosingCta'
import { Faq } from '../components/common/Faq'
import { Steps } from '../components/common/Steps'
import { SECTORS } from '../data/sectors'
import { useI18n } from '../i18n/useI18n'
import { faqJsonLd, useSeo } from '../lib/seo'
import { FreePromise } from '../components/common/FreePromise'
import styles from './BusinessPage.module.css'

/** Each situation opens the request form on the right requester type and its most likely sector. */
const AUDIENCE_LINKS = ['/demande?type=entreprise&s=toiture', '/demande?type=entreprise&s=bornes-de-recharge', '/demande?type=public']
const REQUEST = '/demande?type=entreprise'

/** Demand-side landing page for property managers, companies and public bodies (formal address). */
export function BusinessPage() {
  const { t, tr } = useI18n()
  const b = t.business

  useSeo({
    title: t.seo.business.title,
    description: t.seo.business.description,
    path: '/entreprises',
    jsonLd: [faqJsonLd(b.faq)],
  })

  return (
    <>
      <section className={styles.intro}>
        <div className={`wrap ${styles.introGrid}`}>
          <div className={styles.introCopy}>
            <h1 className={styles.title}>{b.title}</h1>
            <p className="lead">{b.lead}</p>
            <div className={styles.introActions}>
              <Link to={REQUEST} className="btn btn-pollen">
                {b.cta}
              </Link>
            </div>
            <FreePromise formal />
          </div>
          <img className={styles.introPhoto} src="/photos/metiers/nettoyage.webp" srcSet="/photos/metiers/nettoyage-s.webp 480w, /photos/metiers/nettoyage.webp 1152w" sizes="(max-width: 760px) 100vw, 50vw" alt="" width={1152} height={720} fetchPriority="high" />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="business-audiences">
        <div className="wrap">
          <h2 id="business-audiences">{b.audiencesTitle}</h2>
          <div className={styles.cards}>
            {b.audiences.map((item, i) => (
              <article key={item.title} className={styles.card}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <Link to={AUDIENCE_LINKS[i] ?? REQUEST} className={styles.cardLink}>
                  {item.cta}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="business-how">
        <div className="wrap">
          <h2 id="business-how">{b.howTitle}</h2>
          <Steps steps={b.how} />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="business-cost">
        <div className={`wrap ${styles.cost}`}>
          <div>
            <h2 id="business-cost">{b.costTitle}</h2>
            <p className="lead">{b.costBody}</p>
          </div>
          <ul className={styles.points}>
            {b.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="business-sectors">
        <div className="wrap">
          <h2 id="business-sectors">{b.sectorsTitle}</h2>
          <div className={styles.sectors}>
            {SECTORS.map((s) => (
              <Link key={s.slug} to={`/secteurs/${s.slug}`} className={styles.sector} data-packet={s.packet}>
                <strong>{tr(s.short)}</strong>
                <span>{b.sectors[s.slug as keyof typeof b.sectors] ?? tr(s.name)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="business-faq">
        <div className="wrap">
          <h2 id="business-faq">{b.faqTitle}</h2>
          <Faq items={b.faq} />
        </div>
      </section>

      <ClosingCta title={b.closingTitle} lead={b.closingLead} cta={b.cta} to={REQUEST} note={b.note} />
    </>
  )
}
