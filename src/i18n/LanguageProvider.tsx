import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LOCALES, type Locale } from './types'
import { dictionaries } from './dictionary'
import { LanguageContext, type LanguageContextValue } from './context'
import { EXTRA_LOADERS, isExtraLang, type ExtraLang, type ProPages } from './extra/types'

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
 * 1. `?lang=nl` in the URL (links from e-mails, search results) — remembered;
 * 2. the language chosen on a previous visit;
 * 3. the browser's preferred language when we speak it;
 * 4. French.
 *
 * The languages of the pro page alone (Swedish, Hungarian…) only come from a
 * link that asks for them: the rest of the site would be in English anyway.
 */
function detectLocale(): Lang {
  const fromUrl = new URLSearchParams(window.location.search).get(URL_PARAM)
  if (isLocale(fromUrl) || isExtraLang(fromUrl)) {
    remember(fromUrl)
    return fromUrl
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isLocale(stored) || isExtraLang(stored)) return stored
  } catch {
    // Fall through to the browser language.
  }
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = String(tag).slice(0, 2).toLowerCase()
    if (isLocale(base)) return base
  }
  return DEFAULT_LOCALE
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(detectLocale)
  // An extra language rides on the English site: its own pages replace the English ones once loaded.
  const locale: Locale = isLocale(lang) ? lang : 'en'
  const [extra, setExtra] = useState<{ lang: ExtraLang; pages: ProPages } | null>(null)

  useEffect(() => {
    if (!isExtraLang(lang)) return
    let cancelled = false
    EXTRA_LOADERS[lang]()
      .then((mod) => !cancelled && setExtra({ lang, pages: mod.default }))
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
    remember(next)
    // A stale ?lang= would win again on reload: drop it once the visitor chooses.
    const url = new URL(window.location.href)
    if (url.searchParams.has(URL_PARAM)) {
      url.searchParams.delete(URL_PARAM)
      window.history.replaceState(window.history.state, '', url)
    }
  }, [])

  const value = useMemo<LanguageContextValue>(() => {
    const base = dictionaries[locale]
    const pages = extra && extra.lang === lang ? extra.pages : null
    const tr: LanguageContextValue['tr'] = (input) => (typeof input === 'string' ? input : input[locale])
    return {
      locale,
      lang,
      setLocale,
      t: pages ? { ...base, common: pages.common, seo: { ...base.seo, ...pages.seo }, prosPage: pages.prosPage, unsubscribe: pages.unsubscribe, errors: { ...base.errors, ...pages.errors } } : base,
      tr,
      sectorText: (sector, kind) => pages?.sectors[sector.slug]?.[kind] ?? tr(sector[kind]),
      englishNote: pages?.englishNote ?? '',
    }
  }, [locale, lang, extra, setLocale])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
