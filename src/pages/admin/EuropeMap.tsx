import { COUNTRIES, REGIONS } from '../../data/sectors'
import styles from '../AdminPage.module.css'
import { EUROPE_MAP } from './europeMap'
import { countryName, regionName } from './lib'

export interface MapCount {
  /** Requests of the last 30 days: the plants. */
  requests30d: number
  /** Active pros: the ones who feed them. */
  partnersActive: number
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

/** What a place is missing, in one word: it decides the colour of the land. */
function state(c?: MapCount): 'empty' | 'thirsty' | 'ready' | 'growing' {
  if (!c || (!c.requests30d && !c.partnersActive)) return 'empty'
  if (c.requests30d && !c.partnersActive) return 'thirsty'
  if (!c.requests30d) return 'ready'
  return 'growing'
}

/** A plant (clients' requests) and a watering can (pros) with their counts, drawn at a point of the map. */
function Marker({ x, y, count, scale, label }: { x: number; y: number; count: MapCount; scale: number; label: string }) {
  const both = count.requests30d > 0 && count.partnersActive > 0
  const width = both ? 78 : 42
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) translate(${-width / 2} -13)`} className={styles.mapMarker}>
      <title>{`${label} — ${count.requests30d} demande${count.requests30d > 1 ? 's' : ''}, ${count.partnersActive} pro${count.partnersActive > 1 ? 's' : ''} actif${count.partnersActive > 1 ? 's' : ''}`}</title>
      <rect width={width} height="26" rx="13" />
      {count.requests30d > 0 && (
        <g transform="translate(6 4)">
          <path d="M9 18 V9" className={styles.mapStem} />
          <path d="M9 10 C 3 9, 1 5, 2 1 C 7 1, 9 5, 9 10 Z" className={styles.mapLeaf} />
          <path d="M9 12 C 15 11, 17 7, 16 3 C 11 3, 9 7, 9 12 Z" className={styles.mapLeaf} />
          <text x="20" y="14">{count.requests30d}</text>
        </g>
      )}
      {count.partnersActive > 0 && (
        <g transform={`translate(${count.requests30d > 0 ? 42 : 6} 4)`}>
          <path d="M3 8 H12 V17 H3 Z M12 10 L17 6 M3 10 C -1 10, -1 15, 3 15" className={styles.mapCan} />
          <text x="20" y="14">{count.partnersActive}</text>
        </g>
      )}
    </g>
  )
}

/**
 * The white map: every EU country, coloured by what it lacks, with a plant for
 * the clients' requests and a watering can for the pros. Clicking a country
 * selects it for the whole dashboard and zooms on it.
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
  const lacking = COUNTRIES.filter((c) => state(countries[c.code]) === 'empty').length
  const thirsty = COUNTRIES.filter((c) => state(countries[c.code]) === 'thirsty')

  return (
    <figure className={styles.map}>
      <svg viewBox={view} role="img" aria-label="Carte de l’Union européenne : demandes et pros actifs par pays">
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
        {!focus &&
          COUNTRIES.filter((c) => state(countries[c.code]) !== 'empty').map((c) => (
            <Marker key={c.code} x={SHAPES[c.code].at[0]} y={SHAPES[c.code].at[1]} count={countries[c.code]} scale={zoom * 1.5} label={countryName(c.code)} />
          ))}
        {focus &&
          (points.length > 0
            ? points.filter((r) => state(regions[r.slug]) !== 'empty').map((r) => <Marker key={r.slug} x={POINTS[r.slug][0]} y={POINTS[r.slug][1]} count={regions[r.slug]} scale={zoom * 1.7} label={regionName(r.slug)} />)
            : state(countries[selected]) !== 'empty' && <Marker x={focus.at[0]} y={focus.at[1]} count={countries[selected]} scale={zoom * 1.7} label={countryName(selected)} />)}
      </svg>
      <figcaption className={styles.mapLegend}>
        <span data-state="empty">Rien encore ({lacking} pays)</span>
        <span data-state="thirsty">Des demandes, aucun pro{thirsty.length > 0 ? ` : ${thirsty.map((c) => c.name.fr).join(', ')}` : ''}</span>
        <span data-state="ready">Des pros, pas de demande</span>
        <span data-state="growing">Demandes et pros</span>
        <span className={styles.mapKey}>Plante = demandes de clients sur 30 jours · Arrosoir = nourrisseurs (pros actifs) · Clique un pays pour zoomer</span>
        {focus && (
          <button className="btn btn-ghost btn-small" onClick={() => onSelect('')}>
            Revoir toute l’Europe
          </button>
        )}
      </figcaption>
    </figure>
  )
}
