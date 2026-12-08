import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n/useI18n'
import styles from './Compare.module.css'

/** Searching alone next to a request on YouSeed: four facts, then the button. Nothing promised on delays. */
export function Compare() {
  const { t } = useI18n()
  const b = t.boost
  return (
    <section className={styles.section} aria-labelledby="compare-title">
      <div className="wrap">
        <h2 id="compare-title">{b.compareTitle}</h2>
        <p className="lead">{b.compareLead}</p>
        <div className={styles.table} role="table" aria-labelledby="compare-title">
          <div className={styles.row} role="row">
            <span className={styles.colAlone} role="columnheader">
              {b.compareAlone}
            </span>
            <span className={styles.colUs} role="columnheader">
              {b.compareUs}
            </span>
          </div>
          {b.compareRows.map(([alone, us]) => (
            <div key={us} className={styles.row} role="row">
              <span className={styles.alone} role="cell">
                <span className={styles.cross} aria-hidden="true">
                  ✕
                </span>
                {alone}
              </span>
              <span className={styles.us} role="cell">
                <span className={styles.tick} aria-hidden="true">
                  ✓
                </span>
                {us}
              </span>
            </div>
          ))}
        </div>
        <Link to="/demande" className="btn btn-ink">
          {b.compareCta}
        </Link>
      </div>
    </section>
  )
}
