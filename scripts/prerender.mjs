// Writes one HTML file per public page (dist/<path>/index.html), rendered at build time (French at the bare address,
// Dutch and English under /nl/ and /en/), so that search
// engines and link previews read each page without running JavaScript. Pages come from public/sitemap.xml,
// plus the pages for pros that only point to their country's page (`unlisted`, src/entry-server.tsx).
// A French visitor's browser hydrates it (hydrateRoot); in another language the app renders the page itself.
import fs from 'node:fs'
import { createRequire } from 'node:module'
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

const { render, unlisted, requestLabels } = await import(pathToFileURL(ssr).href)

// The functions run as they are, without a build: the names of the needs and of the form's questions are written for
// them from src/data/ (labels.js, committed). The needs themselves are also in catalog.js: both must agree.
const api = path.join(root, 'functions', 'packages', 'site', 'api')
const labels = `// Written by \`npm run build\` (scripts/prerender.mjs) from src/data/sectors.ts and src/data/intake.ts. Do not edit.\nmodule.exports = ${JSON.stringify(requestLabels, null, 1)}\n`
fs.writeFileSync(path.join(api, 'labels.js'), labels)
const { SECTORS: catalog } = createRequire(import.meta.url)(path.join(api, 'catalog.js'))
for (const slug of new Set([...Object.keys(catalog), ...Object.keys(requestLabels)])) {
  const [a, b] = [catalog[slug]?.services, requestLabels[slug] && Object.keys(requestLabels[slug].services)]
  if (String(a) !== String(b)) throw new Error(`${slug}: the needs differ between src/data/sectors.ts and catalog.js`)
}

const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const sitemap = fs.readFileSync(path.join(root, 'public', 'sitemap.xml'), 'utf8')
const paths = [...new Set([...sitemap.matchAll(/<loc>https:\/\/youseed\.eu([^<?]*)<\/loc>/g)].map((m) => m[1] || '/').concat(unlisted))]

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
  // A country's page for pros is drawn in that country's language (/pros/de in German).
  const pageLocale = (/^\/(nl|en)(?=\/|$)/.exec(p) || [])[1] || out.seo?.lang || 'fr'
  let html = shell.replace('<html lang="fr">', `<html lang="${pageLocale}">`)
  html = setMeta(html, 'property', 'og:locale', out.seo?.ogLocale || 'fr_BE')
  const seo = out.seo
  if (seo) {
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(seo.title)}</title>`)
    html = setMeta(html, 'name', 'description', seo.description)
    html = setMeta(html, 'property', 'og:title', seo.title)
    html = setMeta(html, 'property', 'og:description', seo.description)
    html = setMeta(html, 'property', 'og:url', seo.canonical)
    const links = [`<link rel="canonical" href="${esc(seo.canonical)}" />`, ...seo.alternates.map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${esc(a.href)}" />`)]
    if (seo.noindex) links.push('<meta name="robots" content="noindex" />')
    if (seo.jsonLd) links.push(`<script type="application/ld+json" data-built>${seo.jsonLd.replace(/</g, '\\u003c')}</script>`)
    html = html.replace('</head>', `    ${links.join('\n    ')}\n  </head>`)
  }
  // The same file also answers unknown addresses (the host's catch-all): there, the pre-rendered page is hidden
  // until the app has drawn the right one.
  const guard = `<script>if(location.pathname.replace(/\\/$/,'')!==${JSON.stringify(p.replace(/\/$/, ''))})document.documentElement.setAttribute('data-spa','')</script><style>[data-spa] [data-prerendered]{display:none}</style>`
  html = html.replace('</head>', `    ${guard}\n  </head>`)
  // The browser hydrates this markup when the visitor reads French (src/main.tsx): it is kept as is, so the page is
  // usable as soon as the HTML arrives. In another language, or at another address, the app draws the page itself.
  html = html.replace('<div id="root"></div>', `<div id="root" data-prerendered${pageLocale === 'fr' ? '' : `="${pageLocale}"`}>${out.html}</div>`)
  const file = p === '/' ? path.join(dist, 'index.html') : path.join(dist, p, 'index.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
  written++
}
console.log(`prerendered ${written} pages${failed.length ? `, ${failed.length} failed:\n${failed.slice(0, 10).join('\n')}` : ''}`)
if (failed.length) process.exit(1)
