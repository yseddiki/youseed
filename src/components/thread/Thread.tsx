import { useState, type FormEvent } from 'react'
import { euros } from '../../data/sectors'
import { useI18n } from '../../i18n/useI18n'
import { formatWhen, type Quote, type ThreadMessage } from './types'
import styles from './Thread.module.css'

export interface ThreadLabels {
  /** How the reader's own messages are signed ("Vous", "Toi"). */
  mine: string
  /** How the other party is named (the company, or "Client"). */
  theirs: string
  quote: string
  exclVat: string
  system: { accepted: string; declined: string; closed: string; released: string; visit_asked?: string; visit_accepted?: string; visit_declined?: string }
  maskedHint: string
  empty: string
}

/** The messages of one conversation, read from one side (`me`). */
export function Messages({ messages, me, labels }: { messages: ThreadMessage[]; me: 'pro' | 'client'; labels: ThreadLabels }) {
  const { locale } = useI18n()
  if (messages.length === 0) return <p className={styles.empty}>{labels.empty}</p>
  return (
    <>
      <ol className={styles.messages}>
        {messages.map((m) => {
          if (m.from === 'system') {
            const text = (m.kind !== 'text' && m.kind !== 'quote' && labels.system[m.kind]) || m.text
            return (
              <li key={m.id} className={styles.system}>
                {text} <time dateTime={m.at}>{formatWhen(m.at, locale)}</time>
              </li>
            )
          }
          const mine = m.from === me
          return (
            <li key={m.id} className={styles.message} data-mine={mine} data-kind={m.kind}>
              <p className={styles.meta}>
                <strong>{mine ? labels.mine : labels.theirs}</strong> <time dateTime={m.at}>{formatWhen(m.at, locale)}</time>
              </p>
              {m.kind === 'quote' && (
                <p className={styles.amount}>
                  {labels.quote} : <strong>{euros(m.amountCents ?? 0, locale)}</strong> {labels.exclVat}
                </p>
              )}
              {m.text && <p className={styles.text}>{m.text}</p>}
            </li>
          )
        })}
      </ol>
      {messages.some((m) => m.masked) && <p className={styles.hint}>{labels.maskedHint}</p>}
    </>
  )
}

interface ComposerProps {
  label: string
  placeholder: string
  send: string
  disabled?: boolean
  /** Resolves to true when the message was accepted: the box is then cleared. */
  onSend: (text: string) => Promise<boolean>
  /** Ready-made questions: one click puts the sentence in the box, to send or to edit. */
  suggestions?: readonly string[]
  suggestLabel?: string
}

export function Composer({ label, placeholder, send, disabled = false, onSend, suggestions, suggestLabel }: ComposerProps) {
  const { t } = useI18n()
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    setSending(true)
    if (await onSend(text.trim())) setText('')
    setSending(false)
  }

  return (
    <form className={styles.composer} onSubmit={submit}>
      {suggestions && suggestions.length > 0 && (
        <div className={styles.suggest} role="group" aria-label={suggestLabel}>
          {suggestLabel && <span className={styles.suggestLabel}>{suggestLabel}</span>}
          {suggestions.map((s) => (
            <button key={s} type="button" className={styles.suggestion} onClick={() => setText((v) => (v.trim() ? `${v.trim()} ${s}` : s))}>
              {s}
            </button>
          ))}
        </div>
      )}
      <label className="field">
        <span className="visually-hidden">{label}</span>
        <textarea className="input" required maxLength={2000} value={text} placeholder={placeholder} onChange={(e) => setText(e.target.value)} />
      </label>
      <div>
        <button type="submit" className="btn btn-ink btn-small" disabled={disabled || sending}>
          {sending ? t.common.sending : send}
        </button>
      </div>
    </form>
  )
}

/** The quote currently on the table: amount, what it covers, where it stands. */
export function QuoteCard({ quote, title, exclVat, status, children }: { quote: Quote; title: string; exclVat: string; status: string; children?: React.ReactNode }) {
  const { locale } = useI18n()
  return (
    <div className={styles.quote} data-status={quote.status}>
      <div className={styles.quoteHead}>
        <span className={styles.quoteTitle}>{title}</span>
        <span className={styles.quoteStatus} data-status={quote.status}>
          {status}
        </span>
      </div>
      <p className={styles.quoteAmount}>
        <strong>{euros(quote.amountCents, locale)}</strong> {exclVat}
      </p>
      {quote.description && <p className={styles.text}>{quote.description}</p>}
      {children}
    </div>
  )
}
