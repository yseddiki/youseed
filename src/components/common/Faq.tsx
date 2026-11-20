import styles from './Faq.module.css'

/** Questions as native disclosures: keyboard and screen-reader friendly without script. */
export function Faq({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <div className={styles.list}>
      {items.map((item) => (
        <details key={item.q} className={styles.item}>
          <summary>{item.q}</summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  )
}
