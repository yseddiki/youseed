import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n/useI18n'
import { apiGet } from '../../lib/api'
import styles from './LocalPros.module.css'

interface Coverage {
  active: number
  cities: string[]
  invited: number
}

/**
 * What a visitor can count on in a zone, in true numbers: pros of the trade already active there (and their towns),
 * and companies of the zone invited to join. No company name or logo: a pro is met on YouSeed, and a company that
 * has not joined is never shown as if it had. Nothing is drawn while there is nothing to say.
 */
export function LocalPros({ sector, region, heading = true }: { sector: string; region: string; heading?: boolean }) {
  const { t } = useI18n()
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
            {s.localActive(data.active)}
          </p>
          {data.cities.length > 0 && <p className="muted">{s.localCities(data.cities.join(', '))}</p>}
          {data.invited > 0 && <p className="muted">{s.localInvited(data.invited)}</p>}
        </>
      ) : (
        <p>{s.localOnlyInvited(data.invited)}</p>
      )}
    </aside>
  )
}
