export const LOCALES = ['fr', 'nl', 'en'] as const

export type Locale = (typeof LOCALES)[number]

export type Localized = Record<Locale, string>

/** Either the same text in every language (proper nouns) or one string per locale. */
export type Translatable = string | Localized

export const LOCALE_LABELS: Record<Locale, string> = {
  fr: 'FR',
  nl: 'NL',
  en: 'EN',
}

/**
 * Dutch and English pages have their own address (/nl/…, /en/…), drawn at build time like the French ones, so that
 * search engines index each language. French keeps the bare address.
 */
export const LOCALE_PREFIX: Record<Locale, string> = { fr: '', nl: '/nl', en: '/en' }

/** The language a path is written in, from its prefix (null for a bare, French address). */
export function localeOfPath(pathname: string): Exclude<Locale, 'fr'> | null {
  const m = /^\/(nl|en)(?=\/|$)/.exec(pathname)
  return m ? (m[1] as Exclude<Locale, 'fr'>) : null
}

/** The address without its language prefix: "/nl/secteurs/plomberie" → "/secteurs/plomberie", "/nl" → "/". */
export function stripLocalePrefix(pathname: string): string {
  const l = localeOfPath(pathname)
  return l ? pathname.slice(LOCALE_PREFIX[l].length) || '/' : pathname
}

/** The same page in another language: "/secteurs/plomberie" in Dutch → "/nl/secteurs/plomberie". */
export function localizedPath(path: string, locale: Locale): string {
  const bare = stripLocalePrefix(path)
  // Pages opened from a personal link keep one address in every language.
  if (/^\/(ma-demande|espace-pro|admin|desinscription|appel)(\/|$)/.test(bare)) return bare
  return locale === 'fr' ? bare : `${LOCALE_PREFIX[locale]}${bare === '/' ? '' : bare}`
}
