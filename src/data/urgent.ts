/**
 * Pages for an urgent problem (/urgences/:slug): what to do while waiting, then the request form already set on the
 * trade and the need. The words live in the dictionary (`urgent.pages`), under the same slug.
 */
export const URGENT_PAGES = [
  { slug: 'fuite-eau', sector: 'plomberie', service: 'fuite' },
  { slug: 'wc-bouche', sector: 'plomberie', service: 'debouchage' },
  { slug: 'porte-claquee', sector: 'serrurerie', service: 'ouverture' },
  { slug: 'chaudiere-en-panne', sector: 'chauffagiste', service: 'panne' },
] as const

export type UrgentSlug = (typeof URGENT_PAGES)[number]['slug']
