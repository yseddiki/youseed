import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { SECTORS } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'
import styles from './Hero.module.css'

/**
 * The plant, in a 440 × 520 box: a seed in the soil (the request), a stem,
 * and three shoots that each open on a pro. Same drawing as the logo — a Y
 * that sprouts — told as a story.
 */
const STEM = 'M220 448 C 220 410, 212 360, 220 318'
const SHOOTS = [
  { d: 'M220 372 C 205 320, 160 300, 118 272', at: '118 272', turn: -42, tone: 'indigo' },
  { d: 'M220 318 C 226 270, 214 220, 220 172', at: '220 172', turn: 0, tone: 'bloom' },
  { d: 'M220 396 C 245 350, 292 340, 326 306', at: '326 306', turn: 44, tone: 'leaf' },
] as const
const ROOTS = ['M200 466 C 176 470, 150 468, 128 478', 'M240 462 C 264 466, 290 464, 312 474']
const LEAF = 'M0 0 C -30 -16, -34 -58, 0 -88 C 34 -58, 30 -16, 0 0 Z'

export function Hero() {
  const { t, tr } = useI18n()
  const navigate = useNavigate()
  const [sector, setSector] = useState('')
  const [service, setService] = useState('')
  const current = SECTORS.find((s) => s.slug === sector)

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    const params = new URLSearchParams(sector ? { s: sector } : {})
    if (service) params.set('sv', service)
    navigate(`/demande?${params.toString()}`)
  }

  return (
    <section className={styles.hero}>
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.copy}>
          <h1 className={styles.title}>{t.hero.title}</h1>
          <p className="lead">{t.hero.lead}</p>

          <form className={styles.form} onSubmit={onSubmit}>
            <fieldset className={styles.step}>
              <legend className={styles.legend}>
                <span className={styles.num} aria-hidden="true">
                  1
                </span>
                {t.hero.sectorLegend}
              </legend>
              <div className={styles.sectors}>
                {SECTORS.map((s) => (
                  <label key={s.slug} className={styles.sector} data-packet={s.packet}>
                    <input
                      type="radio"
                      name="sector"
                      value={s.slug}
                      checked={sector === s.slug}
                      onChange={() => {
                        setSector(s.slug)
                        setService('')
                      }}
                    />
                    {tr(s.short)}
                  </label>
                ))}
              </div>
            </fieldset>
            {current && (
            <fieldset className={styles.step}>
              <legend className={styles.legend}>
                <span className={styles.num} aria-hidden="true">
                  2
                </span>
                {t.hero.needLegend}
              </legend>
              <div className={styles.needs}>
                {current.services.map((s) => (
                  <label key={s.key} className={styles.need}>
                    <input type="radio" name="service" value={s.key} checked={service === s.key} onChange={() => setService(s.key)} />
                    {tr(s.label)}
                  </label>
                ))}
              </div>
            </fieldset>
            )}
            <div className={styles.go}>
              <button type="submit" className={`btn btn-pollen ${styles.cta}`}>
                {t.hero.cta}
              </button>
              <ul className={styles.checks}>
                {t.boost.checks.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </form>
        </div>

        <figure className={styles.plant} aria-label={t.hero.rootsLabel}>
          <svg viewBox="0 0 440 520" aria-hidden="true" focusable="false" className={styles.svg}>
            <circle cx="220" cy="270" r="200" className={styles.halo} />
            <ellipse cx="220" cy="468" rx="210" ry="48" className={styles.soil} />
            {ROOTS.map((d, i) => (
              <path key={d} d={d} pathLength={1} className={styles.root} style={{ animationDelay: `${0.5 + i * 0.08}s` }} />
            ))}
            <path d={STEM} pathLength={1} className={styles.stem} />
            {SHOOTS.map((shoot, i) => (
              <path key={shoot.d} d={shoot.d} pathLength={1} className={styles.shoot} style={{ animationDelay: `${1.05 + i * 0.15}s` }} />
            ))}
            {SHOOTS.map((shoot, i) => (
              <g key={shoot.at} transform={`translate(${shoot.at}) rotate(${shoot.turn})`}>
                <g className={styles.leaf} data-tone={shoot.tone} style={{ animationDelay: `${1.55 + i * 0.15}s` }}>
                  <path d={LEAF} />
                  <path d="M0 -10 L0 -64" className={styles.rib} />
                </g>
              </g>
            ))}
            <ellipse cx="220" cy="462" rx="24" ry="17" transform="rotate(-15 220 462)" className={styles.seed} />
          </svg>
          <span className={styles.seedLabel}>{t.hero.rootsSeed}</span>
          {t.hero.rootsPros.map((pro, i) => (
            <span key={pro} className={styles.tag} data-spot={i} data-tone={SHOOTS[i].tone} style={{ animationDelay: `${1.9 + i * 0.18}s` }}>
              <span className={styles.dot} aria-hidden="true" />
              <span className={styles.tagText}>
                {pro}
                <small>{t.hero.rootsQuote}</small>
              </span>
            </span>
          ))}
        </figure>
      </div>
    </section>
  )
}
