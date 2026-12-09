import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n/useI18n'
import styles from './Founder.module.css'

/**
 * Youssef, on a plan sheet: his real photo (never generated) with crop marks and a name label.
 * `full` on /a-propos (the why, the note, a link to write to him); `short` on the home page (one line, a link to /a-propos).
 */
export function Founder({ variant = 'full' }: { variant?: 'full' | 'short' }) {
  const { t } = useI18n()
  const a = t.about
  const short = variant === 'short'

  return (
    <section className={styles.section} data-variant={variant} aria-labelledby={`founder-${variant}`}>
      <div className={`wrap ${styles.grid}`}>
        <figure className={styles.plate}>
          <img
            className={styles.photo}
            src={short ? '/photos/fondateur/youssef-seddiki-440.webp' : '/photos/fondateur/youssef-seddiki.webp'}
            alt={a.founderAlt}
            width={short ? 440 : 880}
            height={short ? 550 : 1100}
            loading="lazy"
            decoding="async"
          />
          {!short && (
            <figcaption className={styles.label}>
              <strong translate="no">{a.founderName}</strong>
              <span>{a.founderRole}</span>
            </figcaption>
          )}
        </figure>
        <div className={styles.copy}>
          <h2 id={`founder-${variant}`}>{a.founderTitle}</h2>
          <p className={short ? undefined : 'lead'}>{a.founderBody}</p>
          <p className="muted">{a.founderNote}</p>
          {short && (
            <p className={styles.byline}>
              <strong translate="no">{a.founderName}</strong> · {a.founderRole}
            </p>
          )}
          {short ? (
            <Link to="/a-propos" className={styles.more}>
              {a.founderMore}
            </Link>
          ) : (
            <Link to="/contact" className="btn btn-ink">
              {a.contactCta}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}

/** Youssef small, next to a form that reaches him (contact, call booking): who reads the message. */
export function FounderBadge() {
  const { t } = useI18n()
  return (
    <figure className={styles.badge}>
      <img src="/photos/fondateur/youssef-seddiki-440.webp" alt="" width={440} height={550} loading="lazy" decoding="async" />
      <figcaption>
        <strong translate="no">{t.about.founderName}</strong>
        <span>{t.about.founderRole}</span>
      </figcaption>
    </figure>
  )
}
