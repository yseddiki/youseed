import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App.tsx'
import { LanguageProvider } from './i18n/LanguageProvider'
import { takeSeo, type SeoSnapshot } from './lib/seo'
import { registerDictionary } from './i18n/dictionary'
import type { GuideContent } from './content/guide'
import { registerGuide } from './content/loadGuide'
import nl from './i18n/dictionary.nl'
import en from './i18n/dictionary.en'
import { LOCALE_PREFIX, localeOfPath } from './i18n/types'

// At build time every language is at hand: /nl/… and /en/… pages are drawn in their own words.
registerDictionary('nl', nl)
registerDictionary('en', en)
// … and every guide's text, which the browser downloads page by page.
for (const [file, mod] of Object.entries(import.meta.glob<{ default: GuideContent }>('./content/guides/*.ts', { eager: true }))) {
  registerGuide(file.replace(/^.*\/|\.ts$/g, ''), mod.default)
}

/**
 * Build-time rendering (scripts/prerender.mjs): the HTML of one public page (French, or Dutch / English under its
 * prefix), so that search engines and
 * link previews read the content without running JavaScript. The browser then renders the page itself.
 */
export function render(url: string): { html: string; seo: SeoSnapshot | null } {
  const pathLocale = localeOfPath(url)
  const html = renderToString(
    <StrictMode>
      <LanguageProvider>
        <StaticRouter location={url} basename={pathLocale ? LOCALE_PREFIX[pathLocale] : undefined}>
          <App />
        </StaticRouter>
      </LanguageProvider>
    </StrictMode>,
  )
  return { html, seo: takeSeo() }
}
