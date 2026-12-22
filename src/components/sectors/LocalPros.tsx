import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n/useI18n'
import { apiGet } from '../../lib/api'
import { findSector } from '../../data/sectors'
import styles from './LocalPros.module.css'

interface Coverage {
  active: number
  cities: string[]
  invited: number
  /** One per active pro (six at most): proof without a name. */
  cards?: { city: string; verified: boolean; since: string | null; rating: { average: number; count: number } | null }[]
}

/**
 * What a visitor can count on in a zone, in true numbers: pros of the trade already active there (and their towns),
 * and companies of the zone invited to join. No company name or logo: a pro is met on YouSeed, and a company that
 * has not joined is never shown as if it had. Nothing is drawn while there is nothing to say.
 */
export function LocalPros({ sector, region, heading = true }: { sector: string; region: string; heading?: boolean }) {
  const { t, tr, locale } = useI18n()
  const trade = tr(findSector(sector)?.short ?? { fr: sector, nl: sector, en: sector })
  const [data, setData] = useState<Coverage | null>(null)

  useEffect(() => {
    let live = true
    setData(null)
    if (!sector || !region) return
    apiGet<Coverage>('/coverage', { sector, region })
      .then((res) => live && setData(res))
      .catch(() => undefined)
    return () => {
      live = false
    }
  }, [sector, region])

  if (!data || (data.active === 0 && data.invited === 0)) return null
  const s = t.sectorPage
  return (
    <aside className={styles.box} aria-live="polite">
      {heading && <h2 className={styles.title}>{s.localTitle}</h2>}
      {data.active > 0 ? (
        <>
          <p className={styles.figure}>
            <span className={styles.dot} aria-hidden="true" />
            {findSector(sector)?.remote ? s.localRemote(data.active) : s.localActive(data.active)}
          </p>
          {data.cards && data.cards.length > 0 ? (
            <ul className={styles.cards}>
              {data.cards.map((card, i) => (
                <li key={i}>
                  <strong>
                    {trade}
                    {card.city ? ` · ${card.city}` : ''}
                  </strong>
                  <span className="muted">
                    {[
                      card.verified ? `✓ ${s.localVerified}` : '',
                      card.since ? s.localSince(new Date(card.since).toLocaleDateString(locale, { month: 'long', year: 'numeric' })) : '',
                      card.rating ? `★ ${s.localRating(card.rating.average.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }), card.rating.count)}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            data.cities.length > 0 && <p className="muted">{s.localCities(data.cities.join(', '))}</p>
          )}
          <p className="muted">{s.localHidden}</p>
          {data.invited > 0 && <p className="muted">{s.localInvited(data.invited)}</p>}
        </>
      ) : (
        <p>{s.localOnlyInvited(data.invited)}</p>
      )}
    </aside>
  )
}
