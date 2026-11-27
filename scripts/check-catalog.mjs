#!/usr/bin/env node
/**
 * Checks that the two copies of the catalogue agree — src/data/sectors.ts (front)
 * and functions/packages/site/api/catalog.js (API) — and that every market has
 * what it needs around it (sector page copy, sitemap, agent prompts).
 *
 *   npm run check:catalog
 *
 * Errors (exit 1): anything that would make the API refuse what the form sends,
 * charge a different price than the one shown, or break an e-mail.
 * Warnings: copy or prompts to complete before the market goes live.
 *
 * Needs Node ≥ 22.18 (imports the .ts files directly, types stripped).
 */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)

const api = require(join(root, 'functions/packages/site/api/catalog.js'))
const front = await import('../src/data/sectors.ts')
const { dictionaries } = await import('../src/i18n/dictionary.ts')

const LOCALES = ['fr', 'nl', 'en']
const PACKETS = ['indigo', 'pollen', 'leaf']
const KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const errors = []
const warnings = []
const err = (m) => errors.push(m)
const warn = (m) => warnings.push(m)

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const sorted = (xs) => [...xs].sort()
function diff(label, front, back) {
  const f = new Set(front)
  const b = new Set(back)
  const onlyFront = [...f].filter((x) => !b.has(x))
  const onlyApi = [...b].filter((x) => !f.has(x))
  if (onlyFront.length) err(`${label} : seulement dans sectors.ts → ${onlyFront.join(', ')}`)
  if (onlyApi.length) err(`${label} : seulement dans catalog.js → ${onlyApi.join(', ')}`)
}
function localized(label, value) {
  for (const l of LOCALES) if (!value || typeof value[l] !== 'string' || !value[l].trim()) err(`${label} : texte ${l} manquant`)
}
function dupes(label, keys) {
  const seen = new Set()
  for (const k of keys) {
    if (seen.has(k)) err(`${label} : clé « ${k} » en double`)
    seen.add(k)
  }
}

// ── Secteurs ────────────────────────────────────────────────────────────────
diff('Secteurs', front.SECTORS.map((s) => s.slug), Object.keys(api.SECTORS))

for (const s of front.SECTORS) {
  const a = api.SECTORS[s.slug]
  const at = `Secteur ${s.slug}`
  if (!KEY.test(s.slug)) err(`${at} : slug non canonique (minuscules, chiffres, tirets)`)
  if (!PACKETS.includes(s.packet)) err(`${at} : packet « ${s.packet} » inconnu (${PACKETS.join(', ')})`)
  for (const f of ['name', 'short', 'example', 'pitch']) localized(`${at} (sectors.ts) ${f}`, s[f])
  if (!s.ticket) err(`${at} : ticket manquant`)
  if (!Number.isInteger(s.leadPriceCents) || s.leadPriceCents <= 0) err(`${at} : leadPriceCents invalide`)
  if (!a) continue

  for (const f of ['name', 'trade', 'short']) localized(`${at} (catalog.js) ${f}`, a[f])
  if (a.leadPriceCents !== s.leadPriceCents) err(`${at} : prix ${s.leadPriceCents} (front) ≠ ${a.leadPriceCents} (API)`)
  for (const l of LOCALES) if (a.name && a.name[l] !== s.name[l]) warn(`${at} : nom ${l} différent entre front et API`)

  const fs = s.services.map((x) => x.key)
  dupes(`${at} services`, fs)
  diff(`${at} services`, fs, a.services || [])
  for (const x of s.services) {
    if (!KEY.test(x.key)) err(`${at} service « ${x.key} » : clé non canonique`)
    localized(`${at} service ${x.key}`, x.label)
  }

  const fq = s.questions.map((q) => q.key)
  dupes(`${at} questions`, fq)
  diff(`${at} questions`, fq, Object.keys(a.questions || {}))
  for (const q of s.questions) {
    localized(`${at} question ${q.key}`, q.label)
    const opts = q.options.map((o) => o.key)
    dupes(`${at} question ${q.key}`, opts)
    for (const o of q.options) localized(`${at} question ${q.key} option ${o.key}`, o.label)
    if (a.questions && a.questions[q.key]) diff(`${at} question ${q.key}`, opts, a.questions[q.key])
  }
}

// ── Pays, provinces, constantes ─────────────────────────────────────────────
diff('Pays', front.COUNTRIES.map((c) => c.code), Object.keys(api.COUNTRIES))
diff('Provinces', front.REGIONS.map((r) => r.slug), Object.keys(api.REGIONS))
for (const r of front.REGIONS) {
  const a = api.REGIONS[r.slug]
  if (a && a.country !== r.country) err(`Province ${r.slug} : pays ${r.country} (front) ≠ ${a.country} (API)`)
}
if (front.DEFAULT_COUNTRY !== api.DEFAULT_COUNTRY) err('DEFAULT_COUNTRY différent')
if (!same(sorted(front.REQUESTER_TYPES), sorted(api.REQUESTER_TYPES))) err('REQUESTER_TYPES différents')
if (!same(sorted(front.TIMINGS), sorted(api.TIMINGS))) err('TIMINGS différents')
for (const k of ['COMMISSION_BP', 'COMMISSION_DUE_DAYS', 'WELCOME_LEADS', 'MAX_PROS_PER_REQUEST']) {
  if (front[k] !== api[k]) err(`${k} : ${front[k]} (front) ≠ ${api[k]} (API)`)
}
diff('Packs', front.PACKS.map((p) => p.id), Object.keys(api.PACKS))
for (const p of front.PACKS) {
  const a = api.PACKS[p.id]
  if (a && (a.payCents !== p.payCents || a.creditCents !== p.creditCents)) err(`Pack ${p.id} : montants différents`)
}

// ── Autour de chaque secteur ────────────────────────────────────────────────
const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8')
const prompts = {
  'docs/agents/prospection.md': 'mots-clés des pros à recruter',
  'docs/agents/marches-publics.md': 'mots-clés des marchés publics',
  'docs/agents/prospection-clients.md': 'priorités par segment',
}
const promptText = Object.fromEntries(Object.keys(prompts).map((p) => [p, readFileSync(join(root, p), 'utf8')]))

for (const s of front.SECTORS) {
  for (const suffix of ['', '?lang=nl', '?lang=en']) {
    if (!sitemap.includes(`<loc>https://youseed.be/secteurs/${s.slug}${suffix}</loc>`)) err(`Sitemap : /secteurs/${s.slug}${suffix} manquant`)
  }
  for (const l of LOCALES) {
    const d = dictionaries[l]
    if (!d.sectorContent || !d.sectorContent[s.slug]) warn(`Dictionnaire ${l} : sectorContent.${s.slug} manquant (page secteur sans « pourquoi maintenant », étapes ni FAQ)`)
    if (!d.business || !d.business.sectors || !d.business.sectors[s.slug]) warn(`Dictionnaire ${l} : business.sectors.${s.slug} manquant (/entreprises affiche le nom seul)`)
  }
  for (const [file, what] of Object.entries(prompts)) {
    if (!promptText[file].includes(s.slug)) warn(`${file} : ${s.slug} absent (${what})`)
  }
}

// ── Rapport ─────────────────────────────────────────────────────────────────
const n = front.SECTORS.reduce((t, s) => t + s.services.length, 0)
console.log(`Catalogue : ${front.SECTORS.length} marchés, ${n} sous-marchés, ${front.REGIONS.length} provinces.`)
for (const w of warnings) console.log(`  ⚠ ${w}`)
for (const e of errors) console.log(`  ✗ ${e}`)
if (errors.length) {
  console.log(`\n${errors.length} erreur(s) : sectors.ts et catalog.js ne disent pas la même chose.`)
  process.exit(1)
}
console.log(warnings.length ? `\nOK, ${warnings.length} point(s) à compléter.` : '\nOK.')
