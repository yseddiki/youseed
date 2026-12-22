import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ClosingCta } from '../components/common/ClosingCta'
import { Compare } from '../components/common/Compare'
import { Faq } from '../components/common/Faq'
import { GuideLinks } from '../components/guides/GuideLinks'
import { FreePromise } from '../components/common/FreePromise'
import { Steps } from '../components/common/Steps'
import { LocalPros } from '../components/sectors/LocalPros'
import { REGIONS, euros, findSector, guessCountry, leadPriceFor, type CountryCode, type Sector } from '../data/sectors'
import { findGuide, guidesOf } from '../data/guides'
import { regionalRule } from '../data/regional'
import { TOWNS } from '../data/towns'
import { URGENT_PAGES } from '../data/urgent'
import { SITE_URL } from '../data/company'
import { localizedPath } from '../i18n/types'
import { useI18n } from '../i18n/useI18n'
import { faqJsonLd, useSeo } from '../lib/seo'
import { NotFoundPage } from './NotFoundPage'
import styles from './SectorPage.module.css'

/** Belgian provinces get their own page per trade (/secteurs/:slug/:region): where the pros are today. */
const PROVINCES = REGIONS.filter((r) => r.country === 'be')
/** And the metropolitan French regions (overseas left out): the second market (Youssef, December 2026). */
const FR_REGIONS = REGIONS.filter((r) => r.country === 'fr' && r.slug !== 'fr-outre-mer')
const PAGE_REGIONS = [...PROVINCES, ...FR_REGIONS]

/**
 * Trade copy that states a Belgian rule (inspection before a sale, service vouchers, Belgian VAT, Walloon shortage
 * lists…): kept off the French region pages. Same keys and order in the three dictionaries.
 */
const BELGIAN_WHY = new Set(['isolation-facade', 'pompe-a-chaleur', 'bornes-de-recharge', 'toiture'])
const BELGIAN_FAQ: Record<string, number[]> = { electricite: [1], chauffagiste: [0], nettoyage: [1] }

/** Home FAQ answers added under each trade's own: the cost, the hidden number, no obligation to accept. */
const GENERAL_FAQ = [0, 2, 5] as const

export function SectorPage() {
  const { slug, region: regionSlug } = useParams()
  const sector = findSector(slug)
  const region = regionSlug ? PAGE_REGIONS.find((r) => r.slug === regionSlug) : undefined
  if (!sector || (regionSlug && !region)) return <NotFoundPage />
  return <SectorView key={`${sector.slug}/${region?.slug ?? ''}`} sector={sector} region={region} />
}

function SectorView({ sector, region }: { sector: Sector; region?: (typeof REGIONS)[number] }) {
  const { t, tr, locale } = useI18n()
  // Landing copy lives in the dictionary; a sector added without it still gets the base page.
  const content = (t.sectorContent as Partial<Record<string, (typeof t.sectorContent)[keyof typeof t.sectorContent]>>)[sector.slug]

  const zone = region ? tr(region.name) : ''
  const [params] = useSearchParams()
  // An ad can name the service (?sv=…): it is marked, and the main button carries it to the form.
  const preset = sector.services.some((s) => s.key === params.get('sv')) ? (params.get('sv') as string) : ''
  /** The form, already set on this trade (and this province, and a need when given). */
  function askFor(service?: string) {
    const next = new URLSearchParams({ s: sector.slug })
    if (service) next.set('sv', service)
    if (region) next.set('r', region.slug)
    return `/demande?${next.toString()}`
  }
  const ask = askFor()
  // The trade's own questions, then the three every visitor asks before trusting a stranger with their project.
  const abroad = region !== undefined && region.country !== 'be'
  const ownFaq = content ? content.faq.filter((_, i) => !(abroad && BELGIAN_FAQ[sector.slug]?.includes(i))) : []
  const why = content && !(abroad && BELGIAN_WHY.has(sector.slug)) ? content.why : ''
  const faq = content ? [...ownFaq, ...GENERAL_FAQ.map((i) => t.faq.items[i])] : []
  const urgent = URGENT_PAGES.filter((u) => u.sector === sector.slug)
  const guides = abroad ? [] : guidesOf(sector.slug)
  const rule = regionalRule(sector.slug, region?.slug)
  const ruleGuide = findGuide(rule?.guide)
  const towns = region ? (TOWNS[region.slug] ?? []).map((town) => tr(town)) : []
  const path = `/secteurs/${sector.slug}${region ? `/${region.slug}` : ''}`
  const url = (p: string) => `${SITE_URL}${localizedPath(p, locale)}`
  // What the page offers, where, and where it sits in the site: read by search engines (schema.org).
  const service = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: region ? `${tr(sector.name)} — ${zone}` : tr(sector.name),
    serviceType: tr(sector.short),
    description: tr(sector.pitch),
    url: url(path),
    provider: { '@type': 'Organization', name: 'YouSeed', url: SITE_URL },
    areaServed: region
      ? { '@type': 'AdministrativeArea', name: zone, containedInPlace: { '@type': 'Country', name: region.country.toUpperCase() } }
      : { '@type': 'Country', name: 'BE' },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', description: t.hero.cta },
  }
  const crumbs = [
    { name: t.sectorPage.breadcrumbHome, path: '/' },
    { name: tr(sector.name), path: `/secteurs/${sector.slug}` },
    ...(region ? [{ name: zone, path }] : []),
  ]
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: url(c.path) })),
  }
  useSeo({
    title: region ? t.seo.sectorIn(tr(sector.short), zone) : t.seo.sector(tr(sector.short)),
    description: region ? t.sectorPage.regionDescription(tr(sector.short), zone) : tr(sector.pitch),
    path,
    // A page about France: French for France, the other two without a country (fr-BE elsewhere by default).
    canonical: region?.country === 'fr' ? localizedPath(path, locale) : undefined,
    alternates: region?.country === 'fr' ? [{ hreflang: 'fr-FR', path }, { hreflang: 'nl', path: `/nl${path}` }, { hreflang: 'en', path: `/en${path}` }, { hreflang: 'x-default', path }] : undefined,
    jsonLd: [service, breadcrumb, ...(content ? [faqJsonLd(faq)] : [])],
  })

  return (
    <>
      <section className={styles.hero} data-packet={sector.packet}>
        <div className={`wrap ${styles.heroInner}`}>
          <div className={styles.heroCopy}>
            <h1 className={styles.title}>{region ? `${tr(sector.short)} — ${zone}` : tr(sector.name)}</h1>
            <p className={styles.pitch}>{tr(sector.pitch)}</p>
            {region && <p className={styles.pitch}>{t.sectorPage.regionLead(zone)}</p>}
            <span className={styles.heroPhoto} style={{ backgroundImage: `url(/photos/metiers/${sector.slug}.webp)` }} aria-hidden="true" />
          </div>

          {/* The request starts here: one tap on the need and the form opens on it, trade and need already set. */}
          <div className={styles.start}>
            <p className={styles.startLegend}>
              {t.hero.needLegend}
              <span className={styles.startHint}>{t.sectorPage.needHint}</span>
            </p>
            <ul className={styles.needs}>
              {sector.services.map((s) => (
                <li key={s.key}>
                  <Link to={askFor(s.key)} className={styles.need} aria-current={preset === s.key ? 'true' : undefined}>
                    {tr(s.label)}
                  </Link>
                </li>
              ))}
            </ul>
            <Link to={askFor(preset)} className="btn btn-pollen">
              {t.hero.cta}
            </Link>
            <FreePromise compact flat />
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className="wrap">
          <dl className={styles.facts}>
            <div>
              <dt>{t.sectorPage.ticket}</dt>
              <dd>{tr(sector.ticket)}</dd>
            </div>
            <div>
              <dt>{t.sectorPage.example}</dt>
              <dd className={styles.example}>{locale === 'fr' ? `« ${tr(sector.example)} »` : `“${tr(sector.example)}”`}</dd>
            </div>
          </dl>
          {urgent.length > 0 && (
            <p className={styles.urgentLinks}>
              <strong>{t.urgent.seeAlso}</strong>{' '}
              {urgent.map((u, i) => (
                <span key={u.slug}>
                  {i > 0 && ' · '}
                  <Link to={`/urgences/${u.slug}`}>{t.urgent.pages[u.slug].title}</Link>
                </span>
              ))}
            </p>
          )}
        </div>
      </section>

      {rule && (
        <section className={styles.section} aria-labelledby="sector-rule">
          <div className={`wrap ${styles.why}`}>
            <h2 id="sector-rule">{t.guides.regionTitle(tr(rule.where))}</h2>
            <div className={styles.rule}>
              <p>{tr(rule.text)}</p>
              {ruleGuide && (
                <p className={styles.ruleLink}>
                  {t.guides.readMore} <Link to={`/guides/${ruleGuide.slug}`}>{tr(ruleGuide.title)}</Link>
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {content && (
        <>
          {why && (
            <section className={styles.section} aria-labelledby="sector-why">
              <div className={`wrap ${styles.why}`}>
                <h2 id="sector-why">{t.sectorPage.why}</h2>
                <p>{why}</p>
              </div>
            </section>
          )}

          <section className={styles.section} aria-labelledby="sector-how">
            <div className="wrap">
              <h2 id="sector-how">{t.sectorPage.howTitle}</h2>
              <Steps steps={content.steps} />
            </div>
          </section>
        </>
      )}

      <Compare to={ask} />

      {guides.length > 0 && (
        <section className={styles.section} aria-labelledby="sector-guides">
          <div className="wrap">
            <h2 id="sector-guides">{t.guides.sectorTitle}</h2>
            <GuideLinks guides={guides} />
          </div>
        </section>
      )}

      <section className={styles.section} aria-labelledby="sector-provinces">
        <div className="wrap">
          {region && <LocalPros sector={sector.slug} region={region.slug} />}
          {towns.length > 0 && (
            <div className={styles.towns}>
              <h2 id="sector-towns">{t.sectorPage.townsTitle(tr(sector.short), zone)}</h2>
              <p>
                {t.sectorPage.townsLead} {towns.join(', ')}.
              </p>
            </div>
          )}
          {(abroad ? [FR_REGIONS, PROVINCES] : [PROVINCES, FR_REGIONS]).map((list, i) => (
            <div key={list[0].country} className={styles.regionGroup}>
              <h2 id={i === 0 ? 'sector-provinces' : undefined}>{list[0].country === 'fr' ? t.sectorPage.regionsTitleFr : t.sectorPage.regionsTitleBe}</h2>
              <ul className={styles.regions}>
                {list.map((r) => (
                  <li key={r.slug}>
                    {r.slug === region?.slug ? <strong>{tr(r.name)}</strong> : <Link to={`/secteurs/${sector.slug}/${r.slug}`}>{tr(r.name)}</Link>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {content && (
        <section className={styles.section} aria-labelledby="sector-faq">
          <div className="wrap">
            <h2 id="sector-faq">{t.sectorPage.faqTitle}</h2>
            <Faq items={faq} />
          </div>
        </section>
      )}

      <ClosingCta title={t.closing.title} lead={t.closing.lead} cta={t.hero.cta} to={ask} note={t.closing.note} />

      <section className={styles.prosLine} aria-label={t.sectorPage.prosTitle(tr(sector.short))}>
        <div className={`wrap ${styles.pros}`}>
          <p>
            <strong>{t.sectorPage.prosTitle(tr(sector.short))}</strong> {t.sectorPage.price}
            {locale === 'fr' ? ' : ' : ': '}
            {euros(leadPriceFor(sector, region ? (region.country as CountryCode) : guessCountry()), locale)}.
          </p>
          <Link to={`/pros?s=${sector.slug}#signup`} className="btn btn-ink btn-small">
            {t.sectorPage.prosCta}
          </Link>
        </div>
      </section>

    </>
  )
}
