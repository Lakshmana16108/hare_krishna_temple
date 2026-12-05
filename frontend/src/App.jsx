import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import PublicLayout from './layouts/PublicLayout';
import HomePage from './pages/HomePage';
import DarshanTimingsPage from './pages/DarshanTimingsPage';
import FestivalsPage from './pages/FestivalsPage';
import FestivalDetailPage from './pages/FestivalDetailPage';
import SundayLoveFeastPage from './pages/SundayLoveFeastPage';
import SpiritualClassesPage from './pages/SpiritualClassesPage';
import SrilaPrabhupadaPage from './pages/SrilaPrabhupadaPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';
import AdminLoginPage from './admin/AdminLoginPage';
import AdminDashboardPage from './admin/AdminDashboardPage';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/darshan-timings" element={<DarshanTimingsPage />} />
              <Route path="/festivals" element={<FestivalsPage />} />
              <Route path="/festivals/:slug" element={<FestivalDetailPage />} />
              <Route path="/sunday-love-feast" element={<SundayLoveFeastPage />} />
              <Route path="/spiritual-classes" element={<SpiritualClassesPage />} />
              <Route path="/srila-prabhupada" element={<SrilaPrabhupadaPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
