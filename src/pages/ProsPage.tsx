import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CountrySelect } from '../components/common/CountrySelect'
import { COMMISSION_DUE_DAYS, COMMISSION_STEPS_BP, COMMISSION_SUCCESS_BP, COUNTRIES, PACKS, REGIONS, SECTORS, commissionLabel, countryOfRegion, euros, findSector, guessCountry, leadPriceFor, regionsOf, type CountryCode } from '../data/sectors'
import { apiGet, apiPost, errorText, store } from '../lib/api'
import { COUNTRY_LANG } from '../i18n/extra/types'
import { localizedPath } from '../i18n/types'
import { useI18n } from '../i18n/useI18n'
import { Faq } from '../components/common/Faq'
import { addressLocale, faqJsonLd, useSeo } from '../lib/seo'
import form from './FormPage.module.css'
import styles from './ProsPage.module.css'

/** What we already know about a company that opens the link of a prospecting e-mail. */
type Prefill = { company: string; email: string; city: string; site: string; sector: string; region: string }

/** Countries whose pros read English although COUNTRY_LANG has nothing for them. */
const ENGLISH = ['gb', 'us', 'ca', 'au']
/**
 * One page per country for search engines, where we write the country's language: the same page in the visitor's own
 * market, announced as such (hreflang). Belgium's is /pros. The other countries read English, so theirs say what
 * /en/pros says; a page per trade differs by one line. Both stay open for the links already sent, but they name the
 * page to keep (canonical) and are not in the sitemap.
 */
const LISTED = COUNTRIES.map((c) => c.code).filter((code) => code !== 'be' && (code in COUNTRY_LANG || ENGLISH.includes(code)))
const VERSIONS = [
  { hreflang: 'fr-BE', path: '/pros' },
  { hreflang: 'nl-BE', path: '/nl/pros' },
  { hreflang: 'en', path: '/en/pros' },
  { hreflang: 'x-default', path: '/en/pros' },
  ...LISTED.map((code) => ({ hreflang: `${COUNTRY_LANG[code] ?? 'en'}-${code.toUpperCase()}`, path: `/pros/${code}` })),
]

export function ProsPage() {
  const { t, tr, locale, lang, sectorText, englishNote, suggestLang } = useI18n()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  // /pros/de/toiture: the page of one country, and of one trade in it.
  const route = useParams()
  const land = COUNTRIES.find((c) => c.code === route.country)
  const trade = findSector(route.sector)
  const [sectors, setSectors] = useState<string[]>(() => {
    const s = trade ?? findSector(params.get('s') ?? undefined)
    return s ? [s.slug] : []
  })
  const [regions, setRegions] = useState<string[]>(() => {
    const r = params.get('r')
    return r && REGIONS.some((x) => x.slug === r) ? [r] : []
  })
  // A pro works in one country: it decides the regions offered and how the company number is checked.
  const [country, setCountry] = useState<CountryCode>(() => {
    const r = params.get('r')
    return land ? land.code : r && REGIONS.some((x) => x.slug === r) ? countryOfRegion(r) : guessCountry()
  })

  // A country's page reads in that country's language, unless the visitor chose another one.
  useEffect(() => {
    if (!land) return
    suggestLang(COUNTRY_LANG[land.code] ?? (land.code === 'be' ? null : 'en'))
    return () => suggestLang(null)
  }, [land, suggestLang])

  let named: Intl.DisplayNames | null = null
  try {
    named = new Intl.DisplayNames([lang], { type: 'region' })
  } catch {
    named = null
  }
  const countryLabel = (c: (typeof COUNTRIES)[number]) => (lang === 'fr' || lang === 'nl' || lang === 'en' ? tr(c.name) : (named?.of(c.code.toUpperCase()) ?? tr(c.name)))
  // « Roofing · Germany »: said above the title, and in the page's title for search engines.
  const place = land ? [trade ? sectorText(trade, 'name') : '', countryLabel(land)].filter(Boolean).join(' · ') : ''
  const zone = regionsOf(country)
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState('')
  const [known, setKnown] = useState<Prefill | null>(null)
  const ref = params.get('ref') ?? ''

  useEffect(() => {
    if (!ref) return
    let cancelled = false
    apiGet<{ prefill: Prefill | null }>('/pros/prefill', { ref })
      .then(({ prefill }) => {
        if (cancelled || !prefill) return
        setKnown(prefill)
        if (findSector(prefill.sector)) setSectors((list) => (list.length ? list : [prefill.sector]))
        if (REGIONS.some((x) => x.slug === prefill.region)) {
          setCountry(countryOfRegion(prefill.region))
          setRegions((list) => (list.length ? list : [prefill.region]))
        }
      })
      .catch(() => {
        // The form simply stays empty.
      })
    return () => {
      cancelled = true
    }
  }, [ref])

  const proFaq = t.prosPage.faq(commissionLabel(locale), COMMISSION_DUE_DAYS)

  // Belgium: /pros in the language of the address.
  const keep = !land || land.code === 'be' ? localizedPath('/pros', addressLocale()) : LISTED.includes(land.code) ? `/pros/${land.code}` : '/en/pros'

  useSeo({
    title: place ? `${place} — ${t.seo.pros.title}` : t.seo.pros.title,
    description: land ? `${countryLabel(land)} · ${t.seo.pros.description}` : t.seo.pros.description,
    canonical: keep,
    alternates: land && (trade || keep !== `/pros/${land.code}`) ? undefined : VERSIONS,
    jsonLd: [faqJsonLd(proFaq)],
  })

  function toggle(list: string[], value: string, setter: (v: string[]) => void) {
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
  }

  /**
   * The company opened its own link from our e-mail: its account is prepared.
   * One click switches it on and signs the pro in — no form, no second e-mail.
   */
  async function activate() {
    setError('')
    setStatus('sending')
    try {
      const res = await apiPost<{ status: 'active' | 'login'; session?: string }>('/pros/activate', { ref })
      if (res.session) {
        store.set('youseed-pro', res.session)
        navigate('/espace-pro')
        return
      }
      // Already a pro: a sign-in link has just gone to their mailbox.
      setStatus('done')
    } catch (err) {
      setStatus('idle')
      setError(errorText(err, t.errors, t.common.genericError))
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!sectors.length || !regions.length) return setError(t.errors.invalid_choice)
    const data = new FormData(event.currentTarget)
    setStatus('sending')
    try {
      await apiPost('/pros/signup', {
        company: data.get('company'),
        vat: data.get('vat'),
        email: data.get('email'),
        sectors,
        regions,
        terms: data.get('terms') === 'on',
        ref,
        website_hp: data.get('website_hp'),
        locale,
        // Read in Swedish, Hungarian…: kept with the account.
        lang,
      })
      setStatus('done')
    } catch (err) {
      setStatus('idle')
      setError(errorText(err, t.errors, t.common.genericError))
    }
  }

  return (
    <>
      <section className={styles.intro}>
        <div className={`wrap ${styles.introGrid}`}>
          <div className={styles.introCopy}>
            {known && status !== 'done' ? (
              <>
                <h1 className={styles.title}>{t.prosPage.readyTitle(known.company)}</h1>
                <p className="lead">{t.prosPage.readyLead}</p>
                <p className={styles.readyFacts}>{[findSector(known.sector) ? sectorText(findSector(known.sector)!, 'name') : '', REGIONS.find((r) => r.slug === known.region) ? tr(REGIONS.find((r) => r.slug === known.region)!.name) : '', known.email].filter(Boolean).join(' · ')}</p>
                <button type="button" className="btn btn-pollen" disabled={status === 'sending'} onClick={activate}>
                  {status === 'sending' ? t.common.sending : t.prosPage.activate}
                </button>
                {error && (
                  <p className="notice notice-error" role="alert">
                    {error}
                  </p>
                )}
                <p className={styles.readyTerms}>{t.prosPage.readyTerms(commissionLabel(locale))}</p>
                <p className={styles.readyTerms}>{t.prosPage.readyOther}</p>
              </>
            ) : known ? (
              <>
                <h1 className={styles.title}>{t.prosPage.doneTitle}</h1>
                <p className="lead">{t.prosPage.doneBody}</p>
              </>
            ) : (
              <>
                {place && <p className={styles.place}>{place}</p>}
                <h1 className={styles.title}>{t.prosPage.title}</h1>
                <p className="lead">{t.prosPage.lead}</p>
                <a href="#signup" className="btn btn-pollen">
                  {t.prosPage.signupTitle}
                </a>
              </>
            )}
          </div>
          <img className={styles.introPhoto} src="/photos/confiance/pro-telephone.webp" srcSet="/photos/confiance/pro-telephone-s.webp 480w, /photos/confiance/pro-telephone.webp 1152w" sizes="(max-width: 760px) 100vw, 50vw" alt="" width={1152} height={720} fetchPriority="high" />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="pros-how">
        <div className="wrap">
          <h2 id="pros-how">{t.prosPage.howTitle}</h2>
          <div className={styles.how}>
            {t.prosPage.how.map((item) => (
              <div key={item.title} className={styles.howItem}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="prix" className={styles.section} aria-labelledby="pros-price">
        <div className={`wrap ${styles.pricing}`}>
          <div>
            <h2 id="pros-price">{t.prosPage.priceTitle}</h2>
            <div className={styles.priceCountry}>
              <CountrySelect
                value={country}
                onChange={(next) => {
                  setCountry(next)
                  const only = regionsOf(next)
                  setRegions(only.length === 1 ? [only[0].slug] : [])
                }}
              />
            </div>
            <dl className={styles.table}>
              {SECTORS.map((s) => (
                <div key={s.slug}>
                  <dt>{sectorText(s, 'name')}</dt>
                  <dd>{euros(leadPriceFor(s, country), locale)}</dd>
                </div>
              ))}
            </dl>
            <dl className={`${styles.table} ${styles.commission}`}>
              <div>
                <dt>{t.prosPage.commissionRow}</dt>
                <dd>{commissionLabel(locale)}</dd>
              </div>
            </dl>
            <ol className={styles.rates} aria-label={t.prosPage.commissionRow}>
              {COMMISSION_STEPS_BP.map((bp) => (
                <li key={bp} data-success={bp === COMMISSION_SUCCESS_BP || undefined}>
                  {commissionLabel(locale, bp)}
                </li>
              ))}
            </ol>
            <div className={styles.notes}>
              <p className="muted">{t.prosPage.priceNote}</p>
              <p className="muted">{t.prosPage.commissionNote(commissionLabel(locale), COMMISSION_DUE_DAYS)}</p>
              <p className="muted">{t.clientArea.rankNote}</p>
              <p className="notice">{t.prosPage.successNote(commissionLabel(locale, COMMISSION_SUCCESS_BP))}</p>
            </div>
          </div>
          <div>
            <h2 className={styles.packsTitle}>{t.prosPage.packsTitle}</h2>
            <div className={styles.packs}>
              {PACKS.map((p) => (
                <div key={p.id} className={styles.pack} data-highlight={'highlight' in p}>
                  <h3>{t.prosPage.packs[p.id].name}</h3>
                  <p className={styles.packNote}>{t.prosPage.packs[p.id].note}</p>
                  <dl>
                    <dt>{t.prosPage.pay}</dt>
                    <dd>{euros(p.payCents, locale)}</dd>
                    <dt>{t.prosPage.get}</dt>
                    <dd className={styles.credit}>{euros(p.creditCents, locale)}</dd>
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="pros-faq">
        <div className="wrap">
          <h2 id="pros-faq">{t.prosPage.faqTitle}</h2>
          <Faq items={proFaq} />
        </div>
      </section>

      <section id="signup" className={styles.section} aria-labelledby="signup-title">
        <div className="wrap">
          <div className={`${form.card} ${styles.signup}`}>
            {status === 'done' ? (
              <div className={form.done} role="status">
                <h2>{t.prosPage.doneTitle}</h2>
                <p className="lead">{t.prosPage.doneBody}</p>
              </div>
            ) : (
              <form key={known ? 'known' : 'blank'} onSubmit={onSubmit} className={styles.form}>
                <div>
                  <h2 id="signup-title">{t.prosPage.signupTitle}</h2>
                  <p className="muted">{known ? t.prosPage.signupPrefilled : t.prosPage.signupLead}</p>
                  {englishNote && <p className="muted">{englishNote}</p>}
                </div>
                <div className={form.row}>
                  <label className="field">
                    <span>{t.prosPage.company}</span>
                    <input name="company" className="input" required maxLength={160} autoComplete="organization" defaultValue={known?.company} />
                  </label>
                  <label className="field">
                    <span>{t.prosPage.vat}</span>
                    <input name="vat" className="input" required maxLength={20} placeholder={t.prosPage.vatPlaceholder} />
                  </label>
                </div>
                <label className="field">
                  <span>{t.prosPage.email}</span>
                  <input name="email" type="email" spellCheck={false} className="input" required maxLength={254} autoComplete="email" defaultValue={known?.email} />
                </label>
                <fieldset>
                  <legend className="legend">{t.prosPage.sectors}</legend>
                  <div className="chips">
                    {SECTORS.map((s) => (
                      <label key={s.slug} className="chip">
                        <input type="checkbox" checked={sectors.includes(s.slug)} onChange={() => toggle(sectors, s.slug, setSectors)} />
                        {sectorText(s, 'short')}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <CountrySelect
                  value={country}
                  onChange={(next) => {
                    setCountry(next)
                    const only = regionsOf(next)
                    setRegions(only.length === 1 ? [only[0].slug] : [])
                  }}
                />
                <fieldset>
                  <legend className="legend">{t.prosPage.regions}</legend>
                  <div className="chips">
                    <label className="chip">
                      <input
                        type="checkbox"
                        checked={regions.length === zone.length}
                        onChange={(e) => setRegions(e.target.checked ? zone.map((r) => r.slug) : [])}
                      />
                      {t.prosPage.allRegions}
                    </label>
                    {zone.map((r) => (
                      <label key={r.slug} className="chip">
                        <input type="checkbox" checked={regions.includes(r.slug)} onChange={() => toggle(regions, r.slug, setRegions)} />
                        {tr(r.name)}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="check">
                  <input type="checkbox" name="terms" required />
                  <span>{t.prosPage.terms(commissionLabel(locale))}</span>
                </label>
                <div className="honeypot" aria-hidden="true">
                  <label>
                    Website
                    <input name="website_hp" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                {error && (
                  <p className="notice notice-error" role="alert">
                    {error}
                  </p>
                )}
                <div>
                  <button type="submit" className="btn btn-pollen" disabled={status === 'sending'}>
                    {status === 'sending' ? t.common.sending : t.prosPage.submit}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
      {/* One page per country: how a pro abroad finds YouSeed. */}
      <nav className={styles.section} aria-label={t.common.country}>
        <div className="wrap">
          <h2 className={styles.placesTitle}>{t.common.country}</h2>
          {/* A legend, like the one on a plan: the country code in its box, then the name. */}
          <ul className={styles.countries}>
            {[...COUNTRIES]
              .sort((a, b) => countryLabel(a).localeCompare(countryLabel(b), lang))
              .map((c) => (
                <li key={c.code}>
                  <Link to={c.code === 'be' ? '/pros' : `/pros/${c.code}`} aria-current={land?.code === c.code ? 'page' : undefined}>
                    <span className={styles.code} aria-hidden="true">
                      {c.code.toUpperCase()}
                    </span>
                    {countryLabel(c)}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </nav>
    </>
  )
}
