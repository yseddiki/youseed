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
  /** The number to dial, '' when the base has none. */
  tel: string
  /** What to say on the phone, in the zone's language. */
  script: string
  request: { title: string; buyer: string; deadline: string; tender: boolean }
}
type Way = 'call' | 'whatsapp'

const SHOWN = 10
/** What this browser remembers of the buttons pressed: neither the phone nor WhatsApp tells us what happened next. */
const KEY = 'youseed-admin-whatsapp'

function readOpened(): Record<string, string> {
  try {
    return JSON.parse(store.get(KEY) ?? '{}') as Record<string, string>
  } catch {
    return {}
  }
}

/**
 * Who to call or write to for the requests waiting for a pro: the companies of the morning e-mail. Loaded on demand,
 * because the search for companies goes through the whole prospection base.
 */
export function ToContact(props: PanelProps) {
  const [way, setWay] = useState<Way | null>(null)
  return (
    <section className={styles.panel} aria-labelledby="dash-contact">
      <h2 id="dash-contact">Pros à contacter pour ces demandes</h2>
      {way ? (
        <Companies {...props} way={way} setWay={setWay} />
      ) : (
        <div className={styles.toolbar}>
          <button className="btn btn-ink" onClick={() => setWay('call')}>
            Appeler
          </button>
          <button className="btn btn-ghost" onClick={() => setWay('whatsapp')}>
            Écrire sur WhatsApp
          </button>
        </div>
      )}
    </section>
  )
}

function Companies({ way, setWay, ...props }: PanelProps & { way: Way; setWay: (way: Way) => void }) {
  const { data, error } = useAdmin<{ contacts: Company[] }>(props, '/admin/calls/sheet')
  const [all, setAll] = useState(false)
  const [opened, setOpened] = useState(readOpened)
  // The company just called: its text stays open, Youssef is reading it on the phone.
  const [current, setCurrent] = useState('')
  if (error) return <p className="notice notice-error">{error}</p>
  if (!data) return <p className="muted">Recherche des entreprises…</p>
  if (data.contacts.length === 0) return <p className="muted">Personne à contacter en base pour ces zones.</p>

  const writable = data.contacts.filter((c) => c.whatsapp)
  // Landlines first: a mobile can be written to instead. Without a number, only the website can give one.
  const callable = [...data.contacts.filter((c) => c.tel && !c.whatsapp), ...writable]
  const unknown = data.contacts.filter((c) => !c.tel)
  const list = way === 'call' ? [...callable, ...unknown] : writable

  // The number names the conversation or the call: the message after it changes with the tender.
  const idOf = (c: Company) => (way === 'call' ? `tel:${c.tel}` : c.whatsapp.split('?')[0])
  const next = list.find((c) => (way === 'call' ? c.tel : c.whatsapp) && !opened[idOf(c)])
  function remember(c: Company) {
    const marks = { ...readOpened(), [idOf(c)]: new Date().toISOString() }
    store.set(KEY, JSON.stringify(marks))
    setOpened(marks)
    setCurrent(idOf(c))
  }

  return (
    <>
      <div className={styles.chips} role="group" aria-label="Façon de contacter">
        <button aria-pressed={way === 'call'} onClick={() => setWay('call')}>
          Appeler <span>{callable.length}</span>
        </button>
        <button aria-pressed={way === 'whatsapp'} onClick={() => setWay('whatsapp')}>
          WhatsApp <span>{writable.length}</span>
        </button>
      </div>
      <p className="muted">
        {way === 'call'
          ? 'Les fixes d’abord, puis les mobiles. Lis le texte avant d’appeler : le bouton ouvre le téléphone sur le bon numéro.'
          : 'Le bouton ouvre WhatsApp avec le message déjà écrit : relis-le, puis envoie. Un seul message par entreprise.'}
      </p>
      {list.length === 0 && <p className="muted">Aucun mobile en base pour ces zones : passe par les appels.</p>}
      <ul className={styles.contacts}>
        {(all ? list : list.slice(0, SHOWN)).map((c, i) => {
          const usable = way === 'call' ? c.tel : c.whatsapp
          const at = usable ? opened[idOf(c)] : undefined
          return (
            <li key={`${way}-${c.company}-${c.sector}-${c.region}-${i}`}>
              <div>
                <p>
                  <strong>{c.company}</strong>
                  {c.city && ` (${c.city})`}
                  <span className="muted">
                    {' '}
                    · {c.lang.toUpperCase()}
                    {c.registered && ' · déjà inscrit'}
                    {c.outOfZone && ' · hors zone'}
                  </span>
                </p>
                <p className="muted">
                  {sectorName(c.sector)} · {regionName(c.region)}
                </p>
                <p className="muted">
                  {c.request.tender ? 'Marché public' : 'Demande de client'} : {[c.request.title, c.request.buyer, c.request.deadline && `date limite ${c.request.deadline}`].filter(Boolean).join(' · ')}
                </p>
              </div>
              <div>
                {usable ? (
                  <a
                    className={`btn ${at ? 'btn-ghost' : 'btn-ink'}`}
                    href={way === 'call' ? `tel:${c.tel}` : c.whatsapp}
                    {...(way === 'call' ? {} : { target: '_blank', rel: 'noreferrer' })}
                    aria-label={way === 'call' ? `Appeler ${c.company}, ${c.phone}` : `Écrire sur WhatsApp à ${c.company}`}
                    onClick={() => remember(c)}
                  >
                    {way === 'call' ? `Appeler ${c.phone}` : 'Écrire sur WhatsApp'}
                  </a>
                ) : /^https?:\/\//.test(c.website) ? (
                  <a className="btn btn-ghost" href={c.website} target="_blank" rel="noreferrer">
                    Chercher le numéro
                  </a>
                ) : (
                  <span className="muted">pas de numéro</span>
                )}
                {at && (
                  <span className="muted">
                    {way === 'call' ? 'appelé' : 'ouvert'} le {day(at)}
                  </span>
                )}
              </div>
              <details open={c === next || (Boolean(usable) && idOf(c) === current)}>
                <summary>{way === 'call' ? 'Texte à dire' : 'Texte du message'}</summary>
                <p lang={c.lang}>{way === 'call' ? c.script : c.text}</p>
              </details>
            </li>
          )
        })}
      </ul>
      {list.length > SHOWN && (
        <button className="btn btn-ghost btn-small" style={{ alignSelf: 'flex-start' }} onClick={() => setAll(!all)}>
          {all ? `Voir seulement les ${SHOWN} premiers` : `Voir les ${list.length - SHOWN} autres`}
        </button>
      )}
    </>
  )
}
