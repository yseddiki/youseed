import { useState } from 'react'
import styles from '../AdminPage.module.css'
import { STAGE_LABEL, day, regionName, sectorName, useAdmin, type ContactRow, type PanelProps } from './lib'

interface Board {
  audience: 'pro' | 'client'
  columns: { stage: string; count: number; cards: ContactRow[] }[]
  lost: number
}

/**
 * The two funnels, column by column. A contact moves on its own when something
 * real happens (an e-mail leaves, a reply comes in, a pro signs up or pays):
 * nothing is dragged by hand, so the board never lies.
 */
export function Pipeline(props: PanelProps) {
  const [audience, setAudience] = useState<'pro' | 'client'>('pro')
  const { data, error } = useAdmin<Board>(props, '/admin/crm/board', { audience })
  return (
    <div className={styles.stack}>
      <div className={styles.toolbar}>
        <div className={styles.segmented} role="group" aria-label="Pipeline">
          <button aria-pressed={audience === 'pro'} onClick={() => setAudience('pro')}>
            Pros à recruter
          </button>
          <button aria-pressed={audience === 'client'} onClick={() => setAudience('client')}>
            Clients pros
          </button>
        </div>
        {data && data.lost > 0 && (
          <button className="btn btn-ghost btn-small" onClick={() => props.go('contacts', { kind: audience, stage: 'lost' })}>
            {data.lost} perdu{data.lost > 1 ? 's' : ''}
          </button>
        )}
      </div>
      {error && <p className="notice notice-error">{error}</p>}
      {!data && !error && <p className="muted">Chargement…</p>}
      {data && (
        <div className={styles.board}>
          {data.columns.map((column) => (
            <section key={column.stage} className={styles.column} data-stage={column.stage} aria-label={STAGE_LABEL[column.stage]}>
              <h2 className={styles.columnHead}>
                {STAGE_LABEL[column.stage]} <span>{column.count}</span>
              </h2>
              {column.cards.map((card) => (
                <button key={card.email} className={styles.card} onClick={() => props.openContact(card.email)}>
                  <strong>{card.company || card.name || card.email}</strong>
                  <span>
                    {[card.sectors.map(sectorName).join(', '), card.city || card.regions.slice(0, 2).map(regionName).join(', ')].filter(Boolean).join(' · ')}
                  </span>
                  <span className="muted">{day(card.at)}</span>
                </button>
              ))}
              {column.count > column.cards.length && (
                <button className={`${styles.linkButton} ${styles.more}`} onClick={() => props.go('contacts', { kind: audience, stage: column.stage })}>
                  Voir les {column.count}
                </button>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
