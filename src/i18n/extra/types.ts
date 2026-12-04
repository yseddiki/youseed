import type { Dictionary } from '../dictionary'

/**
 * Languages the pro page speaks beyond the site's three.
 *
 * - The eight we write the first e-mail to a company in (OUTREACH_LANG in
 *   functions/packages/site/api/catalog.js): the link of that e-mail opens here.
 * - German, Spanish, Italian and Polish: countries where the law does not let
 *   us write first, so pros have to find us — the page per country and per
 *   trade (/pros/de/toiture) must read in their language.
 *
 * The whole site is not translated into them: only what a pro reads until the
 * account exists — the pro page with its sign-up form, the errors that form can
 * show, and the unsubscribe page. Everything else stays in English, and the
 * page says so. Same list as PAGE_LANGS in catalog.js.
 */
export const EXTRA_LANGS = ['sv', 'fi', 'lv', 'lt', 'hu', 'sl', 'hr', 'sk', 'de', 'es', 'it', 'pl'] as const

/** The language a country's pros are spoken to in, when we have it; English otherwise. Belgium keeps the visitor's own. */
export const COUNTRY_LANG: Record<string, string> = { fr: 'fr', lu: 'fr', nl: 'nl', ie: 'en', mt: 'en', cy: 'en', se: 'sv', fi: 'fi', lv: 'lv', lt: 'lt', hu: 'hu', si: 'sl', hr: 'hr', sk: 'sk', de: 'de', at: 'de', es: 'es', it: 'it', pl: 'pl', ch: 'de' }

export type ExtraLang = (typeof EXTRA_LANGS)[number]

export function isExtraLang(value: string | null | undefined): value is ExtraLang {
  return typeof value === 'string' && (EXTRA_LANGS as readonly string[]).includes(value)
}

type Errors = Dictionary['errors']

/** What one of these languages provides. Every key is required: TypeScript refuses a half-translated page. */
export interface ProPages {
  common: Dictionary['common']
  seo: { pros: Dictionary['seo']['pros']; unsubscribe: Dictionary['seo']['unsubscribe'] }
  prosPage: Dictionary['prosPage']
  unsubscribe: Dictionary['unsubscribe']
  /** The errors the sign-up form can show. */
  errors: Pick<Errors, 'missing_fields' | 'too_long' | 'invalid_email' | 'invalid_phone' | 'one_country' | 'invalid_vat' | 'vat_not_found' | 'invalid_choice' | 'consent_required' | 'rate_limited' | 'server_error'>
  /** Sector names, by slug: `name` in the price table, `short` on the chips. */
  sectors: Record<string, { name: string; short: string }>
  /** Said under the form: what comes after the sign-up is in English. */
  englishNote: string
}

/** One file per language, loaded only when a visitor arrives with `?lang=` set to it. */
export const EXTRA_LOADERS: Record<ExtraLang, () => Promise<{ default: ProPages }>> = {
  sv: () => import('./sv'),
  fi: () => import('./fi'),
  lv: () => import('./lv'),
  lt: () => import('./lt'),
  hu: () => import('./hu'),
  sl: () => import('./sl'),
  hr: () => import('./hr'),
  sk: () => import('./sk'),
  de: () => import('./de'),
  es: () => import('./es'),
  it: () => import('./it'),
  pl: () => import('./pl'),
}
