import { Link } from 'react-router-dom'
import { Logo } from '../../brand/Logo'
import { SECTORS } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'
import styles from './Footer.module.css'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { t, tr } = useI18n()
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.brand}>
          <Logo tone="light" size={36} />
          <p>{t.footer.tagline}</p>
          <Link to="/contact" className={styles.mail}>
            {t.nav.contact}
          </Link>
        </div>
        <nav aria-label={t.nav.sectors} className={`${styles.col} ${styles.sectors}`}>
          <h2 className={styles.heading}>{t.nav.sectors}</h2>
          <div className={styles.sectorList}>
            {SECTORS.map((s) => (
              <Link key={s.slug} to={`/secteurs/${s.slug}`}>
                {tr(s.short)}
              </Link>
            ))}
          </div>
        </nav>
        <nav aria-label="YouSeed" className={styles.col}>
          <h2 className={styles.heading}>YouSeed</h2>
          <Link to="/demande">{t.nav.request}</Link>
          <Link to="/entreprises">{t.nav.business}</Link>
          <Link to="/pros">{t.nav.pros}</Link>
          <Link to="/espace-pro">{t.nav.proArea}</Link>
          <Link to="/a-propos">{t.nav.about}</Link>
          <Link to="/contact">{t.nav.contact}</Link>
        </nav>
        <nav aria-label={t.footer.legalTitle} className={styles.col}>
          <h2 className={styles.heading}>{t.footer.legalTitle}</h2>
          <Link to="/mentions-legales">{t.footer.legal}</Link>
          <Link to="/confidentialite">{t.footer.privacy}</Link>
          <Link to="/conditions-pros">{t.footer.terms}</Link>
        </nav>
      </div>
      <div className={`wrap ${styles.base}`}>
        <span>
          © {YEAR} YouSeed · {t.footer.coverage}
        </span>
        <span>{t.footer.made}</span>
      </div>
    </footer>
  )
}
