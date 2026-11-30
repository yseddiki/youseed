import { Link } from 'react-router-dom'
import type { Sector } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'
import styles from './SectorPacket.module.css'

/** A sector shown as a seed packet: flat brand colour, ink outline, hard offset shadow. */
export function SectorPacket({ sector }: { sector: Sector }) {
  const { t, tr } = useI18n()
  return (
    <article className={styles.packet} data-packet={sector.packet}>
      <div className={styles.top}>
        <h3 className={styles.name}>{tr(sector.name)}</h3>
      </div>
      <div className={styles.body}>
        <p>{tr(sector.pitch)}</p>
        <p className={styles.ticket}>
          <span>{t.sectors.ticket}</span>
          <strong>{tr(sector.ticket)}</strong>
        </p>
        <div className={styles.actions}>
          <Link to={`/demande?s=${sector.slug}`} className="btn btn-ink btn-small">
            {t.sectors.ask}
          </Link>
          <Link to={`/secteurs/${sector.slug}`} className={styles.more}>
            {t.sectors.more}
          </Link>
        </div>
      </div>
    </article>
  )
}
