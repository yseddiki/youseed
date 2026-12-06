import { useEffect, useState } from 'react'
import { apiGet } from '../../lib/api'
import { useI18n } from '../../i18n/useI18n'
import styles from './NetworkPulse.module.css'

/** What `GET /network` returns: counts only, a line under 3 comes back as 0 (social.js). */
interface Network {
  garden: { seeds: number; seedCountries: number; sprouts: number; plants: number; flowers: number; conversations: number; messages: number; growers: number }
  countries: number
}

type Line = 'seeds' | 'sprouts' | 'plants' | 'flowers' | 'conversations' | 'growers'
const LINES: Line[] = ['seeds', 'sprouts', 'plants', 'flowers', 'conversations', 'growers']
const PETALS = [0, 72, 144, 216, 288]

/** The growth view's pictures (admin), with the brand colours inline: the ground is at (0, 0). */
function Picture({ line }: { line: Line }) {
  const stem = (h: number) => <path d={`M0 0 V-${h}`} stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
  switch (line) {
    case 'seeds':
      return <ellipse cx="0" cy="-3.4" rx="4.8" ry="3.3" transform="rotate(-18 0 -3.4)" fill="var(--pollen)" />
    case 'sprouts':
      return (
        <>
          {stem(11)}
          <path d="M0 -10 C -5 -11, -6.5 -15, -5 -17.5 C -1 -16.5, 0 -13, 0 -10 Z" fill="var(--leaf)" />
          <ellipse cx="0" cy="-2.8" rx="4.4" ry="2.9" fill="var(--pollen)" />
        </>
      )
    case 'plants':
      return (
        <>
          {stem(10)}
          <path d="M0 -9 C -6 -10, -8 -14, -7 -18 C -2 -18, 0 -14, 0 -9 Z" fill="var(--indigo)" />
          <path d="M0 -6.5 C 6 -7.5, 8 -11.5, 7 -15.5 C 2 -15.5, 0 -11.5, 0 -6.5 Z" fill="var(--leaf)" />
        </>
      )
    case 'flowers':
      return (
        <>
          {stem(11)}
          {PETALS.map((turn) => (
            <circle key={turn} cx="0" cy="-17.6" r="2.5" transform={`rotate(${turn} 0 -14.4)`} fill="var(--bloom)" />
          ))}
          <circle cx="0" cy="-14.4" r="2.1" fill="var(--pollen)" />
        </>
      )
    case 'conversations':
      return (
        <>
          <rect x="-9" y="-18" width="11" height="8" rx="3.5" fill="var(--indigo)" />
          <rect x="-2" y="-9" width="11" height="8" rx="3.5" fill="var(--leaf)" />
        </>
      )
    default:
      return (
        <>
          <path d="M-6.2 0 C -6.2 -8.4, 6.2 -8.4, 6.2 0 Z" fill="var(--indigo)" />
          <circle cx="0" cy="-11.6" r="3.3" fill="var(--pollen)" />
          <path d="M-3 -14.2 C -3 -18.6, 3 -18.6, 3 -14.2 Z" fill="var(--leaf)" />
          <ellipse cx="0" cy="-14.2" rx="6" ry="1.5" fill="var(--leaf)" />
        </>
      )
  }
}

/**
 * « Le jardin de la semaine »: what grew on YouSeed in the last 7 days, all
 * countries together (the same figures as the Monday post on our networks).
 * Fetched after the first render, so the pre-rendered page has none of it; shown
 * only when at least two lines have something.
 */
export function NetworkPulse() {
  const { t, locale } = useI18n()
  const [data, setData] = useState<Network | null>(null)

  useEffect(() => {
    let live = true
    apiGet<Network>('/network')
      .then((d) => live && setData(d))
      .catch(() => undefined)
    return () => {
      live = false
    }
  }, [])

  if (!data) return null
  const g = data.garden
  const lines = LINES.filter((l) => g[l] > 0)
  if (lines.length < 2) return null
  const n = new Intl.NumberFormat(locale)
  const p = t.pulse

  const body: Record<Line, string> = {
    seeds: g.seedCountries > 1 ? p.seedsIn(n.format(g.seedCountries)) : p.seeds,
    sprouts: p.sprouts,
    plants: p.plants,
    flowers: p.flowers,
    conversations: p.messages(n.format(g.messages)),
    growers: p.growersIn(n.format(data.countries)),
  }

  return (
    <section className={styles.pulse} aria-labelledby="pulse-title">
      <div className="wrap">
        <div className={styles.head}>
          <h2 id="pulse-title">{p.title}</h2>
          <p className="lead">{p.lead}</p>
        </div>
        <ul className={styles.list}>
          {lines.map((line) => (
            <li key={line} className={styles.item}>
              <svg className={styles.picture} viewBox="-10 -20.5 20 22" aria-hidden="true">
                <Picture line={line} />
              </svg>
              <span className={styles.figure}>{n.format(g[line])}</span>
              <strong>{p.labels[line]}</strong>
              <p>{body[line]}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
