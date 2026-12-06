// Copies the Europe map of the admin (src/pages/admin/europeMap.ts, made by europe-map.cjs) for the social cards
// drawn by functions/packages/site/api/social.js: the functions cannot import the front.
// To run again after europe-map.cjs: node scripts/social-map.cjs
const fs = require('node:fs')
const path = require('node:path')
const root = path.join(__dirname, '..')
const source = fs.readFileSync(path.join(root, 'src/pages/admin/europeMap.ts'), 'utf8')
const line = source.split('\n').find((l) => l.startsWith('export const EUROPE_MAP = '))
const raw = line.slice('export const EUROPE_MAP = '.length).replace(/\s+as const;?\s*$/, '')
const { width, height, context, countries } = JSON.parse(raw)
fs.writeFileSync(path.join(root, 'functions/packages/site/api/social/europe.json'), JSON.stringify({ width, height, context, countries }))
