import { useEffect } from 'react'
import { SITE_URL } from '../data/company'
import { useI18n } from '../i18n/useI18n'
import { LOCALES, localeOfPath, localizedPath, stripLocalePrefix, type Locale } from '../i18n/types'

const DEFAULT_TITLE = 'YouSeed'
const OG_LOCALE: Record<Locale, string> = { fr: 'fr_BE', nl: 'nl_BE', en: 'en_GB' }
const HREFLANG: Record<Locale, string> = { fr: 'fr-BE', nl: 'nl-BE', en: 'en' }
/** A page about France (a French region): French for France, the other two without a country. */
const HREFLANG_FR: Record<Locale, string> = { fr: 'fr-FR', nl: 'nl', en: 'en' }
const OG_LOCALE_FR: Record<Locale, string> = { fr: 'fr_FR', nl: 'nl_NL', en: 'en_GB' }

interface SeoOptions {
  /** Full document title (the page decides whether to append the brand). */
  title: string
  description: string
  /** Canonical path, e.g. "/pros". Defaults to the current pathname. */
  path?: string
  /** Private or utility pages: kept out of search engines. */
  noindex?: boolean
  /** False for pages that exist in French only (legal texts): no language alternates. */
  translated?: boolean
  /** schema.org objects, rendered as JSON-LD while the page is mounted. */
  jsonLd?: object[]
  /** The country the page is about: language tags of the alternates (fr-BE by default, fr-FR for a French region). */
  market?: 'be' | 'fr'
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
function addressLocale(): Locale {
  const fromPath = localeOfPath(window.location.pathname)
  if (fromPath) return fromPath
  const lang = new URLSearchParams(window.location.search).get('lang')
  return (LOCALES as readonly string[]).includes(lang ?? '') ? (lang as Locale) : 'fr'
}

export function useSeo({ title, description, path, noindex = false, translated = true, jsonLd, market = 'be' }: SeoOptions) {
  const { locale } = useI18n()
  const tags = market === 'fr' ? HREFLANG_FR : HREFLANG
  const ogLocale = market === 'fr' ? OG_LOCALE_FR : OG_LOCALE
  const ld = jsonLd && jsonLd.length > 0 ? JSON.stringify(jsonLd) : ''

  // Rendering at build time (no document): effects don't run, so the tags are kept for the HTML file instead.
  if (typeof document === 'undefined') {
    const pagePath = path ?? stripLocalePrefix(window.location.pathname)
    const alternates = translated && !noindex
    snapshot = {
      title,
      description,
      canonical: localizedUrl(pagePath, alternates ? locale : 'fr'),
      alternates: alternates ? [...LOCALES.map((l) => ({ hreflang: tags[l], href: localizedUrl(pagePath, l) })), { hreflang: 'x-default', href: localizedUrl(pagePath, 'fr') }] : [],
      noindex,
      jsonLd: ld,
    }
  }

  useEffect(() => {
    const pagePath = path ?? stripLocalePrefix(window.location.pathname)
    const alternates = translated && !noindex
    const url = localizedUrl(pagePath, alternates ? addressLocale() : 'fr')
    document.title = title
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:locale', ogLocale[locale])
    setLink('canonical', url)
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove())
    if (alternates) {
      for (const l of LOCALES) setLink('alternate', localizedUrl(pagePath, l), tags[l])
      setLink('alternate', localizedUrl(pagePath, 'fr'), 'x-default')
    }
    return () => {
      // Pages without their own tags (the admin) fall back to the bare brand.
      document.title = DEFAULT_TITLE
    }
  }, [title, description, path, locale, translated, noindex, market])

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
