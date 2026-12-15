import { useEffect } from 'react'
import { CONTACT_EMAIL, SITE_URL } from '../data/company'
import { useI18n } from '../i18n/useI18n'
import { LOCALES, type Locale } from '../i18n/types'
import { localePath, splitLocalePath } from '../i18n/path'

const DEFAULT_TITLE = 'YouSeed'
const OG_LOCALE: Record<Locale, string> = { fr: 'fr_BE', nl: 'nl_BE', en: 'en_GB' }
const HREFLANG: Record<Locale, string> = { fr: 'fr-BE', nl: 'nl-BE', en: 'en' }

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

/**
 * The language an address stands for: its prefix (/nl, /en), else the one in ?lang=, otherwise French. The canonical follows the address, never
 * the language guessed from the browser, so that a French page always names itself (and an English reader's
 * browser does not tell search engines that /secteurs/… is the English page).
 */
function addressLocale(): Locale {
  const fromPath = splitLocalePath(window.location.pathname).locale
  if (fromPath) return fromPath
  const lang = new URLSearchParams(window.location.search).get('lang')
  return (LOCALES as readonly string[]).includes(lang ?? '') ? (lang as Locale) : 'fr'
}

/** French keeps the bare address; Dutch and English have theirs under /nl and /en. */
function localizedUrl(path: string, locale: Locale): string {
  return `${SITE_URL}${localePath(locale, path)}`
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

export function useSeo({ title, description, path, noindex = false, translated = true, jsonLd }: SeoOptions) {
  const { locale } = useI18n()
  const ld = jsonLd && jsonLd.length > 0 ? JSON.stringify(jsonLd) : ''

  // Rendering at build time (no document): effects don't run, so the tags are kept for the HTML file instead.
  if (typeof document === 'undefined') {
    const pagePath = path ?? splitLocalePath(window.location.pathname).rest
    const alternates = translated && !noindex
    snapshot = {
      title,
      description,
      canonical: localizedUrl(pagePath, alternates ? locale : 'fr'),
      alternates: alternates ? [...LOCALES.map((l) => ({ hreflang: HREFLANG[l], href: localizedUrl(pagePath, l) })), { hreflang: 'x-default', href: localizedUrl(pagePath, 'fr') }] : [],
      noindex,
      jsonLd: ld,
    }
  }

  useEffect(() => {
    const pagePath = path ?? splitLocalePath(window.location.pathname).rest
    const alternates = translated && !noindex
    const url = localizedUrl(pagePath, alternates ? addressLocale() : 'fr')
    document.title = title
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:locale', OG_LOCALE[locale])
    setLink('canonical', url)
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove())
    if (alternates) {
      for (const l of LOCALES) setLink('alternate', localizedUrl(pagePath, l), HREFLANG[l])
      setLink('alternate', localizedUrl(pagePath, 'fr'), 'x-default')
    }
    return () => {
      // Pages without their own tags (the admin) fall back to the bare brand.
      document.title = DEFAULT_TITLE
    }
  }, [title, description, path, locale, translated, noindex])

  useEffect(() => {
    if (!noindex) return
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [noindex])

  useEffect(() => {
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

/** The company behind the site, as search engines know it (same address as the legal notice). */
export function organizationJsonLd(description: string): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'YouSeed',
    url: SITE_URL,
    logo: `${SITE_URL}/logo-mark.svg`,
    description,
    email: CONTACT_EMAIL,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Boulevard Louis Mettewie 42, boîte 14',
      postalCode: '1080',
      addressLocality: 'Molenbeek-Saint-Jean',
      addressRegion: 'Bruxelles',
      addressCountry: 'BE',
    },
    vatID: 'BE0798906846',
    areaServed: { '@type': 'Country', name: 'Belgium' },
  }
}

/** The site itself: its name in results and its language versions. */
export function websiteJsonLd(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: 'YouSeed',
    url: SITE_URL,
    inLanguage: ['fr-BE', 'nl-BE', 'en'],
    publisher: { '@id': `${SITE_URL}/#organization` },
  }
}

/** One trade (and province) page: the free matching service YouSeed offers for it. */
export function serviceJsonLd({ name, description, path, area }: { name: string; description: string; path: string; area: string }): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    serviceType: name,
    description,
    url: `${SITE_URL}${path}`,
    provider: { '@id': `${SITE_URL}/#organization`, '@type': 'Organization', name: 'YouSeed', url: SITE_URL },
    areaServed: { '@type': 'AdministrativeArea', name: area },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', description: 'Free for the person asking' },
  }
}

/** The trail Home › trade › province shown in results instead of the bare address. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: `${SITE_URL}${item.path}` })),
  }
}
