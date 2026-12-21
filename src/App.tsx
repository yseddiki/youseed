import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { PromoBar } from './components/layout/PromoBar'
import { ScrollToTop } from './components/layout/ScrollToTop'
import { HomePage } from './pages/HomePage'
import { RequestPage } from './pages/RequestPage'
import { ProsPage } from './pages/ProsPage'
import { SectorPage } from './pages/SectorPage'
import { UrgentPage } from './pages/UrgentPage'
import { GuidePage } from './pages/GuidePage'
import { GuidesPage } from './pages/GuidesPage'
import { BusinessPage } from './pages/BusinessPage'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import { LegalPage } from './pages/LegalPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { useI18n } from './i18n/useI18n'

// Private pages (personal link, admin) are loaded only when opened: a visitor of the public pages does not
// download them. None of them is in the sitemap, so the build-time rendering never waits for them.
const BookingPage = lazy(() => import('./pages/BookingPage').then((m) => ({ default: m.BookingPage })))
const ProAreaPage = lazy(() => import('./pages/ProAreaPage').then((m) => ({ default: m.ProAreaPage })))
const ClientPage = lazy(() => import('./pages/ClientPage').then((m) => ({ default: m.ClientPage })))
const UnsubscribePage = lazy(() => import('./pages/UnsubscribePage').then((m) => ({ default: m.UnsubscribePage })))
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })))

function App() {
  const { t } = useI18n()

  return (
    <>
      <ScrollToTop />
      <a href="#main" className="skip-link">
        {t.nav.skip}
      </a>
      <PromoBar />
      <Header />
      <main id="main">
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/demande" element={<RequestPage />} />
            <Route path="/pros" element={<ProsPage />} />
            {/* The same page, written for one country and one trade: what a pro abroad finds when searching. */}
            <Route path="/pros/:country" element={<ProsPage />} />
            <Route path="/pros/:country/:sector" element={<ProsPage />} />
            <Route path="/secteurs/:slug" element={<SectorPage />} />
            <Route path="/secteurs/:slug/:region" element={<SectorPage />} />
            <Route path="/urgences/:slug" element={<UrgentPage />} />
            <Route path="/guides" element={<GuidesPage />} />
            <Route path="/guides/:slug" element={<GuidePage />} />
            <Route path="/entreprises" element={<BusinessPage />} />
            <Route path="/a-propos" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            {/* A call with Youssef, 12:00–14:00: the link the reply agents send. Not in the sitemap (noindex). */}
            <Route path="/appel" element={<BookingPage />} />
            <Route path="/espace-pro" element={<ProAreaPage />} />
            <Route path="/ma-demande" element={<ClientPage />} />
            <Route path="/desinscription" element={<UnsubscribePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/mentions-legales" element={<LegalPage page="legal" />} />
            <Route path="/confidentialite" element={<LegalPage page="privacy" />} />
            <Route path="/conditions-pros" element={<LegalPage page="terms" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  )
}

export default App
