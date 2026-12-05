import { useState, type FormEvent } from 'react'
import styles from '../AdminPage.module.css'
import { date, useAdmin, type PanelProps } from './lib'

interface CrmSettings {
  settings: { agentReplies: 'draft' | 'auto'; mailCopyTo: string; clientFeeCents: number; clientFeeShare: number }
  sender: { service: string; personal: string; name: string; owner: string; prospectDailyCap: number; agentReplyDailyCap: number }
}

interface AgentKey {
  id: string
  label: string
  prefix: string
  createdAt: string
  lastUsedAt: string | null
}

/** The sending account, how much freedom the reply agent has, and the agents' keys. */
export function Settings(props: PanelProps) {
  const crm = useAdmin<CrmSettings>(props, '/admin/crm/settings')
  const keys = useAdmin<{ keys: AgentKey[] }>(props, '/admin/keys')
  const [created, setCreated] = useState('')

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const label = String(new FormData(form).get('label') ?? '')
    const res = await keys.post('/admin/keys/create', { label })
    if (res && typeof res.key === 'string') {
      setCreated(res.key)
      form.reset()
    }
  }

  async function saveCopy(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await crm.post('/admin/crm/settings', { mailCopyTo: String(new FormData(event.currentTarget).get('mailCopyTo') ?? '').trim() })
  }

  const sender = crm.data?.sender
  const mode = crm.data?.settings.agentReplies
  const copyTo = crm.data?.settings.mailCopyTo ?? ''

  return (
    <div className={styles.stack}>
      <h2>Compte d’envoi</h2>
      {crm.error && <p className="notice notice-error">{crm.error}</p>}
      {sender && (
        <dl className={styles.facts}>
          <dt>Expéditeur</dt>
          <dd>
            <strong>{sender.personal || '—'}</strong> — tous les e-mails du service et des agents partent de cette adresse, et les réponses y arrivent.
          </dd>
          <dt>Nom affiché</dt>
          <dd>« YouSeed » pour les e-mails du service, « {sender.name} » pour la prospection et les réponses.</dd>
          <dt>Messages internes</dt>
          <dd>{sender.owner || '—'} (formulaire de contact, rapports des agents)</dd>
          <dt>Plafonds</dt>
          <dd>
            {sender.prospectDailyCap} e-mails de prospection par jour, {sender.agentReplyDailyCap} réponses d’agent par jour.
          </dd>
        </dl>
      )}
      <p className="muted">Ces valeurs viennent des variables d’environnement (SENDGRID_FROM, PROSPECT_FROM, PROSPECT_DAILY_CAP…) : elles se changent dans DigitalOcean, pas ici.</p>

      <h2>Réponses de l’agent</h2>
      <p className="muted">L’agent de réponses lit ta boîte, classe les messages et prépare les réponses. Tu choisis s’il les envoie lui-même.</p>
      {mode && (
        <fieldset className={styles.stack}>
          <legend className="visually-hidden">Mode de réponse de l’agent</legend>
          <label className={styles.radio}>
            <input type="radio" name="agentReplies" checked={mode === 'draft'} onChange={() => crm.post('/admin/crm/settings', { agentReplies: 'draft' })} />
            <span>
              <strong>Brouillons à valider</strong>
              <small>Chaque réponse attend dans E-mails → À valider. Rien ne part sans ton clic.</small>
            </span>
          </label>
          <label className={styles.radio}>
            <input type="radio" name="agentReplies" checked={mode === 'auto'} onChange={() => window.confirm('Laisser l’agent envoyer ses réponses sans validation ?') && crm.post('/admin/crm/settings', { agentReplies: 'auto' })} />
            <span>
              <strong>Envoi automatique</strong>
              <small>
                L’agent répond seul, uniquement à quelqu’un qui nous a écrit dans les 30 derniers jours, une fois par 24 h au plus, dans la limite du plafond quotidien. Jamais à une adresse sur la liste d’opposition, jamais à un prospect qui n’a
                pas répondu. Le reste reste en brouillon.
              </small>
            </span>
          </label>
        </fieldset>
      )}

      <h2>Copie des e-mails</h2>
      <p className="muted">
        Cette adresse reçoit une copie cachée de ce qui part vers les prospects, les pros et les clients : prospection, réponses et rappels. Les e-mails qui contiennent un lien de connexion ne sont jamais copiés. Laisse vide pour arrêter.
      </p>
      {crm.data && (
        <form key={copyTo} className={styles.toolbar} onSubmit={saveCopy}>
          <input name="mailCopyTo" type="email" className="input" defaultValue={copyTo} placeholder="ton.adresse@exemple.be" maxLength={254} aria-label="Adresse qui reçoit la copie" />
          <button className="btn btn-ink btn-small">Enregistrer</button>
          <span className="muted">{copyTo ? `Copie active vers ${copyTo}` : 'Aucune copie'}</span>
        </form>
      )}

      <h2>Le 1 € des clients</h2>
      <p className="muted">
        Le client paie pour « planter » sa demande avant qu’elle parte chez les pros (TVA comprise, par Stripe). Il coche qu’il veut que la recherche commence tout de suite ; s’il n’a aucun pro en 7 jours, il est remboursé
        automatiquement. Les communes ne paient jamais. La part sert à comparer : 50 % = une adresse sur deux paie, l’autre non.
      </p>
      {crm.data && (
        <div className={styles.toolbar}>
          <label>
            Montant{' '}
            <select
              className="input"
              value={crm.data.settings.clientFeeCents}
              onChange={(e) => {
                const cents = Number(e.target.value)
                if (cents === 0 || window.confirm(`Demander ${cents / 100} € aux clients à partir de maintenant ?`)) crm.post('/admin/crm/settings', { clientFeeCents: cents })
              }}
            >
              <option value={0}>Désactivé (gratuit)</option>
              <option value={100}>1 €</option>
              <option value={200}>2 €</option>
              <option value={500}>5 €</option>
            </select>
          </label>
          <label>
            Part des clients{' '}
            <select className="input" value={crm.data.settings.clientFeeShare} onChange={(e) => crm.post('/admin/crm/settings', { clientFeeShare: Number(e.target.value) })}>
              {[100, 75, 50, 25].map((n) => (
                <option key={n} value={n}>
                  {n} %
                </option>
              ))}
            </select>
          </label>
          <span className="muted">{crm.data.settings.clientFeeCents ? `Actif : ${crm.data.settings.clientFeeCents / 100} € pour ${crm.data.settings.clientFeeShare} % des clients` : 'Les demandes restent gratuites'}</span>
        </div>
      )}

      <h2>Clés agents</h2>
      <p className="muted">Une clé par automatisation (GitHub Action, prospection, réponses, veille des marchés publics, rapport). Elle ne donne accès ni à l’argent, ni aux clés, ni à la validation des e-mails.</p>
      <form className={styles.toolbar} onSubmit={create}>
        <input name="label" className="input" placeholder="Nom (ex. agent-reponses)" required maxLength={60} aria-label="Nom de la clé" />
        <button className="btn btn-ink btn-small">Créer une clé</button>
      </form>
      {created && (
        <p className="notice notice-ok">
          Copie-la maintenant, elle ne sera plus affichée : <code className={styles.code}>{created}</code>
        </p>
      )}
      {keys.error && <p className="notice notice-error">{keys.error}</p>}
      <table className={styles.table}>
        <tbody>
          {(keys.data?.keys ?? []).map((k) => (
            <tr key={k.id}>
              <td>
                <strong>{k.label}</strong>
              </td>
              <td>
                <code>{k.prefix}…</code>
              </td>
              <td>Utilisée : {date(k.lastUsedAt)}</td>
              <td>
                <button className="btn btn-ghost btn-small" onClick={() => window.confirm('Révoquer cette clé ?') && keys.post('/admin/keys/revoke', { id: k.id })}>
                  Révoquer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
