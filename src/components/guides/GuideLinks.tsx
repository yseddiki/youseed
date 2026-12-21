import { Link } from 'react-router-dom'
import type { Translatable } from '../../i18n/types'
import { useI18n } from '../../i18n/useI18n'
import styles from './GuideLinks.module.css'

interface GuideLinksProps {
  guides: readonly { slug: string; title: Translatable }[]
  /** Pages of another kind listed with them (the urgent problems of the hub). */
  extra?: readonly { to: string; label: string }[]
}

/** Guides as a plan's index: one question per line, the whole line is the link. */
export function GuideLinks({ guides, extra = [] }: GuideLinksProps) {
  const { tr } = useI18n()
  const lines = [...extra, ...guides.map((g) => ({ to: `/guides/${g.slug}`, label: tr(g.title) }))]
  return (
    <ul className={styles.list}>
      {lines.map((line) => (
        <li key={line.to}>
          <Link to={line.to}>{line.label}</Link>
        </li>
      ))}
    </ul>
  )
}
