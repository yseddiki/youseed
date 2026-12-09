import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SECTORS } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'
import styles from './Hero.module.css'

/** Six trades shown as pictures on the first screen; the other nine are in the list next to them. */
const FEATURED = ['plomberie', 'chauffagiste', 'toiture', 'electricite', 'pompe-a-chaleur', 'demenagement'] as const

/** Dot colour of each « Devis reçu » marker on the plate. */
const TONES = ['indigo', 'bloom', 'leaf'] as const

export function Hero() {
  const { t, tr } = useI18n()
  const navigate = useNavigate()
  const [sector, setSector] = useState('')

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    const params = new URLSearchParams(sector ? { s: sector } : {})
    navigate(`/demande?${params.toString()}`)
  }

  return (
    <section className={styles.hero}>
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.copy}>
          <h1 className={styles.title}>{t.hero.title}</h1>
          <p className="lead">{t.hero.lead}</p>
          {/* Free, no commitment, number hidden: read before the form, on the first screen of a phone too. */}
          <ul className={styles.checks}>
            {t.boost.checks.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>

          <form className={styles.form} onSubmit={onSubmit}>
            <fieldset className={styles.step}>
              <legend className={styles.legend}>
                {t.hero.sectorLegend}
                <span className={styles.hint}>{t.hero.pickHint}</span>
              </legend>
              {/* The most asked trades as pictures: one tap opens the form already set on the trade. */}
              <ul className={styles.tiles}>
                {FEATURED.map((slug) => {
                  const s = SECTORS.find((x) => x.slug === slug)
                  if (!s) return null
                  return (
                    <li key={slug}>
                      <Link to={`/demande?s=${slug}`} className={styles.tile} data-packet={s.packet}>
                        <span className={styles.tilePhoto} style={{ backgroundImage: `url(/photos/metiers/${slug}-s.webp)` }} aria-hidden="true" />
                        <span className={styles.tileName}>{tr(s.short)}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </fieldset>
            <div className={styles.go}>
              <label className={styles.other}>
                <span className={styles.otherLabel}>{t.hero.otherTrade}</span>
                <select value={sector} onChange={(e) => setSector(e.target.value)}>
                  <option value="">{t.hero.chooseTrade}</option>
                  {SECTORS.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {tr(s.short)}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className={`btn btn-pollen ${styles.cta}`}>
                {t.hero.cta}
              </button>
            </div>
          </form>
        </div>

        {/* The plate: one job, annotated like a plan, where the three quotes land. */}
        <figure className={styles.plate} aria-label={t.hero.rootsLabel}>
          {/* A dimension line over the sheet: the quotes are the measurements that land on the request. */}
          <span className={styles.dim} aria-hidden="true">
            <span>{t.hero.plateDim}</span>
          </span>
          <img
            className={styles.photo}
            src="/photos/confiance/chez-le-client.webp"
            srcSet="/photos/confiance/chez-le-client-s.webp 480w, /photos/confiance/chez-le-client.webp 1152w"
            sizes="(max-width: 760px) 100vw, 50vw"
            alt=""
            width={1152}
            height={720}
            fetchPriority="high"
          />
          <span className={styles.seedLabel}>{t.hero.rootsSeed}</span>
          {t.hero.rootsPros.map((pro, i) => (
            <span key={pro} className={styles.tag} data-spot={i} data-tone={TONES[i]} style={{ animationDelay: `${0.35 + i * 0.18}s` }}>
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
