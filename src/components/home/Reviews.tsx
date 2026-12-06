import { useEffect, useState } from 'react'
import { REGIONS, SECTORS } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'
import { apiGet } from '../../lib/api'
import styles from './Reviews.module.css'

interface Review {
  id: string
  rating: number
  text: string
  sector: string
  region: string
  at: string
}

/**
 * Reviews the admin picked, from clients who accepted a quote and agreed to see
 * their comment here. No name, no logo, no average: the block says it is a
 * selection. Loaded after the first paint (never during the pre-render), and
 * nothing at all is shown while there is none.
 */
export function Reviews() {
  const { t, locale } = useI18n()
  const [reviews, setReviews] = useState<Review[]>([])

  useEffect(() => {
    let live = true
    apiGet<{ reviews: Review[] }>('/reviews')
      .then((res) => live && setReviews(res.reviews))
      .catch(() => undefined)
    return () => {
      live = false
    }
  }, [])

  if (!reviews.length) return null
  const month = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' })

  return (
    <section className={styles.reviews} aria-labelledby="reviews-title">
      <div className="wrap">
        <h2 id="reviews-title">{t.reviews.title}</h2>
        <ul className={styles.list}>
          {reviews.map((r) => {
            const sector = SECTORS.find((s) => s.slug === r.sector)?.short[locale]
            const region = REGIONS.find((g) => g.slug === r.region)?.name[locale]
            return (
              <li key={r.id} className={styles.card}>
                <p className={styles.stars} aria-label={t.reviews.stars(r.rating)}>
                  {'★'.repeat(r.rating)}
                  <span aria-hidden="true">{'★'.repeat(5 - r.rating)}</span>
                </p>
                <blockquote>{r.text}</blockquote>
                <p className={styles.meta}>{[sector, region, month.format(new Date(r.at))].filter(Boolean).join(' · ')}</p>
              </li>
            )
          })}
        </ul>
        <p className={styles.note}>{t.reviews.note}</p>
      </div>
    </section>
  )
}
