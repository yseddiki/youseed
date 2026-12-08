import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ClosingCta } from '../components/common/ClosingCta'
import { Faq } from '../components/common/Faq'
import { Steps } from '../components/common/Steps'
import { LocalPros } from '../components/sectors/LocalPros'
import { COUNTRIES, REGIONS, euros, findSector, guessCountry, leadPriceFor, type Sector } from '../data/sectors'
import { useI18n } from '../i18n/useI18n'
import { faqJsonLd, useSeo } from '../lib/seo'
import { NotFoundPage } from './NotFoundPage'
import styles from './SectorPage.module.css'

/** Belgian provinces get their own page per trade (/secteurs/:slug/:region): where the pros are today. */
const PROVINCES = REGIONS.filter((r) => r.country === 'be')

export function SectorPage() {
  const { slug, region: regionSlug } = useParams()
  const sector = findSector(slug)
  const region = regionSlug ? PROVINCES.find((r) => r.slug === regionSlug) : undefined
  if (!sector || (regionSlug && !region)) return <NotFoundPage />
  return <SectorView key={`${sector.slug}/${region?.slug ?? ''}`} sector={sector} region={region} />
}

function SectorView({ sector, region }: { sector: Sector; region?: (typeof REGIONS)[number] }) {
  const { t, tr, locale } = useI18n()
  // Landing copy lives in the dictionary; a sector added without it still gets the base page.
  const content = (t.sectorContent as Partial<Record<string, (typeof t.sectorContent)[keyof typeof t.sectorContent]>>)[sector.slug]

  const zone = region ? tr(region.name) : ''
  const navigate = useNavigate()
  const [params] = useSearchParams()
  // An ad can name the service (?sv=…): the form opens with it already ticked.
  const [service, setService] = useState(() => (sector.services.some((s) => s.key === params.get('sv')) ? (params.get('sv') as string) : ''))
  function onStart(event: FormEvent) {
    event.preventDefault()
    const next = new URLSearchParams({ s: sector.slug })
    if (service) next.set('sv', service)
    if (region) next.set('r', region.slug)
    navigate(`/demande?${next.toString()}`)
  }
  const ask = `/demande?s=${sector.slug}${region ? `&r=${region.slug}` : ''}`
  useSeo({
    title: region ? t.seo.sectorIn(tr(sector.short), zone) : t.seo.sector(tr(sector.short)),
    description: region ? `${tr(sector.pitch)} ${t.sectorPage.regionLead(zone)}` : tr(sector.pitch),
    path: `/secteurs/${sector.slug}${region ? `/${region.slug}` : ''}`,
    jsonLd: content ? [faqJsonLd(content.faq)] : undefined,
  })

  return (
    <>
      <section className={styles.hero} data-packet={sector.packet}>
        <div className={`wrap ${styles.heroInner}`}>
          <div className={styles.heroCopy}>
            <h1 className={styles.title}>{region ? `${tr(sector.name)} — ${zone}` : tr(sector.name)}</h1>
            <p className={styles.pitch}>{tr(sector.pitch)}</p>
            {region && <p className={styles.pitch}>{t.sectorPage.regionLead(zone)}</p>}
          </div>

          {/* The request starts here: the trade is already chosen, one tap on the need and the form opens on it. */}
          <form className={styles.start} onSubmit={onStart}>
            <fieldset className={styles.startStep}>
              <legend className={styles.startLegend}>{t.hero.needLegend}</legend>
              <div className={styles.needs}>
                {sector.services.map((s) => (
                  <label key={s.key} className={styles.need}>
                    <input type="radio" name="service" value={s.key} checked={service === s.key} onChange={() => setService(s.key)} />
                    {tr(s.label)}
                  </label>
                ))}
              </div>
            </fieldset>
            <button type="submit" className="btn btn-pollen">
              {t.hero.cta}
            </button>
            <ul className={styles.checks}>
              {t.boost.checks.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </form>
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
              <dd className={styles.example}>“{tr(sector.example)}”</dd>
            </div>
          </dl>
        </div>
      </section>

      {content && (
        <>
          <section className={styles.section} aria-labelledby="sector-why">
            <div className={`wrap ${styles.why}`}>
              <h2 id="sector-why">{t.sectorPage.why}</h2>
              <p>{content.why}</p>
            </div>
          </section>

          <section className={styles.section} aria-labelledby="sector-how">
            <div className="wrap">
              <h2 id="sector-how">{t.sectorPage.howTitle}</h2>
              <Steps steps={content.steps} />
            </div>
          </section>
        </>
      )}

      <section className={styles.section} aria-labelledby="sector-provinces">
        <div className="wrap">
          {region && <LocalPros sector={sector.slug} region={region.slug} />}
          <h2 id="sector-provinces">{t.sectorPage.regionsTitle}</h2>
          <ul className={styles.regions}>
            {PROVINCES.map((r) => (
              <li key={r.slug}>
                {r.slug === region?.slug ? <strong>{tr(r.name)}</strong> : <Link to={`/secteurs/${sector.slug}/${r.slug}`}>{tr(r.name)}</Link>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="sector-coverage">
        <div className="wrap">
          <h2 id="sector-coverage">{t.sectorPage.coverageTitle}</h2>
          <p className={`lead ${styles.coverageLead}`}>{t.sectorPage.coverageLead}</p>
          <ul className={styles.regions}>
            {COUNTRIES.map((c) => (
              <li key={c.code}>{tr(c.name)}</li>
            ))}
          </ul>
        </div>
      </section>

      {content && (
        <section className={styles.section} aria-labelledby="sector-faq">
          <div className="wrap">
            <h2 id="sector-faq">{t.sectorPage.faqTitle}</h2>
            <Faq items={content.faq} />
          </div>
        </section>
      )}

      <section className={styles.section}>
        <div className="wrap">
          <div className={styles.pros}>
            <div>
              <h2>{t.sectorPage.prosTitle(tr(sector.short))}</h2>
              <p className="lead">
                {t.sectorPage.price}
                {locale === 'fr' ? ' : ' : ': '}
                <strong>{euros(leadPriceFor(sector, guessCountry()), locale)}</strong>
              </p>
            </div>
            <Link to={`/pros?s=${sector.slug}#signup`} className="btn btn-ink">
              {t.sectorPage.prosCta}
            </Link>
          </div>
        </div>
      </section>

      <ClosingCta title={t.closing.title} lead={t.closing.lead} cta={t.closing.cta} to={ask} note={t.closing.note} />
    </>
  )
}
