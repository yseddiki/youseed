import { COUNTRIES, REGIONS } from '../../data/sectors'
import styles from '../AdminPage.module.css'
import { EUROPE_MAP, WORLD_MAP } from './europeMap'
import { CLIENT_STAGES, Glyph, PRO_STAGES, StageIcon, type Growth, type Stage } from './growth'
import { countryName, regionName } from './lib'

interface Props {
  countries: Record<string, Growth>
  /** Counts per region of the selected country. */
  regions: Record<string, Growth>
  selected: string
  onSelect: (country: string) => void
  /** The whole world (United States, Canada, Australia…) instead of Europe. */
  world?: boolean
}

type Shape = { d: string; at: readonly [number, number]; box: readonly [number, number, number, number] }
type MapData = { width: number; height: number; context: string; countries: Record<string, Shape>; regionPoints: Record<string, readonly [number, number]> }

/** A map ready to draw: its shapes, its towns, its frame (the countries with a margin, not the empty ocean). */
function prepare(data: unknown) {
  const map = data as MapData
  const ALL = Object.values(map.countries).reduce((b, c) => [Math.min(b[0], c.box[0] - 24), Math.min(b[1], c.box[1] - 24), Math.max(b[2], c.box[2] + 24), Math.max(b[3], c.box[3] + 24)], [Infinity, Infinity, -Infinity, -Infinity])
  return { map, SHAPES: map.countries, POINTS: map.regionPoints, ALL, MAPPED: COUNTRIES.filter((c) => map.countries[c.code]) }
}
const EUROPE = prepare(EUROPE_MAP)
const WORLD = prepare(WORLD_MAP)

type State = 'empty' | 'sown' | 'thirsty' | 'ready' | 'growing'

/** Where a place stands, in one word: it decides the colour of the land. */
function state(c?: Growth): State {
  if (!c) return 'empty'
  if (c.requests30d && c.partnersActive) return 'growing'
  if (c.requests30d) return 'thirsty'
  if (c.partnersActive) return 'ready'
  return c.clientSeeds || c.clientLeads || c.prosContacted || c.prosTalking ? 'sown' : 'empty'
}

/** Seeds and pros written to come by the dozen: draw more for more, never a carpet. The rest is drawn one for one. */
function shown(stage: Stage, n: number, far: boolean): number {
  if (stage === 'seed' || stage === 'asked') return Math.min(far ? 6 : 14, Math.ceil(Math.sqrt(n) * 1.3))
  return Math.min(far ? 3 : 8, n)
}

/**
 * The field of a place: every picture gets its own spot on a sunflower spiral,
 * so nothing sits on top of anything else, and the same place always looks the
 * same (the order is shuffled by a small generator seeded by its name).
 */
function Field({ id, x, y, radius, unit, count, far }: { id: string; x: number; y: number; radius: number; unit: number; count: Growth; far: boolean }) {
  const all: Stage[] = [...CLIENT_STAGES, ...PRO_STAGES].flatMap((s) => Array.from({ length: shown(s.stage, count[s.field], far) }, () => s.stage))
  if (!all.length) return null
  let seed = [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)
  const next = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    ;[all[i], all[j]] = [all[j], all[i]]
  }
  const turn = next() * Math.PI * 2
  // Enough room for each picture, even when the place is small.
  const reach = Math.max(radius, Math.sqrt(all.length) * 9 * unit)
  let alive = 0
  return (
    <g transform={`translate(${x} ${y})`} className={styles.mapField}>
      {all
        .map((stage, i) => {
          const dist = Math.sqrt((i + 0.5) / all.length) * reach
          const angle = i * 2.39996 + turn
          return { stage, px: Math.cos(angle) * dist, py: Math.sin(angle) * dist * 0.8 }
        })
        // Further down the map = drawn later, so a plant in front hides the foot of the one behind.
        .sort((a, b) => a.py - b.py)
        .map((s, i) => {
          const waiting = s.stage === 'shoot' || s.stage === 'talking'
          return (
            <g key={i} transform={`translate(${s.px} ${s.py}) scale(${unit * (s.stage === 'seed' ? 0.62 : s.stage === 'asked' ? 0.7 : 0.95)})`}>
              {/* Someone answered and waits for us: these breathe. */}
              <g className={`${styles.glyph} ${waiting ? styles.mapAlive : ''}`} style={waiting ? { animationDelay: `${(alive++ % 6) * 0.35}s` } : undefined}>
                <Glyph stage={s.stage} />
              </g>
            </g>
          )
        })}
    </g>
  )
}

/** The stages of a line that have something, and the room each takes in the label. */
function rowOf(stages: typeof CLIENT_STAGES, count: Growth) {
  const parts = stages.filter((s) => count[s.field] > 0)
  const widths = parts.map((s) => 25 + String(count[s.field]).length * 7.5)
  return { parts, widths, width: parts.length ? widths.reduce((a, b) => a + b, 8) : 0 }
}

/** Width and height of a place's label, before it is scaled: one pill per line that has something. */
function labelSize(count: Growth) {
  const client = rowOf(CLIENT_STAGES, count).width
  const pro = rowOf(PRO_STAGES, count).width
  return { w: Math.max(client, pro), h: client && pro ? 55 : client || pro ? 26 : 0 }
}

/** One line of the label: the stages that have something, each with its picture and its count. */
function Row({ stages, count, y }: { stages: typeof CLIENT_STAGES; count: Growth; y: number }) {
  const { parts, widths, width } = rowOf(stages, count)
  if (!parts.length) return null
  let offset = 5
  return (
    <g transform={`translate(${-width / 2} ${y})`}>
      <rect width={width} height="26" rx="13" />
      {parts.map((s, i) => {
        const at = offset
        offset += widths[i]
        return (
          <g key={s.stage} transform={`translate(${at} 0)`}>
            <g transform="translate(10 22.5) scale(0.92)" className={styles.glyph}>
              <Glyph stage={s.stage} />
            </g>
            <text x="21" y="17.5">{count[s.field]}</text>
          </g>
        )
      })}
    </g>
  )
}

/**
 * Where each label goes. A label sits just above its place; when a neighbour's
 * label is already there (Belgium's provinces, small countries side by side),
 * it tries below, then further out, and takes the first free spot. `x`, `y` is
 * the middle of the label's bottom edge.
 */
function place<T extends { id: string; x: number; y: number; radius: number; lift: number; scale: number; count: Growth }>(spots: T[]): (T & { lx: number; ly: number; moved: boolean })[] {
  // The heart of every field is taken from the start: a label never hides a neighbour's plants (its own, it may).
  const hearts = spots.map((p) => ({ id: p.id, box: [p.x - p.radius * 0.5, p.y - p.radius * 0.5, p.x + p.radius * 0.5, p.y + p.radius * 0.4] as [number, number, number, number] }))
  const taken: [number, number, number, number][] = []
  return [...spots]
    .sort((a, b) => a.y - b.y)
    .map((p) => {
      const { w, h } = labelSize(p.count)
      const width = w * p.scale
      const height = h * p.scale
      const gap = 3 * p.scale
      const tries: [number, number][] = [[0, -p.lift]]
      for (let k = 1; k <= 4; k++) tries.push([0, p.lift * 0.6 + height * k + gap * (k - 1)], [0, -p.lift - (height + gap) * k], [(width * 0.6 + p.lift) * k, -p.lift * 0.4], [-(width * 0.6 + p.lift) * k, -p.lift * 0.4])
      const boxAt = ([dx, dy]: [number, number]): [number, number, number, number] => [p.x + dx - width / 2 - gap, p.y + dy - height - gap, p.x + dx + width / 2 + gap, p.y + dy + gap]
      const apart = (b: [number, number, number, number], t: [number, number, number, number]) => b[2] <= t[0] || b[0] >= t[2] || b[3] <= t[1] || b[1] >= t[3]
      const free = (b: [number, number, number, number]) => taken.every((t) => apart(b, t)) && hearts.every((heart) => heart.id === p.id || apart(b, heart.box))
      const chosen = h ? (tries.find((t) => free(boxAt(t))) ?? tries[0]) : tries[0]
      if (h) taken.push(boxAt(chosen))
      return { ...p, lx: p.x + chosen[0], ly: p.y + chosen[1], moved: chosen !== tries[0] }
    })
}

/** The counts of a place: the client's line (seed to flower) above the pros' line (the people who feed it). */
function Marker({ x, y, count, scale, label }: { x: number; y: number; count: Growth; scale: number; label: string }) {
  const clients = CLIENT_STAGES.some((s) => count[s.field] > 0)
  const pros = PRO_STAGES.some((s) => count[s.field] > 0)
  if (!clients && !pros) return null
  const said = [...CLIENT_STAGES, ...PRO_STAGES].filter((s) => count[s.field] > 0).map((s) => `${count[s.field]} × ${s.label.toLowerCase()} (${s.hint})`)
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} className={styles.mapMarker}>
      <title>{`${label} — ${said.join(' ; ')}`}</title>
      <Row stages={CLIENT_STAGES} count={count} y={clients && pros ? -55 : -26} />
      <Row stages={PRO_STAGES} count={count} y={-26} />
    </g>
  )
}

/**
 * The white map: every EU country, coloured by where it stands. In each place,
 * the clients grow from seed to flower and the pros who feed them stand among
 * them. Clicking a country selects it for the whole dashboard and zooms on it.
 */
export default function EuropeMap({ countries, regions, selected, onSelect, world = false }: Props) {
  const { map, SHAPES, POINTS, ALL, MAPPED } = world ? WORLD : EUROPE
  const focus = selected ? SHAPES[selected] : undefined
  // Close-up: the country's box with some air around it, never tighter than a sixth of the map.
  let view = `${ALL[0]} ${ALL[1]} ${ALL[2] - ALL[0]} ${ALL[3] - ALL[1]}`
  let zoom = (ALL[2] - ALL[0]) / map.width
  if (focus) {
    const [x0, y0, x1, y1] = focus.box
    const side = Math.max(x1 - x0, (y1 - y0) * 1.25, 60) * 1.5
    const height = side / 1.25
    view = `${(x0 + x1) / 2 - side / 2} ${(y0 + y1) / 2 - height / 2} ${side} ${height}`
    zoom = side / map.width
  }
  const order = [...MAPPED].sort((a, b) => Number(a.code === selected) - Number(b.code === selected))
  const points = focus ? REGIONS.filter((r) => r.country === selected && POINTS[r.slug]) : []
  const byState = (s: State) => MAPPED.filter((c) => state(countries[c.code]) === s)
  const names = (list: readonly { name: { fr: string } }[]) => (list.length ? ` : ${list.map((c) => c.name.fr).join(', ')}` : '')
  // The spread of a country's field follows its size; a region's stays close to its town.
  const reach = (code: string) => Math.max(7, Math.min(SHAPES[code].box[2] - SHAPES[code].box[0], SHAPES[code].box[3] - SHAPES[code].box[1]) * 0.3)
  // Every place that has something to show: the countries seen from afar, the regions (or the country itself) up close.
  const spots: { id: string; x: number; y: number; radius: number; unit: number; lift: number; scale: number; label: string; count: Growth }[] = !focus
    ? MAPPED.filter((c) => countries[c.code]).map((c) => ({ id: c.code, x: SHAPES[c.code].at[0], y: SHAPES[c.code].at[1], radius: reach(c.code), unit: zoom * 1.15, lift: Math.min(reach(c.code), 20) + 6 * zoom, scale: zoom * 1.45, label: countryName(c.code), count: countries[c.code] }))
    : points.length > 0
      ? points.filter((r) => regions[r.slug]).map((r) => ({ id: r.slug, x: POINTS[r.slug][0], y: POINTS[r.slug][1], radius: 44 * zoom, unit: zoom * 1.9, lift: 46 * zoom, scale: zoom * 1.2, label: regionName(r.slug), count: regions[r.slug] }))
      : countries[selected]
        ? [{ id: selected, x: focus.at[0], y: focus.at[1], radius: reach(selected), unit: zoom * 2.2, lift: reach(selected) + 30 * zoom, scale: zoom * 1.7, label: countryName(selected), count: countries[selected] }]
        : []
  const labels = place(spots)

  return (
    <figure className={styles.map}>
      <svg viewBox={view} role="img" aria-label={`Carte ${world ? 'du monde' : 'de l’Europe'} : où en sont les clients (graine, pousse, plante, fleur) et les pros (contactés, en discussion, actifs) dans chaque pays`}>
        <path d={map.context} className={styles.mapContext} />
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
        {/* Fields first, labels on top: a neighbour's plants never cover a count. */}
        {spots.map((p) => (
          <Field key={p.id} id={p.id} x={p.x} y={p.y} radius={p.radius} unit={p.unit} count={p.count} far={!focus} />
        ))}
        {labels
          .filter((p) => p.moved)
          .map((p) => (
            <path key={p.id} d={`M${p.x} ${p.y} L${p.lx} ${p.ly - (p.ly > p.y ? labelSize(p.count).h * p.scale : 0)}`} className={styles.mapThread} style={{ strokeWidth: 1.2 * zoom }} />
          ))}
        {labels.map((p) => (
          <Marker key={p.id} x={p.lx} y={p.ly} count={p.count} scale={p.scale} label={p.label} />
        ))}
      </svg>
      <figcaption className={styles.mapLegend}>
        <p className={styles.mapStory}>
          <b>Le client</b>
          {CLIENT_STAGES.map((s) => (
            <span key={s.stage} title={s.hint}>
              <StageIcon stage={s.stage} size={20} /> {s.label.toLowerCase()} <small>{s.hint}</small>
            </span>
          ))}
        </p>
        <p className={styles.mapStory}>
          <b>Le pro</b>
          {PRO_STAGES.map((s) => (
            <span key={s.stage} title={s.hint}>
              <StageIcon stage={s.stage} size={20} /> {s.label.toLowerCase()} <small>{s.hint}</small>
            </span>
          ))}
        </p>
        <span data-state="empty">Rien encore ({byState('empty').length} pays sur cette carte)</span>
        <span data-state="sown">Semé, pas encore de pro{names(byState('sown'))}</span>
        <span data-state="thirsty">Des demandes, aucun pro{names(byState('thirsty'))}</span>
        <span data-state="ready">Des pros, pas de demande{names(byState('ready'))}</span>
        <span data-state="growing">Demandes et pros{names(byState('growing'))}</span>
        {focus ? (
          <button className="btn btn-ghost btn-small" onClick={() => onSelect('')}>
            Revoir toute la carte
          </button>
        ) : (
          <span className={styles.mapKey}>Clique un pays pour zoomer.</span>
        )}
      </figcaption>
    </figure>
  )
}
