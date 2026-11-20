import { useState, type FormEvent } from 'react'
import styles from '../AdminPage.module.css'
import { author, day, useAdmin, type PanelProps, type Task } from './lib'

/** Everything that waits for a human: created by Youssef, by the contact form or by the reply agent. */
export function Tasks(props: PanelProps) {
  const [status, setStatus] = useState<'open' | 'done'>('open')
  const { data, error, post } = useAdmin<{ tasks: Task[] }>(props, '/admin/crm/tasks', { status })
  const [now] = useState(() => Date.now())

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const due = String(values.get('dueAt') ?? '')
    if (await post('/admin/crm/tasks', { title: values.get('title'), dueAt: due ? new Date(`${due}T09:00`).toISOString() : undefined })) form.reset()
  }

  return (
    <div className={styles.stack}>
      <div className={styles.toolbar}>
        <div className={styles.segmented} role="group" aria-label="Tâches">
          <button aria-pressed={status === 'open'} onClick={() => setStatus('open')}>
            À faire
          </button>
          <button aria-pressed={status === 'done'} onClick={() => setStatus('done')}>
            Terminées
          </button>
        </div>
      </div>
      {status === 'open' && (
        <form className={styles.toolbar} onSubmit={add}>
          <input name="title" className={`input ${styles.search}`} required maxLength={200} placeholder="Nouvelle tâche…" aria-label="Nouvelle tâche" />
          <input name="dueAt" type="date" className="input" aria-label="Échéance" />
          <button className="btn btn-ink btn-small">Ajouter</button>
        </form>
      )}
      {error && <p className="notice notice-error">{error}</p>}
      {data?.tasks.length === 0 && <p className="muted">{status === 'open' ? 'Rien à faire : tout est traité.' : 'Aucune tâche terminée.'}</p>}
      <div>
        {(data?.tasks ?? []).map((t) => (
          <div key={t.id} className={styles.taskLine} data-late={!t.doneAt && new Date(t.dueAt).getTime() < now}>
            <input type="checkbox" checked={Boolean(t.doneAt)} aria-label={t.doneAt ? 'Rouvrir' : 'Terminer'} onChange={() => post('/admin/crm/tasks/done', { id: t.id, done: !t.doneAt })} />
            <span>
              {t.title}
              {t.email && (
                <>
                  <br />
                  <button className={styles.linkButton} onClick={() => props.openContact(t.email)}>
                    {t.label || t.email}
                  </button>
                </>
              )}{' '}
              <span className="muted">· {author(t.by)}</span>
            </span>
            <time dateTime={t.dueAt}>{day(t.dueAt)}</time>
          </div>
        ))}
      </div>
    </div>
  )
}
