import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n/useI18n'
import styles from './Compare.module.css'

/**
 * « Seul » against « Avec YouSeed », drawn like a plan's legend: what changes for the visitor when the project goes
 * through YouSeed (calls, the number, the quotes in one place, the company number). Facts only, no figures.
 */
export function Compare({ to = '/demande' }: { to?: string }) {
  const { t } = useI18n()
  const b = t.boost
  return (
    <section className={styles.section} aria-labelledby="compare-title">
      <div className="wrap">
        <div className={styles.head}>
          <h2 id="compare-title">{b.compareTitle}</h2>
          <p className="lead">{b.compareLead}</p>
        </div>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">{b.compareAlone}</th>
              <th scope="col">{b.compareUs}</th>
            </tr>
          </thead>
          <tbody>
            {b.compareRows.map(([alone, us]) => (
              <tr key={us}>
                <td>{alone}</td>
                <td>{us}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Link to={to} className={`btn btn-ink ${styles.cta}`}>
          {b.compareCta}
        </Link>
      </div>
    </section>
  )
}
