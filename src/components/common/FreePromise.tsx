import { useI18n } from '../../i18n/useI18n'
import styles from './FreePromise.module.css'

interface FreePromiseProps {
  /** Vouvoiement: companies, syndics, communes (the business page). */
  formal?: boolean
  /** Tighter, for a card that already holds a button (the trade page). */
  compact?: boolean
  /** Inside a card already: no box of its own, a rule above instead. */
  flat?: boolean
  className?: string
}

/**
 * What a request costs, said where the visitor decides to send one: nothing, no commitment, we look for the pros,
 * and the price is talked over with them. Drawn as a plan's title block: the figure in its own cell, the terms beside it.
 * Valid only while the clients' fee (`clientFeeCents`, requests.feeOf) stays off.
 */
export function FreePromise({ formal, compact, flat, className }: FreePromiseProps) {
  const { t } = useI18n()
  const p = formal ? t.promise.formal : t.promise.casual
  return (
    <div className={`${styles.block} ${className ?? ''}`} data-compact={compact ? '' : undefined} data-flat={flat ? '' : undefined}>
      <span className={styles.figure} aria-hidden="true">
        {t.promise.figure}
      </span>
      <div className={styles.copy}>
        <p className={styles.title}>{p.title}</p>
        <ul className={styles.points}>
          {p.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
