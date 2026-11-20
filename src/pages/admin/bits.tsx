import styles from '../AdminPage.module.css'
import { EMAIL_STATUS, STAGE_LABEL } from './lib'

const STAGE_TONE: Record<string, string> = { contacted: 'pollen', signed_up: 'pollen', replied: 'bloom', active: 'leaf', request: 'leaf', customer: 'indigo' }
const EMAIL_TONE: Record<string, string> = { draft: 'pollen', sent: 'leaf', delivered: 'leaf', failed: 'danger', bounced: 'danger', spam: 'danger' }

export function StagePill({ stage }: { stage: string }) {
  return (
    <span className={styles.pill} data-tone={STAGE_TONE[stage]}>
      {STAGE_LABEL[stage] ?? stage}
    </span>
  )
}

export function EmailPill({ status }: { status: string }) {
  return (
    <span className={styles.pill} data-tone={EMAIL_TONE[status]}>
      {EMAIL_STATUS[status] ?? status}
    </span>
  )
}
