import { GuideLinks } from '../components/guides/GuideLinks'
import { ClosingCta } from '../components/common/ClosingCta'
import { SITE_URL } from '../data/company'
import { GUIDES, type GuideKind } from '../data/guides'
import { URGENT_PAGES } from '../data/urgent'
import { localizedPath } from '../i18n/types'
import { useI18n } from '../i18n/useI18n'
import { useSeo } from '../lib/seo'
import styles from './GuidePage.module.css'
import sector from './SectorPage.module.css'

const KINDS: readonly GuideKind[] = ['price', 'problem', 'rules']

/** Every guide by the kind of question (/guides), with the urgent problems beside the other breakdowns. */
export function GuidesPage() {
  const { t, tr, locale } = useI18n()
  const g = t.guides
  const url = (p: string) => `${SITE_URL}${localizedPath(p, locale)}`
  const urgent = URGENT_PAGES.map((u) => ({ to: `/urgences/${u.slug}`, label: t.urgent.pages[u.slug].title }))
  useSeo({
    title: g.seoTitle,
    description: g.seoDescription,
    path: '/guides',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: g.title,
        url: url('/guides'),
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: GUIDES.map((guide, i) => ({ '@type': 'ListItem', position: i + 1, name: tr(guide.title), url: url(`/guides/${guide.slug}`) })),
        },
      },
    ],
  })

  return (
    <>
      <section className={sector.hero}>
        <div className={`wrap ${sector.heroCopy}`}>
          <h1 className={styles.title}>{g.title}</h1>
          <p className={sector.pitch}>{g.lead}</p>
        </div>
      </section>
      {KINDS.map((kind) => (
        <section key={kind} className={sector.section} aria-labelledby={`guides-${kind}`}>
          <div className="wrap">
            <h2 id={`guides-${kind}`}>{g.kinds[kind]}</h2>
            <GuideLinks guides={GUIDES.filter((guide) => guide.kind === kind)} extra={kind === 'problem' ? urgent : undefined} />
          </div>
        </section>
      ))}
      <ClosingCta title={t.closing.title} lead={t.closing.lead} cta={t.hero.cta} to="/demande" note={t.closing.note} />
    </>
  )
}
