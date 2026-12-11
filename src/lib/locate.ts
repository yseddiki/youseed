import { COUNTRIES, REGIONS, type CountryCode } from '../data/sectors'

export interface Located {
  country: CountryCode
  region: string
  postalCode: string
}

/** Belgian postcodes map to a province without guessing (bpost ranges). */
export function belgianRegion(postcode: string): string {
  const n = Number(postcode.slice(0, 4))
  if (!n) return ''
  if (n < 1300) return 'bruxelles'
  if (n < 1500) return 'brabant-wallon'
  if (n < 2000) return 'vlaams-brabant'
  if (n < 3000) return 'antwerpen'
  if (n < 3500) return 'vlaams-brabant'
  if (n < 4000) return 'limburg'
  if (n < 5000) return 'liege'
  if (n < 6000) return 'namur'
  if (n < 6600) return 'hainaut'
  if (n < 7000) return 'luxembourg'
  if (n < 8000) return 'hainaut'
  if (n < 9000) return 'west-vlaanderen'
  return 'oost-vlaanderen'
}

const plain = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** Elsewhere, the first address field that names one of the country's regions. */
function regionByName(country: CountryCode, fields: string[]): string {
  const regions = REGIONS.filter((r) => r.country === country)
  if (regions.length === 1) return regions[0].slug
  for (const field of fields.map(plain).filter(Boolean)) {
    const hit = regions.find((r) => [r.name.fr, r.name.nl, r.name.en].some((n) => plain(n) === field || field.includes(plain(n))))
    if (hit) return hit.slug
  }
  return ''
}

/**
 * The visitor's country, region and postcode, only on their click: the browser asks for the
 * position, OpenStreetMap turns it into an address, nothing is stored or sent to our server.
 */
export async function locate(): Promise<Located | null> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) return null
  const pos = await new Promise<GeolocationPosition | null>((resolve) =>
    navigator.geolocation.getCurrentPosition(resolve, () => resolve(null), { timeout: 10000, maximumAge: 600000 }),
  )
  if (!pos) return null
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&lat=${pos.coords.latitude.toFixed(5)}&lon=${pos.coords.longitude.toFixed(5)}`
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' } })
    if (!res.ok) return null
    const data = (await res.json()) as { address?: Record<string, string> }
    const a = data.address ?? {}
    const code = (a.country_code ?? '').toLowerCase()
    const country = COUNTRIES.find((c) => c.code === code)?.code
    if (!country) return null
    const postalCode = (a.postcode ?? '').toUpperCase().slice(0, 10)
    const region = country === 'be' ? belgianRegion(postalCode) : regionByName(country, [a.state, a.region, a['ISO3166-2-lvl4'], a.county, a.city].filter(Boolean) as string[])
    return { country, region, postalCode }
  } catch {
    return null
  }
}
