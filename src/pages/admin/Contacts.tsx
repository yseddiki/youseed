import { useEffect, useState, type FormEvent } from 'react'
import { COUNTRIES, REGIONS, SECTORS } from '../../data/sectors'
import styles from '../AdminPage.module.css'
import { StagePill } from './bits'
import { KIND_LABEL, STAGE_LABEL, day, sectorName, useAdmin, zoneLabel, type ContactRow, type PanelProps } from './lib'

interface Page {
  contacts: ContactRow[]
  total: number
  page: number
  pageSize: number
}

/** Everybody YouSeed talks to: prospects, pros, requesters and contacts added by hand. */
export function Contacts(props: PanelProps) {
  const [typed, setTyped] = useState('')
  const [q, setQ] = useState('')
  const [kind, setKind] = useState(props.preset.kind ?? '')
  const [stage, setStage] = useState(props.preset.stage ?? '')
  const [sector, setSector] = useState('')
  const [region, setRegion] = useState('')
  const [page, setPage] = useState(0)
  const [adding, setAdding] = useState(false)
  const { data, error, post } = useAdmin<Page>(props, '/admin/crm/contacts', { q, kind, stage, sector, region, page: String(page) })

  // Search once the typing pauses, not on every key.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQ(typed.trim())
      setPage(0)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [typed])

  const filter = (setter: (value: string) => void) => (value: string) => {
    setter(value)
    setPage(0)
  }

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim().toLowerCase()
    const res = await post('/admin/crm/contacts', { email, name: form.get('name'), company: form.get('company'), phone: form.get('phone'), kind: form.get('kind') })
    if (res) {
      setAdding(false)
      props.openContact(email)
    }
  }

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1

  return (
    <div className={styles.stack}>
      <div className={styles.toolbar}>
        <input className={`input ${styles.search}`} type="search" placeholder="Nom, entreprise, e-mail, commune…" value={typed} onChange={(e) => setTyped(e.target.value)} aria-label="Rechercher un contact" />
        <select className="input" value={kind} onChange={(e) => filter(setKind)(e.target.value)} aria-label="Type">
          <option value="">Tous les types</option>
          {Object.entries(KIND_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select className="input" value={stage} onChange={(e) => filter(setStage)(e.target.value)} aria-label="Étape">
          <option value="">Toutes les étapes</option>
          {Object.entries(STAGE_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select className="input" value={sector} onChange={(e) => filter(setSector)(e.target.value)} aria-label="Secteur">
          <option value="">Tous les secteurs</option>
          {SECTORS.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.short.fr}
            </option>
          ))}
        </select>
        <select className="input" value={region} onChange={(e) => filter(setRegion)(e.target.value)} aria-label="Province">
          <option value="">Toutes les régions</option>
          {COUNTRIES.map((c) => (
            <optgroup key={c.code} label={c.name.fr}>
              {REGIONS.filter((r) => r.country === c.code).map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.name.fr}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <button className="btn btn-ink btn-small" onClick={() => setAdding((v) => !v)}>
          {adding ? 'Annuler' : 'Nouveau contact'}
        </button>
      </div>

      {adding && (
        <form className={styles.box} onSubmit={add}>
          <h3>Ajouter un contact rencontré ou recommandé</h3>
          <p className="muted">Il n’entre pas dans la prospection automatique : tu lui écris toi-même depuis sa fiche.</p>
          <div className={styles.inline}>
            <input name="email" type="email" className="input" placeholder="E-mail" required maxLength={254} />
            <input name="name" className="input" placeholder="Nom" maxLength={120} />
            <input name="company" className="input" placeholder="Entreprise" maxLength={160} />
            <input name="phone" type="tel" className="input" placeholder="Téléphone" maxLength={25} />
            <select name="kind" className="input" defaultValue="pro" aria-label="Type">
              <option value="pro">Pro</option>
              <option value="client">Client pro</option>
              <option value="other">Autre</option>
            </select>
            <button className="btn btn-ink btn-small">Ajouter</button>
          </div>
        </form>
      )}

      {error && <p className="notice notice-error">{error}</p>}
      {!data && !error && <p className="muted">Chargement…</p>}
      {data && (
        <>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Contact</th>
                <th>Type</th>
                <th>Étape</th>
                <th>Secteur et zone</th>
                <th>Dernière activité</th>
              </tr>
            </thead>
            <tbody>
              {data.contacts.map((c) => (
                <tr key={c.email} className={styles.rowLink} onClick={() => props.openContact(c.email)}>
                  <td>
                    <button className={styles.linkButton} onClick={() => props.openContact(c.email)}>
                      {c.company || c.name || c.email}
                    </button>
                    <br />
                    <span className="muted">{[c.company && c.name, c.email].filter(Boolean).join(' — ')}</span>
                  </td>
                  <td>{KIND_LABEL[c.kind] ?? c.kind}</td>
                  <td>
                    <StagePill stage={c.stage} />
                  </td>
                  <td>
                    {c.sectors.map(sectorName).join(', ') || '—'}
                    <br />
                    <span className="muted">{zoneLabel(c.regions)}</span>
                  </td>
                  <td>{day(c.at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.contacts.length === 0 && <p className="muted">Aucun contact ne correspond.</p>}
          <div className={styles.pager}>
            <span className="muted">
              {data.total} contact{data.total > 1 ? 's' : ''}
            </span>
            {pages > 1 && (
              <div className={styles.inline}>
                <button className="btn btn-ghost btn-small" disabled={page === 0} onClick={() => setPage(page - 1)}>
                  Précédent
                </button>
                <span className="muted">
                  Page {page + 1} sur {pages}
                </span>
                <button className="btn btn-ghost btn-small" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>
                  Suivant
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
