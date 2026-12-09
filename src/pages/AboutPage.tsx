import { LogoMark } from '../brand/Logo'
import { ClosingCta } from '../components/common/ClosingCta'
import { Founder } from '../components/common/Founder'
import { useI18n } from '../i18n/useI18n'
import { useSeo } from '../lib/seo'
import styles from './AboutPage.module.css'

/** Order matches `about.logo` in the dictionary: left leaf, right leaf, stem, seed. */
const LOGO_PARTS = ['indigo', 'leaf', 'ink', 'pollen'] as const

export function AboutPage() {
  const { t } = useI18n()
  const a = t.about

  useSeo({ title: t.seo.about.title, description: t.seo.about.description, path: '/a-propos' })

  return (
    <>
      <section className={styles.intro}>
        <div className="wrap">
          <h1 className={styles.title}>{a.title}</h1>
          <p className="lead">{a.lead}</p>
          <span className={styles.introPhoto} aria-hidden="true" />
        </div>
      </section>

      <Founder />

      <section className={styles.section} aria-labelledby="about-name">
        <div className={`wrap ${styles.name}`}>
          <div>
            <h2 id="about-name">{a.nameTitle}</h2>
            <p className="lead">{a.nameBody}</p>
          </div>
          <figure className={styles.logo}>
            <LogoMark size={132} />
            <figcaption>
              <h3>{a.logoTitle}</h3>
              <dl className={styles.legend}>
                {a.logo.map((part, i) => (
                  <div key={part.label}>
                    <dt>
                      <span className={styles.swatch} data-part={LOGO_PARTS[i]} aria-hidden="true" />
                      {part.label}
                    </dt>
                    <dd>{part.body}</dd>
                  </div>
                ))}
              </dl>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="about-selection">
        <div className="wrap">
          <h2 id="about-selection">{a.selectionTitle}</h2>
          <div className={styles.grid}>
            {a.selection.map((item) => (
              <div key={item.title} className={styles.item}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.commitments} aria-labelledby="about-commitments">
        <div className="wrap">
          <h2 id="about-commitments">{a.commitmentsTitle}</h2>
          <ol className={styles.commitmentList}>
            {a.commitments.map((item, i) => (
              <li key={item.title}>
                <span className={styles.index} aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles.section}>
        <div className={`wrap ${styles.pair}`}>
          <div>
            <h2>{a.marketsTitle}</h2>
            <p>{a.marketsBody}</p>
          </div>
          <div>
            <h2>{a.belgiumTitle}</h2>
            <p>{a.belgiumBody}</p>
          </div>
        </div>
      </section>

      <ClosingCta title={a.contactTitle} lead={a.contactLead} cta={a.contactCta} to="/contact" />
    </>
  )
}
