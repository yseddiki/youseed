import { Link } from 'react-router-dom'
import { Logo } from '../../brand/Logo'
import { SECTORS, UNIVERSES } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'
import styles from './Footer.module.css'

const YEAR = new Date().getFullYear()

/**
 * The footer is the last sheet of the plan: the trades grouped like the header menu, the site and legal links,
 * and a title block (cartouche) at the bottom, as on a drawing.
 */
export function Footer() {
  const { t, tr } = useI18n()
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <div className={styles.top}>
          <div className={styles.brand}>
            <Logo tone="light" size={36} />
            <p>{t.footer.tagline}</p>
            <Link to="/demande" className="btn btn-light btn-small">
              {t.nav.request}
            </Link>
          </div>
          <nav aria-label="YouSeed" className={styles.col}>
            <h2 className={styles.heading}>YouSeed</h2>
            <Link to="/entreprises">{t.nav.business}</Link>
            <Link to="/guides">{t.guides.nav}</Link>
            <Link to="/pros">{t.nav.pros}</Link>
            <Link to="/ma-demande">{t.nav.clientArea}</Link>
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

        <nav aria-label={t.nav.sectors} className={styles.sectors}>
          <h2 className={styles.heading}>{t.nav.sectors}</h2>
          <div className={styles.universes}>
            {UNIVERSES.map((u) => (
              <div key={u} className={styles.col}>
                <h3 className={styles.universe}>{t.sectors.universes[u]}</h3>
                {SECTORS.filter((s) => s.universe === u).map((s) => (
                  <Link key={s.slug} to={`/secteurs/${s.slug}`}>
                    {tr(s.short)}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </nav>

        <div className={styles.base}>
          <p className={styles.coverage}>{t.footer.coverage}</p>
          <dl className={styles.cartouche}>
            <div>
              <dt>©</dt>
              <dd>
                {YEAR} <span translate="no">YouSeed</span>
              </dd>
            </div>
            <div>
              <dt aria-hidden="true">⌖</dt>
              <dd>{t.footer.made}</dd>
            </div>
            <div>
              <dt aria-hidden="true">§</dt>
              <dd translate="no">{t.footer.company}</dd>
            </div>
          </dl>
        </div>
      </div>
    </footer>
  )
}
