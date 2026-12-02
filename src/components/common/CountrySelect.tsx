import { COUNTRIES, type CountryCode } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'

/** The country comes first: it decides which regions are offered and how the company number is checked. */
export function CountrySelect({ value, onChange }: { value: CountryCode; onChange: (country: CountryCode) => void }) {
  const { t, tr, locale } = useI18n()
  const sorted = [...COUNTRIES].sort((a, b) => tr(a.name).localeCompare(tr(b.name), locale))
  return (
    <label className="field">
      <span>{t.common.country}</span>
      <select className="input" value={value} autoComplete="country" onChange={(e) => onChange(e.target.value as CountryCode)}>
        {sorted.map((c) => (
          <option key={c.code} value={c.code}>
            {tr(c.name)}
          </option>
        ))}
      </select>
    </label>
  )
}
