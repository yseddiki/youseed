import styles from './SeedSearch.module.css'

export interface SeedPro {
  /** Company name: its first letter goes in the disc, the name under it. */
  name: string
  /** Where the conversation stands, which colours the disc and its root. */
  tone: 'talking' | 'quoted' | 'accepted' | 'out'
  /** The price on the table, already formatted. */
  price?: string
}

interface Props {
  /** Pros of the trade and zone told about the request (e-mail « à prendre »). */
  notified: number
  /** The pros who took the request (five at most over its life, ten for an express one). */
  pros: SeedPro[]
  /** Zone name, shown under the seed. */
  zone: string
  /** Play the planting once (back from the payment). */
  animate: boolean
  /** Still looking for pros: the seed pulses gently. */
  searching: boolean
  label: string
}

const CX = 180
const CY = 150

/** Where the pros stand around the seed: named pros on the inner ring (either side of the sprout), the others outside. */
function spot(i: number, named: boolean) {
  const inner = [-30, -150, 55, 125, 90, -62, -118, 8, 172, 28]
  const outer = [-62, -118, 8, 172, -8, -172, 28, 152]
  const a = ((named ? inner[i % inner.length] : outer[i % outer.length]) * Math.PI) / 180
  const r = named ? (i < 5 ? 104 : 128) : 128
  return { x: CX + Math.cos(a) * r * 1.22, y: CY + Math.sin(a) * r * 0.8 }
}

const short = (name: string) => (name.length > 16 ? `${name.slice(0, 15)}…` : name)

/**
 * The client's map: their request as a seed planted in their zone, with a root towards each pro. A named disc for
 * each pro who took it (green once a price is in, yellow when chosen, grey when set aside), small dotted ones for
 * the pros who only saw it. The planting plays once (`animate`); while the search goes on the seed pulses.
 */
export function SeedSearch({ notified, pros, zone, animate, searching, label }: Props) {
  const others = pros.length > 5 ? 0 : Math.max(0, Math.min(8, notified - pros.length))
  return (
    <figure className={styles.figure} data-animate={animate || undefined} data-searching={(searching && !animate) || undefined}>
      <svg viewBox="0 0 360 290" role="img" aria-label={label} className={styles.svg}>
        <ellipse cx={CX} cy={CY + 6} rx="170" ry="112" className={styles.zone} />
        {Array.from({ length: others }, (_, i) => {
          const d = spot(i, false)
          return (
            <g key={`o${i}`} style={{ ['--i' as string]: pros.length + i }}>
              <path d={`M${CX},${CY + 8} Q${(CX + d.x) / 2},${(CY + d.y) / 2 + 16} ${d.x},${d.y}`} className={styles.rootFaint} pathLength={1} />
              {/* A grower (« nourrisseur ») of the trade who saw the request: anonymous, drawn in dashes. */}
              <g transform={`translate(${d.x} ${d.y})`}>
                <g className={styles.proFaint}>
                  <circle r="9" className={styles.faintBadge} />
                  <path d="M-5 6 C-5 2 -2.7 0.4 0 0.4 C2.7 0.4 5 2 5 6 Z" className={styles.faintBody} />
                  <circle cy="-2.8" r="2.2" className={styles.faintBody} />
                  <path d="M-2.8 -3.7 C-2.8 -6.8 2.8 -6.8 2.8 -3.7 Z M-3.8 -4.1 H3.8" className={styles.faintHelmet} />
                </g>
              </g>
            </g>
          )
        })}
        {pros.slice(0, 10).map((p, i) => {
          const d = spot(i, true)
          const below = d.y > CY + 40
          return (
            <g key={`p${i}`} style={{ ['--i' as string]: i }} data-tone={p.tone}>
              <path d={`M${CX},${CY + 8} Q${(CX + d.x) / 2 + (d.x > CX ? -12 : 12)},${(CY + d.y) / 2 + 18} ${d.x},${d.y}`} className={styles.root} pathLength={1} />
              <g className={styles.pro}>
                <circle cx={d.x} cy={d.y} r={15} className={styles.disc} />
                <text x={d.x} y={d.y + 5} textAnchor="middle" className={styles.initial}>
                  {p.name.trim().charAt(0).toUpperCase()}
                </text>
                <text x={d.x} y={d.y + (below ? 32 : -22)} textAnchor="middle" className={styles.proName}>
                  {short(p.name)}
                </text>
                {p.price && (
                  <text x={d.x} y={d.y + (below ? 46 : 33)} textAnchor="middle" className={styles.proPrice}>
                    {p.price}
                  </text>
                )}
              </g>
            </g>
          )
        })}
        {/* Played once with the planting: the wave that tells the pros of the trade around. */}
        {animate && [0, 1].map((i) => <circle key={`w${i}`} cx={CX} cy={CY + 8} r="170" className={styles.wave} style={{ ['--i' as string]: i }} />)}
        <circle cx={CX} cy={CY + 8} r="14" className={styles.pulse} />
        <g className={styles.seedGroup}>
          <path d={`M${CX},${CY + 2} C${CX - 2},${CY - 14} ${CX + 2},${CY - 22} ${CX},${CY - 30}`} className={styles.stem} />
          <path d={`M${CX},${CY - 22} C${CX - 16},${CY - 34} ${CX - 26},${CY - 22} ${CX - 22},${CY - 14} C${CX - 14},${CY - 12} ${CX - 4},${CY - 16} ${CX},${CY - 22}Z`} className={styles.leaf} />
          <path d={`M${CX},${CY - 28} C${CX + 14},${CY - 42} ${CX + 26},${CY - 32} ${CX + 22},${CY - 24} C${CX + 14},${CY - 20} ${CX + 4},${CY - 22} ${CX},${CY - 28}Z`} className={styles.leaf} />
          <ellipse cx={CX} cy={CY + 8} rx="12" ry="9" className={styles.seed} />
        </g>
        <text x={CX} y={CY + 44} textAnchor="middle" className={styles.zoneName}>
          {zone}
        </text>
      </svg>
    </figure>
  )
}
