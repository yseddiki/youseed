import { euros } from '../../data/sectors'
import styles from '../AdminPage.module.css'
import { regionName, sectorName, useAdmin, type PanelProps, type View } from './lib'

interface Stats {
  stats: { requests30d: number; waiting: number; matches30d: number; partnersActive: number; partnersPending: number; revenue30dCents: number; revenueAllCents: number; disputed: number; deals30d: number; dealsValue30dCents: number; commissionDueCents: number; prospects: Record<string, number> }
}
interface Summary {
  summary: { tasksOpen: number; tasksDue: number; drafts: number; replied: number; problems7d: number; sentToday: number }
}
interface Insights {
  cells: { sector: string; region: string; requests30d: number; waiting: number; activePartners: number; prospectsInPipe: number; gap: number }[]
}

export function Dashboard(props: PanelProps) {
  const { data, error } = useAdmin<Stats>(props, '/admin/overview')
  const crm = useAdmin<Summary>(props, '/admin/crm/summary')
  const insights = useAdmin<Insights>(props, '/admin/insights')
  if (error) return <p className="notice notice-error">{error}</p>
  if (!data) return <p className="muted">Chargement…</p>
  const s = data.stats
  const c = crm.data?.summary

  // What needs a human today — each tile opens the screen where it is handled.
  const todo: [string, number, View, Record<string, string>][] = c
    ? [
        ['Tâches à faire', c.tasksDue, 'tasks', {}],
        ['E-mails à valider', c.drafts, 'emails', { status: 'draft' }],
        ['Prospects qui ont répondu', c.replied, 'contacts', { stage: 'replied' }],
        ['E-mails en échec (7 j)', c.problems7d, 'emails', { status: 'problem' }],
      ]
    : []
  const tiles: [string, string | number][] = [
    ['Encaissé (30 j)', euros(s.revenue30dCents, 'fr')],
    ['Encaissé (total)', euros(s.revenueAllCents, 'fr')],
    ['Demandes (30 j)', s.requests30d],
    ['Contacts vendus (30 j)', s.matches30d],
    ['Devis acceptés (30 j)', s.deals30d > 0 ? `${s.deals30d} — ${euros(s.dealsValue30dCents, 'fr')}` : 0],
    ['Commissions à encaisser', euros(s.commissionDueCents, 'fr')],
    ['En attente de pros', s.waiting],
    ['Pros actifs', s.partnersActive],
  ]

  return (
    <div className={styles.stack}>
      {todo.length > 0 && (
        <>
          <h2>À traiter</h2>
          <div className={styles.tiles}>
            {todo.map(([label, value, view, preset]) => (
              <button key={label} className={styles.tile} data-alert={value > 0} onClick={() => props.go(view, preset)}>
                <span>{label}</span>
                <strong>{value}</strong>
              </button>
            ))}
          </div>
        </>
      )}

      <h2>Activité</h2>
      <div className={styles.tiles}>
        {tiles.map(([label, value]) => (
          <div key={label} className={styles.tile}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <h2>Où prospecter en priorité</h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Secteur</th>
            <th>Province</th>
            <th>Demandes 30 j</th>
            <th>En attente</th>
            <th>Pros actifs</th>
            <th>Prospects en cours</th>
            <th>Priorité</th>
          </tr>
        </thead>
        <tbody>
          {(insights.data?.cells ?? []).slice(0, 12).map((cell) => (
            <tr key={`${cell.sector}-${cell.region}`}>
              <td>{sectorName(cell.sector)}</td>
              <td>{regionName(cell.region)}</td>
              <td>{cell.requests30d}</td>
              <td>{cell.waiting}</td>
              <td>{cell.activePartners}</td>
              <td>{cell.prospectsInPipe}</td>
              <td>{cell.gap}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
