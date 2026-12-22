import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { LOCALES, localeOfPath, localizedPath, type Locale } from './types'
import { getDictionary, loadDictionary, type Dictionary } from './dictionary'
import { LanguageContext, type LanguageContextValue } from './context'
import { countryPageLang, getExtra, isExtraLang, loadExtra, type ExtraLang, type ProPages } from './extra/types'

const STORAGE_KEY = 'youseed-locale'
const URL_PARAM = 'lang'

function isLocale(value: string | null | undefined): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value)
}

const DEFAULT_LOCALE: Locale = 'fr'

type Lang = Locale | ExtraLang

function remember(locale: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    // Storage can be blocked (private mode, blocked cookies): the choice then lasts for the visit only.
  }
}

/**
 * 0. the address itself (/nl/…, /en/…): the page is written in that language;
 * 1. `?lang=nl` in the URL (links from e-mails, search results) — remembered;
 * 2. the language chosen on a previous visit;
 * 3. the browser's preferred language when we speak it;
 * 4. French.
 *
 * A language of the pro page alone (Swedish, German…) counts too: the visitor
 * then reads the English site, with the pro page in their own language.
 *
 * `chosen` tells a decision (1, 2) from a guess (3, 4): a page written for one
 * country may replace a guess with that country's language, never a decision.
 */
/**
 * Search engines and link previews. Googlebot renders pages with an American browser (en-US): left to the browser
 * guess, it read every French address in English and found an English canonical there. A crawler reads the language
 * of the address it asked for: French, or the one in its prefix or ?lang=.
 */
const CRAWLER = /bot\b|bot\/|crawler|spider|slurp|google-inspectiontool|googleother|lighthouse|facebookexternalhit|linkedinbot|embedly|preview/i
export function isCrawler(): boolean {
  return typeof navigator !== 'undefined' && CRAWLER.test(navigator.userAgent ?? '')
}

export function detectLocale(): { lang: Lang; chosen: boolean } {
  const fromPath = localeOfPath(window.location.pathname)
  if (fromPath) {
    remember(fromPath)
    return { lang: fromPath, chosen: true }
  }
  const fromUrl = new URLSearchParams(window.location.search).get(URL_PARAM)
  if (isLocale(fromUrl) || isExtraLang(fromUrl)) {
    remember(fromUrl)
    return { lang: fromUrl, chosen: true }
  }
  if (isCrawler()) return { lang: DEFAULT_LOCALE, chosen: false }
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isLocale(stored) || isExtraLang(stored)) return { lang: stored, chosen: true }
  } catch {
    // Fall through to the browser language.
  }
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = String(tag).slice(0, 2).toLowerCase()
    if (isLocale(base) || isExtraLang(base)) return { lang: base, chosen: false }
  }
  return { lang: DEFAULT_LOCALE, chosen: false }
}

function asLang(value: string | null): Lang | null {
  return isLocale(value) || isExtraLang(value) ? value : null
}

/** The language the first page is drawn in: a country's page (/pros/de) reads in that country's, unless the visitor chose. */
export function firstLang(): Lang {
  const { lang, chosen } = detectLocale()
  return (!chosen && asLang(countryPageLang(window.location.pathname))) || lang
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [detected] = useState(detectLocale)
  const [own, setLang] = useState<Lang>(detected.lang)
  const [chosen, setChosen] = useState(detected.chosen)
  // The language of the country a page is written for (/pros/de/…), while that page is open.
  const [pageLang, setPageLang] = useState<Lang | null>(() => asLang(countryPageLang(window.location.pathname)))
  const lang: Lang = !chosen && pageLang ? pageLang : own
  const suggestLang = useCallback((next: string | null) => setPageLang(asLang(next)), [])
  // An extra language rides on the English site: its own pages replace the English ones once loaded.
  const locale: Locale = isLocale(lang) ? lang : 'en'
  const [extra, setExtra] = useState<{ lang: ExtraLang; pages: ProPages } | null>(() => {
    const pages = isExtraLang(lang) ? getExtra(lang) : null
    return pages && isExtraLang(lang) ? { lang, pages } : null
  })
  // Dutch and English are downloaded on demand (src/main.tsx waits for the first one before drawing the page).
  const [, setLoaded] = useState<Dictionary | null>(null)
  const ready = getDictionary(locale)
  const shown = useRef<Dictionary>(getDictionary('fr')!)
  if (ready) shown.current = ready

  useEffect(() => {
    if (ready) return
    let cancelled = false
    loadDictionary(locale)
      .then((dict) => !cancelled && setLoaded(dict))
      .catch(() => {
        // Offline: the page stays in the language already drawn.
      })
    return () => {
      cancelled = true
    }
  }, [locale, ready])

  useEffect(() => {
    if (!isExtraLang(lang)) return
    let cancelled = false
    loadExtra(lang)
      .then((pages) => !cancelled && setExtra((now) => (now?.pages === pages ? now : { lang, pages })))
      .catch(() => {
        // The page simply stays in English.
      })
    return () => {
      cancelled = true
    }
  }, [lang])

  // Title and meta tags belong to each page (see src/lib/seo.ts).
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLocale = useCallback((next: Locale) => {
    setLang(next)
    setChosen(true)
    remember(next)
    // A stale ?lang= would win again on reload: drop it once the visitor chooses.
    const url = new URL(window.location.href)
    url.searchParams.delete(URL_PARAM)
    // A public page has one address per language (/nl/…): the visitor goes to the one they chose.
    const target = localizedPath(url.pathname, next)
    if (target !== url.pathname) {
      url.pathname = target
      window.location.assign(url.toString())
      return
    }
    window.history.replaceState(window.history.state, '', url)
  }, [])

  const value = useMemo<LanguageContextValue>(() => {
    // While a language switch downloads, the previous words stay (French is always there).
    const base = ready ?? shown.current
    const pages = extra && extra.lang === lang ? extra.pages : null
    const tr: LanguageContextValue['tr'] = (input) => (typeof input === 'string' ? input : input[locale])
    return {
      locale,
      lang,
      setLocale,
      suggestLang,
      t: pages ? { ...base, common: pages.common, seo: { ...base.seo, ...pages.seo }, prosPage: pages.prosPage, unsubscribe: pages.unsubscribe, errors: { ...base.errors, ...pages.errors } } : base,
      tr,
      sectorText: (sector, kind) => pages?.sectors[sector.slug]?.[kind] ?? tr(sector[kind]),
      englishNote: pages?.englishNote ?? '',
    }
  }, [locale, lang, extra, setLocale, suggestLang, ready])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
