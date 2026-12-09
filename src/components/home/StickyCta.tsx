import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n/useI18n'
import styles from './StickyCta.module.css'

/**
 * On a phone, once the hero's form has scrolled away, the request stays one tap away at the bottom of the screen.
 * It hides whenever another pollen button is on screen (the hero's, the closing band's), so only one is ever in sight.
 */
export function StickyCta() {
  const { t } = useI18n()
  const [shown, setShown] = useState(false)

  useEffect(() => {
    // Shown only once the visitor has scrolled down and no other pollen button is on screen: one yellow action at a time.
    const others = [...document.querySelectorAll<HTMLElement>('.btn-pollen')].filter((el) => !el.closest('[data-sticky-cta]'))
    const visible = new Set<Element>()
    const update = () => setShown(window.scrollY > window.innerHeight * 0.6 && visible.size === 0)
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target)
        else visible.delete(e.target)
      }
      update()
    })
    others.forEach((el) => io.observe(el))
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', update)
    }
  }, [])

  return (
    <div className={styles.bar} data-sticky-cta="" data-shown={shown} aria-hidden={!shown}>
      <span className={styles.note}>{t.boost.stickyNote}</span>
      <Link to="/demande" className="btn btn-pollen" tabIndex={shown ? 0 : -1}>
        {t.hero.cta}
      </Link>
    </div>
  )
}
