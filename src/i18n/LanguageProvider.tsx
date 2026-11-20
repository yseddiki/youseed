import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LOCALES, type Locale } from './types'
import { dictionaries } from './dictionary'
import { LanguageContext, type LanguageContextValue } from './context'

const STORAGE_KEY = 'youseed-locale'
const URL_PARAM = 'lang'

function isLocale(value: string | null | undefined): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value)
}

const DEFAULT_LOCALE: Locale = 'fr'

function remember(locale: Locale) {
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
 */
function detectLocale(): Locale {
  const fromUrl = new URLSearchParams(window.location.search).get(URL_PARAM)
  if (isLocale(fromUrl)) {
    remember(fromUrl)
    return fromUrl
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isLocale(stored)) return stored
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
  const [locale, setLocaleState] = useState<Locale>(detectLocale)

  // Title and meta tags belong to each page (see src/lib/seo.ts).
  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    remember(next)
    // A stale ?lang= would win again on reload: drop it once the visitor chooses.
    const url = new URL(window.location.href)
    if (url.searchParams.has(URL_PARAM)) {
      url.searchParams.delete(URL_PARAM)
      window.history.replaceState(window.history.state, '', url)
    }
  }, [])

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      t: dictionaries[locale],
      tr: (input) => (typeof input === 'string' ? input : input[locale]),
    }),
    [locale, setLocale],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
