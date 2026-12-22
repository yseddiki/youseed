import { useEffect } from 'react'
import { SITE_URL } from '../data/company'
import { useI18n } from '../i18n/useI18n'
import { LOCALES, localeOfPath, localizedPath, stripLocalePrefix, type Locale } from '../i18n/types'

const DEFAULT_TITLE = 'YouSeed'
const OG_LOCALE: Record<Locale, string> = { fr: 'fr_BE', nl: 'nl_BE', en: 'en_GB' }
const HREFLANG: Record<Locale, string> = { fr: 'fr-BE', nl: 'nl-BE', en: 'en' }

interface SeoOptions {
  /** Full document title (the page decides whether to append the brand). */
  title: string
  description: string
  /** Canonical path, e.g. "/pros". Defaults to the current pathname. */
  path?: string
  /** The page search engines should keep instead of this one, when it says the same (full path, language prefix included). */
  canonical?: string
  /** The same page written for other countries, when they are not the site's three languages (full paths). */
  alternates?: { hreflang: string; path: string }[]
  /** Private or utility pages: kept out of search engines. */
  noindex?: boolean
  /** False for pages that exist in French only (legal texts): no language alternates. */
  translated?: boolean
  /** schema.org objects, rendered as JSON-LD while the page is mounted. */
  jsonLd?: object[]
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`
  let el = document.head.querySelector<HTMLLinkElement>(selector)
  if (!el) {
    el = document.createElement('link')
    el.rel = rel
    if (hreflang) el.hreflang = hreflang
    document.head.appendChild(el)
  }
  el.href = href
}

/** German, Polish…: the pages for pros of one country. */
function ogLocaleOf(lang: string): string {
  if (lang in OG_LOCALE) return OG_LOCALE[lang as Locale]
  return `${lang}_${{ sv: 'SE', sl: 'SI' }[lang] ?? lang.toUpperCase()}`
}

/** French has the bare address; Dutch and English their own under /nl/ and /en/ (also drawn at build time). */
function localizedUrl(path: string, locale: Locale): string {
  return `${SITE_URL}${localizedPath(path, locale)}`
}

/**
 * Per-page head tags: title, description, canonical, Open Graph, language
 * alternates, optional noindex and JSON-LD. Every routed page calls it once.
 */
/** What a page asked for, read once by the build-time renderer (src/entry-server.tsx). */
export interface SeoSnapshot {
  title: string
  description: string
  canonical: string
  alternates: { hreflang: string; href: string }[]
  noindex: boolean
  jsonLd: string
  lang: string
  ogLocale: string
}

let snapshot: SeoSnapshot | null = null

export function takeSeo(): SeoSnapshot | null {
  const taken = snapshot
  snapshot = null
  return taken
}

/**
 * The language an address stands for: its prefix (/nl, /en), else ?lang=, otherwise French. The canonical follows
 * the address, never the language guessed from the browser: a French page always names itself, even when an
 * English reader's browser draws it in English.
 */
export function addressLocale(): Locale {
  const fromPath = localeOfPath(window.location.pathname)
  if (fromPath) return fromPath
  const lang = new URLSearchParams(window.location.search).get('lang')
  return (LOCALES as readonly string[]).includes(lang ?? '') ? (lang as Locale) : 'fr'
}

export function useSeo({ title, description, path, canonical, alternates: others, noindex = false, translated = true, jsonLd }: SeoOptions) {
  const { locale, lang } = useI18n()
  const versions = others ? JSON.stringify(others) : ''
  const ld = jsonLd && jsonLd.length > 0 ? JSON.stringify(jsonLd) : ''

  // Rendering at build time (no document): effects don't run, so the tags are kept for the HTML file instead.
  if (typeof document === 'undefined') {
    const pagePath = path ?? stripLocalePrefix(window.location.pathname)
    const alternates = translated && !noindex && !others && !canonical
    snapshot = {
      title,
      description,
      canonical: canonical ? `${SITE_URL}${canonical}` : localizedUrl(pagePath, alternates ? locale : 'fr'),
      alternates: others ? others.map((o) => ({ hreflang: o.hreflang, href: `${SITE_URL}${o.path}` })) : alternates ? [...LOCALES.map((l) => ({ hreflang: HREFLANG[l], href: localizedUrl(pagePath, l) })), { hreflang: 'x-default', href: localizedUrl(pagePath, 'fr') }] : [],
      noindex,
      jsonLd: ld,
      lang,
      ogLocale: ogLocaleOf(lang),
    }
  }

  useEffect(() => {
    const pagePath = path ?? stripLocalePrefix(window.location.pathname)
    const alternates = translated && !noindex && !versions && !canonical
    const url = canonical ? `${SITE_URL}${canonical}` : localizedUrl(pagePath, alternates ? addressLocale() : 'fr')
    document.title = title
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:locale', ogLocaleOf(lang))
    setLink('canonical', url)
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove())
    if (versions) for (const o of JSON.parse(versions) as { hreflang: string; path: string }[]) setLink('alternate', `${SITE_URL}${o.path}`, o.hreflang)
    if (alternates) {
      for (const l of LOCALES) setLink('alternate', localizedUrl(pagePath, l), HREFLANG[l])
      setLink('alternate', localizedUrl(pagePath, 'fr'), 'x-default')
    }
    return () => {
      // Pages without their own tags (the admin) fall back to the bare brand.
      document.title = DEFAULT_TITLE
    }
  }, [title, description, path, canonical, versions, lang, translated, noindex])

  useEffect(() => {
    if (!noindex) return
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [noindex])

  useEffect(() => {
    // The copy written at build time goes: twice the same FAQ on a page is an error for Google.
    document.head.querySelectorAll('script[data-built]').forEach((el) => el.remove())
    if (!ld) return
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.textContent = ld
    document.head.appendChild(script)
    return () => script.remove()
  }, [ld])
}

/** schema.org FAQPage from the same items the page renders. */
export function faqJsonLd(items: readonly { q: string; a: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }
}
