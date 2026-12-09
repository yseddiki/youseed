import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/global.css'
import App from './App.tsx'
import { detectLocale, LanguageProvider } from './i18n/LanguageProvider'
import { loadDictionary } from './i18n/dictionary'
import { LOCALES, type Locale } from './i18n/types'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <LanguageProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </LanguageProvider>
  </StrictMode>
)

// Public pages arrive already drawn, in French (scripts/prerender.mjs). A French visitor keeps that markup:
// React only attaches to it, so the page shows and answers without waiting for a second paint — what makes the
// first screen fast on a phone. Another language, or an address served by the catch-all (data-spa), is drawn here.
// Dutch and English come in their own file: the French markup stays on screen while it downloads.
// The markup was drawn without a query string: a parameter that changes the page (?s=, ?sv=, ?q=…) means the app
// draws it; tracking parameters (ads) and ?lang= do not.
const changesPage = [...new URLSearchParams(window.location.search).keys()].some((key) => !/^(utm_\w+|fbclid|gclid|msclkid|lang)$/.test(key))
const prerendered = root.hasAttribute('data-prerendered') && !document.documentElement.hasAttribute('data-spa') && !changesPage
const lang = detectLocale().lang
const locale: Locale = (LOCALES as readonly string[]).includes(lang) ? (lang as Locale) : 'en'
if (prerendered && locale === 'fr') {
  hydrateRoot(root, app)
} else {
  const draw = () => {
    root.removeAttribute('data-prerendered')
    root.textContent = ''
    createRoot(root).render(app)
  }
  loadDictionary(locale).then(draw, draw)
}
