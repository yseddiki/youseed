import styles from '../AdminPage.module.css'

/**
 * The picture the whole admin shares.
 *
 * The client is the plant: a seed when we wrote and nobody answered, a shoot
 * when they answered, a plant once their request is in, a flower when a pro's
 * quote has reached them. The pros are the people who feed the plants: written
 * to, talking with us, then active — the farmer with the straw hat.
 */
export type Stage = 'seed' | 'shoot' | 'plant' | 'flower' | 'asked' | 'talking' | 'farmer'

/** The counts of one place (a country or a region), one number per stage. */
export interface Growth {
  clientSeeds: number
  clientLeads: number
  requestsOpen: number
  requestsQuoted: number
  prosContacted: number
  prosTalking: number
  partnersActive: number
  requests30d: number
}

export const NOTHING: Growth = { clientSeeds: 0, clientLeads: 0, requestsOpen: 0, requestsQuoted: 0, prosContacted: 0, prosTalking: 0, partnersActive: 0, requests30d: 0 }

/** The client's four stages, then the pro's three: which count feeds which picture, and what it means. */
export const CLIENT_STAGES: { stage: Stage; field: keyof Growth; label: string; hint: string }[] = [
  { stage: 'seed', field: 'clientSeeds', label: 'Graine', hint: 'client contacté, pas encore de réponse' },
  { stage: 'shoot', field: 'clientLeads', label: 'Pousse', hint: 'il a répondu : c’est un lead' },
  { stage: 'plant', field: 'requestsOpen', label: 'Plante', hint: 'sa demande est déposée (besoin, budget), elle attend un devis' },
  { stage: 'flower', field: 'requestsQuoted', label: 'Fleur', hint: 'le devis d’un pro lui est arrivé' },
]
export const PRO_STAGES: { stage: Stage; field: keyof Growth; label: string; hint: string }[] = [
  { stage: 'asked', field: 'prosContacted', label: 'Pro contacté', hint: 'e-mail parti, pas encore de réponse' },
  { stage: 'talking', field: 'prosTalking', label: 'Pro en discussion', hint: 'il a répondu, on échange' },
  { stage: 'farmer', field: 'partnersActive', label: 'Nourrisseur', hint: 'pro actif : il reçoit les demandes et les nourrit de ses devis' },
]

const PETALS = [0, 72, 144, 216, 288]

/** One stage, drawn around a point: the ground is at (0, 0), the picture rises about 19 units above it. */
export function Glyph({ stage }: { stage: Stage }) {
  switch (stage) {
    case 'seed':
      return <ellipse data-p="seed" cx="0" cy="-3.4" rx="4.8" ry="3.3" transform="rotate(-18 0 -3.4)" />
    case 'shoot':
      return (
        <>
          <path data-p="stem" d="M0 -4 V-11" />
          <path data-p="leaf" d="M0 -10 C -5 -11, -6.5 -15, -5 -17.5 C -1 -16.5, 0 -13, 0 -10 Z" />
          <ellipse data-p="seed" cx="0" cy="-2.8" rx="4.4" ry="2.9" />
        </>
      )
    case 'plant':
      return (
        <>
          <path data-p="stem" d="M0 0 V-10" />
          <path data-p="leaf" d="M0 -9 C -6 -10, -8 -14, -7 -18 C -2 -18, 0 -14, 0 -9 Z" />
          <path data-p="leaf" d="M0 -6.5 C 6 -7.5, 8 -11.5, 7 -15.5 C 2 -15.5, 0 -11.5, 0 -6.5 Z" />
        </>
      )
    case 'flower':
      return (
        <>
          <path data-p="stem" d="M0 0 V-11" />
          <path data-p="leaf" d="M0 -3.5 C -5 -4.5, -7 -7.5, -6 -9.5 C -2 -9.5, 0 -6.5, 0 -3.5 Z" />
          <path data-p="leaf" d="M0 -2.5 C 5 -3.5, 7 -6.5, 6 -8.5 C 2 -8.5, 0 -5.5, 0 -2.5 Z" />
          {PETALS.map((turn) => (
            <circle key={turn} data-p="petal" cx="0" cy="-17.6" r="2.5" transform={`rotate(${turn} 0 -14.4)`} />
          ))}
          <circle data-p="heart" cx="0" cy="-14.4" r="2.1" />
        </>
      )
    default:
      // The three ages of a pro share one silhouette; the farmer gets the hat.
      return (
        <>
          <path data-p={stage} d="M-6.2 0 C -6.2 -8.4, 6.2 -8.4, 6.2 0 Z" />
          <circle data-p={stage === 'farmer' ? 'face' : stage} cx="0" cy="-11.6" r="3.3" />
          {stage === 'farmer' && (
            <>
              <path data-p="hat" d="M-3 -14.2 C -3 -18.6, 3 -18.6, 3 -14.2 Z" />
              <ellipse data-p="hat" cx="0" cy="-14.2" rx="6" ry="1.5" />
            </>
          )}
        </>
      )
  }
}

/** The same picture as a small inline image, for legends, tables and lists. */
export function StageIcon({ stage, size = 22, title }: { stage: Stage; size?: number; title?: string }) {
  return (
    <svg className={styles.glyph} viewBox="-10 -20.5 20 22" width={size} height={size * 1.1} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <Glyph stage={stage} />
    </svg>
  )
}
