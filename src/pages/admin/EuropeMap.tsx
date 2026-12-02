import { COUNTRIES, REGIONS } from '../../data/sectors'
import styles from '../AdminPage.module.css'
import { EUROPE_MAP } from './europeMap'
import { countryName, regionName } from './lib'

/**
 * What grows in a place, in the order a market comes to life:
 * a seed for every e-mail sent to a pro, a sprouting seed when one answers,
 * a watering can once a pro is active, a plant for each client request.
 */
export interface MapCount {
  /** Prospecting e-mails sent: the seeds. */
  mails?: number
  /** Prospects who answered — a conversation is open: the seeds that sprout. */
  talking?: number
  /** Active pros: the ones who feed the plants. */
  partnersActive: number
  /** Client requests of the last 30 days: the plants. */
  requests30d: number
}

interface Props {
  countries: Record<string, MapCount>
  /** Counts per region of the selected country. */
  regions: Record<string, MapCount>
  selected: string
  onSelect: (country: string) => void
}

type Shape = { d: string; at: readonly [number, number]; box: readonly [number, number, number, number] }
const SHAPES = EUROPE_MAP.countries as unknown as Record<string, Shape>
const POINTS = EUROPE_MAP.regionPoints as unknown as Record<string, readonly [number, number]>
/** The frame of the whole map: the 27 countries with a margin, not the empty ocean around them. */
const ALL = Object.values(SHAPES).reduce((b, c) => [Math.min(b[0], c.box[0] - 24), Math.min(b[1], c.box[1] - 24), Math.max(b[2], c.box[2] + 24), Math.max(b[3], c.box[3] + 24)], [Infinity, Infinity, -Infinity, -Infinity])

type State = 'empty' | 'sown' | 'thirsty' | 'ready' | 'growing'

/** Where a place stands, in one word: it decides the colour of the land. */
function state(c?: MapCount): State {
  if (!c) return 'empty'
  if (c.requests30d && c.partnersActive) return 'growing'
  if (c.requests30d) return 'thirsty'
  if (c.partnersActive) return 'ready'
  return c.mails || c.talking ? 'sown' : 'empty'
}

/** The same scatter every time for the same place: a small generator seeded by its name. */
function scatter(key: string, n: number, radius: number): { x: number; y: number; turn: number }[] {
  let seed = [...key].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)
  const next = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
  return Array.from({ length: n }, () => {
    const angle = next() * Math.PI * 2
    const dist = Math.sqrt(next()) * radius
    return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist * 0.8, turn: Math.round(next() * 180) }
  })
}

/** How many seeds to draw for a number of e-mails: enough to see more from less, never a carpet. */
const seedsFor = (mails: number) => Math.min(26, Math.ceil(Math.sqrt(mails) * 1.4))

/** Seeds thrown around a point: one per handful of e-mails, the sprouting ones for the prospects who answered. */
function Seeds({ id, x, y, radius, unit, count }: { id: string; x: number; y: number; radius: number; unit: number; count: MapCount }) {
  const mails = count.mails ?? 0
  const talking = Math.min(count.talking ?? 0, 8)
  if (!mails && !talking) return null
  const spots = scatter(id, seedsFor(mails) + talking, radius)
  return (
    <g transform={`translate(${x} ${y})`} className={styles.mapSeeds}>
      {spots.slice(talking).map((s, i) => (
        <ellipse key={i} cx={s.x} cy={s.y} rx={2.6 * unit} ry={1.8 * unit} transform={`rotate(${s.turn} ${s.x} ${s.y})`} style={{ strokeWidth: 0.7 * unit }} />
      ))}
      {spots.slice(0, talking).map((s, i) => (
        <g key={`t${i}`} transform={`translate(${s.x} ${s.y}) scale(${unit})`} className={styles.mapSprout} style={{ animationDelay: `${i * 0.35}s` }}>
          <path d="M0 0 V-6" />
          <path d="M0 -5 C -4 -6, -5 -9, -4 -11 C -1 -10, 0 -8, 0 -5 Z" data-leaf="true" />
          <ellipse cx="0" cy="1.4" rx="3.6" ry="2.5" />
        </g>
      ))}
    </g>
  )
}

/** The counts of a place in one label: seeds, sprouting seeds, watering cans, plants. */
function Marker({ x, y, count, scale, label }: { x: number; y: number; count: MapCount; scale: number; label: string }) {
  const mails = count.mails ?? 0
  const talking = count.talking ?? 0
  const parts = [
    mails > 0 && { key: 'mails', n: mails },
    talking > 0 && { key: 'talking', n: talking },
    count.partnersActive > 0 && { key: 'pros', n: count.partnersActive },
    count.requests30d > 0 && { key: 'requests', n: count.requests30d },
  ].filter(Boolean) as { key: string; n: number }[]
  if (!parts.length) return null
  const widths = parts.map((p) => 24 + String(p.n).length * 7.5)
  const width = widths.reduce((a, b) => a + b, 8)
  let offset = 6
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) translate(${-width / 2} -13)`} className={styles.mapMarker}>
      <title>{`${label} — ${mails} e-mail${mails > 1 ? 's' : ''} envoyé${mails > 1 ? 's' : ''}, ${talking} réponse${talking > 1 ? 's' : ''}, ${count.partnersActive} pro${count.partnersActive > 1 ? 's' : ''} actif${count.partnersActive > 1 ? 's' : ''}, ${count.requests30d} demande${count.requests30d > 1 ? 's' : ''}`}</title>
      <rect width={width} height="26" rx="13" />
      {parts.map((p, i) => {
        const at = offset
        offset += widths[i]
        return (
          <g key={p.key} transform={`translate(${at} 4)`}>
            {p.key === 'mails' && <ellipse cx="8" cy="10" rx="6.5" ry="4.6" transform="rotate(-18 8 10)" className={styles.mapSeedIcon} />}
            {p.key === 'talking' && (
              <>
                <path d="M8 13 V6" className={styles.mapStem} />
                <path d="M8 7 C 3 6, 2 2, 3 0 C 7 1, 8 4, 8 7 Z" className={styles.mapLeaf} />
                <ellipse cx="8" cy="14" rx="5.5" ry="3.8" className={styles.mapSeedIcon} />
              </>
            )}
            {p.key === 'pros' && <path d="M3 8 H12 V17 H3 Z M12 10 L17 6 M3 10 C -1 10, -1 15, 3 15" className={styles.mapCan} />}
            {p.key === 'requests' && (
              <>
                <path d="M9 18 V9" className={styles.mapStem} />
                <path d="M9 10 C 3 9, 1 5, 2 1 C 7 1, 9 5, 9 10 Z" className={styles.mapLeaf} />
                <path d="M9 12 C 15 11, 17 7, 16 3 C 11 3, 9 7, 9 12 Z" className={styles.mapLeaf} />
              </>
            )}
            <text x="20" y="14">{p.n}</text>
          </g>
        )
      })}
    </g>
  )
}

/**
 * The white map: every EU country, coloured by where it stands, with seeds for
 * the e-mails sent, sprouts for the conversations, watering cans for the pros
 * and plants for the clients' requests. Clicking a country selects it for the
 * whole dashboard and zooms on it.
 */
export default function EuropeMap({ countries, regions, selected, onSelect }: Props) {
  const focus = selected ? SHAPES[selected] : undefined
  // Close-up: the country's box with some air around it, never tighter than a sixth of the map.
  let view = `${ALL[0]} ${ALL[1]} ${ALL[2] - ALL[0]} ${ALL[3] - ALL[1]}`
  let zoom = (ALL[2] - ALL[0]) / EUROPE_MAP.width
  if (focus) {
    const [x0, y0, x1, y1] = focus.box
    const side = Math.max(x1 - x0, (y1 - y0) * 1.25, 60) * 1.5
    const height = side / 1.25
    view = `${(x0 + x1) / 2 - side / 2} ${(y0 + y1) / 2 - height / 2} ${side} ${height}`
    zoom = side / EUROPE_MAP.width
  }
  const order = [...COUNTRIES].sort((a, b) => Number(a.code === selected) - Number(b.code === selected))
  const points = focus ? REGIONS.filter((r) => r.country === selected && POINTS[r.slug]) : []
  const byState = (s: State) => COUNTRIES.filter((c) => state(countries[c.code]) === s)
  const names = (list: readonly { name: { fr: string } }[]) => (list.length ? ` : ${list.map((c) => c.name.fr).join(', ')}` : '')
  // The spread of a country's seeds follows its size; a region's stays close to its town.
  const reach = (code: string) => Math.max(7, Math.min(SHAPES[code].box[2] - SHAPES[code].box[0], SHAPES[code].box[3] - SHAPES[code].box[1]) * 0.3)

  // Every place that has something to show: the countries seen from afar, the regions (or the country itself) up close.
  const spots: { id: string; x: number; y: number; radius: number; unit: number; lift: number; scale: number; label: string; count: MapCount }[] = !focus
    ? COUNTRIES.filter((c) => countries[c.code]).map((c) => ({ id: c.code, x: SHAPES[c.code].at[0], y: SHAPES[c.code].at[1], radius: reach(c.code), unit: zoom * 1.25, lift: Math.min(reach(c.code), 20) + 12 * zoom, scale: zoom * 1.5, label: countryName(c.code), count: countries[c.code] }))
    : points.length > 0
      ? points.filter((r) => regions[r.slug]).map((r) => ({ id: r.slug, x: POINTS[r.slug][0], y: POINTS[r.slug][1], radius: 62 * zoom, unit: zoom * 2.2, lift: 66 * zoom, scale: zoom * 1.55, label: regionName(r.slug), count: regions[r.slug] }))
      : countries[selected]
        ? [{ id: selected, x: focus.at[0], y: focus.at[1], radius: reach(selected), unit: zoom * 2.2, lift: reach(selected) + 30 * zoom, scale: zoom * 1.7, label: countryName(selected), count: countries[selected] }]
        : []

  return (
    <figure className={styles.map}>
      <svg viewBox={view} role="img" aria-label="Carte de l’Union européenne : e-mails envoyés, réponses, pros actifs et demandes par pays">
        <path d={EUROPE_MAP.context} className={styles.mapContext} />
        {order.map((c) => (
          <path
            key={c.code}
            d={SHAPES[c.code].d}
            className={styles.mapCountry}
            data-state={state(countries[c.code])}
            data-selected={c.code === selected}
            style={{ strokeWidth: (c.code === selected ? 2.4 : 1.1) * zoom }}
            onClick={() => onSelect(c.code === selected ? '' : c.code)}
          >
            <title>{countryName(c.code)}</title>
          </path>
        ))}

        {/* Seeds first, labels on top: a neighbour's seeds never cover a count. */}
        {spots.map((p) => (
          <Seeds key={p.id} id={p.id} x={p.x} y={p.y} radius={p.radius} unit={p.unit} count={p.count} />
        ))}
        {spots.map((p) => (
          <Marker key={p.id} x={p.x} y={p.y - p.lift} count={p.count} scale={p.scale} label={p.label} />
        ))}
      </svg>
      <figcaption className={styles.mapLegend}>
        <span className={styles.mapKey}>
          <b>Graine</b> : e-mails envoyés à des pros · <b>Graine qui germe</b> : un pro a répondu, on discute · <b>Arrosoir</b> : nourrisseurs (pros actifs) · <b>Plante</b> : demandes de clients sur 30 jours
        </span>
        <span data-state="empty">Rien encore ({byState('empty').length} pays)</span>
        <span data-state="sown">Semé, pas encore de pro{names(byState('sown'))}</span>
        <span data-state="thirsty">Des demandes, aucun pro{names(byState('thirsty'))}</span>
        <span data-state="ready">Des pros, pas de demande{names(byState('ready'))}</span>
        <span data-state="growing">Demandes et pros{names(byState('growing'))}</span>
        {focus ? (
          <button className="btn btn-ghost btn-small" onClick={() => onSelect('')}>
            Revoir toute l’Europe
          </button>
        ) : (
          <span className={styles.mapKey}>Clique un pays pour zoomer.</span>
        )}
      </figcaption>
    </figure>
  )
}
