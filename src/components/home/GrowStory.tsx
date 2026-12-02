import styles from './GrowStory.module.css'

/** The three moments of a request, drawn: the seed goes in, three shoots come up, one is picked. */
const PICTURES = [
  // 1 — the seed drops into the soil
  <svg key="seed" viewBox="0 0 120 96" aria-hidden="true" focusable="false">
    <ellipse cx="60" cy="74" rx="52" ry="16" className={styles.soil} />
    <path d="M60 12 V34 M48 20 V32 M72 20 V32" className={styles.fall} />
    <ellipse cx="60" cy="56" rx="15" ry="11" transform="rotate(-15 60 56)" className={styles.seed} />
  </svg>,
  // 2 — three shoots
  <svg key="shoots" viewBox="0 0 120 96" aria-hidden="true" focusable="false">
    <ellipse cx="60" cy="78" rx="52" ry="14" className={styles.soil} />
    <path d="M28 76 V46 M60 76 V30 M92 76 V46" className={styles.stalk} />
    <path d="M28 48 C 14 44, 12 28, 28 18 C 44 28, 42 44, 28 48 Z" className={styles.leaf} data-tone="indigo" />
    <path d="M60 32 C 46 28, 44 12, 60 2 C 76 12, 74 28, 60 32 Z" className={styles.leaf} data-tone="bloom" />
    <path d="M92 48 C 78 44, 76 28, 92 18 C 108 28, 106 44, 92 48 Z" className={styles.leaf} data-tone="leaf" />
  </svg>,
  // 3 — one is chosen
  <svg key="pick" viewBox="0 0 120 96" aria-hidden="true" focusable="false">
    <ellipse cx="60" cy="78" rx="52" ry="14" className={styles.soil} />
    <path d="M60 76 V40" className={styles.stalk} />
    <path d="M60 44 C 40 38, 36 16, 60 2 C 84 16, 80 38, 60 44 Z" className={styles.leaf} data-tone="leaf" />
    <path d="M50 24 L57 31 L71 16" className={styles.check} />
  </svg>,
]

export function GrowStory({ steps, note }: { steps: readonly { title: string; body: string }[]; note: string }) {
  return (
    <>
      <ol className={styles.story}>
        {steps.map((step, i) => (
          <li key={step.title} className={styles.card}>
            <div className={styles.picture}>{PICTURES[i]}</div>
            <span className={styles.number} aria-hidden="true">
              {i + 1}
            </span>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
      <p className={styles.note}>{note}</p>
    </>
  )
}
