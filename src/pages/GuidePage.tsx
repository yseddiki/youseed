import { use } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ClosingCta } from '../components/common/ClosingCta'
import { Faq } from '../components/common/Faq'
import { FreePromise } from '../components/common/FreePromise'
import { GuideLinks } from '../components/guides/GuideLinks'
import type { GuideRow } from '../content/guide'
import { loadGuide } from '../content/loadGuide'
import { SITE_URL } from '../data/company'
import { GUIDES, GUIDES_CHECKED, findGuide, guidesOf, type Guide } from '../data/guides'
import { findSector, type Sector } from '../data/sectors'
import { localizedPath, type Locale } from '../i18n/types'
import { useI18n } from '../i18n/useI18n'
import { faqJsonLd, useSeo } from '../lib/seo'
import { NotFoundPage } from './NotFoundPage'
import styles from './GuidePage.module.css'
import sectorStyles from './SectorPage.module.css'

const NBSP = '\u00a0'
const THOUSANDS: Record<Locale, string> = { fr: NBSP, nl: '.', en: ',' }

/** 1500, 4000 → « 1 500 – 4 000 € » (fr), “1.500 – 4.000 €” (nl), “€1,500 – 4,000” (en). Same text at build and in the browser. */
function range([from, to]: readonly [number, number], locale: Locale): string {
  const n = (v: number) => String(v).replace(/\B(?=(\d{3})+$)/g, THOUSANDS[locale])
  const both = `${n(from)}${NBSP}–${NBSP}${n(to)}`
  return locale === 'en' ? `€${both}` : `${both}${NBSP}€`
}

const isRange = (value: GuideRow['value']): value is readonly [number, number] => Array.isArray(value)

const DATE_TAG: Record<Locale, string> = { fr: 'fr-BE', nl: 'nl-BE', en: 'en-GB' }

/** One question answered (/guides/:slug): the answer first, then prices, detail, and the request already set on the need. */
export function GuidePage() {
  const { slug } = useParams()
  const guide = findGuide(slug)
  const sector = guide ? findSector(guide.sector) : undefined
  if (!guide || !sector) return <NotFoundPage />
  return <GuideView key={guide.slug} guide={guide} sector={sector} />
}

function GuideView({ guide, sector }: { guide: Guide; sector: Sector }) {
  const { t, tr, locale } = useI18n()
  const g = t.guides
  const content = use(loadGuide(guide.slug))
  const copy = content?.copy[locale]
  const title = tr(guide.title)
  const path = `/guides/${guide.slug}`
  const url = (p: string) => `${SITE_URL}${localizedPath(p, locale)}`
  useSeo({
    title: copy?.seoTitle ?? title,
    description: copy?.seoDescription ?? title,
    path,
    jsonLd: copy && [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        description: copy.seoDescription,
        inLanguage: locale,
        dateModified: GUIDES_CHECKED,
        image: `${SITE_URL}/photos/metiers/${sector.slug}.webp`,
        mainEntityOfPage: url(path),
        author: { '@type': 'Organization', name: 'YouSeed', url: SITE_URL },
        publisher: { '@type': 'Organization', name: 'YouSeed', url: SITE_URL },
      },
      faqJsonLd(copy.faq),
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.sectorPage.breadcrumbHome, item: url('/') },
          { '@type': 'ListItem', position: 2, name: g.nav, item: url('/guides') },
          { '@type': 'ListItem', position: 3, name: title, item: url(path) },
        ],
      },
    ],
  })

  const ask = `/demande?${new URLSearchParams({ s: sector.slug, sv: guide.service }).toString()}`
  const closing = guide.formal
    ? { title: t.business.closingTitle, lead: t.business.closingLead, cta: t.business.cta, note: t.business.note }
    : { title: t.closing.title, lead: t.closing.lead, cta: t.hero.cta, note: t.closing.note }
  // The trade's other questions, then others of the same kind, so that no guide is a dead end.
  const related = [...new Set([...guidesOf(sector.slug), ...GUIDES.filter((o) => o.kind === guide.kind)])].filter((o) => o !== guide).slice(0, 6)
  const checked = new Intl.DateTimeFormat(DATE_TAG[locale], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(GUIDES_CHECKED))
  const rows = content?.rows ?? []

  return (
    <>
      <section className={sectorStyles.hero}>
        <div className={`wrap ${sectorStyles.heroInner}`}>
          <div className={sectorStyles.heroCopy}>
            <Link to="/guides" className={styles.up}>
              {g.nav}
            </Link>
            <h1 className={styles.title}>{title}</h1>
            {copy && <p className={styles.answer}>{copy.answer}</p>}
          </div>
          <div className={sectorStyles.start}>
            <Link to={ask} className="btn btn-pollen">
              {closing.cta}
            </Link>
            <FreePromise formal={guide.formal} compact flat />
          </div>
        </div>
      </section>

      {content && copy && (
        <>
          {copy.table && rows.length > 0 && (
            <section className={sectorStyles.section} aria-labelledby="guide-table">
              <div className="wrap">
                <h2 id="guide-table">{copy.table.title}</h2>
                <table className={styles.table} aria-labelledby="guide-table">
                  <thead>
                    <tr>
                      <th scope="col">{g.rowHead}</th>
                      <th scope="col">{rows.every((r) => isRange(r.value)) ? g.valueHead : g.ruleHead}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.label.fr}>
                        <th scope="row">{tr(row.label)}</th>
                        <td>
                          {isRange(row.value) ? <span className={styles.amount}>{range(row.value, locale)}</span> : tr(row.value)}
                          {row.unit && <span className={styles.unit}> {g.units[row.unit]}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className={styles.note}>{copy.table.note}</p>
              </div>
            </section>
          )}

          {copy.sections.map((s) => (
            <section key={s.h} className={sectorStyles.section}>
              <div className={`wrap ${styles.block}`}>
                <h2>{s.h}</h2>
                <div className={styles.text}>
                  {s.p && <p>{s.p}</p>}
                  {s.list && (
                    <ul>
                      {s.list.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          ))}

          <section className={sectorStyles.section} aria-labelledby="guide-ask">
            <div className={`wrap ${styles.block}`}>
              <h2 id="guide-ask">{g.askTitle}</h2>
              <div className={styles.text}>
                <p>{g.askLead}</p>
                <ul>
                  {copy.ask.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <Link to={ask} className="btn btn-ink btn-small">
                  {closing.cta}
                </Link>
              </div>
            </div>
          </section>

          <section className={sectorStyles.section} aria-labelledby="guide-faq">
            <div className="wrap">
              <h2 id="guide-faq">{g.faqTitle}</h2>
              <Faq items={copy.faq} />
            </div>
          </section>
        </>
      )}

      <section className={sectorStyles.section} aria-labelledby="guide-related">
        <div className="wrap">
          <h2 id="guide-related">{g.related}</h2>
          <GuideLinks guides={related} />
          <p className={styles.trade}>
            <Link to={`/secteurs/${sector.slug}`}>{g.trade(tr(sector.short))}</Link>
          </p>
          {content && (
            <div className={styles.sources}>
              <p>
                <strong>{g.sourcesTitle}</strong>{' '}
                {content.sources.map((s, i) => (
                  <span key={s.name}>
                    {i > 0 && ' · '}
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noopener">
                        {s.name}
                      </a>
                    ) : (
                      s.name
                    )}
                  </span>
                ))}
              </p>
              <p>{g.checked(checked)}</p>
            </div>
          )}
        </div>
      </section>

      <ClosingCta title={closing.title} lead={closing.lead} cta={closing.cta} to={ask} note={closing.note} />
    </>
  )
}
