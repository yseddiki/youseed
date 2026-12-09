import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { apiGet, store } from '../lib/api'
import { ContactDrawer } from './admin/ContactDrawer'
import { Bookings } from './admin/Bookings'
import { Contacts } from './admin/Contacts'
import { Dashboard } from './admin/Dashboard'
import { Deals } from './admin/Deals'
import { Emails } from './admin/Emails'
import { Growers, Plants } from './admin/Garden'
import { Disputes, Partners, Prospects, Requests } from './admin/Operations'
import { Pipeline } from './admin/Pipeline'
import { Settings } from './admin/Settings'
import { Tasks } from './admin/Tasks'
import { NAV, useAdmin, type PanelProps, type View } from './admin/lib'
import styles from './AdminPage.module.css'

// Internal tool: French only, not translated. The CRM views live in ./admin.

const KEY = 'youseed-admin'

const VIEWS: Record<View, (props: PanelProps) => React.JSX.Element> = {
  dashboard: Dashboard,
  pipeline: Pipeline,
  contacts: Contacts,
  deals: Deals,
  tasks: Tasks,
  bookings: Bookings,
  emails: Emails,
  plants: Plants,
  growers: Growers,
  requests: Requests,
  partners: Partners,
  prospects: Prospects,
  disputes: Disputes,
  settings: Settings,
}

export function AdminPage() {
  const [key, setKey] = useState<string | null>(() => store.get(KEY))

  useEffect(() => {
    document.title = 'Pilotage — YouSeed'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  const logout = useCallback(() => {
    store.set(KEY, null)
    setKey(null)
  }, [])

  if (!key) return <AdminLogin onKey={(k) => (store.set(KEY, k), setKey(k))} />
  return <Workspace adminKey={key} logout={logout} />
}

function Workspace({ adminKey, logout }: { adminKey: string; logout: () => void }) {
  // `n` remounts the view when the same one is reopened with other filters.
  const [view, setView] = useState<{ id: View; preset: Record<string, string>; n: number }>({ id: 'dashboard', preset: {}, n: 0 })
  const [contact, setContact] = useState<string | null>(null)
  const [refresh, setRefresh] = useState(0)

  const go = useCallback((id: View, preset: Record<string, string> = {}) => setView((v) => ({ id, preset, n: v.n + 1 })), [])
  const openContact = useCallback((email: string) => setContact(email), [])
  const closeContact = useCallback(() => setContact(null), [])
  const changed = useCallback(() => setRefresh((r) => r + 1), [])

  const summary = useAdmin<{ summary: { tasksDue: number; drafts: number } }>({ adminKey, onExpired: logout, refresh: refresh + view.n }, '/admin/crm/summary')
  const badges: Partial<Record<View, number>> = { tasks: summary.data?.summary.tasksDue, emails: summary.data?.summary.drafts }

  // On a phone the tables read as cards: each cell carries the title of its column.
  const main = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = main.current
    if (!root) return
    let frame = 0
    const label = () => {
      frame = 0
      for (const table of root.querySelectorAll('table')) {
        const heads = [...table.querySelectorAll('thead th')].map((th) => th.textContent?.trim() || th.getAttribute('aria-label') || (th.getAttribute('title') ?? '').split(' : ')[0])
        for (const row of table.querySelectorAll('tbody tr')) {
          ;[...row.children].forEach((cell, i) => {
            const text = heads[i] ?? ''
            if (cell.getAttribute('data-label') !== text) cell.setAttribute('data-label', text)
          })
        }
      }
    }
    const observer = new MutationObserver(() => {
      if (!frame) frame = requestAnimationFrame(label)
    })
    observer.observe(root, { childList: true, subtree: true })
    label()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  // The tab bar scrolls sideways on a phone: keep the open tab in sight.
  useEffect(() => {
    document.querySelector<HTMLElement>('nav[aria-label="Pilotage"] [aria-current="page"]')?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [view.id])

  const Panel = VIEWS[view.id]
  const title = NAV.flatMap((group) => group.items).find(([id]) => id === view.id)?.[1] ?? ''

  return (
    <div className={styles.ground}>
    <div className={styles.shell}>
      <nav className={styles.nav} aria-label="Pilotage">
        {NAV.map((group) => (
          <div key={group.title} className={styles.navGroup}>
            <span className={styles.navTitle}>{group.title}</span>
            {group.items.map(([id, label]) => (
              <button key={id} className={styles.navItem} aria-current={view.id === id ? 'page' : undefined} onClick={() => go(id)}>
                {label}
                {badges[id] ? <span className={styles.badge}>{badges[id]}</span> : null}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className={styles.main} ref={main}>
        <div className={styles.head}>
          <h1>{title}</h1>
          <button className="btn btn-ghost btn-small" onClick={logout}>
            Se déconnecter
          </button>
        </div>
        <Panel key={`${view.id}-${view.n}`} adminKey={adminKey} onExpired={logout} openContact={openContact} go={go} preset={view.preset} refresh={refresh} />
      </div>

      {contact && <ContactDrawer key={contact} email={contact} adminKey={adminKey} onExpired={logout} onClose={closeContact} onChanged={changed} />}
    </div>
    </div>
  )
}

function AdminLogin({ onKey }: { onKey: (key: string) => void }) {
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const key = String(new FormData(event.currentTarget).get('key') ?? '').trim()
    try {
      await apiGet('/admin/overview', undefined, key)
      onKey(key)
    } catch {
      setError('Clé refusée.')
    }
  }
  return (
    <div className={`wrap ${styles.page}`}>
      <form className={styles.login} onSubmit={submit}>
        <h1>Pilotage</h1>
        <label className="field">
          <span>Clé d’administration (ADMIN_KEY)</span>
          <input name="key" type="password" className="input" required autoComplete="current-password" />
        </label>
        {error && <p className="notice notice-error">{error}</p>}
        <button className="btn btn-ink">Entrer</button>
      </form>
    </div>
  )
}
