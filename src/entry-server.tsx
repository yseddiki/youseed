import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App.tsx'
import { LanguageProvider } from './i18n/LanguageProvider'
import { takeSeo, type SeoSnapshot } from './lib/seo'

/**
 * Build-time rendering (scripts/prerender.mjs): the HTML of one public page in French, so that search engines and
 * link previews read the content without running JavaScript. The browser then renders the page itself.
 */
export function render(url: string): { html: string; seo: SeoSnapshot | null } {
  const html = renderToString(
    <StrictMode>
      <LanguageProvider>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </LanguageProvider>
    </StrictMode>,
  )
  return { html, seo: takeSeo() }
}
