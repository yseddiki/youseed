import { Link } from 'react-router-dom'
import type { Sector } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'
import styles from './SectorPacket.module.css'

/**
 * A trade as one line of the index: a small photo of the job (its packet colour until the photo exists), its name, the usual budget. The whole line opens the
 * trade's page, where the request form is already started on that trade (the same page the ads point to).
 */
export function SectorPacket({ sector }: { sector: Sector }) {
  const { tr } = useI18n()
  return (
    <Link to={`/secteurs/${sector.slug}`} className={styles.row}>
      <span className={styles.thumb} data-packet={sector.packet} aria-hidden="true">
        <span style={{ backgroundImage: `url(/photos/metiers/${sector.slug}-s.webp)` }} />
      </span>
      <span className={styles.name}>{tr(sector.short)}</span>
      <span className={styles.ticket}>{tr(sector.ticket)}</span>
    </Link>
  )
}
