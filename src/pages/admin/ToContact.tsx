import { useState } from 'react'
import { store } from '../../lib/api'
import styles from '../AdminPage.module.css'
import { day, regionName, sectorName, useAdmin, type PanelProps } from './lib'

interface Company {
  company: string
  city: string
  phone: string
  website: string
  registered: boolean
  outOfZone: boolean
  sector: string
  region: string
  lang: 'fr' | 'nl'
  /** The wa.me link with the message written; '' for a landline. */
  whatsapp: string
  text: string
}

const SHOWN = 10
/** What this browser remembers of the conversations opened: WhatsApp never tells us whether the message left. */
const KEY = 'youseed-admin-whatsapp'

function readOpened(): Record<string, string> {
  try {
    return JSON.parse(store.get(KEY) ?? '{}') as Record<string, string>
  } catch {
    return {}
  }
}

/**
 * Who to write to for the requests waiting for a pro: the companies of the morning e-mail, with the same WhatsApp
 * button. Loaded on demand, because the search for companies goes through the whole prospection base.
 */
export function ToContact(props: PanelProps) {
  const [open, setOpen] = useState(false)
  return (
    <section className={styles.panel} aria-labelledby="dash-contact">
      <h2 id="dash-contact">Pros à contacter pour ces demandes</h2>
      {open ? (
        <Companies {...props} />
      ) : (
        <button className="btn btn-ink btn-small" style={{ alignSelf: 'flex-start' }} onClick={() => setOpen(true)}>
          Voir qui contacter
        </button>
      )}
    </section>
  )
}

function Companies(props: PanelProps) {
  const { data, error } = useAdmin<{ contacts: Company[] }>(props, '/admin/calls/sheet')
  const [all, setAll] = useState(false)
  const [opened, setOpened] = useState(readOpened)
  if (error) return <p className="notice notice-error">{error}</p>
  if (!data) return <p className="muted">Recherche des entreprises…</p>
  if (data.contacts.length === 0) return <p className="muted">Personne à contacter en base pour ces zones.</p>

  // The start of the link (its number) names the conversation: the text after them changes with the tender.
  const idOf = (c: Company) => c.whatsapp.split('?')[0]
  function remember(c: Company) {
    const next = { ...readOpened(), [idOf(c)]: new Date().toISOString() }
    store.set(KEY, JSON.stringify(next))
    setOpened(next)
  }

  return (
    <>
      <p className="muted">
        Tous pays et tous secteurs, comme dans l’e-mail du matin. Le bouton ouvre WhatsApp avec le message déjà écrit : relis-le, puis envoie. Un seul message par entreprise.
      </p>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Entreprise</th>
            <th>Pour</th>
            <th>Langue</th>
            <th>Contacter</th>
          </tr>
        </thead>
        <tbody>
          {(all ? data.contacts : data.contacts.slice(0, SHOWN)).map((c, i) => {
            const at = c.whatsapp ? opened[idOf(c)] : undefined
            return (
              <tr key={i}>
                <td className={styles.cardTitle}>
                  <strong>{c.company}</strong>
                  {c.city && ` (${c.city})`}
                  {c.registered && <span className="muted"> · déjà inscrit</span>}
                  {c.outOfZone && <span className="muted"> · hors zone</span>}
                </td>
                <td>
                  {sectorName(c.sector)} · {regionName(c.region)}
                </td>
                <td>{c.lang.toUpperCase()}</td>
                <td>
                  {c.whatsapp ? (
                    <>
                      <a className={`btn btn-small ${at ? 'btn-ghost' : 'btn-ink'}`} href={c.whatsapp} target="_blank" rel="noreferrer" title={c.text} aria-label={`Écrire sur WhatsApp à ${c.company}`} onClick={() => remember(c)}>
                        Écrire sur WhatsApp
                      </a>
                      {at && <span className="muted"> ouvert le {day(at)}</span>}
                    </>
                  ) : c.phone ? (
                    <a href={`tel:${c.phone.replace(/[^+\d]/g, '')}`}>{c.phone}</a>
                  ) : /^https?:\/\//.test(c.website) ? (
                    <a href={c.website} target="_blank" rel="noreferrer">
                      Voir le site
                    </a>
                  ) : (
                    <span className="muted">pas de numéro</span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {data.contacts.length > SHOWN && (
        <button className="btn btn-ghost btn-small" style={{ alignSelf: 'flex-start' }} onClick={() => setAll(!all)}>
          {all ? `Voir seulement les ${SHOWN} premiers` : `Voir les ${data.contacts.length - SHOWN} remplaçants`}
        </button>
      )}
    </>
  )
}
