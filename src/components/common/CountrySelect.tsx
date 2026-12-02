import { COUNTRIES, type CountryCode } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'

/** The country comes first: it decides which regions are offered and how the company number is checked. */
export function CountrySelect({ value, onChange }: { value: CountryCode; onChange: (country: CountryCode) => void }) {
  const { t, tr, lang } = useI18n()
  // French, Dutch and English names are ours; in any other language the browser knows them.
  let named: Intl.DisplayNames | null = null
  try {
    named = lang === 'fr' || lang === 'nl' || lang === 'en' ? null : new Intl.DisplayNames([lang], { type: 'region' })
  } catch {
    named = null
  }
  const nameOf = (c: (typeof COUNTRIES)[number]) => named?.of(c.code.toUpperCase()) ?? tr(c.name)
  const sorted = [...COUNTRIES].sort((a, b) => nameOf(a).localeCompare(nameOf(b), lang))
  return (
    <label className="field">
      <span>{t.common.country}</span>
      <select className="input" value={value} autoComplete="country" onChange={(e) => onChange(e.target.value as CountryCode)}>
        {sorted.map((c) => (
          <option key={c.code} value={c.code}>
            {nameOf(c)}
          </option>
        ))}
      </select>
    </label>
  )
}
