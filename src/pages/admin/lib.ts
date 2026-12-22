import { useCallback, useEffect, useRef, useState } from 'react'
import { COUNTRIES, REGIONS, SECTORS } from '../../data/sectors'
import { ApiError, apiGet, apiPost } from '../../lib/api'

// Internal tool: French only, not translated (see CLAUDE.md).

export type View = 'dashboard' | 'pipeline' | 'contacts' | 'deals' | 'tasks' | 'bookings' | 'emails' | 'requests' | 'partners' | 'plants' | 'growers' | 'prospects' | 'disputes' | 'settings'

export const NAV: { title: string; items: [View, string][] }[] = [
  {
    title: 'CRM',
    items: [
      ['dashboard', 'Tableau de bord'],
      ['pipeline', 'Pipeline'],
      ['contacts', 'Contacts'],
      ['deals', 'Affaires'],
      ['tasks', 'À faire'],
      ['bookings', 'Appels'],
      ['emails', 'E-mails'],
    ],
  },
  {
    title: 'Le jardin',
    items: [
      ['plants', 'Plantes'],
      ['growers', 'Nourrisseurs'],
    ],
  },
  {
    title: 'Opérations',
    items: [
      ['requests', 'Demandes'],
      ['partners', 'Pros'],
      ['prospects', 'Prospection'],
      ['disputes', 'Litiges'],
    ],
  },
  { title: 'Compte', items: [['settings', 'Réglages']] },
]

export interface PanelProps {
  adminKey: string
  onExpired: () => void
  /** Opens a contact's record over the current view. */
  openContact: (email: string) => void
  /** Switches view, optionally with filters already set. */
  go: (view: View, preset?: Record<string, string>) => void
  /** Filters handed over by `go`. */
  preset: Record<string, string>
  /** Changes whenever something was edited elsewhere (the record drawer): lists reload. */
  refresh: number
}

export interface ContactRow {
  email: string
  source: string
  kind: string
  segment: string
  company: string
  name: string
  phone: string
  city: string
  regions: string[]
  sectors: string[]
  country: string
  stage: string
  at: string
}

export interface Task {
  id: string
  email: string
  label: string
  title: string
  dueAt: string
  doneAt: string | null
  by: string
}

export interface EmailRow {
  id: string
  to: string
  from: string
  subject: string
  category: string
  status: string
  by: string
  held: string
  body: string
  error: string
  createdAt: string
  sentAt: string | null
  openedAt: string | null
}

export const STAGE_LABEL: Record<string, string> = {
  new: 'À contacter',
  contacted: 'Contacté',
  no_reply: 'Sans réponse',
  replied: 'A répondu',
  signed_up: 'Inscrit, à activer',
  active: 'Pro actif',
  customer: 'Client payant',
  request: 'A fait une demande',
  lost: 'Perdu',
}

export const KIND_LABEL: Record<string, string> = { pro: 'Pro', client: 'Client pro', requester: 'Demandeur', other: 'Autre' }

/** Where a prospect stands in the automatic two-e-mail sequence. */
export const PROSPECT_STATUS: Record<string, string> = {
  queued: 'à contacter',
  contacted: 'contacté, relance prévue',
  done: 'séquence terminée',
  replied: 'a répondu',
  converted: 'converti',
  unsubscribed: 'désinscrit',
  bounced: 'adresse invalide',
  error: 'erreur d’envoi',
}

export const PARTNER_STATUS: Record<string, string> = { active: 'actif', pending: 'à activer', invited: 'invité, à confirmer', banned: 'suspendu' }

export const EMAIL_STATUS: Record<string, string> = {
  draft: 'Brouillon',
  sending: 'En cours',
  sent: 'Envoyé',
  delivered: 'Remis',
  failed: 'Échec',
  bounced: 'Adresse invalide',
  spam: 'Signalé comme spam',
}

export const EMAIL_CATEGORY: Record<string, string> = {
  'prospection-pro': 'Prospection pros',
  'prospection-client': 'Prospection clients',
  personal: 'Personnel',
  lead: 'Demande transmise',
  thread: 'Message pro ↔ client',
  deal: 'Devis accepté',
  requester: 'Suivi du demandeur',
  'pro-auth': 'Connexion pro',
  'pro-billing': 'Solde pro',
  'pro-onboarding': 'Rappel d’activation',
  internal: 'Interne',
  booking: 'Réservation d’appel',
}

/** Why an agent's e-mail is waiting instead of having left. */
export const HELD_LABEL: Record<string, string> = {
  approval_required: 'À valider',
  no_inbound_message: 'Le contact ne nous a pas écrit',
  one_reply_per_day: 'Déjà une réponse en 24 h',
  daily_cap: 'Plafond quotidien des agents atteint',
}

/** Why a one-to-one e-mail can't be written to a contact. */
export const EMAIL_BLOCKED: Record<string, string> = {
  suppressed: 'Cette adresse est sur la liste d’opposition : plus aucun e-mail ne peut lui être envoyé.',
  prospection_rules:
    'Ce prospect n’a pas répondu : il reçoit seulement les 2 e-mails automatiques. S’il a répondu ou appelé, ajoute un « Message reçu » : la séquence s’arrête et tu peux lui écrire.',
  unknown_contact: 'Adresse inconnue du CRM.',
}

const ERRORS: Record<string, string> = {
  ...EMAIL_BLOCKED,
  nothing_due: 'Aucune commission à encaisser sur cette affaire.',
  not_a_draft: 'Cet e-mail est déjà parti ou a été supprimé.',
  mail_failed: 'SendGrid a refusé l’envoi. Le brouillon est conservé, réessaie plus tard.',
  missing_fields: 'Il manque un champ obligatoire.',
  too_long: 'Un des champs est trop long.',
  invalid_email: 'Cette adresse e-mail n’est pas valide.',
  invalid_choice: 'Choix invalide.',
  invalid_date: 'Date invalide.',
  not_found: 'Introuvable.',
  not_cancellable: 'Cet appel est déjà annulé ou passé.',
  rate_limited: 'Trop de requêtes, réessaie plus tard.',
  server_error: 'Erreur du serveur.',
}

export function errorLabel(err: unknown): string {
  const code = err instanceof ApiError ? err.code : 'server_error'
  return ERRORS[code] ?? code
}

export const sectorName = (slug: string) => SECTORS.find((s) => s.slug === slug)?.short.fr ?? slug
export const regionName = (slug: string) => REGIONS.find((r) => r.slug === slug)?.name.fr ?? slug
export const countryName = (code: string) => COUNTRIES.find((c) => c.code === code)?.name.fr ?? code.toUpperCase()

/** « 1 demande de client et 12 marchés publics »: never one total, a public tender is not a client. null = that side is filtered out. */
export function splitLabel(clients: number | null, tenders: number | null): string {
  const n = (value: number) => value.toLocaleString('fr-BE')
  const parts = []
  if (clients !== null) parts.push(`${n(clients)} demande${clients > 1 ? 's' : ''} de client${clients > 1 ? 's' : ''}`)
  if (tenders !== null) parts.push(`${n(tenders)} marché${tenders > 1 ? 's' : ''} public${tenders > 1 ? 's' : ''}`)
  return parts.join(' et ')
}

/** A pro's zone in words: the whole country when every region of it is ticked. */
export function zoneLabel(regions: string[]): string {
  const country = REGIONS.find((r) => r.slug === regions[0])?.country
  const all = country ? REGIONS.filter((r) => r.country === country) : []
  if (country && all.length > 1 && regions.length === all.length) return `Tout le pays (${countryName(country)})`
  return regions.map(regionName).join(', ')
}

const DATE_TIME = new Intl.DateTimeFormat('fr-BE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
const DAY = new Intl.DateTimeFormat('fr-BE', { day: 'numeric', month: 'short', year: 'numeric' })
export const date = (value: string | null | undefined) => (value ? DATE_TIME.format(new Date(value)) : '—')
export const day = (value: string | null | undefined) => (value ? DAY.format(new Date(value)) : '—')

/** Who wrote a note, a task or an e-mail. */
export function author(by: string): string {
  if (by === 'admin') return 'Youssef'
  if (by === 'site') return 'Formulaire du site'
  if (by === 'system') return 'YouSeed'
  if (by === 'prospection') return 'Séquence de prospection'
  if (by === 'suivi') return 'Relance automatique'
  return by.startsWith('agent:') ? `Agent ${by.slice(6)}` : by
}

type Auth = Pick<PanelProps, 'adminKey' | 'onExpired'> & { refresh?: number }

/**
 * Loads `path` and reloads after every `post`. Answers that arrive out of
 * order (fast typing in a search box) are dropped.
 */
export function useAdmin<T>({ adminKey, onExpired, refresh = 0 }: Auth, path: string, query?: Record<string, string>) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const q = JSON.stringify(query ?? {})
  const latest = useRef(0)

  const load = useCallback(() => {
    const mine = ++latest.current
    apiGet<T>(path, JSON.parse(q), adminKey)
      .then((res) => {
        if (mine !== latest.current) return
        setData(res)
        setError('')
      })
      .catch((err) => {
        if (err instanceof ApiError && err.code === 'unauthorized') onExpired()
        else if (mine === latest.current) setError(errorLabel(err))
      })
  }, [adminKey, onExpired, path, q])

  useEffect(load, [load, refresh])

  const post = useCallback(
    async (p: string, body: object) => {
      try {
        const res = await apiPost<Record<string, unknown>>(p, body, adminKey)
        setError('')
        load()
        return res
      } catch (err) {
        if (err instanceof ApiError && err.code === 'unauthorized') onExpired()
        else setError(errorLabel(err))
        return null
      }
    },
    [adminKey, load, onExpired],
  )

  return { data, error, load, post }
}
