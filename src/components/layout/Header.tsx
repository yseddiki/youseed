import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Logo } from '../../brand/Logo'
import { SECTORS, UNIVERSES } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'
import { LOCALES, LOCALE_LABELS } from '../../i18n/types'
import { localePath } from '../../i18n/path'
import styles from './Header.module.css'

export function Header() {
  const { t, tr, locale, lang, setLocale } = useI18n()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [sectorsOpen, setSectorsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  // The sector list closes on an outside click or Escape, like any menu.
  useEffect(() => {
    if (!sectorsOpen) return
    const onPointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setSectorsOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setSectorsOpen(false)
      menuButtonRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [sectorsOpen])

  function closeAll() {
    setOpen(false)
    setSectorsOpen(false)
  }

  return (
    <header className={styles.header}>
      <div className={`wrap ${styles.bar}`}>
        <Link to="/" className={styles.brand} aria-label="YouSeed" onClick={closeAll}>
          <Logo size={34} />
        </Link>

        {/* On a phone the menu hides the nav: the request stays one tap away. */}
        <Link to="/demande" className={`btn btn-ink btn-small ${styles.quick}`} onClick={closeAll}>
          {t.nav.request}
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
          onClick={(e) => (e.target as HTMLElement).closest('a') && closeAll()}
        >
          <div className={styles.menu} ref={menuRef}>
            <button
              ref={menuButtonRef}
              type="button"
              className={styles.menuButton}
              aria-expanded={sectorsOpen}
              aria-controls="nav-sectors"
              onClick={() => setSectorsOpen((v) => !v)}
            >
              {t.nav.sectors}
              <span className={styles.caret} aria-hidden="true" />
            </button>
            <div id="nav-sectors" className={styles.panel} hidden={!sectorsOpen}>
              <div className={`wrap ${styles.panelInner}`}>
                <ul className={styles.panelGroups}>
                  {UNIVERSES.map((u) => (
                    <li key={u} className={styles.panelGroup}>
                      <span className={styles.panelGroupTitle}>{t.sectors.universes[u]}</span>
                      <ul className={styles.panelList}>
                        {SECTORS.filter((s) => s.universe === u).map((s) => (
                          <li key={s.slug}>
                            <NavLink to={`/secteurs/${s.slug}`} className={styles.panelLink}>
                              <img
                                className={styles.thumb}
                                src={`/photos/metiers/mini/${s.slug}.webp`}
                                alt=""
                                width={48}
                                height={30}
                                loading="lazy"
                                decoding="async"
                              />
                              <span className={styles.panelName}>{tr(s.short)}</span>
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                      {u === 'entreprises' && (
                        <NavLink to="/entreprises" className={styles.panelAside}>
                          {t.nav.business}
                          <span aria-hidden="true"> →</span>
                        </NavLink>
                      )}
                    </li>
                  ))}
                </ul>
                <div className={styles.panelFoot}>
                  <p>{t.nav.panelNote}</p>
                  <Link to="/demande" className="btn btn-ink btn-small">
                    {t.nav.request}
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <NavLink to="/entreprises" className={styles.link}>
            {t.nav.business}
          </NavLink>
          <NavLink to="/pros" className={styles.link}>
            {t.nav.pros}
          </NavLink>
          {/* The client's space: their requests and the pros' answers (the key is kept in this browser, or sent again by e-mail). */}
          <NavLink to="/ma-demande" className={`${styles.link} ${styles.clientLink}`}>
            {t.nav.clientArea}
          </NavLink>
          <NavLink to="/espace-pro" className={styles.link}>
            {t.nav.proArea}
          </NavLink>
          <div className={styles.langs} role="group" aria-label={t.nav.language}>
            {LOCALES.map((l) => (
              // A real link to the page in that language (search engines follow it); a click switches in place.
              <a
                key={l}
                href={localePath(l, pathname)}
                hrefLang={l}
                lang={l}
                className={styles.lang}
                aria-current={l === lang ? 'true' : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
                  e.preventDefault()
                  setLocale(l)
                }}
              >
                {LOCALE_LABELS[l]}
              </a>
            ))}
            {/* Arrived from an e-mail in another language: it shows as the current one, the three others stay one click away. */}
            {lang !== locale && (
              <button type="button" className={styles.lang} aria-pressed="true" lang={lang}>
                {lang.toUpperCase()}
              </button>
            )}
          </div>
          <Link to="/demande" className="btn btn-ink btn-small">
            {t.nav.request}
          </Link>
        </nav>
      </div>
    </header>
  )
}
