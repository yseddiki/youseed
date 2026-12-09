import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { SECTORS } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'
import { inSeason } from '../../lib/season'
import { ProjectArt } from './ProjectArt'
import styles from './PopularProjects.module.css'

/**
 * Ready-made projects, the way service marketplaces open their catalogue: a picture, a budget, one button that
 * opens the form already filled (trade, service, example). The picture is the trade's photo (/photos/metiers/<trade>.jpg, the tree: /photos/projets/sapin.jpg) when it exists;
 * until then the card shows its drawn scene (ProjectArt), so a missing photo never shows a broken image.
 */
const PROJECTS = [
  { id: 'sapin', sector: 'jardin', service: 'sapin', season: true },
  { id: 'haies', sector: 'jardin', service: 'haies', season: false },
  { id: 'pac', sector: 'pompe-a-chaleur', service: 'pac-air-eau' },
  { id: 'toiture', sector: 'toiture', service: 'renovation' },
  { id: 'solaire', sector: 'panneaux-solaires', service: 'panneaux' },
  { id: 'fuite', sector: 'plomberie', service: 'fuite' },
  { id: 'demenagement', sector: 'demenagement', service: 'complet' },
] as const

type ProjectId = (typeof PROJECTS)[number]['id']

export function PopularProjects() {
  const { t, tr } = useI18n()
  const b = t.boost
  // The Christmas tree replaces the hedges in season, decided after mount like the season banner.
  const [season, setSeason] = useState(false)
  useEffect(() => setSeason(inSeason(new Date())), [])
  const shown = PROJECTS.filter((p) => !('season' in p) || p.season === season)

  return (
    <section className={styles.section} aria-labelledby="projects-title">
      <div className="wrap">
        <div className={styles.head}>
          <h2 id="projects-title">{b.projectsTitle}</h2>
          <p className="lead">{b.projectsLead}</p>
        </div>
        <ul className={styles.grid}>
          {shown.map((p) => {
            const sector = SECTORS.find((s) => s.slug === p.sector)
            if (!sector) return null
            const text = b.projects[p.id as ProjectId]
            const to = `/demande?${new URLSearchParams({ s: p.sector, sv: p.service, q: text.q }).toString()}`
            return (
              <li key={p.id} className={styles.card} data-packet={sector.packet}>
                <Link to={to} className={styles.link}>
                  <span className={styles.photo} aria-hidden="true">
                    <ProjectArt id={p.id} />
                    <span className={styles.shot} style={{ backgroundImage: `url(${p.id === 'sapin' ? '/photos/projets/sapin-s.webp' : `/photos/metiers/${p.sector}-s.webp`})` }} />
                    <span className={styles.trade}>{tr(sector.short)}</span>
                  </span>
                  <span className={styles.body}>
                    <strong className={styles.title}>{text.title}</strong>
                    <span className={styles.budget}>
                      {p.id === 'sapin' ? (
                        b.free
                      ) : (
                        <>
                          {b.budget} <b>{tr(sector.ticket)}</b>
                        </>
                      )}
                    </span>
                    <span className={styles.go}>{b.ask}</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
