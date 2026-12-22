import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/global.css'
import App from './App.tsx'
import { loadGuide } from './content/loadGuide'
import { firstLang, LanguageProvider } from './i18n/LanguageProvider'
import { loadDictionary } from './i18n/dictionary'
import { isExtraLang, loadExtra } from './i18n/extra/types'
import { LOCALES, LOCALE_PREFIX, localeOfPath, stripLocalePrefix, type Locale } from './i18n/types'

const root = document.getElementById('root')!
// /nl/… and /en/…: the router works under the prefix, so every link of the page stays in that language.
const pathLocale = localeOfPath(window.location.pathname)
const app = (
  <StrictMode>
    <LanguageProvider>
      <BrowserRouter basename={pathLocale ? LOCALE_PREFIX[pathLocale] : undefined}>
        <App />
      </BrowserRouter>
    </LanguageProvider>
  </StrictMode>
)

// Public pages arrive already drawn (scripts/prerender.mjs): in French at their bare address, in Dutch or English
// under /nl/ or /en/, in the country's language on its page for pros (/pros/de). A visitor who reads the language of the markup keeps it (Dutch and English after their file):
// React only attaches to it, so the page shows and answers without waiting for a second paint — what makes the
// first screen fast on a phone. Another language, or an address served by the catch-all (data-spa), is drawn here.
// Dutch and English come in their own file: the French markup stays on screen while it downloads.
// The markup was drawn without a query string: a parameter that changes the page (?s=, ?sv=, ?q=…) means the app
// draws it; tracking parameters (ads) and ?lang= do not.
const changesPage = [...new URLSearchParams(window.location.search).keys()].some((key) => !/^(utm_\w+|fbclid|gclid|msclkid|lang)$/.test(key))
const prerendered = root.hasAttribute('data-prerendered') && !document.documentElement.hasAttribute('data-spa') && !changesPage
const lang = firstLang()
const locale: Locale = (LOCALES as readonly string[]).includes(lang) ? (lang as Locale) : 'en'
const drawnIn = root.getAttribute('data-prerendered') || 'fr'
// A guide's text is a file of its own: it must be there before React attaches to the page drawn with it.
const guide = /^\/guides\/([a-z0-9-]+)\/?$/.exec(stripLocalePrefix(window.location.pathname))?.[1]
if (prerendered && locale === 'fr' && drawnIn === 'fr') {
  if (guide) loadGuide(guide).then(() => hydrateRoot(root, app))
  else hydrateRoot(root, app)
} else if (prerendered && lang === drawnIn) {
  const hydrate = () => hydrateRoot(root, app)
  // /pros/de, /pros/pl…: drawn in the country's language, whose words come in their own file too.
  Promise.all([loadDictionary(locale), guide ? loadGuide(guide) : null, isExtraLang(lang) ? loadExtra(lang) : null]).then(hydrate, () => {
    root.removeAttribute('data-prerendered')
    root.textContent = ''
    createRoot(root).render(app)
  })
} else {
  const draw = () => {
    root.removeAttribute('data-prerendered')
    root.textContent = ''
    createRoot(root).render(app)
  }
  Promise.all([loadDictionary(locale), guide ? loadGuide(guide) : null]).then(draw, draw)
}
