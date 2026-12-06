/**
 * Posts for YouSeed's social networks (Instagram, Facebook through Metricool),
 * prepared by the weekly Claude task `docs/agents/reseaux.md`.
 *
 * Only aggregated figures ever leave the database: pros and requests counted by
 * country and by trade. No name, no company, no city, no description: what the
 * pros accepted does not cover being shown on our networks (see the privacy
 * page), and a client only agreed to be passed to three pros.
 *
 * Each post is a snapshot (`social_posts`): the figures are frozen when the post
 * is prepared, and its images are drawn from that snapshot, so the caption and
 * the pictures always say the same thing. The images are served publicly at a
 * signed address, because Metricool copies them from a URL.
 */
const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const { ObjectId } = require('mongodb')
const { ClientError, respond, siteUrl, oneOf } = require('./shared')
const { COUNTRIES, DEFAULT_COUNTRY, SECTORS } = require('./catalog')

const DAY = 24 * 3600 * 1000
/** A country gets its own slide in the weekly carousel from this many new pros, or with this many pros in all. */
const OWN_SLIDE_NEW = 2
const OWN_SLIDE_TOTAL = 5
/** Instagram shows 10 images at most in a carousel at this size: cover, 7 countries, the others, the call to join. */
const MAX_COUNTRY_SLIDES = 7
/** A country can be the Thursday spotlight from this many pros, or this many requests in the last 30 days. */
const SPOTLIGHT_PROS = 5
const SPOTLIGHT_REQUESTS = 3
/** Requests are named on a slide only from this many: one or two would point at someone. */
const MIN_REQUESTS_SHOWN = 3
const PRO_MILESTONES = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000]
const COUNTRY_MILESTONES = [5, 10, 15, 20, 25, 30]

/** « in the Netherlands », « in Belgium ». */
const inCountry = (code, name) => (['nl', 'gb', 'us'].includes(code) ? `in the ${name}` : `in ${name}`)
const countryName = (code) => (COUNTRIES[code] ? COUNTRIES[code].name.en : code.toUpperCase())
const sectorName = (code) => (SECTORS[code] ? SECTORS[code].name.en : code)

/** ISO week of a date, as Instagram readers know it: « Week 50, 2026 ». */
function isoWeek(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  const day = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return { year: d.getUTCFullYear(), week: Math.ceil(((d - yearStart) / DAY + 1) / 7) }
}

function countOf(list) {
  const counts = {}
  for (const item of list) counts[item] = (counts[item] || 0) + 1
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([code, n]) => ({ code, name: sectorName(code), n }))
}

/**
 * Active pros and requests, by country, over the last `days` days and the
 * `days` before (for growth). A pro counts from the day the account went live.
 */
async function figures(db, days, now = new Date()) {
  const since = new Date(now.getTime() - days * DAY)
  const before = new Date(now.getTime() - 2 * days * DAY)
  const pros = await db
    .collection('partners')
    .find({ status: 'active' }, { projection: { country: 1, sectors: 1, activatedAt: 1, createdAt: 1 } })
    .toArray()
  // Requests clients really sent: no spam, no public tender found by the watch, no unpaid fee.
  const asked = await db
    .collection('requests')
    .find({ createdAt: { $gte: since }, spam: { $ne: true }, source: { $ne: 'tender' }, status: { $ne: 'unpaid' } }, { projection: { country: 1, sector: 1 } })
    .toArray()

  const byCountry = {}
  const of = (code) => (byCountry[code] ||= { code, name: countryName(code), active: 0, newPros: 0, newBefore: 0, newSectors: [], sectorsCovered: new Set(), requestSectors: [] })
  for (const p of pros) {
    const c = of(p.country || DEFAULT_COUNTRY)
    const joined = p.activatedAt || p.createdAt
    c.active += 1
    for (const s of p.sectors || []) c.sectorsCovered.add(s)
    if (joined >= since) {
      c.newPros += 1
      c.newSectors.push(...(p.sectors || []))
    } else if (joined >= before) c.newBefore += 1
  }
  for (const r of asked) of(r.country || DEFAULT_COUNTRY).requestSectors.push(r.sector)

  const countries = Object.values(byCountry).map((c) => {
    const requests = c.requestSectors.length
    const requested = countOf(c.requestSectors)
    return {
      code: c.code,
      name: c.name,
      active: c.active,
      newPros: c.newPros,
      // Growth over the period, against the pros there were at its start.
      growthPct: c.active - c.newPros > 0 ? Math.round((c.newPros / (c.active - c.newPros)) * 100) : null,
      newSectors: countOf(c.newSectors),
      requests: requests >= MIN_REQUESTS_SHOWN ? requests : 0,
      requested: requests >= MIN_REQUESTS_SHOWN ? requested : [],
      // Trades clients asked for here that no pro of this country covers yet: what to recruit.
      wanted: requests >= MIN_REQUESTS_SHOWN ? requested.filter((s) => !c.sectorsCovered.has(s.code)).map((s) => s.name) : [],
    }
  })
  countries.sort((a, b) => b.newPros - a.newPros || b.active - a.active || a.name.localeCompare(b.name))
  const live = countries.filter((c) => c.active > 0)
  return {
    from: since,
    to: now,
    days,
    active: live.reduce((n, c) => n + c.active, 0),
    newPros: live.reduce((n, c) => n + c.newPros, 0),
    countries: live.length,
    newCountries: live.filter((c) => c.active === c.newPros).map((c) => c.name),
    byCountry: live,
  }
}

/** The milestone crossed this period, if any: the number of pros first, then of countries. */
function milestoneOf(stats) {
  const pros = PRO_MILESTONES.filter((m) => stats.active >= m && stats.active - stats.newPros < m).pop()
  if (pros) return { value: pros, label: 'verified pros on YouSeed' }
  const countriesBefore = stats.countries - stats.newCountries.length
  const countries = COUNTRY_MILESTONES.filter((m) => stats.countries >= m && countriesBefore < m).pop()
  if (countries) return { value: countries, label: 'countries on YouSeed' }
  return null
}

function signature(id, slide) {
  const key = process.env.ADMIN_KEY || ''
  if (key.length < 24) throw new ClientError(500, 'not_configured')
  return crypto.createHmac('sha256', key).update(`social:${id}:${slide}`).digest('base64url').slice(0, 22)
}

function imageUrl(id, slide) {
  return siteUrl(`/api/site/api/social/card?id=${id}&s=${slide}&sig=${signature(id, slide)}`)
}

async function save(db, kind, data, slides) {
  const { insertedId } = await db.collection('social_posts').insertOne({ kind, data, slides, createdAt: new Date() })
  return String(insertedId)
}

/**
 * POST /admin/social/weekly — Monday's carousel « YouSeed across Europe »: the
 * pros who joined in the last 7 days, country by country. Nothing to post when
 * no pro joined: an empty week is not shown.
 */
async function weekly(db) {
  const stats = await figures(db, 7)
  if (stats.newPros === 0) return respond(200, { ok: true, post: false, reason: 'no_new_pros', stats: { active: stats.active, countries: stats.countries } })

  const moving = stats.byCountry.filter((c) => c.newPros > 0)
  const own = moving.filter((c) => c.newPros >= OWN_SLIDE_NEW || c.active >= OWN_SLIDE_TOTAL).slice(0, MAX_COUNTRY_SLIDES)
  const others = moving.filter((c) => !own.includes(c))
  const { year, week } = isoWeek(stats.to)
  const slides = [{ type: 'cover' }, ...own.map((c) => ({ type: 'country', code: c.code })), ...(others.length ? [{ type: 'others' }] : []), { type: 'join' }]
  const milestone = milestoneOf(stats)
  if (milestone) slides.push({ type: 'milestone', ...milestone })

  const data = { ...stats, year, week, others: others.map((c) => c.code) }
  const id = await save(db, 'weekly', data, slides)
  const urls = slides.map((_, i) => imageUrl(id, i))
  return respond(200, {
    ok: true,
    post: true,
    id,
    week: `Week ${week}, ${year}`,
    // The carousel, in order; the milestone is a post of its own.
    carousel: urls.slice(0, milestone ? -1 : undefined),
    milestone: milestone ? { ...milestone, image: urls[urls.length - 1] } : null,
    stats: {
      active: stats.active,
      newPros: stats.newPros,
      countries: stats.countries,
      newCountries: stats.newCountries,
      byCountry: moving.map(({ code, name, active, newPros, newSectors, requests }) => ({ code, name, active, newPros, newSectors: newSectors.map((s) => s.name), requests })),
    },
  })
}

/**
 * POST /admin/social/spotlight { country? } — Thursday's post: one country, its
 * last 30 days. Without `country`, the next one in turn among those with enough
 * to show, the one spotlighted longest ago first, so no country is left out.
 */
async function spotlight(db, input) {
  const stats = await figures(db, 30)
  const eligible = stats.byCountry.filter((c) => c.active >= SPOTLIGHT_PROS || c.requests >= SPOTLIGHT_REQUESTS)
  let country
  if (input.country) {
    const code = oneOf(input.country, Object.keys(COUNTRIES))
    country = stats.byCountry.find((c) => c.code === code)
    if (!country) throw new ClientError(400, 'no_pros_in_country')
  } else {
    if (!eligible.length) return respond(200, { ok: true, post: false, reason: 'no_country_ready' })
    const past = await db.collection('social_posts').find({ kind: 'spotlight' }, { projection: { 'data.country.code': 1, createdAt: 1 } }).toArray()
    const last = {}
    for (const p of past) last[p.data.country.code] = Math.max(last[p.data.country.code] || 0, p.createdAt.getTime())
    country = [...eligible].sort((a, b) => (last[a.code] || 0) - (last[b.code] || 0) || b.active - a.active)[0]
  }
  const id = await save(db, 'spotlight', { country, totals: { active: stats.active, countries: stats.countries } }, [{ type: 'spotlight' }])
  return respond(200, {
    ok: true,
    post: true,
    id,
    image: imageUrl(id, 0),
    country: { ...country, newSectors: country.newSectors.map((s) => s.name), requested: country.requested.map((s) => s.name) },
    totals: { active: stats.active, countries: stats.countries },
  })
}

/** GET /social/card?id=&s=&sig= — one image of a prepared post, PNG 1080 × 1350. */
async function card(db, input) {
  const id = String(input.id || '')
  const slide = Number(input.s)
  if (!ObjectId.isValid(id) || !Number.isInteger(slide) || slide < 0 || slide > 20) throw new ClientError(404, 'not_found')
  const expected = signature(id, slide)
  const given = String(input.sig || '')
  if (given.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected))) throw new ClientError(404, 'not_found')
  const post = await db.collection('social_posts').findOne({ _id: new ObjectId(id) })
  if (!post || !post.slides[slide]) throw new ClientError(404, 'not_found')
  const png = await render(drawSlide(post, slide))
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable' },
    body: png.toString('base64'),
  }
}

/* ------------------------------------------------------------------ drawing */

const W = 1080
const H = 1350
const C = { ink: '#170F3B', indigo: '#4B2EE3', deep: '#2A1A8F', pollen: '#FFCB3D', leaf: '#17A86B', bloom: '#FF7AA8', air: '#F4F2FF', paper: '#FFFFFF', soft: '#4A4370' }
const DISPLAY = 'Unbounded'
const BODY = 'Hanken Grotesk'
const ASSETS = path.join(__dirname, 'social')
let map

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

function text(x, y, value, { size, font = BODY, weight = 500, fill = C.ink, anchor = 'start', opacity } = {}) {
  return `<text x="${x}" y="${y}" font-family="${font}" font-weight="${weight}" font-size="${size}" fill="${fill}" text-anchor="${anchor}"${opacity ? ` opacity="${opacity}"` : ''}>${esc(value)}</text>`
}

/** Font size for a title on one line of `width` pixels: Unbounded is wide, about 0.82 em a character. */
function fit(value, width, max) {
  return Math.min(max, Math.floor(width / (String(value).length * 0.82)))
}

/** Rounded chips, wrapped on lines of `width`; Hanken Grotesk runs about 0.55 em a character. */
function chips(x, y, labels, { width, size = 30, fill, color, max = 6 }) {
  const out = []
  let cx = x
  let cy = y
  const h = size * 1.9
  for (const label of labels.slice(0, max)) {
    const w = Math.round(label.length * size * 0.55 + size * 1.4)
    if (cx + w > x + width && cx > x) {
      cx = x
      cy += h + 14
    }
    out.push(`<rect x="${cx}" y="${cy}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}"/>`)
    out.push(text(cx + w / 2, cy + h / 2 + size * 0.36, label, { size, weight: 700, fill: color, anchor: 'middle' }))
    cx += w + 14
  }
  return { svg: out.join(''), bottom: labels.length ? cy + h : y }
}

function logo(x, y, { light, size = 56 } = {}) {
  const s = size / 64
  const left = light ? '#FFFFFF' : C.indigo
  const right = light ? C.pollen : C.leaf
  const stem = light ? '#FFFFFF' : C.ink
  return (
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    `<path d="M32 36C18 34 9 24 8 9c14 0 24 9 24 27Z" fill="${left}"/>` +
    `<path d="M32 36c14-2 23-12 24-27-14 0-24 9-24 27Z" fill="${right}"/>` +
    `<rect x="29" y="30" width="6" height="20" rx="3" fill="${stem}"/>` +
    `<ellipse cx="32" cy="53.5" rx="8.5" ry="6.5" fill="${C.pollen}"/></g>` +
    text(x + size * 1.15, y + size * 0.68, 'youseed', { size: size * 0.62, font: DISPLAY, weight: 700, fill: light ? '#FFFFFF' : C.ink })
  )
}

function footer(light) {
  return logo(80, H - 132, { light }) + text(W - 80, H - 88, 'youseed.eu', { size: 30, weight: 700, fill: light ? '#FFFFFF' : C.ink, anchor: 'end', opacity: 0.8 })
}

function europe() {
  return (map ||= JSON.parse(fs.readFileSync(path.join(ASSETS, 'europe.json'), 'utf8')))
}

/** The Europe map in a box, open countries tinted by `colorOf(code)`. */
function europeMap(x, y, width, colorOf, contextFill) {
  const m = europe()
  const s = width / m.width
  const shapes = Object.entries(m.countries)
    .map(([code, c]) => `<path d="${c.d}" fill="${colorOf(code)}"/>`)
    .join('')
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="${m.context}" fill="${contextFill}"/>${shapes}</g>`
}

/** One country's outline, fitted in a square box; nothing for a country off the map (United States…). */
function countryShape(code, x, y, size, fill) {
  const c = europe().countries[code]
  if (!c) return ''
  const [x0, y0, x1, y1] = c.box
  const s = size / Math.max(x1 - x0, y1 - y0)
  const dx = x + (size - (x1 - x0) * s) / 2 - x0 * s
  const dy = y + (size - (y1 - y0) * s) / 2 - y0 * s
  return `<path transform="translate(${dx} ${dy}) scale(${s})" d="${c.d}" fill="${fill}"/>`
}

function pill(x, y, label, { fill, color }) {
  const size = 28
  const w = Math.round(label.length * size * 0.56 + size * 1.6)
  return `<rect x="${x}" y="${y}" width="${w}" height="56" rx="28" fill="${fill}"/>` + text(x + w / 2, y + 38, label, { size, weight: 700, fill: color, anchor: 'middle' })
}

function svgOf(background, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${background}"/>${body}</svg>`
}

function drawSlide(post, index) {
  const slide = post.slides[index]
  const d = post.data
  const week = d.week ? `Week ${d.week}, ${d.year}` : ''

  if (slide.type === 'cover') {
    const moving = new Set(d.byCountry.filter((c) => c.newPros > 0).map((c) => c.code))
    const live = new Set(d.byCountry.map((c) => c.code))
    const big = `+${d.newPros}`
    return svgOf(
      C.indigo,
      europeMap(300, 610, 740, (code) => (moving.has(code) ? C.pollen : live.has(code) ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.16)'), 'none') +
        pill(80, 90, week, { fill: 'rgba(255,255,255,0.16)', color: '#FFFFFF' }) +
        text(80, 250, 'YouSeed across Europe', { size: 62, font: DISPLAY, weight: 700, fill: '#FFFFFF' }) +
        text(80, 470, big, { size: fit(big, 520, 220), font: DISPLAY, weight: 700, fill: C.pollen }) +
        text(80, 540, d.newPros === 1 ? 'new verified pro this week' : 'new verified pros this week', { size: 40, weight: 700, fill: '#FFFFFF' }) +
        text(80, 600, `${plural(d.active, 'pro', 'pros')} in ${plural(d.countries, 'country', 'countries')}`, { size: 34, fill: '#FFFFFF', opacity: 0.74 }) +
        footer(true),
    )
  }

  if (slide.type === 'country') {
    const c = d.byCountry.find((x) => x.code === slide.code)
    const big = `+${c.newPros}`
    const trades = chips(80, 860, c.newSectors.map((s) => s.name), { width: 920, fill: C.paper, color: C.indigo })
    const requests = c.requests ? text(80, trades.bottom + 90, `${plural(c.requests, 'request', 'requests')} from clients this week`, { size: 34, weight: 700, fill: C.leaf }) : ''
    return svgOf(
      C.air,
      countryShape(c.code, 640, 70, 360, C.indigo) +
        pill(80, 90, week, { fill: C.paper, color: C.indigo }) +
        text(80, 300, c.name, { size: fit(c.name, 540, 96), font: DISPLAY, weight: 700 }) +
        text(80, 560, big, { size: fit(big, 520, 220), font: DISPLAY, weight: 700, fill: C.indigo }) +
        text(80, 630, c.newPros === 1 ? 'new verified pro this week' : 'new verified pros this week', { size: 40, weight: 700 }) +
        text(80, 690, `${plural(c.active, 'verified pro', 'verified pros')} ${inCountry(c.code, c.name)}`, { size: 34, fill: C.soft }) +
        (trades.svg ? text(80, 830, 'Trades joining', { size: 30, weight: 700, fill: C.soft }) + trades.svg : '') +
        requests +
        footer(false),
    )
  }

  if (slide.type === 'others') {
    const list = d.byCountry.filter((c) => d.others.includes(c.code)).slice(0, 9)
    const rest = d.others.length - list.length
    const rows = list
      .map((c, i) => {
        const y = 420 + i * 82
        return text(80, y, c.name, { size: 44, font: DISPLAY, weight: 700 }) + text(W - 80, y, `+${c.newPros}`, { size: 44, font: DISPLAY, weight: 700, fill: C.leaf, anchor: 'end' })
      })
      .join('')
    return svgOf(
      C.paper,
      pill(80, 90, week, { fill: C.air, color: C.indigo }) +
        text(80, 280, 'Also growing', { size: 72, font: DISPLAY, weight: 700, fill: C.indigo }) +
        rows +
        (rest > 0 ? text(80, 420 + list.length * 82, `and ${plural(rest, 'more country', 'more countries')}`, { size: 34, fill: C.soft }) : '') +
        footer(false),
    )
  }

  if (slide.type === 'join') {
    return svgOf(
      C.pollen,
      logo(80, 110, { size: 72 }) +
        text(80, 420, 'Are you a pro?', { size: 76, font: DISPLAY, weight: 700 }) +
        text(80, 530, 'Join YouSeed for free.', { size: 50, weight: 700 }) +
        text(80, 600, 'Your first 2 requests are on us.', { size: 50, weight: 700 }) +
        text(80, 700, 'Clients near you, no prospecting,', { size: 38, fill: C.ink, opacity: 0.8 }) +
        text(80, 752, `in ${plural(d.countries, 'country', 'countries')} across Europe and growing.`, { size: 38, fill: C.ink, opacity: 0.8 }) +
        `<rect x="80" y="860" width="560" height="104" rx="52" fill="${C.ink}"/>` +
        text(360, 927, 'youseed.eu/pros', { size: 40, weight: 700, fill: '#FFFFFF', anchor: 'middle' }),
    )
  }

  if (slide.type === 'milestone') {
    const big = String(slide.value)
    return svgOf(
      C.indigo,
      logo(80, 110, { light: true, size: 72 }) +
        text(W / 2, 700, big, { size: fit(big, 900, 360), font: DISPLAY, weight: 700, fill: C.pollen, anchor: 'middle' }) +
        text(W / 2, 800, slide.label, { size: 52, weight: 700, fill: '#FFFFFF', anchor: 'middle' }) +
        text(W / 2, 880, 'Thank you to every pro who joined.', { size: 36, fill: '#FFFFFF', anchor: 'middle', opacity: 0.74 }) +
        text(W - 80, H - 88, 'youseed.eu', { size: 30, weight: 700, fill: '#FFFFFF', anchor: 'end', opacity: 0.8 }),
    )
  }

  if (slide.type === 'spotlight') {
    const c = d.country
    const lines = [[plural(c.active, 'verified pro', 'verified pros'), '#FFFFFF']]
    if (c.newPros) lines.push([`+${c.newPros} this month${c.growthPct ? ` (+${c.growthPct}%)` : ''}`, C.pollen])
    if (c.requests) lines.push([`${plural(c.requests, 'client request', 'client requests')} this month`, '#FFFFFF'])
    const rows = lines.map(([v, fill], i) => text(80, 640 + i * 72, v, { size: 46, font: DISPLAY, weight: 700, fill })).join('')
    let y = 640 + lines.length * 72 + 40
    let extra = ''
    if (c.wanted.length) {
      extra += text(80, y, 'We are looking for', { size: 30, weight: 700, fill: '#FFFFFF', opacity: 0.74 })
      const w = chips(80, y + 26, c.wanted, { width: 920, fill: C.pollen, color: C.ink, max: 4 })
      extra += w.svg
      y = w.bottom + 70
    } else if (c.requested.length) {
      extra += text(80, y, 'Most requested', { size: 30, weight: 700, fill: '#FFFFFF', opacity: 0.74 })
      extra += chips(80, y + 26, c.requested.map((s) => s.name), { width: 920, fill: 'rgba(255,255,255,0.16)', color: '#FFFFFF', max: 4 }).svg
    }
    return svgOf(
      C.deep,
      countryShape(c.code, 600, 120, 400, C.indigo) +
        pill(80, 90, 'Country spotlight', { fill: C.pollen, color: C.ink }) +
        text(80, 470, c.name, { size: fit(c.name, 500, 110), font: DISPLAY, weight: 700, fill: '#FFFFFF' }) +
        rows +
        extra +
        footer(true),
    )
  }
  throw new ClientError(404, 'not_found')
}

/* ---------------------------------------------------------------- rendering */

let ready
let fonts

/** SVG → PNG with resvg (WebAssembly: nothing native to build on the functions' servers). */
async function render(svg) {
  const { Resvg, initWasm } = require('@resvg/resvg-wasm')
  ready ||= initWasm(fs.readFileSync(require.resolve('@resvg/resvg-wasm/index_bg.wasm')))
  await ready
  fonts ||= ['Unbounded-Bold.ttf', 'HankenGrotesk-Medium.ttf', 'HankenGrotesk-Bold.ttf'].map((f) => fs.readFileSync(path.join(ASSETS, f)))
  const resvg = new Resvg(svg, { font: { fontBuffers: fonts, loadSystemFonts: false, defaultFontFamily: BODY }, fitTo: { mode: 'width', value: W } })
  return Buffer.from(resvg.render().asPng())
}

module.exports = { weekly, spotlight, card, figures, milestoneOf, drawSlide, render }
