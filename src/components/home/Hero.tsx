import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { SECTORS } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'
import styles from './Hero.module.css'

/** Root paths from the seed (left) to the three pro tags (right). viewBox 400 × 360. */
const ROOTS = [
  'M70 186 C 150 186, 170 60, 300 58',
  'M70 186 C 160 186, 200 182, 300 182',
  'M70 186 C 150 186, 170 306, 300 306',
]

export function Hero() {
  const { t, tr } = useI18n()
  const navigate = useNavigate()
  const [sector, setSector] = useState(SECTORS[0].slug)
  const [text, setText] = useState('')
  const current = SECTORS.find((s) => s.slug === sector) ?? SECTORS[0]

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    const params = new URLSearchParams({ s: sector })
    if (text.trim()) params.set('q', text.trim())
    navigate(`/demande?${params.toString()}`)
  }

  return (
    <section className={styles.hero}>
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.copy}>
          <h1 className={styles.title}>{t.hero.title}</h1>
          <p className="lead">{t.hero.lead}</p>

          <form className={styles.form} onSubmit={onSubmit}>
            <fieldset>
              <legend className="visually-hidden">{t.hero.sectorLegend}</legend>
              <div className={styles.sectors}>
                {SECTORS.map((s) => (
                  <label key={s.slug} className={styles.sector} data-packet={s.packet}>
                    <input type="radio" name="sector" value={s.slug} checked={sector === s.slug} onChange={() => setSector(s.slug)} />
                    {tr(s.short)}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className={styles.describe}>
              <span className="visually-hidden">{t.hero.describeLabel}</span>
              <input
                className={styles.input}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={tr(current.example)}
                maxLength={300}
              />
              <button type="submit" className="btn btn-pollen">
                {t.hero.cta}
              </button>
            </label>
            <p className={styles.note}>{t.hero.note}</p>
          </form>
        </div>

        <figure className={styles.roots} aria-label={t.hero.rootsLabel}>
          <svg viewBox="0 0 400 360" aria-hidden="true" focusable="false" className={styles.svg}>
            {ROOTS.map((d, i) => (
              <path key={d} d={d} className={styles.root} style={{ animationDelay: `${0.25 + i * 0.18}s` }} />
            ))}
            <ellipse cx="58" cy="186" rx="34" ry="26" className={styles.seed} />
          </svg>
          <span className={styles.seedLabel}>{t.hero.rootsSeed}</span>
          {t.hero.rootsPros.map((pro, i) => (
            <span key={pro} className={styles.tag} style={{ top: `${[16, 50, 85][i]}%`, animationDelay: `${1.05 + i * 0.18}s` }}>
              <span className={styles.dot} aria-hidden="true" />
              {pro}
            </span>
          ))}
        </figure>
      </div>
    </section>
  )
}
