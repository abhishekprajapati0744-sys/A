import {
  BookOpen,
  Download,
  FileText,
  ImagePlus,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useCallback, useEffect, useState } from 'react';
import { ChamberLogo } from '../components/ChamberLogo';
import { formatCategoryLabel, formatDisplayDate, formatGalleryCategory } from '../i18n/content';
import {
  changeAdminPassword,
  createArticle,
  createCaseUpdate,
  createGalleryItem,
  deleteAdminMessage,
  deleteArticle,
  deleteCaseUpdate,
  deleteGalleryItem,
  downloadDatabaseBackup,
  fetchAdminMessages,
  fetchAuthStatus,
  loginAdmin,
  logoutAdmin,
  markMessageRead,
  setupAdminAccount,
  updateArticle,
  updateCaseUpdate,
  updateProfile,
  uploadImageFile,
} from '../lib/api';
import type {
  AuthStatus,
  CaseStatusType,
  CaseUpdate,
  ContactMessage,
  GalleryCategory,
  GalleryItem,
  Language,
  LegalArticle,
  ProfileData,
} from '../types';

interface AdminPageProps {
  lang: Language;
  token: string | null;
  profile: ProfileData;
  cases: CaseUpdate[];
  articles: LegalArticle[];
  gallery: GalleryItem[];
  onTokenChange: (token: string | null) => void;
  onDataRefresh: () => Promise<void>;
}

type AdminTab = 'cases' | 'articles' | 'gallery' | 'messages' | 'settings';

const todayIso = () => new Date().toISOString().slice(0, 10);

export function AdminPage({
  lang,
  token,
  profile,
  cases,
  articles,
  gallery,
  onTokenChange,
  onDataRefresh,
}: AdminPageProps) {
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [authEmail, setAuthEmail] = useState('abhishekprajapati0744@gmail.com');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirm, setAuthConfirm] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('cases');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // Case form state
  const [editingCaseId, setEditingCaseId] = useState<string | null>(null);
  const [caseForm, setCaseForm] = useState({
    titleHi: '',
    titleEn: '',
    caseNumber: '',
    courtNameHi: 'जिला एवं सत्र न्यायालय, टीकमगढ़',
    courtNameEn: 'District & Sessions Court, Tikamgarh',
    category: 'civil',
    summaryHi: '',
    summaryEn: '',
    statusHi: 'सुनवाई हेतु लंबित',
    statusEn: 'Pending for Hearing',
    statusType: 'hearing' as CaseStatusType,
    updatedDate: todayIso(),
  });

  // Article form state
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [articleForm, setArticleForm] = useState({
    titleHi: '',
    titleEn: '',
    category: 'general',
    excerptHi: '',
    excerptEn: '',
    bodyHi: '',
    bodyEn: '',
    author: 'Adv. Abhishek Prajapati',
    publishedDate: todayIso(),
    readTimeMin: 3,
    imageUrl: '',
  });
  const [uploadingArticleImg, setUploadingArticleImg] = useState(false);

  // Gallery form state
  const [galleryForm, setGalleryForm] = useState({
    titleHi: '',
    titleEn: '',
    captionHi: '',
    captionEn: '',
    category: 'advocate' as GalleryCategory,
    date: todayIso(),
    imageUrl: '',
  });
  const [uploadingGalleryImg, setUploadingGalleryImg] = useState(false);

  // Profile form state
  const [profileForm, setProfileForm] = useState<ProfileData>(profile);
  const [uploadingPortrait, setUploadingPortrait] = useState(false);

  // Password change state
  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNext, setPwNext] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');

  useEffect(() => {
    setProfileForm(profile);
  }, [profile]);

  const showToast = useCallback((type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  }, []);

  const loadStatus = useCallback(async () => {
    setLoadingStatus(true);
    try {
      const status = await fetchAuthStatus(token);
      setAuthStatus(status);
      setAuthEmail(status.adminEmail || 'abhishekprajapati0744@gmail.com');
      if (token && !status.authenticated) {
        onTokenChange(null);
      }
    } catch {
      setAuthStatus({
        setupRequired: false,
        envOverride: false,
        adminEmail: 'abhishekprajapati0744@gmail.com',
        authenticated: false,
        backendAvailable: false,
      });
    } finally {
      setLoadingStatus(false);
    }
  }, [token, onTokenChange]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const loadMessages = useCallback(async () => {
    if (!token) return;
    setLoadingMessages(true);
    try {
      const res = await fetchAdminMessages(token);
      setMessages(res.messages);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Unable to load messages.');
    } finally {
      setLoadingMessages(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    if (token && authStatus?.authenticated) {
      void loadMessages();
    }
  }, [token, authStatus?.authenticated, loadMessages]);

  // --- Auth Handlers ---
  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await setupAdminAccount({
        email: authEmail,
        password: authPassword,
        confirmPassword: authConfirm,
      });
      onTokenChange(res.token);
      setAuthPassword('');
      setAuthConfirm('');
      setAuthStatus((prev) =>
        prev ? { ...prev, setupRequired: false, authenticated: true } : prev
      );
      showToast(
        'ok',
        lang === 'hi'
          ? 'एडमिन खाता सफलतापूर्वक सुरक्षित कर दिया गया है।'
          : 'Admin password created and securely hashed.'
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await loginAdmin({ email: authEmail, password: authPassword });
      onTokenChange(res.token);
      setAuthPassword('');
      setAuthStatus((prev) => (prev ? { ...prev, authenticated: true } : prev));
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin(token);
    onTokenChange(null);
    setMessages([]);
    setAuthStatus((prev) => (prev ? { ...prev, authenticated: false } : prev));
  };

  // --- Upload Handlers (Mobile + Desktop File Input) ---
  const handleUploadPhoto = async (
    e: ChangeEvent<HTMLInputElement>,
    target: 'gallery' | 'portrait' | 'article'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !token) return;

    if (target === 'gallery') setUploadingGalleryImg(true);
    if (target === 'portrait') setUploadingPortrait(true);
    if (target === 'article') setUploadingArticleImg(true);

    try {
      const url = await uploadImageFile(token, file);
      if (target === 'gallery') setGalleryForm((p) => ({ ...p, imageUrl: url }));
      if (target === 'portrait') setProfileForm((p) => ({ ...p, photoUrl: url }));
      if (target === 'article') setArticleForm((p) => ({ ...p, imageUrl: url }));
      showToast(
        'ok',
        lang === 'hi' ? 'फोटो सुरक्षित रूप से अपलोड हो गई।' : 'Photo uploaded securely.'
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      if (target === 'gallery') setUploadingGalleryImg(false);
      if (target === 'portrait') setUploadingPortrait(false);
      if (target === 'article') setUploadingArticleImg(false);
    }
  };

  // --- Case CRUD ---
  const resetCaseForm = () => {
    setEditingCaseId(null);
    setCaseForm({
      titleHi: '',
      titleEn: '',
      caseNumber: '',
      courtNameHi: 'जिला एवं सत्र न्यायालय, टीकमगढ़',
      courtNameEn: 'District & Sessions Court, Tikamgarh',
      category: 'civil',
      summaryHi: '',
      summaryEn: '',
      statusHi: 'सुनवाई हेतु लंबित',
      statusEn: 'Pending for Hearing',
      statusType: 'hearing',
      updatedDate: todayIso(),
    });
  };

  const handleSaveCase = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      if (editingCaseId) {
        await updateCaseUpdate(token, editingCaseId, caseForm);
        showToast('ok', lang === 'hi' ? 'केस अपडेट संशोधित हो गया।' : 'Case update saved.');
      } else {
        await createCaseUpdate(token, caseForm);
        showToast('ok', lang === 'hi' ? 'नया केस अपडेट प्रकाशित हो गया।' : 'Case update published.');
      }
      resetCaseForm();
      await onDataRefresh();
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save case update.');
    }
  };

  const handleDeleteCase = async (id: string) => {
    if (!token) return;
    try {
      await deleteCaseUpdate(token, id);
      if (editingCaseId === id) resetCaseForm();
      await onDataRefresh();
      showToast('ok', lang === 'hi' ? 'केस अपडेट हटाया गया।' : 'Case update deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  // --- Article CRUD ---
  const resetArticleForm = () => {
    setEditingArticleId(null);
    setArticleForm({
      titleHi: '',
      titleEn: '',
      category: 'general',
      excerptHi: '',
      excerptEn: '',
      bodyHi: '',
      bodyEn: '',
      author: 'Adv. Abhishek Prajapati',
      publishedDate: todayIso(),
      readTimeMin: 3,
      imageUrl: '',
    });
  };

  const handleSaveArticle = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      if (editingArticleId) {
        await updateArticle(token, editingArticleId, articleForm);
        showToast('ok', lang === 'hi' ? 'लेख अपडेट हो गया।' : 'Article updated.');
      } else {
        await createArticle(token, articleForm);
        showToast('ok', lang === 'hi' ? 'नया लेख प्रकाशित हो गया।' : 'Article published.');
      }
      resetArticleForm();
      await onDataRefresh();
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save article.');
    }
  };

  const handleDeleteArticle = async (id: string) => {
    if (!token) return;
    try {
      await deleteArticle(token, id);
      if (editingArticleId === id) resetArticleForm();
      await onDataRefresh();
      showToast('ok', lang === 'hi' ? 'लेख हटा दिया गया।' : 'Article deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  // --- Gallery CRUD ---
  const handleSaveGallery = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!galleryForm.imageUrl) {
      showToast('err', lang === 'hi' ? 'कृपया पहले फोटो चुनें।' : 'Please upload a photo first.');
      return;
    }
    try {
      await createGalleryItem(token, galleryForm);
      setGalleryForm({
        titleHi: '',
        titleEn: '',
        captionHi: '',
        captionEn: '',
        category: 'advocate',
        date: todayIso(),
        imageUrl: '',
      });
      await onDataRefresh();
      showToast('ok', lang === 'hi' ? 'फोटो गैलरी में जोड़ दी गई।' : 'Photo added to gallery.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to add gallery item.');
    }
  };

  const handleDeleteGallery = async (id: string) => {
    if (!token) return;
    try {
      await deleteGalleryItem(token, id);
      await onDataRefresh();
      showToast('ok', lang === 'hi' ? 'फोटो हटाई गई।' : 'Photo deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  // --- Profile Save ---
  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await updateProfile(token, profileForm);
      await onDataRefresh();
      showToast('ok', lang === 'hi' ? 'प्रोफाइल एवं चैम्बर विवरण सुरक्षित हो गया।' : 'Profile updated.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update profile.');
    }
  };

  // --- Password Change ---
  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const res = await changeAdminPassword(token, {
        currentPassword: pwCurrent,
        newPassword: pwNext,
        confirmPassword: pwConfirm,
      });
      onTokenChange(res.token);
      setPwCurrent('');
      setPwNext('');
      setPwConfirm('');
      showToast('ok', lang === 'hi' ? 'पासवर्ड सफलतापूर्वक बदल गया।' : 'Password updated successfully.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Password change failed.');
    }
  };

  // --- Backup Download ---
  const handleBackup = async () => {
    if (!token) return;
    try {
      await downloadDatabaseBackup(token);
      showToast('ok', lang === 'hi' ? 'डेटाबेस बैकअप डाउनलोड हो गया।' : 'Database backup downloaded.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Backup download failed.');
    }
  };

  // --- Loading ---
  if (loadingStatus) {
    return (
      <div className="py-24 text-center text-sm text-[#6B5744]">
        {lang === 'hi' ? 'सुरक्षित कनेक्शन सत्यापित किया जा रहा है...' : 'Checking authentication...'}
      </div>
    );
  }

  // --- Auth Gate (One-Time Setup or Login) ---
  if (!token || !authStatus?.authenticated) {
    if (authStatus?.backendAvailable === false) {
      return (
        <div className="bg-[#FBF8F2] py-14 sm:py-20 px-4">
          <div className="max-w-lg mx-auto bg-[#FFFFFF] border border-[#DCD1BD] p-7 sm:p-9 space-y-5 text-center">
            <div className="flex flex-col items-center space-y-3">
              <ChamberLogo size="lg" className="w-20 h-20 p-1.5" />
              <h1 className="font-display text-2xl font-semibold text-[#2B1B0E]">
                {lang === 'hi' ? 'एडमिन पैनल के लिए सर्वर आवश्यक' : 'Backend Required for Admin Panel'}
              </h1>
            </div>
            <p className="text-sm text-[#4B3929] leading-relaxed">
              {lang === 'hi'
                ? 'यह वेबसाइट वर्तमान में स्टैटिक होस्टिंग (जैसे Netlify) मोड में चल रही है। सभी सार्वजनिक पेज और संपर्क फॉर्म (Netlify Forms) पूरी तरह कार्यशील हैं, जबकि सुरक्षित एडमिन लॉगिन, फोटो अपलोड और लाइव केस/लेख अपडेट के लिए Node.js सर्वर (server.ts) या डेटाबेस सेवा (जैसे Firebase/Supabase) को होस्ट करना आवश्यक है।'
                : 'This site is currently running in static hosting mode (e.g., Netlify). All public pages and the contact form (via Netlify Forms) work out of the box. Live Admin login, photo uploads, and database updates require hosting server.ts on a Node.js host or connecting a cloud database.'}
            </p>
            <div className="pt-2 border-t border-[#EBE2D2] text-xs text-[#6B5744] space-y-1">
              <p>
                {lang === 'hi' ? 'अधिकृत ईमेल:' : 'Authorized Email:'}{' '}
                <span className="font-medium text-[#2B1B0E]">{authStatus.adminEmail}</span>
              </p>
            </div>
          </div>
        </div>
      );
    }

    const isSetup = Boolean(authStatus?.setupRequired);

    return (
      <div className="bg-[#FBF8F2] py-14 sm:py-20 px-4">
        <div className="max-w-md mx-auto bg-[#FFFFFF] border border-[#DCD1BD] p-7 sm:p-9 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <ChamberLogo size="lg" className="w-20 h-20 p-1.5" />
            <div>
              <h1 className="font-display text-2xl font-semibold text-[#2B1B0E]">
                {isSetup
                  ? lang === 'hi'
                    ? 'प्रथम-बार एडमिन पासवर्ड सेटअप'
                    : 'First-Time Admin Setup'
                  : lang === 'hi'
                  ? 'एडमिन लॉगिन'
                  : 'Admin Login'}
              </h1>
              <p className="text-xs text-[#6B5744] mt-1">
                {isSetup
                  ? lang === 'hi'
                    ? 'अधिकृत अधिवक्ता खाता सुरक्षित करने के लिए अपना पासवर्ड निर्धारित करें।'
                    : 'Create a strong password to claim the authorized advocate dashboard.'
                  : lang === 'hi'
                  ? 'केवल अधिकृत अधिवक्ता (Adv. Abhishek Prajapati) हेतु सुरक्षित प्रवेश।'
                  : 'Restricted access for authorized advocate only.'}
              </p>
            </div>
          </div>

          {authError && (
            <div className="p-3 bg-[#FDF2F0] border border-[#E5B8B0] text-[#8B261D] text-xs">
              {authError}
            </div>
          )}

          <form onSubmit={isSetup ? handleSetup : handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#3F2A17]">
                {lang === 'hi' ? 'अधिकृत ईमेल' : 'Authorized Email'}
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FBF8F2] border border-[#DCD1BD] text-sm text-[#2B1B0E]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[#3F2A17]">
                {isSetup
                  ? lang === 'hi'
                    ? 'नया सुरक्षित पासवर्ड (न्यूनतम 8 अक्षर)'
                    : 'Create Password (min 8 chars)'
                  : lang === 'hi'
                  ? 'पासवर्ड'
                  : 'Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={isSetup ? 8 : 1}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                className="w-full px-3.5 py-2.5 bg-[#FBF8F2] border border-[#DCD1BD] text-sm text-[#2B1B0E]"
              />
            </div>

            {isSetup && (
              <div className="space-y-1.5">
                <label htmlFor="admin-confirm" className="block text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'पासवर्ड पुनः दर्ज करें' : 'Confirm Password'}
                </label>
                <input
                  id="admin-confirm"
                  type="password"
                  required
                  minLength={8}
                  value={authConfirm}
                  onChange={(e) => setAuthConfirm(e.target.value)}
                  autoComplete="new-password"
                  className="w-full px-3.5 py-2.5 bg-[#FBF8F2] border border-[#DCD1BD] text-sm text-[#2B1B0E]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-3 bg-[#2B1B0E] hover:bg-[#3F2A17] disabled:opacity-60 text-[#FBF8F2] text-sm font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>
                {authBusy
                  ? lang === 'hi'
                    ? 'कृपया प्रतीक्षा करें...'
                    : 'Please wait...'
                  : isSetup
                  ? lang === 'hi'
                    ? 'खाता सुरक्षित करें और लॉगिन करें'
                    : 'Save Password & Sign In'
                  : lang === 'hi'
                  ? 'सुरक्षित लॉगिन करें'
                  : 'Sign In'}
              </span>
            </button>
          </form>

          <p className="text-[11px] text-[#6B5744] text-center flex items-center justify-center gap-1.5 pt-2 border-t border-[#EBE2D2]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#9F7227] shrink-0" />
            <span>
              {lang === 'hi'
                ? 'पासवर्ड सर्वर पर सुरक्षित एन्क्रिप्टेड हैश में सेव होता है।'
                : 'Passwords are stored securely as salted hashes on the server.'}
            </span>
          </p>
        </div>
      </div>
    );
  }

  const unreadCount = messages.filter((m) => !m.read).length;

  const tabs: { key: AdminTab; labelHi: string; labelEn: string; icon: typeof FileText }[] = [
    { key: 'cases', labelHi: 'केस अपडेट', labelEn: 'Case Updates', icon: FileText },
    { key: 'articles', labelHi: 'कानूनी लेख', labelEn: 'Articles', icon: BookOpen },
    { key: 'gallery', labelHi: 'फोटो गैलरी', labelEn: 'Gallery', icon: ImagePlus },
    {
      key: 'messages',
      labelHi: `संदेश${unreadCount > 0 ? ` (${unreadCount})` : ''}`,
      labelEn: `Messages${unreadCount > 0 ? ` (${unreadCount})` : ''}`,
      icon: Mail,
    },
    { key: 'settings', labelHi: 'प्रोफाइल एवं सुरक्षा', labelEn: 'Profile & Security', icon: UserCheck },
  ];

  return (
    <div className="bg-[#FBF8F2] py-10 lg:py-12 min-h-[75vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Top Admin Bar */}
        <div className="bg-[#2B1B0E] text-[#F4EFE5] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-xl sm:text-2xl text-white font-semibold">
              {lang === 'hi' ? 'एडमिन डैशबोर्ड' : 'Admin Dashboard'}
            </h1>
            <p className="text-xs text-[#DFBA73]">
              कानून मित्र – Adv. Abhishek Prajapati · {authStatus.adminEmail}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleBackup}
              className="px-4 py-2 bg-[#3F2A17] hover:bg-[#523820] border border-[#9F7227]/60 text-xs font-medium text-[#FBF8F2] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'बैकअप डाउनलोड' : 'Backup JSON'}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 bg-[#FFFFFF] text-[#2B1B0E] hover:bg-[#F4EFE5] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'लॉग आउट' : 'Sign Out'}</span>
            </button>
          </div>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div className="bg-[#FFFFFF] border border-[#DCD1BD] p-4">
            <p className="text-xs text-[#6B5744]">{lang === 'hi' ? 'केस अपडेट' : 'Public Cases'}</p>
            <p className="font-display text-2xl font-semibold text-[#2B1B0E] mt-1">{cases.length}</p>
          </div>
          <div className="bg-[#FFFFFF] border border-[#DCD1BD] p-4">
            <p className="text-xs text-[#6B5744]">{lang === 'hi' ? 'प्रकाशित लेख' : 'Articles'}</p>
            <p className="font-display text-2xl font-semibold text-[#2B1B0E] mt-1">{articles.length}</p>
          </div>
          <div className="bg-[#FFFFFF] border border-[#DCD1BD] p-4">
            <p className="text-xs text-[#6B5744]">{lang === 'hi' ? 'गैलरी फोटो' : 'Gallery Photos'}</p>
            <p className="font-display text-2xl font-semibold text-[#2B1B0E] mt-1">{gallery.length}</p>
          </div>
          <div className="bg-[#FFFFFF] border border-[#DCD1BD] p-4">
            <p className="text-xs text-[#6B5744]">{lang === 'hi' ? 'क्लाइंट संदेश' : 'Client Inquiries'}</p>
            <p className="font-display text-2xl font-semibold text-[#2B1B0E] mt-1">
              {messages.length}
            </p>
          </div>
        </div>

        {notice && (
          <div
            className={`p-3.5 text-sm border ${
              notice.type === 'ok'
                ? 'bg-[#EEF6F0] border-[#A3CBAE] text-[#1E5631]'
                : 'bg-[#FDF2F0] border-[#E5B8B0] text-[#8B261D]'
            }`}
          >
            {notice.text}
          </div>
        )}

        {/* Tab Bar */}
        <div className="flex flex-wrap gap-2 border-b border-[#DCD1BD] pb-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2.5 text-xs sm:text-sm font-medium border inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#2B1B0E] text-[#FBF8F2] border-[#2B1B0E]'
                    : 'bg-[#FFFFFF] text-[#3F2A17] border-[#DCD1BD] hover:border-[#9F7227]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{lang === 'hi' ? tab.labelHi : tab.labelEn}</span>
              </button>
            );
          })}
        </div>

        {/* === TAB 1: CASE UPDATES === */}
        {activeTab === 'cases' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveCase}
              className="lg:col-span-5 bg-[#FFFFFF] border border-[#DCD1BD] p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#EBE2D2] pb-3">
                <h2 className="font-serif text-xl font-semibold text-[#2B1B0E]">
                  {editingCaseId
                    ? lang === 'hi'
                      ? 'केस अपडेट संपादित करें'
                      : 'Edit Case Update'
                    : lang === 'hi'
                    ? 'नया सार्वजनिक केस अपडेट जोड़ें'
                    : 'Add Public Case Update'}
                </h2>
                {editingCaseId && (
                  <button
                    type="button"
                    onClick={resetCaseForm}
                    className="text-xs text-[#7B5416] hover:underline cursor-pointer"
                  >
                    {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                  </button>
                )}
              </div>

              <p className="text-[11px] text-[#6B5744] bg-[#FBF8F2] border border-[#EBE2D2] p-2.5">
                {lang === 'hi'
                  ? 'चेतावनी: किसी भी क्लाइंट का निजी नाम, मोबाइल नंबर या गोपनीय दस्तावेज यहाँ न लिखें।'
                  : 'Privacy Reminder: Never enter private client identities or confidential documents.'}
              </p>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'केस का शीर्षक (हिंदी) *' : 'Case Title (Hindi) *'}
                </label>
                <input
                  type="text"
                  required
                  value={caseForm.titleHi}
                  onChange={(e) => setCaseForm((p) => ({ ...p, titleHi: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'Case Title (English)' : 'Case Title (English)'}
                </label>
                <input
                  type="text"
                  value={caseForm.titleEn}
                  onChange={(e) => setCaseForm((p) => ({ ...p, titleEn: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'केस नंबर (वैकल्पिक)' : 'Case Number (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={caseForm.caseNumber}
                    onChange={(e) => setCaseForm((p) => ({ ...p, caseNumber: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'अपडेट तिथि' : 'Updated Date'}
                  </label>
                  <input
                    type="date"
                    value={caseForm.updatedDate}
                    onChange={(e) => setCaseForm((p) => ({ ...p, updatedDate: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'श्रेणी' : 'Category'}
                  </label>
                  <select
                    value={caseForm.category}
                    onChange={(e) => setCaseForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                  >
                    <option value="civil">Civil / सिविल</option>
                    <option value="criminal">Criminal / क्रिमिनल</option>
                    <option value="property">Property / संपत्ति</option>
                    <option value="revenue">Revenue / राजस्व</option>
                    <option value="family">Family / पारिवारिक</option>
                    <option value="bail">Bail / जमानत</option>
                    <option value="consumer">Consumer / उपभोक्ता</option>
                    <option value="rti">RTI</option>
                    <option value="railway">Railway Claim</option>
                    <option value="highcourt">High Court / हाईकोर्ट</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'स्थिति प्रकार' : 'Status Type'}
                  </label>
                  <select
                    value={caseForm.statusType}
                    onChange={(e) =>
                      setCaseForm((p) => ({ ...p, statusType: e.target.value as CaseStatusType }))
                    }
                    className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                  >
                    <option value="hearing">Hearing / सुनवाई</option>
                    <option value="argument">Arguments / बहस</option>
                    <option value="filed">Filed / नोटिस जारी</option>
                    <option value="order">Order / आदेश</option>
                    <option value="disposed">Disposed / निराकृत</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'न्यायालय का नाम (हिंदी)' : 'Court Name (Hindi)'}
                </label>
                <input
                  type="text"
                  value={caseForm.courtNameHi}
                  onChange={(e) => setCaseForm((p) => ({ ...p, courtNameHi: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'Court Name (English)' : 'Court Name (English)'}
                </label>
                <input
                  type="text"
                  value={caseForm.courtNameEn}
                  onChange={(e) => setCaseForm((p) => ({ ...p, courtNameEn: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'सार्वजनिक स्थिति (हिंदी)' : 'Public Status (Hindi)'}
                  </label>
                  <input
                    type="text"
                    value={caseForm.statusHi}
                    onChange={(e) => setCaseForm((p) => ({ ...p, statusHi: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'Status (English)' : 'Status (English)'}
                  </label>
                  <input
                    type="text"
                    value={caseForm.statusEn}
                    onChange={(e) => setCaseForm((p) => ({ ...p, statusEn: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'सामान्य विवरण (हिंदी)' : 'General Summary (Hindi)'}
                </label>
                <textarea
                  rows={3}
                  value={caseForm.summaryHi}
                  onChange={(e) => setCaseForm((p) => ({ ...p, summaryHi: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'General Summary (English)' : 'General Summary (English)'}
                </label>
                <textarea
                  rows={2}
                  value={caseForm.summaryEn}
                  onChange={(e) => setCaseForm((p) => ({ ...p, summaryEn: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#2B1B0E] hover:bg-[#3F2A17] text-[#FBF8F2] text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {editingCaseId
                    ? lang === 'hi'
                      ? 'अपडेट सुरक्षित करें'
                      : 'Save Changes'
                    : lang === 'hi'
                    ? 'केस अपडेट प्रकाशित करें'
                    : 'Publish Case Update'}
                </span>
              </button>
            </form>

            <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#DCD1BD] divide-y divide-[#EBE2D2]">
              {cases.length === 0 ? (
                <p className="p-8 text-sm text-[#6B5744] text-center">
                  {lang === 'hi' ? 'कोई केस अपडेट नहीं है।' : 'No case updates yet.'}
                </p>
              ) : (
                cases.map((item) => (
                  <div key={item.id} className="p-5 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#7B5416] tabular-nums">
                          {formatCategoryLabel(item.category, lang)} ·{' '}
                          {formatDisplayDate(item.updatedDate, lang)}
                        </p>
                        <h3 className="font-serif text-lg font-semibold text-[#2B1B0E]">
                          {lang === 'hi' ? item.titleHi : item.titleEn}
                        </h3>
                        <p className="text-xs text-[#5E4B39]">
                          {lang === 'hi' ? item.courtNameHi : item.courtNameEn} ·{' '}
                          {lang === 'hi' ? item.statusHi : item.statusEn}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCaseId(item.id);
                            setCaseForm({
                              titleHi: item.titleHi,
                              titleEn: item.titleEn,
                              caseNumber: item.caseNumber,
                              courtNameHi: item.courtNameHi,
                              courtNameEn: item.courtNameEn,
                              category: item.category,
                              summaryHi: item.summaryHi,
                              summaryEn: item.summaryEn,
                              statusHi: item.statusHi,
                              statusEn: item.statusEn,
                              statusType: item.statusType,
                              updatedDate: item.updatedDate,
                            });
                          }}
                          className="p-2 border border-[#DCD1BD] text-[#2B1B0E] hover:bg-[#F4EFE5] cursor-pointer"
                          aria-label="Edit case"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCase(item.id)}
                          className="p-2 border border-[#E5B8B0] text-[#8B261D] hover:bg-[#FDF2F0] cursor-pointer"
                          aria-label="Delete case"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* === TAB 2: ARTICLES === */}
        {activeTab === 'articles' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveArticle}
              className="lg:col-span-5 bg-[#FFFFFF] border border-[#DCD1BD] p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#EBE2D2] pb-3">
                <h2 className="font-serif text-xl font-semibold text-[#2B1B0E]">
                  {editingArticleId
                    ? lang === 'hi'
                      ? 'लेख संपादित करें'
                      : 'Edit Article'
                    : lang === 'hi'
                    ? 'नया कानूनी लेख / समाचार प्रकाशित करें'
                    : 'Publish Legal Article'}
                </h2>
                {editingArticleId && (
                  <button
                    type="button"
                    onClick={resetArticleForm}
                    className="text-xs text-[#7B5416] hover:underline cursor-pointer"
                  >
                    {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'शीर्षक (हिंदी) *' : 'Title (Hindi) *'}
                </label>
                <input
                  type="text"
                  required
                  value={articleForm.titleHi}
                  onChange={(e) => setArticleForm((p) => ({ ...p, titleHi: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">Title (English)</label>
                <input
                  type="text"
                  value={articleForm.titleEn}
                  onChange={(e) => setArticleForm((p) => ({ ...p, titleEn: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'श्रेणी' : 'Category'}
                  </label>
                  <select
                    value={articleForm.category}
                    onChange={(e) => setArticleForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full px-2.5 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-xs"
                  >
                    <option value="general">Awareness / जागरूकता</option>
                    <option value="property">Property / संपत्ति</option>
                    <option value="rti">RTI</option>
                    <option value="notice">Notice / नोटिस</option>
                    <option value="consumer">Consumer / उपभोक्ता</option>
                    <option value="bail">Bail / जमानत</option>
                    <option value="highcourt">High Court / हाईकोर्ट</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'तिथि' : 'Date'}
                  </label>
                  <input
                    type="date"
                    value={articleForm.publishedDate}
                    onChange={(e) =>
                      setArticleForm((p) => ({ ...p, publishedDate: e.target.value }))
                    }
                    className="w-full px-2.5 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-xs tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'मिनट' : 'Min Read'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={articleForm.readTimeMin}
                    onChange={(e) =>
                      setArticleForm((p) => ({ ...p, readTimeMin: Number(e.target.value) || 3 }))
                    }
                    className="w-full px-2.5 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-xs tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'कवर फोटो (वैकल्पिक, मोबाइल/कंप्यूटर)' : 'Cover Image (Optional)'}
                </label>
                <div className="flex items-center gap-3">
                  <label className="px-3.5 py-2 bg-[#FBF8F2] border border-[#DCD1BD] hover:border-[#9F7227] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingArticleImg
                        ? lang === 'hi'
                          ? 'अपलोड...'
                          : 'Uploading...'
                        : lang === 'hi'
                        ? 'फोटो चुनें'
                        : 'Choose Image'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleUploadPhoto(e, 'article')}
                    />
                  </label>
                  {articleForm.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setArticleForm((p) => ({ ...p, imageUrl: '' }))}
                      className="text-xs text-[#8B261D] hover:underline cursor-pointer"
                    >
                      {lang === 'hi' ? 'हटाएँ' : 'Remove'}
                    </button>
                  )}
                </div>
                {articleForm.imageUrl && (
                  <img
                    src={articleForm.imageUrl}
                    alt="Cover preview"
                    className="h-24 w-auto border border-[#DCD1BD] object-cover mt-2"
                  />
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'सारांश (हिंदी)' : 'Excerpt (Hindi)'}
                </label>
                <textarea
                  rows={2}
                  value={articleForm.excerptHi}
                  onChange={(e) => setArticleForm((p) => ({ ...p, excerptHi: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'पूर्ण लेख (हिंदी)' : 'Full Article (Hindi)'}
                </label>
                <textarea
                  rows={5}
                  value={articleForm.bodyHi}
                  onChange={(e) => setArticleForm((p) => ({ ...p, bodyHi: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">Excerpt (English)</label>
                <textarea
                  rows={2}
                  value={articleForm.excerptEn}
                  onChange={(e) => setArticleForm((p) => ({ ...p, excerptEn: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">Full Article (English)</label>
                <textarea
                  rows={4}
                  value={articleForm.bodyEn}
                  onChange={(e) => setArticleForm((p) => ({ ...p, bodyEn: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#2B1B0E] hover:bg-[#3F2A17] text-[#FBF8F2] text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {editingArticleId
                    ? lang === 'hi'
                      ? 'लेख अपडेट करें'
                      : 'Update Article'
                    : lang === 'hi'
                    ? 'लेख प्रकाशित करें'
                    : 'Publish Article'}
                </span>
              </button>
            </form>

            <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#DCD1BD] divide-y divide-[#EBE2D2]">
              {articles.length === 0 ? (
                <p className="p-8 text-sm text-[#6B5744] text-center">
                  {lang === 'hi' ? 'कोई लेख नहीं है।' : 'No articles published yet.'}
                </p>
              ) : (
                articles.map((art) => (
                  <div key={art.id} className="p-5 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#7B5416] tabular-nums">
                        {formatCategoryLabel(art.category, lang)} ·{' '}
                        {formatDisplayDate(art.publishedDate, lang)}
                      </p>
                      <h3 className="font-serif text-lg font-semibold text-[#2B1B0E]">
                        {lang === 'hi' ? art.titleHi : art.titleEn}
                      </h3>
                      <p className="text-xs text-[#5E4B39] line-clamp-2 mt-1">
                        {lang === 'hi' ? art.excerptHi : art.excerptEn}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingArticleId(art.id);
                          setArticleForm({
                            titleHi: art.titleHi,
                            titleEn: art.titleEn,
                            category: art.category,
                            excerptHi: art.excerptHi,
                            excerptEn: art.excerptEn,
                            bodyHi: art.bodyHi,
                            bodyEn: art.bodyEn,
                            author: art.author,
                            publishedDate: art.publishedDate,
                            readTimeMin: art.readTimeMin,
                            imageUrl: art.imageUrl || '',
                          });
                        }}
                        className="p-2 border border-[#DCD1BD] text-[#2B1B0E] hover:bg-[#F4EFE5] cursor-pointer"
                        aria-label="Edit article"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteArticle(art.id)}
                        className="p-2 border border-[#E5B8B0] text-[#8B261D] hover:bg-[#FDF2F0] cursor-pointer"
                        aria-label="Delete article"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* === TAB 3: PHOTO GALLERY === */}
        {activeTab === 'gallery' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveGallery}
              className="lg:col-span-5 bg-[#FFFFFF] border border-[#DCD1BD] p-6 space-y-4"
            >
              <h2 className="font-serif text-xl font-semibold text-[#2B1B0E] border-b border-[#EBE2D2] pb-3">
                {lang === 'hi' ? 'गैलरी में नई फोटो अपलोड करें' : 'Upload Photo to Gallery'}
              </h2>

              <div className="space-y-2">
                <label className="block w-full border border-dashed border-[#9F7227] bg-[#FBF8F2] p-6 text-center cursor-pointer hover:bg-[#F4EFE5] transition-colors">
                  <Upload className="w-7 h-7 text-[#9F7227] mx-auto mb-2" />
                  <span className="block text-sm font-medium text-[#2B1B0E]">
                    {uploadingGalleryImg
                      ? lang === 'hi'
                        ? 'फोटो अपलोड हो रही है...'
                        : 'Uploading image...'
                      : lang === 'hi'
                      ? 'मोबाइल या कंप्यूटर से फोटो चुनें'
                      : 'Choose photo from mobile or computer'}
                  </span>
                  <span className="block text-xs text-[#6B5744] mt-1">
                    JPG, PNG, WEBP · Max 5 MB
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleUploadPhoto(e, 'gallery')}
                  />
                </label>

                {galleryForm.imageUrl && (
                  <div className="border border-[#DCD1BD] p-2 bg-[#FFFFFF]">
                    <img
                      src={galleryForm.imageUrl}
                      alt="Uploaded preview"
                      className="w-full max-h-48 object-contain"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'शीर्षक (हिंदी) *' : 'Title (Hindi) *'}
                </label>
                <input
                  type="text"
                  required
                  value={galleryForm.titleHi}
                  onChange={(e) => setGalleryForm((p) => ({ ...p, titleHi: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">Title (English)</label>
                <input
                  type="text"
                  value={galleryForm.titleEn}
                  onChange={(e) => setGalleryForm((p) => ({ ...p, titleEn: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'श्रेणी' : 'Category'}
                  </label>
                  <select
                    value={galleryForm.category}
                    onChange={(e) =>
                      setGalleryForm((p) => ({ ...p, category: e.target.value as GalleryCategory }))
                    }
                    className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                  >
                    <option value="advocate">Advocate / अधिवक्ता</option>
                    <option value="chamber">Chamber / लॉ चैम्बर</option>
                    <option value="court">Court / न्यायालय</option>
                    <option value="events">Events / कार्यक्रम</option>
                    <option value="documents">Legal Desk / साहित्य</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'तिथि' : 'Date'}
                  </label>
                  <input
                    type="date"
                    value={galleryForm.date}
                    onChange={(e) => setGalleryForm((p) => ({ ...p, date: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'विवरण (हिंदी)' : 'Caption (Hindi)'}
                </label>
                <textarea
                  rows={2}
                  value={galleryForm.captionHi}
                  onChange={(e) => setGalleryForm((p) => ({ ...p, captionHi: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={uploadingGalleryImg || !galleryForm.imageUrl}
                className="w-full py-2.5 bg-[#2B1B0E] hover:bg-[#3F2A17] disabled:opacity-50 text-[#FBF8F2] text-sm font-medium cursor-pointer"
              >
                {lang === 'hi' ? 'गैलरी में जोड़ें' : 'Add to Gallery'}
              </button>
            </form>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#FFFFFF] border border-[#DCD1BD] overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#FBF8F2] p-2 flex items-center justify-center border-b border-[#EBE2D2]">
                    <img
                      src={item.imageUrl}
                      alt={lang === 'hi' ? item.titleHi : item.titleEn}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="p-4 flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-[#7B5416] tabular-nums">
                        {formatGalleryCategory(item.category, lang)} ·{' '}
                        {formatDisplayDate(item.date, lang)}
                      </p>
                      <h3 className="text-sm font-semibold text-[#2B1B0E]">
                        {lang === 'hi' ? item.titleHi : item.titleEn}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteGallery(item.id)}
                      className="p-1.5 border border-[#E5B8B0] text-[#8B261D] hover:bg-[#FDF2F0] cursor-pointer shrink-0"
                      aria-label="Delete photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === TAB 4: CLIENT MESSAGES === */}
        {activeTab === 'messages' && (
          <div className="bg-[#FFFFFF] border border-[#DCD1BD] divide-y divide-[#EBE2D2]">
            {loadingMessages ? (
              <p className="p-8 text-sm text-[#6B5744] text-center">
                {lang === 'hi' ? 'संदेश लोड हो रहे हैं...' : 'Loading inquiries...'}
              </p>
            ) : messages.length === 0 ? (
              <p className="p-8 text-sm text-[#6B5744] text-center">
                {lang === 'hi' ? 'अभी कोई क्लाइंट संदेश प्राप्त नहीं हुआ है।' : 'No client inquiries yet.'}
              </p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-5 sm:p-6 space-y-2.5 ${msg.read ? 'bg-[#FFFFFF]' : 'bg-[#FBF8F2]'}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-[#2B1B0E]">
                        {msg.name}{' '}
                        {!msg.read && (
                          <span className="text-xs font-sans font-semibold text-[#9F7227]">
                            · {lang === 'hi' ? 'नया' : 'New'}
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-[#6B5744] tabular-nums">
                        <a href={`tel:${msg.phone}`} className="text-[#7B5416] hover:underline">
                          {msg.phone}
                        </a>
                        {msg.email ? ` · ${msg.email}` : ''} · {formatDisplayDate(msg.createdAt, lang)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!token) return;
                          await markMessageRead(token, msg.id, !msg.read);
                          await loadMessages();
                        }}
                        className="px-3 py-1.5 text-xs border border-[#DCD1BD] text-[#2B1B0E] hover:bg-[#EBE2D2] cursor-pointer"
                      >
                        {msg.read
                          ? lang === 'hi'
                            ? 'अपठित करें'
                            : 'Mark Unread'
                          : lang === 'hi'
                          ? 'पठित चिह्नित करें'
                          : 'Mark Read'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!token) return;
                          await deleteAdminMessage(token, msg.id);
                          await loadMessages();
                        }}
                        className="p-1.5 border border-[#E5B8B0] text-[#8B261D] hover:bg-[#FDF2F0] cursor-pointer"
                        aria-label="Delete message"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-[#3F2A17]">{msg.subject}</p>
                  <p className="text-sm text-[#4B3929] leading-relaxed whitespace-pre-line">
                    {msg.message}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* === TAB 5: PROFILE & SECURITY === */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveProfile}
              className="lg:col-span-7 bg-[#FFFFFF] border border-[#DCD1BD] p-6 space-y-4"
            >
              <h2 className="font-serif text-xl font-semibold text-[#2B1B0E] border-b border-[#EBE2D2] pb-3">
                {lang === 'hi' ? 'अधिवक्ता फोटो एवं चैम्बर जानकारी' : 'Advocate Photo & Chamber Details'}
              </h2>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pb-2">
                {profileForm.photoUrl ? (
                  <img
                    src={profileForm.photoUrl}
                    alt="Advocate portrait"
                    className="w-24 h-28 object-cover object-top border border-[#DCD1BD]"
                  />
                ) : (
                  <ChamberLogo size="lg" className="w-24 h-24 p-2" />
                )}
                <div className="space-y-2">
                  <label className="px-4 py-2 bg-[#2B1B0E] text-[#FBF8F2] text-xs font-medium inline-flex items-center gap-2 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingPortrait
                        ? lang === 'hi'
                          ? 'अपलोड हो रहा है...'
                          : 'Uploading...'
                        : lang === 'hi'
                        ? 'अपनी नई फोटो अपलोड करें'
                        : 'Upload New Portrait'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleUploadPhoto(e, 'portrait')}
                    />
                  </label>
                  <p className="text-[11px] text-[#6B5744]">
                    {lang === 'hi'
                      ? 'मोबाइल या कंप्यूटर से JPG/PNG/WEBP फोटो अपलोड करें (अधिकतम 5 MB)।'
                      : 'Upload from mobile or desktop (JPG/PNG/WEBP, max 5 MB).'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'प्राथमिक मोबाइल' : 'Primary Mobile'}
                  </label>
                  <input
                    type="text"
                    value={profileForm.phonePrimary}
                    onChange={(e) => setProfileForm((p) => ({ ...p, phonePrimary: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'द्वितीयक मोबाइल (चैम्बर)' : 'Secondary Phone'}
                  </label>
                  <input
                    type="text"
                    value={profileForm.phoneSecondary}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, phoneSecondary: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">WhatsApp Number</label>
                  <input
                    type="text"
                    value={profileForm.whatsappNumber}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, whatsappNumber: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F2A17]">Email</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'चैम्बर समय (हिंदी)' : 'Office Hours (Hindi)'}
                </label>
                <input
                  type="text"
                  value={profileForm.officeHoursHi}
                  onChange={(e) => setProfileForm((p) => ({ ...p, officeHoursHi: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'परिचय (हिंदी)' : 'Biography (Hindi)'}
                </label>
                <textarea
                  rows={4}
                  value={profileForm.bioHi}
                  onChange={(e) => setProfileForm((p) => ({ ...p, bioHi: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 bg-[#2B1B0E] hover:bg-[#3F2A17] text-[#FBF8F2] text-sm font-medium cursor-pointer"
              >
                {lang === 'hi' ? 'प्रोफाइल सुरक्षित करें' : 'Save Chamber Profile'}
              </button>
            </form>

            {/* Security & Password Change */}
            <div className="lg:col-span-5 space-y-6">
              <form
                onSubmit={handlePasswordChange}
                className="bg-[#FFFFFF] border border-[#DCD1BD] p-6 space-y-4"
              >
                <h2 className="font-serif text-xl font-semibold text-[#2B1B0E] border-b border-[#EBE2D2] pb-3 flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-[#9F7227]" />
                  <span>{lang === 'hi' ? 'पासवर्ड बदलें' : 'Change Password'}</span>
                </h2>

                {authStatus.envOverride ? (
                  <p className="text-xs text-[#6B5744]">
                    {lang === 'hi'
                      ? 'पासवर्ड वर्तमान में सर्वर एनवायरनमेंट वेरिएबल (ADMIN_PASSCODE) द्वारा नियंत्रित है।'
                      : 'Password is currently managed by the ADMIN_PASSCODE environment variable.'}
                  </p>
                ) : (
                  <>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#3F2A17]">
                        {lang === 'hi' ? 'वर्तमान पासवर्ड' : 'Current Password'}
                      </label>
                      <input
                        type="password"
                        required
                        value={pwCurrent}
                        onChange={(e) => setPwCurrent(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#3F2A17]">
                        {lang === 'hi' ? 'नया पासवर्ड (न्यूनतम 8 अक्षर)' : 'New Password (min 8 chars)'}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={pwNext}
                        onChange={(e) => setPwNext(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#3F2A17]">
                        {lang === 'hi' ? 'नए पासवर्ड की पुष्टि' : 'Confirm New Password'}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={pwConfirm}
                        onChange={(e) => setPwConfirm(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FBF8F2] border border-[#DCD1BD] text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#2B1B0E] hover:bg-[#3F2A17] text-[#FBF8F2] text-sm font-medium cursor-pointer"
                    >
                      {lang === 'hi' ? 'पासवर्ड अपडेट करें' : 'Update Password'}
                    </button>
                  </>
                )}
              </form>

              <div className="bg-[#FFFFFF] border border-[#DCD1BD] p-6 space-y-3">
                <h3 className="font-serif text-lg font-semibold text-[#2B1B0E]">
                  {lang === 'hi' ? 'डेटाबेस बैकअप' : 'Database Backup'}
                </h3>
                <p className="text-xs text-[#5E4B39] leading-relaxed">
                  {lang === 'hi'
                    ? 'अपने सभी केस अपडेट, लेख, गैलरी प्रविष्टियाँ और संदेशों का सुरक्षित JSON बैकअप कभी भी डाउनलोड करें।'
                    : 'Download a clean JSON backup of all cases, articles, gallery records, and inquiries anytime.'}
                </p>
                <button
                  type="button"
                  onClick={handleBackup}
                  className="px-5 py-2.5 bg-[#FBF8F2] border border-[#9F7227] text-[#2B1B0E] hover:bg-[#EFE5CE] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#7B5416]" />
                  <span>{lang === 'hi' ? 'JSON बैकअप डाउनलोड करें' : 'Download JSON Backup'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
