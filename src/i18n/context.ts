import { createContext } from 'react'
import type { Locale, Translatable } from './types'
import type { Dictionary } from './dictionary'
import type { ExtraLang } from './extra/types'

export interface LanguageContextValue {
  /** The site's language: French, Dutch or English. With an extra language, the English site carries it. */
  locale: Locale
  /** What the visitor reads: the locale, or one of the languages the pro page also speaks. */
  lang: Locale | ExtraLang
  setLocale: (locale: Locale) => void
  /** A page written for one country proposes its language (null when the page closes); ignored once the visitor has chosen one. */
  suggestLang: (lang: string | null) => void
  t: Dictionary
  tr: (value: Translatable) => string
  /** A sector's name in the visitor's language (`name` in full, `short` for a chip). */
  sectorText: (sector: { slug: string; name: Translatable; short: Translatable }, kind: 'name' | 'short') => string
  /** Only with an extra language: the sentence saying the rest of the site is in English. */
  englishNote: string
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)
