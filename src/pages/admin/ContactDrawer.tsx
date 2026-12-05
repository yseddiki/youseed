import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { euros } from '../../data/sectors'
import styles from '../AdminPage.module.css'
import { EmailPill, StagePill } from './bits'
import { CallSheet } from './CallSheet'
import { EMAIL_BLOCKED, EMAIL_CATEGORY, KIND_LABEL, PARTNER_STATUS, PROSPECT_STATUS, author, date, day, regionName, sectorName, useAdmin, zoneLabel, type Task } from './lib'

interface TimelineEvent {
  at: string
  type: string
  title: string
  detail: string
  id?: string
  status?: string
  category?: string
  by?: string
  to?: string
}

interface ContactRecord {
  contact: {
    email: string
    company: string
    name: string
    phone: string
    website: string
    city: string
    kind: string
    stage: string
    sectors: string[]
    regions: string[]
    suppressed: boolean
    emailBlocked: string
    manual: boolean
    ownDomain: boolean
    country?: string
    aliases?: string[]
  }
  prospect: { email: string; status: string; step: number; audience: string; segment: string; source: string; lastSentAt: string | null; nextSendAt: string | null } | null
  partner: { email: string; status: string; paused: boolean; vat: string; balanceCents: number; freeLeads: number; leadsReceived: number; commissionDueCents: number; paidCents: number; createdAt: string } | null
  requests: { id: string; title: string; sector: string; region: string; status: string; matchedCount: number; createdAt: string }[]
  tasks: Task[]
  timeline: TimelineEvent[]
}

interface Props {
  email: string
  adminKey: string
  onExpired: () => void
  onClose: () => void
  /** Something was saved: the lists behind the drawer should reload. */
  onChanged: () => void
}

const SIGNATURE = 'Bonjour,\n\n\n\nYoussef Seddiki\nYouSeed'

/** The contact's record: who it is, what happened, and the three things to do next (note, task, e-mail). */
export function ContactDrawer({ email, adminKey, onExpired, onClose, onChanged }: Props) {
  const { data, error, post } = useAdmin<ContactRecord>({ adminKey, onExpired }, '/admin/crm/contact', { email })
  const [mode, setMode] = useState<'note' | 'task' | 'email'>('note')
  const [busy, setBusy] = useState(false)
  const [flash, setFlash] = useState('')
  const [now] = useState(() => Date.now())
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeButton.current?.focus()
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose])

  /** Posts, reloads the record and tells the lists behind to reload. */
  async function act(path: string, body: object, done = '') {
    setBusy(true)
    setFlash('')
    const res = await post(path, body)
    setBusy(false)
    if (res) {
      setFlash(done)
      onChanged()
    }
    return res
  }

  async function addNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    if (await act('/admin/crm/notes', { email, kind: values.get('kind'), text: values.get('text') }, 'Note ajoutée.')) form.reset()
  }

  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const due = String(values.get('dueAt') ?? '')
    const label = data ? data.contact.company || data.contact.name : ''
    if (await act('/admin/crm/tasks', { email, label, title: values.get('title'), dueAt: due ? new Date(`${due}T09:00`).toISOString() : undefined }, 'Tâche créée.')) form.reset()
  }

  async function writeEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const send = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'send'
    if (await act('/admin/crm/emails', { to: email, subject: values.get('subject'), body: values.get('body'), send }, send ? 'E-mail envoyé.' : 'Brouillon enregistré.')) form.reset()
  }

  const c = data?.contact
  const prospect = data?.prospect
  const partner = data?.partner
  const openTasks = (data?.tasks ?? []).filter((t) => !t.doneAt)
  const site = c?.website ? (/^https?:\/\//i.test(c.website) ? c.website : `https://${c.website}`) : ''

  return (
    <div className={styles.backdrop} onClick={(event: MouseEvent) => event.target === event.currentTarget && onClose()}>
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-label={`Fiche de ${c?.company || c?.name || email}`}>
        <div className={styles.drawerHead}>
          <div>
            <h2>{c ? c.company || c.name || c.email : email}</h2>
            {c && (
              <div className={styles.drawerMeta}>
                <StagePill stage={c.stage} />
                <span>{KIND_LABEL[c.kind] ?? c.kind}</span>
                {c.company && c.name && <span>· {c.name}</span>}
                {c.suppressed && (
                  <span className={styles.pill} data-tone="danger">
                    Liste d’opposition
                  </span>
                )}
              </div>
            )}
          </div>
          <button ref={closeButton} className="btn btn-ghost btn-small" onClick={onClose}>
            Fermer
          </button>
        </div>

        {error && <p className="notice notice-error">{error}</p>}
        {flash && (
          <p className="notice notice-ok" role="status">
            {flash}
          </p>
        )}
        {!data && !error && <p className="muted">Chargement…</p>}

        {c && data && (
          <>
            <CallSheet data={data} />

            <dl className={styles.facts}>
              <dt>E-mail</dt>
              <dd>
                <a href={`mailto:${c.email}`}>{c.email}</a>
              </dd>
              {c.phone && (
                <>
                  <dt>Téléphone</dt>
                  <dd>
                    <a href={`tel:${c.phone.replace(/[^+\d]/g, '')}`}>{c.phone}</a>
                  </dd>
                </>
              )}
              {site && (
                <>
                  <dt>Site</dt>
                  <dd>
                    <a href={site} target="_blank" rel="noreferrer">
                      {c.website}
                    </a>
                  </dd>
                </>
              )}
              {c.city && (
                <>
                  <dt>Commune</dt>
                  <dd>{c.city}</dd>
                </>
              )}
              {c.sectors.length > 0 && (
                <>
                  <dt>Secteurs</dt>
                  <dd>{c.sectors.map(sectorName).join(', ')}</dd>
                </>
              )}
              {c.regions.length > 0 && (
                <>
                  <dt>Zone</dt>
                  <dd>{zoneLabel(c.regions)}</dd>
                </>
              )}
              {partner && (
                <>
                  <dt>Compte pro</dt>
                  <dd>
                    {partner.paused ? 'en pause' : (PARTNER_STATUS[partner.status] ?? partner.status)} — {partner.vat}
                  </dd>
                  <dt>Solde</dt>
                  <dd>
                    {euros(partner.balanceCents, 'fr')}
                    {partner.freeLeads > 0 && ` + ${partner.freeLeads} offert${partner.freeLeads > 1 ? 's' : ''}`}
                  </dd>
                  <dt>Contacts reçus</dt>
                  <dd>{partner.leadsReceived}</dd>
                  <dt>Encaissé</dt>
                  <dd>{euros(partner.paidCents, 'fr')}</dd>
                  {partner.commissionDueCents > 0 && (
                    <>
                      <dt>Commission due</dt>
                      <dd>{euros(partner.commissionDueCents, 'fr')}</dd>
                    </>
                  )}
                </>
              )}
              {prospect && (
                <>
                  <dt>Prospection</dt>
                  <dd>
                    {prospect.audience === 'client' ? `Client (${prospect.segment})` : 'Pro'} — {PROSPECT_STATUS[prospect.status] ?? prospect.status}
                    {prospect.email !== c.email && ` — ${prospect.email}`}
                  </dd>
                  {prospect.nextSendAt && (
                    <>
                      <dt>Prochain e-mail</dt>
                      <dd>
                        {date(prospect.nextSendAt)} ({prospect.step === 0 ? 'premier message' : 'relance'})
                      </dd>
                    </>
                  )}
                </>
              )}
            </dl>

            {(c.manual || !c.suppressed) && (
              <div className={styles.inline}>
                {c.manual && (
                  <select className="input" value={c.stage} disabled={busy} aria-label="Étape" onChange={(e) => act('/admin/crm/contacts', { email, stage: e.target.value }, 'Étape mise à jour.')}>
                    <option value="new">À contacter</option>
                    <option value="contacted">Contacté</option>
                    <option value="replied">A répondu</option>
                    <option value="lost">Perdu</option>
                  </select>
                )}
                {!c.suppressed && (
                  <button
                    className="btn btn-ghost btn-small"
                    disabled={busy}
                    onClick={() =>
                      window.confirm('Il a refusé ? Plus aucun e-mail ne partira vers ce contact (liste d’opposition) et il passe en « Perdu ». C’est définitif.') &&
                      act('/admin/suppressions', { email: prospect?.email ?? c.email, wholeDomain: c.ownDomain, reason: 'A refusé (appel ou réponse)' }, 'Retiré : plus aucun e-mail, contact en « Perdu ».')
                    }
                  >
                    A refusé — retirer
                  </button>
                )}
              </div>
            )}

            {c.aliases && c.aliases.length > 0 && <p className="muted">Aussi sous : {c.aliases.join(', ')}</p>}
            <details className={styles.mergeBox}>
              <summary>Même entreprise qu’un autre contact ?</summary>
              <form
                className={styles.inline}
                onSubmit={async (event) => {
                  event.preventDefault()
                  const into = String(new FormData(event.currentTarget).get('into') ?? '').trim().toLowerCase()
                  if (!into) return
                  if (await act('/admin/crm/merge', { from: c.email, into }, `Rattaché à ${into}.`)) onClose()
                }}
              >
                <input name="into" type="email" className="input" required placeholder="e-mail du contact à garder" aria-label="E-mail du contact à garder" />
                <button className="btn btn-ghost btn-small" disabled={busy}>
                  Rattacher
                </button>
              </form>
              <p className="muted">Cette fiche disparaît des listes ; ses notes, tâches et e-mails passent sur l’autre.</p>
            </details>

            {openTasks.length > 0 && (
              <div>
                {openTasks.map((t) => (
                  <label key={t.id} className={styles.taskLine} data-late={new Date(t.dueAt).getTime() < now}>
                    <input type="checkbox" disabled={busy} onChange={() => act('/admin/crm/tasks/done', { id: t.id }, 'Tâche terminée.')} />
                    <span>{t.title}</span>
                    <time dateTime={t.dueAt}>{day(t.dueAt)}</time>
                  </label>
                ))}
              </div>
            )}

            <div className={styles.box}>
              <div className={styles.segmented} role="group" aria-label="Action">
                <button aria-pressed={mode === 'note'} onClick={() => setMode('note')}>
                  Note
                </button>
                <button aria-pressed={mode === 'task'} onClick={() => setMode('task')}>
                  Tâche
                </button>
                <button aria-pressed={mode === 'email'} onClick={() => setMode('email')}>
                  E-mail
                </button>
              </div>

              {mode === 'note' && (
                <form className={styles.stack} onSubmit={addNote}>
                  <select name="kind" className="input" defaultValue="note" aria-label="Type de note">
                    <option value="note">Note</option>
                    <option value="call">Appel</option>
                    <option value="meeting">Rendez-vous</option>
                    <option value="inbound">Message reçu (arrête la prospection)</option>
                  </select>
                  <textarea name="text" className="input" required maxLength={4000} placeholder="Ce qui s’est dit, ce qu’il faut retenir…" aria-label="Note" />
                  <div>
                    <button className="btn btn-ink btn-small" disabled={busy}>
                      Ajouter la note
                    </button>
                  </div>
                </form>
              )}

              {mode === 'task' && (
                <form className={styles.inline} onSubmit={addTask}>
                  <input name="title" className="input" required maxLength={200} placeholder="Rappeler, envoyer un exemple…" aria-label="Tâche" />
                  <input name="dueAt" type="date" className="input" aria-label="Échéance" />
                  <button className="btn btn-ink btn-small" disabled={busy}>
                    Créer la tâche
                  </button>
                </form>
              )}

              {mode === 'email' &&
                (c.emailBlocked ? (
                  <p className="muted">{EMAIL_BLOCKED[c.emailBlocked] ?? c.emailBlocked}</p>
                ) : (
                  <form className={styles.stack} onSubmit={writeEmail}>
                    <input name="subject" className="input" required maxLength={150} placeholder="Objet" aria-label="Objet" />
                    <textarea name="body" className={`input ${styles.letter}`} required maxLength={8000} defaultValue={SIGNATURE} aria-label="Message" />
                    <div className={styles.inline}>
                      <button name="action" value="send" className="btn btn-ink btn-small" disabled={busy}>
                        Envoyer à {c.email}
                      </button>
                      <button name="action" value="draft" className="btn btn-ghost btn-small" disabled={busy}>
                        Garder en brouillon
                      </button>
                    </div>
                  </form>
                ))}
            </div>

            {data.requests.length > 0 && (
              <div>
                <h3>Demandes</h3>
                {data.requests.map((r) => (
                  <p key={r.id} className={styles.taskLine}>
                    <span />
                    <span>
                      {r.title}
                      <br />
                      <span className="muted">
                        {sectorName(r.sector)} — {regionName(r.region)} — {r.matchedCount}/3 pros
                      </span>
                    </span>
                    <time dateTime={r.createdAt}>{day(r.createdAt)}</time>
                  </p>
                ))}
              </div>
            )}

            <div>
              <h3>Historique</h3>
              <ol className={styles.timeline} style={{ marginTop: 16 }}>
                {data.timeline.map((e, i) => (
                  <li key={`${e.at}-${i}`} className={styles.event} data-type={e.type}>
                    <div className={styles.eventHead}>
                      <strong>{e.title}</strong>
                      {e.type === 'email' && e.status && <EmailPill status={e.status} />}
                    </div>
                    <p className={styles.eventMeta}>
                      {[date(e.at), e.by && author(e.by), e.category && (EMAIL_CATEGORY[e.category] ?? e.category), e.to && e.to !== c.email && `à ${e.to}`].filter(Boolean).join(' · ')}
                    </p>
                    {e.detail &&
                      (e.detail.length > 280 ? (
                        <details className={styles.eventBody}>
                          <summary>Lire le message</summary>
                          {e.detail}
                        </details>
                      ) : (
                        <p className={styles.eventBody}>{e.detail}</p>
                      ))}
                    {e.type === 'email' && e.id && (e.status === 'draft' || e.status === 'failed') && (
                      <div className={styles.inline} style={{ marginTop: 8 }}>
                        <button className="btn btn-ink btn-small" disabled={busy} onClick={() => act('/admin/crm/emails/send', { id: e.id }, 'E-mail envoyé.')}>
                          {e.status === 'failed' ? 'Réessayer' : 'Envoyer'}
                        </button>
                        <button className="btn btn-ghost btn-small" disabled={busy} onClick={() => act('/admin/crm/emails/discard', { id: e.id }, 'Brouillon supprimé.')}>
                          Supprimer
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
