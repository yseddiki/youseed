// Writes one HTML file per public page (dist/<path>/index.html), rendered at build time, so that search engines and
// link previews read each page without running JavaScript. Pages come from public/sitemap.xml: French at the bare
// address, Dutch and English under /nl and /en. A visitor reading the address's language hydrates it (hydrateRoot);
// in another language the app renders the page itself.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const ssr = path.join(root, 'dist-ssr', 'entry-server.js')

// The renderer runs in Node: a French visitor with nothing stored, at the page's address.
const storage = { getItem: () => null, setItem() {}, removeItem() {} }
Object.defineProperty(globalThis, 'navigator', { value: { language: 'fr-BE', languages: ['fr-BE', 'fr'], userAgent: 'prerender' }, configurable: true })
globalThis.localStorage = storage
globalThis.sessionStorage = storage
const win = { location: new URL('https://youseed.eu/'), localStorage: storage, sessionStorage: storage, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }), scrollTo() {} }
globalThis.window = win

const { render, loadDictionary } = await import(pathToFileURL(ssr).href)
await Promise.all([loadDictionary('nl'), loadDictionary('en')])
const OG_LOCALE = { fr: 'fr_BE', nl: 'nl_BE', en: 'en_GB' }
const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const sitemap = fs.readFileSync(path.join(root, 'public', 'sitemap.xml'), 'utf8')
const paths = [...new Set([...sitemap.matchAll(/<loc>https:\/\/youseed\.eu([^<?]*)<\/loc>/g)].map((m) => m[1] || '/'))]

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const setMeta = (html, attr, key, value) => {
  const re = new RegExp(`<meta ${attr}="${key}" content="[^"]*" ?/?>`)
  const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `    ${tag}\n  </head>`)
}

let written = 0
const failed = []
for (const p of paths) {
  win.location = new URL(`https://youseed.eu${p}`)
  let out
  try {
    out = render(p)
  } catch (err) {
    failed.push(`${p}: ${err && err.message}`)
    continue
  }
  const locale = /^\/(nl|en)(\/|$)/.exec(p)?.[1] ?? 'fr'
  let html = shell.replace('<html lang="fr">', `<html lang="${locale}">`)
  html = setMeta(html, 'property', 'og:locale', OG_LOCALE[locale])
  const seo = out.seo
  if (seo) {
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(seo.title)}</title>`)
    html = setMeta(html, 'name', 'description', seo.description)
    html = setMeta(html, 'property', 'og:title', seo.title)
    html = setMeta(html, 'property', 'og:description', seo.description)
    html = setMeta(html, 'property', 'og:url', seo.canonical)
    const links = [`<link rel="canonical" href="${esc(seo.canonical)}" />`, ...seo.alternates.map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${esc(a.href)}" />`)]
    if (seo.noindex) links.push('<meta name="robots" content="noindex" />')
    if (seo.jsonLd) links.push(`<script type="application/ld+json">${seo.jsonLd.replace(/</g, '\\u003c')}</script>`)
    html = html.replace('</head>', `    ${links.join('\n    ')}\n  </head>`)
  }
  // The same file also answers unknown addresses (the host's catch-all): there, the pre-rendered page is hidden
  // until the app has drawn the right one.
  const guard = `<script>if(location.pathname.replace(/\\/$/,'')!==${JSON.stringify(p.replace(/\/$/, ''))})document.documentElement.setAttribute('data-spa','')</script><style>[data-spa] [data-prerendered]{display:none}</style>`
  html = html.replace('</head>', `    ${guard}\n  </head>`)
  // The browser hydrates this markup when the visitor reads French (src/main.tsx): it is kept as is, so the page is
  // usable as soon as the HTML arrives. In another language, or at another address, the app draws the page itself.
  html = html.replace('<div id="root"></div>', `<div id="root" data-prerendered>${out.html}</div>`)
  const file = p === '/' ? path.join(dist, 'index.html') : path.join(dist, p, 'index.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
  written++
}
console.log(`prerendered ${written} pages${failed.length ? `, ${failed.length} failed:\n${failed.slice(0, 10).join('\n')}` : ''}`)
if (failed.length) process.exit(1)
