import { useEffect, useState } from 'react'
import styles from '../AdminPage.module.css'
import { EmailPill } from './bits'
import { EMAIL_CATEGORY, HELD_LABEL, author, date, useAdmin, type EmailRow, type PanelProps } from './lib'

const FILTERS: [string, string][] = [
  ['draft', 'À valider'],
  ['sent', 'Envoyés'],
  ['problem', 'Problèmes'],
  ['', 'Tous'],
]

/**
 * The journal of every e-mail that left the account — service e-mails,
 * prospection, reminders, personal replies — and the drafts agents prepared.
 */
export function Emails(props: PanelProps) {
  const [status, setStatus] = useState(props.preset.status ?? '')
  const [typed, setTyped] = useState('')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const { data, error, post } = useAdmin<{ emails: EmailRow[] }>(props, '/admin/crm/emails', { status, q })

  useEffect(() => {
    const timer = window.setTimeout(() => setQ(typed.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [typed])

  return (
    <div className={styles.stack}>
      <div className={styles.toolbar}>
        <div className={styles.segmented} role="group" aria-label="Filtre">
          {FILTERS.map(([value, label]) => (
            <button key={value} aria-pressed={status === value} onClick={() => setStatus(value)}>
              {label}
            </button>
          ))}
        </div>
        <input className={`input ${styles.search}`} type="search" placeholder="Destinataire ou objet…" value={typed} onChange={(e) => setTyped(e.target.value)} aria-label="Rechercher un e-mail" />
      </div>
      {status === 'draft' && <p className="muted">Les e-mails préparés par un agent attendent ici : relis, corrige si besoin, puis envoie. Ils partent de ton adresse.</p>}
      {error && <p className="notice notice-error">{error}</p>}
      {data?.emails.length === 0 && <p className="muted">{status === 'draft' ? 'Aucun e-mail à valider.' : 'Aucun e-mail.'}</p>}
      {data && data.emails.length > 0 && (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Destinataire</th>
              <th>Objet</th>
              <th>Type</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {data.emails.map((e) => (
              <EmailLine key={e.id} mail={e} open={open === e.id} toggle={() => setOpen(open === e.id ? null : e.id)} post={post} openContact={props.openContact} />
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

interface LineProps {
  mail: EmailRow
  open: boolean
  toggle: () => void
  post: (path: string, body: object) => Promise<Record<string, unknown> | null>
  openContact: (email: string) => void
}

function EmailLine({ mail, open, toggle, post, openContact }: LineProps) {
  const editable = mail.category === 'personal' && (mail.status === 'draft' || mail.status === 'failed')
  const [subject, setSubject] = useState(mail.subject)
  const [body, setBody] = useState(mail.body)
  const [busy, setBusy] = useState(false)

  async function run(path: string, payload: object) {
    setBusy(true)
    await post(path, payload)
    setBusy(false)
  }

  return (
    <>
      <tr>
        <td>{date(mail.sentAt ?? mail.createdAt)}</td>
        <td>
          <button className={styles.linkButton} onClick={() => openContact(mail.to)}>
            {mail.to}
          </button>
        </td>
        <td>
          {mail.body || editable ? (
            <button className={styles.linkButton} aria-expanded={open} onClick={toggle}>
              {mail.subject}
            </button>
          ) : (
            mail.subject
          )}
          <br />
          <span className="muted">
            {author(mail.by)}
            {mail.held && ` · ${HELD_LABEL[mail.held] ?? mail.held}`}
            {mail.error && ` · ${mail.error}`}
          </span>
        </td>
        <td>{EMAIL_CATEGORY[mail.category] ?? mail.category}</td>
        <td>
          <EmailPill status={mail.status} />
          {mail.openedAt && <span className="muted"> · ouvert</span>}
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={5}>
            {editable ? (
              <div className={styles.box}>
                <input className="input" value={subject} maxLength={150} onChange={(e) => setSubject(e.target.value)} aria-label="Objet" />
                <textarea className={`input ${styles.letter}`} value={body} maxLength={8000} onChange={(e) => setBody(e.target.value)} aria-label="Message" />
                <div className={styles.inline}>
                  <button className="btn btn-ink btn-small" disabled={busy || !subject.trim() || !body.trim()} onClick={() => run('/admin/crm/emails/send', { id: mail.id, subject, body })}>
                    {mail.status === 'failed' ? 'Réessayer l’envoi' : `Envoyer à ${mail.to}`}
                  </button>
                  <button className="btn btn-ghost btn-small" disabled={busy} onClick={() => window.confirm('Supprimer ce brouillon ?') && run('/admin/crm/emails/discard', { id: mail.id })}>
                    Supprimer
                  </button>
                </div>
              </div>
            ) : (
              <p className={styles.eventBody}>{mail.body}</p>
            )}
          </td>
        </tr>
      )}
    </>
  )
}
