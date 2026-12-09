import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n/useI18n'
import styles from './PagePreview.module.css'

/**
 * How it works, shown rather than told: the three steps on the left, a phone with an example of the private page on
 * the right (marked « Exemple », no names, contacts hidden).
 */
export function PagePreview() {
  const { t } = useI18n()
  const p = t.boost.preview
  return (
    <section className={styles.section} aria-labelledby="preview-title">
      <div className={`wrap ${styles.grid}`}>
        <div>
          <h2 id="preview-title">{t.how.title}</h2>
          <ol className={styles.points}>
            {t.how.steps.map((step, i) => (
              <li key={step.title}>
                <span className={styles.n} aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
          <p className={styles.after}>{t.how.note}</p>
          <Link to="/demande" className="btn btn-ink">
            {t.hero.cta}
          </Link>
        </div>

        <figure className={styles.phone} aria-hidden="true">
          <div className={styles.screen}>
            <span className={styles.example}>{p.mock.example}</span>
            <strong className={styles.title}>{p.mock.title}</strong>
            <span className={styles.status}>{p.mock.status}</span>
            <ul className={styles.quotes}>
              {p.mock.pros.map((pro, i) => (
                <li key={pro.who} className={styles.quote} data-pending={!pro.price}>
                  <span className={styles.dot} data-tone={i} />
                  <span className={styles.who}>{pro.who}</span>
                  {pro.price && <strong className={styles.price}>{pro.price}</strong>}
                  <span className={styles.note}>{pro.note}</span>
                  {pro.price && <span className={styles.accept}>{p.mock.accept}</span>}
                </li>
              ))}
            </ul>
            <span className={styles.hidden}>{p.mock.hidden}</span>
          </div>
        </figure>
      </div>
    </section>
  )
}
