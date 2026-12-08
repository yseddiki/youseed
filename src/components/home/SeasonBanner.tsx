import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { XMAS_LIGHTS, XMAS_TREE, YEAR_END_DRINK } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'
import styles from './SeasonBanner.module.css'

/** From 15 November to 31 December: the holiday season. */
function inSeason(now: Date): boolean {
  const month = now.getMonth()
  return month === 11 || (month === 10 && now.getDate() >= 15)
}

/** The request form, prefilled with a trade, a service and an example. */
const link = (to: { sector: string; service: string }, q: string) => `/demande?${new URLSearchParams({ s: to.sector, sv: to.service, q }).toString()}`

/**
 * The seasonal « marché spécial »: a pro delivers, sets up or plants a Christmas tree (garden trade, `sapin`), plus
 * two smaller links: Christmas lights (electricians, `illuminations`) and a company's end-of-year drinks (catering,
 * `evenement`). The tree and the lights are free for the client (FREE_REQUEST_SERVICES).
 * Shown only in season, decided after mount: the prerendered page never depends on the build date.
 */
export function SeasonBanner() {
  const { t } = useI18n()
  const [shown, setShown] = useState(false)
  useEffect(() => setShown(inSeason(new Date())), [])
  if (!shown) return null

  return (
    <section className={styles.season} aria-labelledby="season-title">
      <div className="wrap">
        <div className={styles.inner}>
          <svg className={styles.tree} viewBox="0 0 80 100" aria-hidden="true">
            <path d="M40 6 L64 40 H52 L70 64 H56 L74 86 H6 L24 64 H10 L28 40 H16 Z" fill="var(--leaf)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
            <rect x="34" y="86" width="12" height="10" fill="var(--ink)" />
            <circle cx="40" cy="8" r="6" fill="var(--pollen)" stroke="var(--ink)" strokeWidth="2.5" />
            <circle cx="32" cy="52" r="3.5" fill="var(--bloom)" />
            <circle cx="50" cy="72" r="3.5" fill="var(--bloom)" />
            <circle cx="44" cy="36" r="3" fill="#fff" />
          </svg>
          <div className={styles.copy}>
            <span className={styles.badge}>{t.season.badge}</span>
            <h2 id="season-title">{t.season.title}</h2>
            <p>{t.season.body}</p>
            <p className={styles.also}>
              {t.season.also} <Link to={link(XMAS_LIGHTS, t.season.lightsExample)}>{t.season.lights}</Link> ·{' '}
              <Link to={link(YEAR_END_DRINK, t.season.drinkExample)}>{t.season.drink}</Link>
            </p>
          </div>
          <div className={styles.action}>
            <Link to={link(XMAS_TREE, t.season.example)} className="btn btn-ink">
              {t.season.cta}
            </Link>
            <span className={styles.note}>{t.season.note}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
