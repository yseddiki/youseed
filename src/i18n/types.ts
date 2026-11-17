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
