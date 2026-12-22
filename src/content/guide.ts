import type { Locale, Localized } from '../i18n/types'

/** What an amount is counted by. */
export type Unit = 'h' | 'm2' | 'm' | 'm3' | 'person' | 'year' | 'month' | 'window' | 'trip'

/** One line of the table: a range in euros (written once, formatted per language) or a short text. */
export interface GuideRow {
  label: Localized
  value: readonly [from: number, to: number] | Localized
  unit?: Unit
}

export interface GuideCopy {
  seoTitle: string
  seoDescription: string
  /** The question answered at once, in two or three sentences: what a search engine or an AI can quote. */
  answer: string
  /** Heading of the table, and what the amounts include. */
  table?: { title: string; note: string }
  sections: { h: string; p?: string; list?: string[] }[]
  /** What to write in the request so that the quotes can be compared. */
  ask: string[]
  faq: { q: string; a: string }[]
}

export interface GuideContent {
  rows?: GuideRow[]
  /** Where the figures and rules were read. Official pages are linked; price guides are only named. */
  sources: { name: string; url?: string }[]
  copy: Record<Locale, GuideCopy>
}

export const TRUSTUP = { name: 'Trustup (guide des prix, 2026)' }
export const BOBEX = { name: 'Bobex (guide des prix, 2026)' }
export const TEST_ACHATS = { name: 'Test-Achats / Test-Aankoop' }
export const VAT = { name: 'SPF Finances / FOD Financiën', url: 'https://fin.belgium.be/fr/particuliers/habitation/construire-renover/renover/renover-taux-de-tva' }
/** Ranges the trade pages already publish: no Belgian price guide covers them, so the page says whose estimate it is. */
export const OWN_RANGE = { name: 'YouSeed (estimation indicative, à confirmer par devis)' }
