import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App.tsx'
import { LanguageProvider } from './i18n/LanguageProvider'
import { takeSeo, type SeoSnapshot } from './lib/seo'
import { routerBasename } from './i18n/path'
export { loadDictionary } from './i18n/dictionary'

/**
 * Build-time rendering (scripts/prerender.mjs): the HTML of one public page, in French at its bare address and in
 * Dutch or English under /nl and /en (their words loaded first with loadDictionary), so that search engines and link
 * previews read the content without running JavaScript. The browser then attaches to it.
 */
export function render(url: string): { html: string; seo: SeoSnapshot | null } {
  const html = renderToString(
    <StrictMode>
      <LanguageProvider>
        <StaticRouter location={url} basename={routerBasename(url)}>
          <App />
        </StaticRouter>
      </LanguageProvider>
    </StrictMode>,
  )
  return { html, seo: takeSeo() }
}
