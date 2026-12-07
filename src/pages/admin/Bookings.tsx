import { useState, type FormEvent } from 'react'
import styles from '../AdminPage.module.css'
import { useAdmin, type PanelProps } from './lib'

// Internal tool: French only.

interface Booking {
  id: string
  start: string
  name: string
  email: string
  phone: string
  organisation: string
  topic: string
  note: string
  locale: string
  status: string
  cancelledBy: string
  createdAt: string
}

interface Data {
  bookings: Booking[]
  days: { closed: string[]; open: string[] }
  link: string
  minutes: number
}

const WHEN = new Intl.DateTimeFormat('fr-BE', { timeZone: 'Europe/Brussels', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const DAY = new Intl.DateTimeFormat('fr-BE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** Calls booked on /appel (12:00–14:00, Brussels time), and the days opened or closed by hand. */
export function Bookings(props: PanelProps) {
  const [past, setPast] = useState(false)
  const { data, error, post } = useAdmin<Data>(props, '/admin/bookings', past ? { past: '1' } : {})
  const [copied, setCopied] = useState(false)

  async function cancel(b: Booking) {
    const message = window.prompt(`Annuler l’appel avec ${b.name} ? Un e-mail le prévient et l’invite à choisir un autre créneau.\n\nMot ajouté à l’e-mail (facultatif) :`, '')
    if (message === null) return
    await post('/admin/bookings/cancel', { id: b.id, message })
  }

  async function addDay(event: FormEvent<HTMLFormElement>, list: 'closed' | 'open') {
    event.preventDefault()
    if (!data) return
    const formEl = event.currentTarget
    const value = String(new FormData(formEl).get('day') ?? '')
    if (!value) return
    const days = { ...data.days, [list]: [...data.days[list], value] }
    if (await post('/admin/bookings/days', days)) formEl.reset()
  }

  function removeDay(list: 'closed' | 'open', value: string) {
    if (!data) return
    post('/admin/bookings/days', { ...data.days, [list]: data.days[list].filter((d) => d !== value) })
  }

  async function copy() {
    if (!data) return
    try {
      await navigator.clipboard.writeText(data.link)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className={styles.stack}>
      <p className="muted">
        Créneaux de {data?.minutes ?? 20} min entre 12 h et 14 h (Bruxelles), en semaine, jours fériés belges exclus. Lien à envoyer :{' '}
        {data && (
          <>
            <a href={data.link} target="_blank" rel="noreferrer">
              {data.link}
            </a>{' '}
            <button className={styles.linkButton} onClick={copy}>
              {copied ? 'copié' : 'copier'}
            </button>
          </>
        )}
      </p>
      <div className={styles.toolbar}>
        <div className={styles.segmented} role="group" aria-label="Appels">
          <button aria-pressed={!past} onClick={() => setPast(false)}>
            À venir
          </button>
          <button aria-pressed={past} onClick={() => setPast(true)}>
            Passés
          </button>
        </div>
      </div>
      {error && <p className="notice notice-error">{error}</p>}
      {data?.bookings.length === 0 && <p className="muted">{past ? 'Aucun appel passé.' : 'Aucun appel réservé.'}</p>}
      {data && data.bookings.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Quand</th>
              <th>Qui</th>
              <th>Téléphone</th>
              <th>Sujet</th>
              <th>Message</th>
              <th>État</th>
            </tr>
          </thead>
          <tbody>
            {data.bookings.map((b) => (
              <tr key={b.id}>
                <td>{WHEN.format(new Date(b.start))}</td>
                <td>
                  <button className={styles.linkButton} onClick={() => props.openContact(b.email)}>
                    {b.name}
                  </button>
                  {b.organisation && <span className="muted"> · {b.organisation}</span>}
                  <br />
                  <span className="muted">{b.email}</span>
                </td>
                <td>
                  <a href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>{b.phone}</a>
                </td>
                <td>{b.topic}</td>
                <td>{b.note}</td>
                <td>
                  {b.status === 'booked' ? (
                    <>
                      Réservé {b.locale !== 'fr' && <span className="muted">({b.locale.toUpperCase()})</span>}
                      {!past && (
                        <>
                          <br />
                          <button className={styles.linkButton} onClick={() => cancel(b)}>
                            Annuler
                          </button>
                        </>
                      )}
                    </>
                  ) : (
                    `Annulé${b.cancelledBy === 'contact' ? ' par le contact' : b.cancelledBy === 'admin' ? ' par toi' : ''}`
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {data && (
        <>
          <h2>Jours fermés</h2>
          <p className="muted">Un jour de semaine sans appel (congé, rendez-vous).</p>
          <DayList list={data.days.closed} onRemove={(d) => removeDay('closed', d)} />
          <form className={styles.toolbar} onSubmit={(e) => addDay(e, 'closed')}>
            <input name="day" type="date" className="input" required aria-label="Jour à fermer" />
            <button className="btn btn-ink btn-small">Fermer ce jour</button>
          </form>
          <h2>Jours ouverts en plus</h2>
          <p className="muted">Un samedi, un dimanche ou un jour férié où tu acceptes des appels (12 h – 14 h).</p>
          <DayList list={data.days.open} onRemove={(d) => removeDay('open', d)} />
          <form className={styles.toolbar} onSubmit={(e) => addDay(e, 'open')}>
            <input name="day" type="date" className="input" required aria-label="Jour à ouvrir" />
            <button className="btn btn-ink btn-small">Ouvrir ce jour</button>
          </form>
        </>
      )}
    </div>
  )
}

function DayList({ list, onRemove }: { list: string[]; onRemove: (day: string) => void }) {
  if (!list.length) return <p className="muted">Aucun.</p>
  return (
    <ul>
      {list.map((d) => (
        <li key={d}>
          {DAY.format(new Date(`${d}T12:00:00Z`))}{' '}
          <button className={styles.linkButton} onClick={() => onRemove(d)}>
            retirer
          </button>
        </li>
      ))}
    </ul>
  )
}
