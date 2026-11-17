import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Logo } from '../../brand/Logo'
import { useI18n } from '../../i18n/useI18n'
import { LOCALES, LOCALE_LABELS } from '../../i18n/types'
import styles from './Header.module.css'

export function Header() {
  const { t, locale, setLocale } = useI18n()
  const [open, setOpen] = useState(false)
  return (
    <header className={styles.header}>
      <div className={`wrap ${styles.bar}`}>
        <Link to="/" className={styles.brand} aria-label="YouSeed">
          <Logo size={34} />
        </Link>

        <button
          type="button"
          className={styles.burger}
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="visually-hidden">{t.nav.menu}</span>
          <span aria-hidden="true" className={styles.burgerLines} />
        </button>

        <nav
          id="site-nav"
          className={`${styles.nav} ${open ? styles.navOpen : ''}`}
          aria-label="Navigation"
          onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}
        >
          <NavLink to="/pros" className={styles.link}>
            {t.nav.pros}
          </NavLink>
          <NavLink to="/espace-pro" className={styles.link}>
            {t.nav.proArea}
          </NavLink>
          <div className={styles.langs} role="group" aria-label={t.nav.language}>
            {LOCALES.map((l) => (
              <button
                key={l}
                type="button"
                className={styles.lang}
                aria-pressed={l === locale}
                onClick={() => setLocale(l)}
              >
                {LOCALE_LABELS[l]}
              </button>
            ))}
          </div>
          <Link to="/demande" className="btn btn-ink btn-small">
            {t.nav.request}
          </Link>
        </nav>
      </div>
    </header>
  )
}
