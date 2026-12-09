import { Link } from 'react-router-dom'
import styles from './ClosingCta.module.css'

interface ClosingCtaProps {
  title: string
  lead: string
  cta: string
  to: string
  note?: string
  /** A photo shown beside the text (decorative), e.g. /photos/confiance/poignee-de-main.jpg. */
  image?: string
}

/**
 * Last call to action of a page, drawn as a seed packet. The packet itself is
 * pollen, so its button is ink: still a single pollen action on screen.
 */
export function ClosingCta({ title, lead, cta, to, note, image }: ClosingCtaProps) {
  return (
    <section className={styles.section}>
      <div className="wrap">
        <div className={styles.packet} data-image={image ? '' : undefined}>
          {image && <span className={styles.photo} style={{ backgroundImage: `url(${image})` }} aria-hidden="true" />}
          <div className={styles.copy}>
            <h2>{title}</h2>
            <p>{lead}</p>
          </div>
          <div className={styles.action}>
            <Link to={to} className="btn btn-ink">
              {cta}
            </Link>
            {note && <p className={styles.note}>{note}</p>}
          </div>
        </div>
      </div>
    </section>
  )
}
