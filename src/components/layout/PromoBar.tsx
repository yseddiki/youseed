import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SEASON_FREE_UNTIL, XMAS_TREE } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'
import { inSeason } from '../../lib/season'
import styles from './PromoBar.module.css'

/** Pages where the strip would get in the way: the form itself, private pages, the admin. */
const QUIET = ['/demande', '/espace-pro', '/ma-demande', '/admin', '/desinscription', '/appel']

/**
 * The season's offer, above the header on public pages: the Christmas tree for clients, the free seasonal
 * contacts for pros (on the pros' pages, until SEASON_FREE_UNTIL). Decided after mount: the prerendered page
 * never depends on the build date.
 */
export function PromoBar() {
  const { t } = useI18n()
  const { pathname } = useLocation()
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => setNow(new Date()), [])

  if (!now || !inSeason(now) || QUIET.some((p) => pathname.startsWith(p))) return null
  const pros = pathname.startsWith('/pros')
  if (pros && now.getTime() >= SEASON_FREE_UNTIL) return null

  const to = pros
    ? `${pathname}#signup`
    : `/demande?${new URLSearchParams({ s: XMAS_TREE.sector, sv: XMAS_TREE.service, q: t.season.example }).toString()}`

  return (
    <div className={styles.bar} data-home={pathname === '/'}>
      <div className={`wrap ${styles.inner}`}>
        <span className={styles.text}>{pros ? t.boost.barPros : t.boost.barClient}</span>
        <Link to={to} className={styles.link}>
          {pros ? t.boost.barProsCta : t.boost.barClientCta} →
        </Link>
      </div>
    </div>
  )
}
