import { type Locale } from './types'

/**
 * Dutch and English pages have their own addresses (/nl/…, /en/…), pre-rendered at build time like the French ones,
 * so that search engines read and list each language. French keeps the bare address. ?lang= still works (e-mails,
 * old links) and names the prefixed address as its canonical.
 */
export const PREFIXED_LOCALES = ['nl', 'en'] as const satisfies readonly Locale[]

/** `/nl/secteurs/x` → { locale: 'nl', rest: '/secteurs/x' }; a bare address → { locale: null, rest: pathname }. */
export function splitLocalePath(pathname: string): { locale: Locale | null; rest: string } {
  const m = /^\/(nl|en)(\/.*)?$/.exec(pathname)
  if (!m) return { locale: null, rest: pathname || '/' }
  return { locale: m[1] as Locale, rest: m[2] && m[2] !== '/' ? m[2] : '/' }
}

/** The address of a page (given without prefix) in one language: `/secteurs/x` → `/nl/secteurs/x`, `/` → `/nl`. */
export function localePath(locale: Locale, rest: string): string {
  if (locale === 'fr') return rest || '/'
  return `/${locale}${rest === '/' ? '' : rest}`
}

/** The router's base for the current address: '/nl', '/en' or none. */
export function routerBasename(pathname: string): string | undefined {
  const { locale } = splitLocalePath(pathname)
  return locale ? `/${locale}` : undefined
}
