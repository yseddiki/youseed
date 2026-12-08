import { useEffect } from 'react'

/**
 * Sections below the fold rise into place as they scroll into view. Applied after mount only (the prerendered
 * page is complete without it), never when the visitor asks for reduced motion.
 */
export function useReveal(selector = 'main section') {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const targets = Array.from(document.querySelectorAll<HTMLElement>(selector)).filter((el) => el.getBoundingClientRect().top > window.innerHeight)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-in')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    for (const el of targets) {
      el.classList.add('reveal')
      observer.observe(el)
    }
    return () => observer.disconnect()
  }, [selector])
}
