import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/global.css'
import App from './App.tsx'
import { detectLocale, LanguageProvider } from './i18n/LanguageProvider'
import { loadDictionary } from './i18n/dictionary'
import { LOCALES, type Locale } from './i18n/types'
import { routerBasename, splitLocalePath } from './i18n/path'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <LanguageProvider>
      <BrowserRouter basename={routerBasename(window.location.pathname)}>
        <App />
      </BrowserRouter>
    </LanguageProvider>
  </StrictMode>
)

// Public pages arrive already drawn (scripts/prerender.mjs): in French at their bare address, in Dutch and English
// under /nl and /en. A visitor who reads the language of the address keeps that markup: React only attaches to it
// (once the Dutch or English words have downloaded), so the page shows and answers without waiting for a second
// paint — what makes the first screen fast on a phone. Another language, or an address served by the catch-all
// (data-spa), is drawn here; the markup already there stays on screen while its words download.
// The markup was drawn without a query string: a parameter that changes the page (?s=, ?sv=, ?q=…) means the app
// draws it; tracking parameters (ads) and ?lang= do not.
const changesPage = [...new URLSearchParams(window.location.search).keys()].some((key) => !/^(utm_\w+|fbclid|gclid|msclkid|lang)$/.test(key))
const prerendered = root.hasAttribute('data-prerendered') && !document.documentElement.hasAttribute('data-spa') && !changesPage
const lang = detectLocale().lang
const locale: Locale = (LOCALES as readonly string[]).includes(lang) ? (lang as Locale) : 'en'
const drawnIn: Locale = splitLocalePath(window.location.pathname).locale ?? 'fr'
if (prerendered && locale === drawnIn) {
  if (locale === 'fr') hydrateRoot(root, app)
  else loadDictionary(locale).then(() => hydrateRoot(root, app), () => hydrateRoot(root, app))
} else {
  const draw = () => {
    root.removeAttribute('data-prerendered')
    root.textContent = ''
    createRoot(root).render(app)
  }
  loadDictionary(locale).then(draw, draw)
}
