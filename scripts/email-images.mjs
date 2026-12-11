/*
 * The pictures of the e-mails (public/email/*.png), drawn here in the plan world and rendered once with the
 * Playwright already installed: no AI generation, nothing to pay. E-mail clients do not all show SVG or WebP, so
 * they get PNG at twice their size (504 px wide in the e-mail, 1008 px in the file). No text in the drawings:
 * one picture serves every language, the alt text says what it shows (mail.js, ART).
 *
 *   node scripts/email-images.mjs
 */
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

// Playwright is not a dependency of the site: the one installed on the machine is used.
const { chromium } = createRequire(import.meta.url)('playwright')
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'public', 'email')
fs.mkdirSync(out, { recursive: true })

const C = { ink: '#0F1B2D', blue: '#2340C8', pollen: '#FFD23F', leaf: '#1A9B62', leafText: '#0E6E46', bloom: '#F0643C', air: '#F4F6F9', paper: '#FFFFFF', line: '#C2C7CE' }
const W = 504
const H = 212

/** Drawing paper: the grid, a fine border, 12 px corners (transparent outside). */
function sheet(body) {
  const grid = []
  for (let x = 12; x < W; x += 18) grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`)
  for (let y = 7; y < H; y += 18) grid.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><clipPath id="c"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12"/></clipPath></defs>
  <g clip-path="url(#c)">
    <rect width="${W}" height="${H}" fill="${C.air}"/>
    <g stroke="#2340C8" stroke-opacity="0.07" stroke-width="1">${grid.join('')}</g>
    ${body}
  </g>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="none" stroke="${C.line}"/>
</svg>`
}

const check = (x, y, s = 1) => `<path d="M${x - 7 * s},${y + 1 * s} l${5 * s},${5 * s} l${10 * s},${-11 * s}" fill="none" stroke="${C.leafText}" stroke-width="${2.6 * s}" stroke-linecap="round" stroke-linejoin="round"/>`
const proBox = (x, y) => `<rect x="${x - 17}" y="${y - 17}" width="34" height="34" rx="7" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.6"/>${check(x, y)}`
const sprout = (x, y, s = 1) => `
  <path d="M${x},${y} L${x},${y - 46 * s}" stroke="${C.leafText}" stroke-width="${3.2 * s}" stroke-linecap="round"/>
  <path d="M${x},${y - 32 * s} c${-14 * s},0 ${-25 * s},${-8 * s} ${-27 * s},${-21 * s} c${15 * s},0 ${25 * s},${8 * s} ${27 * s},${21 * s} Z" fill="${C.leaf}" stroke="${C.leafText}"/>
  <path d="M${x},${y - 38 * s} c${15 * s},0 ${27 * s},${-10 * s} ${29 * s},${-23 * s} c${-17 * s},0 ${-27 * s},${10 * s} ${-29 * s},${23 * s} Z" fill="${C.leaf}" stroke="${C.leafText}"/>`
const seed = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.pollen}" stroke="${C.ink}" stroke-width="1.6"/>`
/** A dimension line, the plan's own mark: two ticks and a thin line between. */
const cote = (x1, x2, y) => `<g stroke="${C.ink}" stroke-opacity="0.45" stroke-width="1"><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/><line x1="${x1}" y1="${y - 5}" x2="${x1}" y2="${y + 5}"/><line x1="${x2}" y1="${y - 5}" x2="${x2}" y2="${y + 5}"/></g>`
const lines = (x, y, widths, color = C.line, gap = 12) => widths.map((w, i) => `<rect x="${x}" y="${y + i * gap}" width="${w}" height="5" rx="2.5" fill="${color}"/>`).join('')

const ART = {
  /** The seed planted, three roots to three pros (components/client/Planting.tsx, finished state). */
  seme: (() => {
    const g = 104
    const pros = [[120, 176], [252, 184], [384, 176]]
    return sheet(`
      <line x1="26" y1="${g}" x2="${W - 26}" y2="${g}" stroke="${C.ink}" stroke-width="1.6" stroke-dasharray="2 6" stroke-linecap="round"/>
      ${pros.map(([x, y], i) => `<path d="M252,${g + 4} C252,${g + 34 + i * 4} ${x},${y - 46} ${x},${y - 17}" fill="none" stroke="${C.blue}" stroke-width="2"/>`).join('')}
      ${pros.map(([x, y]) => proBox(x, y)).join('')}
      ${sprout(252, g)}
      ${seed(252, g + 2, 8)}`)
  })(),
  /** A quote on the plan table: the sheet, its lines, the amount under the highlighter, a check. */
  devis: sheet(`
    <rect x="186" y="22" width="132" height="168" rx="6" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.6"/>
    ${lines(204, 42, [52], C.ink)}
    ${lines(204, 62, [96, 80, 90, 60])}
    <rect x="200" y="122" width="104" height="18" rx="3" fill="${C.pollen}"/>
    ${lines(208, 128, [44], C.ink)}${lines(268, 128, [28], C.ink)}
    ${lines(204, 156, [70, 50])}
    <circle cx="318" cy="168" r="22" fill="${C.paper}" stroke="${C.leafText}" stroke-width="2"/>${check(318, 168, 1.15)}
    ${cote(186, 318, 204)}
    ${sprout(122, 170, 0.9)}${seed(122, 172, 7)}
    <line x1="82" y1="170" x2="162" y2="170" stroke="${C.ink}" stroke-width="1.6" stroke-dasharray="2 6" stroke-linecap="round"/>
    ${proBox(400, 112)}
    <path d="M383,112 C360,112 352,96 330,96" fill="none" stroke="${C.blue}" stroke-width="2" stroke-dasharray="1 0"/>`),
  /** A conversation on YouSeed: the client's bubble, the pro's bubble, the numbers stay hidden. */
  message: sheet(`
    <path d="M110,40 h150 a10,10 0 0 1 10,10 v52 a10,10 0 0 1 -10,10 h-118 l-20,18 v-18 h-12 a10,10 0 0 1 -10,-10 v-52 a10,10 0 0 1 10,-10 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.6"/>
    ${lines(118, 58, [120, 96, 70])}
    <path d="M244,104 h150 a10,10 0 0 1 10,10 v52 a10,10 0 0 1 -10,10 h-12 v18 l-20,-18 h-118 a10,10 0 0 1 -10,-10 v-52 a10,10 0 0 1 10,-10 Z" fill="${C.blue}"/>
    ${lines(256, 122, [118, 92, 64], 'rgba(255,255,255,0.75)')}
    ${sprout(72, 196, 0.62)}${seed(72, 197, 5.5)}
    ${proBox(448, 70)}`),
  /** The deal: the client's leaf and the pro's leaf meet on one stem — the logo, told big. */
  accord: sheet(`
    <line x1="40" y1="170" x2="${W - 40}" y2="170" stroke="${C.ink}" stroke-width="1.6" stroke-dasharray="2 6" stroke-linecap="round"/>
    <path d="M252,124 C214,120 190,94 188,56 C226,56 252,80 252,124 Z" fill="${C.blue}"/>
    <path d="M252,124 C290,120 314,94 316,56 C278,56 252,80 252,124 Z" fill="${C.leaf}"/>
    <rect x="245" y="110" width="14" height="52" rx="7" fill="${C.ink}"/>
    <ellipse cx="252" cy="168" rx="20" ry="15" fill="${C.pollen}" stroke="${C.ink}" stroke-width="1.6"/>
    <rect x="58" y="70" width="88" height="64" rx="8" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.6"/>${lines(72, 86, [44, 58, 36])}
    <rect x="358" y="70" width="88" height="64" rx="8" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.6"/>${lines(372, 86, [44, 58, 36])}
    <path d="M146,102 C170,102 180,92 196,90" fill="none" stroke="${C.blue}" stroke-width="2"/>
    <path d="M358,102 C334,102 324,92 308,90" fill="none" stroke="${C.leafText}" stroke-width="2"/>
    <circle cx="146" cy="134" r="13" fill="${C.paper}" stroke="${C.leafText}" stroke-width="1.8"/>${check(146, 134, 0.75)}
    <circle cx="446" cy="134" r="13" fill="${C.paper}" stroke="${C.leafText}" stroke-width="1.8"/>${check(446, 134, 0.75)}
    ${cote(58, 146, 52)}${cote(358, 446, 52)}`),
  /** The key to the pro area (sign-in links, account activation). */
  cle: sheet(`
    <circle cx="190" cy="106" r="36" fill="${C.pollen}" stroke="${C.ink}" stroke-width="1.8"/>
    <circle cx="190" cy="106" r="12" fill="${C.air}" stroke="${C.ink}" stroke-width="1.6"/>
    <path d="M226,100 h120 v12 h-120 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.8"/>
    <path d="M300,112 v18 h12 v-18 M324,112 v26 h12 v-26" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/>
    ${cote(154, 346, 172)}${cote(154, 226, 40)}
    <path d="M370,106 C392,106 400,90 418,88" fill="none" stroke="${C.blue}" stroke-width="2" stroke-dasharray="4 5"/>
    ${proBox(436, 88)}
    ${sprout(86, 160, 0.7)}${seed(86, 161, 6)}`),
  /** The pro's balance: a gauge on the plan, almost empty, and the seed waiting next to it. */
  solde: sheet(`
    <rect x="132" y="88" width="240" height="36" rx="8" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.8"/>
    <rect x="138" y="94" width="30" height="24" rx="4" fill="${C.bloom}"/>
    ${[192, 252, 312].map((x) => `<line x1="${x}" y1="124" x2="${x}" y2="132" stroke="${C.ink}" stroke-opacity="0.5"/>`).join('')}
    ${cote(132, 372, 152)}
    <g>${[0, 1, 2].map((i) => `<ellipse cx="420" cy="${124 - i * 11}" rx="26" ry="9" fill="${C.pollen}" stroke="${C.ink}" stroke-width="1.6"/>`).join('')}</g>
    ${sprout(84, 150, 0.8)}${seed(84, 151, 6.5)}
    <line x1="48" y1="150" x2="120" y2="150" stroke="${C.ink}" stroke-width="1.6" stroke-dasharray="2 6" stroke-linecap="round"/>`),
}

const font = (file) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(root, 'public', 'fonts', file)).toString('base64')})`
const logoHtml = `<!doctype html><html><head><style>
@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:${font('archivo-latin.woff2')} format('woff2')}
html,body{margin:0;background:transparent}
#l{display:inline-flex;align-items:center;gap:8px;padding:2px 4px 2px 0}
span{font-family:Archivo;font-weight:800;font-stretch:118%;font-size:22px;letter-spacing:-0.02em;color:${C.ink};line-height:1}
</style></head><body><div id="l"><svg width="30" height="30" viewBox="0 0 64 64">
<path d="M32 36C18 34 9 24 8 9c14 0 24 9 24 27Z" fill="${C.blue}"/><path d="M32 36c14-2 23-12 24-27-14 0-24 9-24 27Z" fill="${C.leaf}"/>
<rect x="29" y="30" width="6" height="20" rx="3" fill="${C.ink}"/><ellipse cx="32" cy="53.5" rx="8.5" ry="6.5" fill="${C.pollen}"/></svg><span>youseed</span></div></body></html>`

const browser = await chromium.launch()
const page = await browser.newPage({ deviceScaleFactor: 2 })
for (const [name, svg] of Object.entries(ART)) {
  await page.setViewportSize({ width: W, height: H })
  await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent">${svg}</body></html>`)
  await page.locator('svg').screenshot({ path: path.join(out, `${name}.png`), omitBackground: true })
  console.log(`${name}.png`)
}
await page.setViewportSize({ width: 400, height: 80 })
await page.setContent(logoHtml)
await page.evaluate(() => document.fonts.ready)
const box = await page.locator('#l').boundingBox()
await page.locator('#l').screenshot({ path: path.join(out, 'logo.png'), omitBackground: true })
console.log(`logo.png ${Math.round(box.width)}×${Math.round(box.height)}`)
await browser.close()
