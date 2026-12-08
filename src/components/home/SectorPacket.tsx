import { Link } from 'react-router-dom'
import type { Sector } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'
import styles from './SectorPacket.module.css'

/**
 * A sector as a small seed packet: its colour, its name, the usual budget. The whole packet opens the trade's page,
 * where the request form is already started on that trade (the same page the ads point to).
 */
export function SectorPacket({ sector }: { sector: Sector }) {
  const { t, tr } = useI18n()
  return (
    <Link to={`/secteurs/${sector.slug}`} className={styles.packet} data-packet={sector.packet}>
      <span className={styles.top}>
        <span className={styles.name}>{tr(sector.name)}</span>
      </span>
      <span className={styles.ticket}>
        <span>{t.sectors.ticket}</span>
        <strong>{tr(sector.ticket)}</strong>
      </span>
      <span className={styles.go}>{t.sectors.ask}&nbsp;→</span>
    </Link>
  )
}
