import { useEffect, useRef, useState } from 'react'
import styles from './Photos.module.css'

/** Base64 characters the API accepts for one photo (see photos.js): the picture is reduced until it fits. */
const MAX_CHARS = 470_000

interface Labels {
  title: string
  hint?: string
  add?: string
  remove?: string
  /** « Photo 2 » — the accessible name of a thumbnail. */
  photo: (n: number) => string
  failed?: string
}

interface Props {
  ids: string[]
  /** Fetches one photo as base64 JPEG. */
  load: (id: string) => Promise<string>
  /** The client's side only: add and remove. */
  onAdd?: (data: string) => Promise<void>
  onRemove?: (id: string) => Promise<void>
  max?: number
  labels: Labels
}

/** A phone picture becomes a JPEG of 1280 px at most, light enough to be sent as JSON. */
async function shrink(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('unreadable'))
      el.src = url
    })
    for (const side of [1280, 900, 640]) {
      const scale = Math.min(1, side / Math.max(image.naturalWidth, image.naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
      const context = canvas.getContext('2d')
      if (!context) throw new Error('unreadable')
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      for (const quality of [0.75, 0.6, 0.45]) {
        const data = canvas.toDataURL('image/jpeg', quality).split(',')[1] ?? ''
        if (data && data.length <= MAX_CHARS) return data
      }
    }
    throw new Error('too_large')
  } finally {
    URL.revokeObjectURL(url)
  }
}

/**
 * Photos of the job: the client adds them on their page, the pros who hold the request look at them.
 * Each picture is fetched on its own (they are private: the client's link or the pro's session).
 */
export function Photos({ ids, load, onAdd, onRemove, max = 6, labels }: Props) {
  const [shown, setShown] = useState<Record<string, string>>({})
  const [zoom, setZoom] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const loader = useRef(load)
  loader.current = load
  const key = ids.join(',')

  useEffect(() => {
    let alive = true
    for (const id of key ? key.split(',') : []) {
      loader.current(id)
        .then((data) => alive && setShown((before) => (before[id] ? before : { ...before, [id]: data })))
        .catch(() => undefined)
    }
    return () => {
      alive = false
    }
  }, [key])

  async function pick(files: FileList | null) {
    if (!files || !onAdd) return
    setBusy(true)
    setFailed(false)
    try {
      let room = max - ids.length
      for (const file of Array.from(files)) {
        if (room-- <= 0) break
        await onAdd(await shrink(file))
      }
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  if (!ids.length && !onAdd) return null
  return (
    <div className={styles.photos}>
      <strong>{labels.title}</strong>
      {labels.hint && <p className="muted">{labels.hint}</p>}
      {ids.length > 0 && (
        <div className={styles.grid}>
          {ids.map((id, index) => (
            <div key={id} className={styles.cell}>
              <button type="button" className={styles.open} aria-label={labels.photo(index + 1)} onClick={() => setZoom(zoom === id ? null : id)}>
                {shown[id] && <img src={`data:image/jpeg;base64,${shown[id]}`} alt={labels.photo(index + 1)} />}
              </button>
              {onRemove && (
                <button type="button" className={styles.remove} aria-label={labels.remove} title={labels.remove} disabled={busy} onClick={() => void onRemove(id)}>
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {zoom && shown[zoom] && (
        <div className={styles.large}>
          <button type="button" onClick={() => setZoom(null)} aria-label={labels.photo(ids.indexOf(zoom) + 1)}>
            <img src={`data:image/jpeg;base64,${shown[zoom]}`} alt="" />
          </button>
        </div>
      )}
      {onAdd && ids.length < max && (
        <div>
          <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => void pick(e.target.files)} />
          <button type="button" className="btn btn-ghost btn-small" disabled={busy} onClick={() => input.current?.click()}>
            {labels.add}
          </button>
        </div>
      )}
      {failed && labels.failed && (
        <p className="notice notice-error" role="alert">
          {labels.failed}
        </p>
      )}
    </div>
  )
}
