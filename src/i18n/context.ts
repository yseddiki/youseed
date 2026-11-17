import { createContext } from 'react'
import type { Locale, Translatable } from './types'
import type { Dictionary } from './dictionary'

export interface LanguageContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: Dictionary
  tr: (value: Translatable) => string
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)
