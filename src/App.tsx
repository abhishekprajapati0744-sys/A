import { useCallback, useEffect, useState } from 'react';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { fetchPublicBootstrap } from './lib/api';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { CasesPage } from './pages/CasesPage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { NewsPage } from './pages/NewsPage';
import { ServicesPage } from './pages/ServicesPage';
import type { CaseUpdate, GalleryItem, Language, LegalArticle, PageRoute, ProfileData } from './types';

const FALLBACK_PROFILE: ProfileData = {
  photoUrl: '',
  officeHoursHi: 'सोमवार – शनिवार: प्रातः 10:00 बजे से सायं 6:00 बजे तक',
  officeHoursEn: 'Monday – Saturday: 10:00 AM to 6:00 PM',
  phonePrimary: '8839086864',
  phoneSecondary: '9522326159',
  email: 'abhishekprajapati0744@gmail.com',
  whatsappNumber: '918839086864',
  chamberAddressHi: 'श्री हरि कमला लॉ चैम्बर, ग्राम – चौबारा, तहसील – खरगापुर, जिला – टीकमगढ़, मध्य प्रदेश।',
  chamberAddressEn: 'Shree Hari Kamla Law Chamber, Village – Chaubara, Tehsil – Khargapur, District – Tikamgarh, Madhya Pradesh.',
  bioHi:
    'अधिवक्ता अभिषेक प्रजापति जिला एवं सत्र न्यायालय, टीकमगढ़ (मध्य प्रदेश) में न्याय और नागरिक अधिकारों के संरक्षण हेतु समर्पित अधिवक्ता हैं।',
  bioEn:
    'Adv. Abhishek Prajapati practices at the District & Sessions Court, Tikamgarh, Madhya Pradesh.',
  updatedAt: '2025-09-08',
};

const VALID_ROUTES = new Set<PageRoute>([
  'home',
  'about',
  'services',
  'cases',
  'gallery',
  'news',
  'contact',
  'admin',
]);

function readRouteFromHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as PageRoute;
  return VALID_ROUTES.has(hash) ? hash : 'home';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() => readRouteFromHash());
  const [lang, setLang] = useState<Language>('hi');
  const [contactSubject, setContactSubject] = useState('');
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [profile, setProfile] = useState<ProfileData>(FALLBACK_PROFILE);
  const [cases, setCases] = useState<CaseUpdate[]>([]);
  const [articles, setArticles] = useState<LegalArticle[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loadError, setLoadError] = useState('');
  const [backendAvailable, setBackendAvailable] = useState(true);

  const refreshData = useCallback(async () => {
    try {
      const data = await fetchPublicBootstrap();
      setProfile(data.profile);
      setCases(data.cases);
      setArticles(data.articles);
      setGallery(data.gallery);
      setBackendAvailable(data.backendAvailable !== false);
      setLoadError('');
    } catch {
      setBackendAvailable(false);
      setLoadError('');
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRouteFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: PageRoute, subject?: string) => {
    if (subject) setContactSubject(subject);
    setRoute(next);
    window.location.hash = next === 'home' ? '' : `#/${next}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F2] text-[#2B1B0E]">
      <Header
        route={route}
        lang={lang}
        profile={profile}
        isAdmin={Boolean(adminToken)}
        onNavigate={navigate}
        onLanguageChange={setLang}
      />

      {loadError && (
        <div className="bg-[#FDF2F0] border-b border-[#E5B8B0] text-[#8B261D] text-xs px-4 py-2 text-center">
          {loadError}
        </div>
      )}

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            lang={lang}
            profile={profile}
            cases={cases}
            articles={articles}
            onNavigate={navigate}
          />
        )}
        {route === 'about' && (
          <AboutPage lang={lang} profile={profile} onNavigate={navigate} />
        )}
        {route === 'services' && <ServicesPage lang={lang} onNavigate={navigate} />}
        {route === 'cases' && <CasesPage lang={lang} cases={cases} />}
        {route === 'gallery' && <GalleryPage lang={lang} items={gallery} />}
        {route === 'news' && <NewsPage lang={lang} articles={articles} />}
        {route === 'contact' && (
          <ContactPage
            lang={lang}
            profile={profile}
            initialSubject={contactSubject}
            backendAvailable={backendAvailable}
          />
        )}
        {route === 'admin' && (
          <AdminPage
            lang={lang}
            token={adminToken}
            profile={profile}
            cases={cases}
            articles={articles}
            gallery={gallery}
            onTokenChange={setAdminToken}
            onDataRefresh={refreshData}
          />
        )}
      </main>

      <Footer lang={lang} profile={profile} onNavigate={navigate} />
      {route !== 'admin' && <FloatingWhatsApp profile={profile} lang={lang} />}
    </div>
  );
}
