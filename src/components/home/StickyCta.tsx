import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n/useI18n'
import styles from './StickyCta.module.css'

/**
 * On a phone, once the hero's form has scrolled away, the request stays one tap away at the bottom of the screen.
 * It hides again near the page's closing call to action, so only one pollen button is ever in sight.
 */
export function StickyCta() {
  const { t } = useI18n()
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const end = document.documentElement.scrollHeight - window.innerHeight
      setShown(y > window.innerHeight * 0.9 && y < end - 700)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className={styles.bar} data-shown={shown} aria-hidden={!shown}>
      <span className={styles.note}>{t.boost.stickyNote}</span>
      <Link to="/demande" className="btn btn-pollen" tabIndex={shown ? 0 : -1}>
        {t.boost.sticky}
      </Link>
    </div>
  )
}
