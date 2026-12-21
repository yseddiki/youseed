import type { GuideContent } from './guide'

/**
 * A guide's text is its own file (src/content/guides/<slug>.ts), downloaded only by who opens it. The build-time
 * renderer registers them all first (src/entry-server.tsx); the browser loads the page's own before hydrating
 * (src/main.tsx), so both draw the same thing at once.
 */
const files = import.meta.glob<{ default: GuideContent }>('./guides/*.ts')

/** React's `use` reads a settled promise at once when it carries its value (no suspension, even in renderToString). */
type Settled = Promise<GuideContent | null> & { status?: 'fulfilled'; value?: GuideContent | null }

const guides = new Map<string, Settled>()

export function registerGuide(slug: string, content: GuideContent) {
  guides.set(slug, Object.assign(Promise.resolve(content), { status: 'fulfilled' as const, value: content }))
}

/** One promise per guide. Never rejects: null when the file cannot be downloaded (the page keeps its title and form). */
export function loadGuide(slug: string): Promise<GuideContent | null> {
  const known = guides.get(slug)
  if (known) return known
  const file = files[`./guides/${slug}.ts`]
  const promise: Settled = file ? file().then((m) => m.default, () => null) : Promise.resolve(null)
  guides.set(slug, promise)
  void promise.then((value) => Object.assign(promise, { status: 'fulfilled', value }))
  return promise
}
