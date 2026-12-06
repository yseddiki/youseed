/** A conversation between a pro and a client, as the API returns it to either side. */
export interface ThreadMessage {
  id: string
  from: 'pro' | 'client' | 'system'
  kind: 'text' | 'quote' | 'accepted' | 'declined' | 'closed' | 'released' | 'visit_asked' | 'visit_accepted' | 'visit_declined'
  text: string
  amountCents?: number
  /** The server replaced a phone number, an e-mail address or a link with •••. */
  masked: boolean
  at: string
}

export interface Quote {
  amountCents: number
  description: string
  status: 'pending' | 'accepted' | 'declined'
  at: string
}

export function dateLocale(locale: string): string {
  return locale === 'nl' ? 'nl-BE' : locale === 'en' ? 'en-GB' : 'fr-BE'
}

export function formatWhen(at: string, locale: string): string {
  return new Intl.DateTimeFormat(dateLocale(locale), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(at))
}
