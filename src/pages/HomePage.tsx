import { ArrowRight, MessageCircle, Scale, ShieldCheck } from 'lucide-react';
import { ChamberLogo } from '../components/ChamberLogo';
import { JusticeDivider, LawBookEmblem } from '../components/LawIcons';
import {
  ADVOCATE_CREDENTIALS,
  COPY,
  LEGAL_SERVICES,
  SITE_BRAND,
  formatCaseStatusTone,
  formatCategoryLabel,
  formatDisplayDate,
} from '../i18n/content';
import type { CaseUpdate, Language, LegalArticle, PageRoute, ProfileData } from '../types';

interface HomePageProps {
  lang: Language;
  profile: ProfileData;
  cases: CaseUpdate[];
  articles: LegalArticle[];
  onNavigate: (route: PageRoute, subject?: string) => void;
}

export function HomePage({ lang, profile, cases, articles, onNavigate }: HomePageProps) {
  const digits = profile.whatsappNumber.replace(/[^0-9]/g, '') || '918839086864';
  const waHref = `https://wa.me/${digits}?text=${encodeURIComponent(
    lang === 'hi'
      ? 'नमस्ते अधिवक्ता अभिषेक प्रजापति जी, मुझे कानूनी परामर्श चाहिए।'
      : 'Hello Adv. Abhishek Prajapati, I would like a legal consultation.'
  )}`;

  const featuredServices = LEGAL_SERVICES.slice(0, 6);
  const recentCases = cases.slice(0, 3);
  const recentArticles = articles.slice(0, 3);

  return (
    <div className="bg-[#FBF8F2]">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-[#FFFFFF] via-[#FBF8F2] to-[#F4EFE5] border-b border-[#DCD1BD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <p className="text-xs sm:text-sm font-medium tracking-wider text-[#7B5416]">
                {lang === 'hi'
                  ? `${ADVOCATE_CREDENTIALS.chamberHi} · टीकमगढ़, मध्य प्रदेश`
                  : `${ADVOCATE_CREDENTIALS.chamberEn} · Tikamgarh, Madhya Pradesh`}
              </p>

              <h1 className="font-display font-semibold text-[#2B1B0E] text-[clamp(2rem,4vw,3.4rem)] leading-[1.18] tracking-tight">
                {SITE_BRAND}
              </h1>

              <p className="font-serif italic text-xl sm:text-2xl lg:text-[26px] text-[#4A321C] leading-snug max-w-2xl mx-auto lg:mx-0">
                {COPY[lang].sloganLine1}
                <br />
                {COPY[lang].sloganLine2}
              </p>

              <p className="text-sm sm:text-base text-[#5E4B39] leading-relaxed max-w-2xl mx-auto lg:mx-0">
                {lang === 'hi'
                  ? 'जिला एवं सत्र न्यायालय, टीकमगढ़ में सिविल, क्रिमिनल, जमीन एवं संपत्ति विवाद, राजस्व, जमानत और हाईकोर्ट याचिका मामलों में निष्पक्ष एवं विश्वसनीय विधिक परामर्श।'
                  : 'Trusted legal representation and counsel before District & Sessions Court, Tikamgarh in civil, criminal, property, revenue, bail, and High Court matters.'}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="w-full sm:w-auto px-7 py-3.5 bg-[#2B1B0E] hover:bg-[#3F2A17] text-[#FBF8F2] text-sm font-medium tracking-wide transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{COPY[lang].bookConsultation}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-7 py-3.5 bg-[#FFFFFF] hover:bg-[#F4EFE5] text-[#2B1B0E] border border-[#9F7227]/60 text-sm font-medium tracking-wide transition-colors flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 text-[#1E6B3A]" />
                  <span>{COPY[lang].whatsappChat}</span>
                </a>
              </div>
            </div>

            {/* Right Prominent Real Logo Showcase */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="p-4 sm:p-5 bg-[#FFFFFF] border border-[#C8B899] shadow-[0_18px_45px_-28px_rgba(43,27,14,0.35)]">
                <div className="border border-[#DFBA73]/70 p-2 bg-[#FFFFFF]">
                  <ChamberLogo size="hero" className="border-0" />
                </div>
                <div className="mt-4 pt-3 border-t border-[#EBE2D2] text-center space-y-0.5">
                  <p className="text-xs font-medium text-[#2B1B0E]">
                    {lang === 'hi' ? ADVOCATE_CREDENTIALS.courtHi : ADVOCATE_CREDENTIALS.courtEn}
                  </p>
                  <p className="text-[11px] text-[#7B5416] tabular-nums">
                    {lang === 'hi' ? 'एनरोलमेंट संख्या:' : 'Enrollment No.:'}{' '}
                    {ADVOCATE_CREDENTIALS.enrollmentNumber}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Official Credentials Strip (4-Column Full-Width) */}
      <section className="bg-[#2B1B0E] text-[#F4EFE5] border-b border-[#5A422B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#4B3623]">
            <div className="py-6 px-3 sm:px-5 text-center">
              <p className="text-[11px] text-[#DFBA73] tracking-wider mb-1">
                {lang === 'hi' ? 'एनरोलमेंट नंबर' : 'Enrollment No.'}
              </p>
              <p className="font-display text-base sm:text-lg text-white tabular-nums">
                {ADVOCATE_CREDENTIALS.enrollmentNumber}
              </p>
            </div>
            <div className="py-6 px-3 sm:px-5 text-center">
              <p className="text-[11px] text-[#DFBA73] tracking-wider mb-1">
                {lang === 'hi' ? 'नामांकन तिथि' : 'Enrollment Date'}
              </p>
              <p className="font-display text-base sm:text-lg text-white tabular-nums">
                {ADVOCATE_CREDENTIALS.enrollmentDate}
              </p>
            </div>
            <div className="py-6 px-3 sm:px-5 text-center">
              <p className="text-[11px] text-[#DFBA73] tracking-wider mb-1">
                {lang === 'hi' ? 'स्टेट बार काउंसिल' : 'State Bar Council'}
              </p>
              <p className="text-sm sm:text-base text-white font-medium">
                {lang === 'hi' ? 'मध्य प्रदेश बार काउंसिल' : 'MP Bar Council'}
              </p>
            </div>
            <div className="py-6 px-3 sm:px-5 text-center">
              <p className="text-[11px] text-[#DFBA73] tracking-wider mb-1">
                {lang === 'hi' ? 'बार एसोसिएशन' : 'Bar Association'}
              </p>
              <p className="text-sm sm:text-base text-white font-medium">
                {lang === 'hi' ? 'बार एसोसिएशन टीकमगढ़' : 'Tikamgarh Bar Assoc.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Advocate Introduction & Scales Motif */}
      <section className="py-16 lg:py-20 bg-[#FFFFFF] border-b border-[#EBE2D2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              {profile.photoUrl ? (
                <div className="border border-[#DCD1BD] bg-[#FBF8F2] p-3">
                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#EBE2D2]">
                    <img
                      src={profile.photoUrl}
                      alt={ADVOCATE_CREDENTIALS.nameEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                </div>
              ) : (
                <div className="border border-[#DCD1BD] bg-[#FBF8F2] p-10 flex flex-col items-center justify-center text-center min-h-[320px]">
                  <LawBookEmblem className="w-44 h-32 text-[#9F7227] mb-5" />
                  <p className="font-display text-lg text-[#2B1B0E]">
                    {lang === 'hi' ? ADVOCATE_CREDENTIALS.nameHi : ADVOCATE_CREDENTIALS.nameEn}
                  </p>
                  <p className="text-xs text-[#6B5744] mt-1.5">
                    B.A. · M.A. · LL.B.
                  </p>
                  <p className="text-xs text-[#7B5416] mt-1 tabular-nums">
                    {ADVOCATE_CREDENTIALS.enrollmentNumber}
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-medium tracking-wider text-[#7B5416]">
                {lang === 'hi' ? 'अधिवक्ता परिचय' : 'About the Advocate'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl text-[#2B1B0E] font-semibold">
                {lang === 'hi' ? ADVOCATE_CREDENTIALS.nameHi : ADVOCATE_CREDENTIALS.nameEn}
              </h2>
              <p className="text-sm sm:text-base text-[#4B3929] leading-relaxed">
                {lang === 'hi' ? profile.bioHi : profile.bioEn}
              </p>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#EBE2D2]">
                {ADVOCATE_CREDENTIALS.education.map((edu) => (
                  <div key={edu.degree} className="pt-3">
                    <p className="font-display text-lg text-[#7B5416] font-semibold">{edu.degree}</p>
                    <p className="text-sm text-[#2B1B0E] font-medium mt-0.5">
                      {lang === 'hi' ? edu.institutionHi : edu.institutionEn}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#7B5416] hover:text-[#2B1B0E] border-b border-[#9F7227] pb-1 transition-colors cursor-pointer"
                >
                  <span>{lang === 'hi' ? 'विस्तृत परिचय एवं योग्यता देखें' : 'Read Full Profile & Credentials'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Legal Services Preview */}
      <section className="py-16 lg:py-20 bg-[#FBF8F2] border-b border-[#DCD1BD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mx-auto text-center mb-12 space-y-3">
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl text-[#2B1B0E] font-semibold">
              {lang === 'hi' ? 'प्रमुख कानूनी सेवाएँ' : 'Core Legal Services'}
            </h2>
            <JusticeDivider />
            <p className="text-sm sm:text-base text-[#5E4B39]">
              {lang === 'hi'
                ? 'दीवानी, फौजदारी, राजस्व, संपत्ति और संवैधानिक मामलों में पूर्ण विधिक सहायता।'
                : 'Comprehensive counsel across civil, criminal, revenue, property, and constitutional matters.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredServices.map((service) => (
              <div
                key={service.id}
                className="bg-[#FFFFFF] border border-[#DCD1BD] p-6 flex flex-col justify-between hover:border-[#9F7227] transition-colors"
              >
                <div>
                  <p className="font-display text-xs tracking-widest text-[#9F7227] mb-3 tabular-nums">
                    {service.index}
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-[#2B1B0E] mb-2">
                    {lang === 'hi' ? service.titleHi : service.titleEn}
                  </h3>
                  <p className="text-sm text-[#5E4B39] leading-relaxed">
                    {lang === 'hi' ? service.descHi : service.descEn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('contact', lang === 'hi' ? service.titleHi : service.titleEn)}
                  className="mt-5 pt-3 border-t border-[#EBE2D2] text-left text-xs font-semibold text-[#7B5416] hover:text-[#2B1B0E] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{lang === 'hi' ? 'इस विषय पर परामर्श लें' : 'Consult on this matter'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="px-7 py-3 bg-[#FFFFFF] border border-[#2B1B0E] text-[#2B1B0E] hover:bg-[#2B1B0E] hover:text-[#FBF8F2] text-sm font-medium transition-colors cursor-pointer"
            >
              {COPY[lang].viewAllServices}
            </button>
          </div>
        </div>
      </section>

      {/* Public Case Updates & Legal Articles (Editorial Split) */}
      <section className="py-16 lg:py-20 bg-[#FFFFFF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Public Case Updates Column */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-end justify-between border-b border-[#DCD1BD] pb-4">
                <div>
                  <p className="text-xs text-[#7B5416] font-medium mb-1">
                    {lang === 'hi' ? 'सार्वजनिक सूचना' : 'Public Notice'}
                  </p>
                  <h2 className="font-display text-2xl text-[#2B1B0E] font-semibold">
                    {lang === 'hi' ? 'नवीनतम केस अपडेट' : 'Recent Case Updates'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('cases')}
                  className="text-xs font-semibold text-[#7B5416] hover:text-[#2B1B0E] cursor-pointer whitespace-nowrap"
                >
                  {lang === 'hi' ? 'सभी देखें →' : 'View all →'}
                </button>
              </div>

              <div className="divide-y divide-[#EBE2D2]">
                {recentCases.length === 0 ? (
                  <p className="py-8 text-sm text-[#6B5744]">
                    {lang === 'hi'
                      ? 'अभी कोई सार्वजनिक केस अपडेट प्रकाशित नहीं है।'
                      : 'No public case updates have been published yet.'}
                  </p>
                ) : (
                  recentCases.map((item) => (
                    <article key={item.id} className="py-5 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B5744] tabular-nums">
                        <span>{formatCategoryLabel(item.category, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDisplayDate(item.updatedDate, lang)}</span>
                      </div>
                      <h3 className="font-serif text-lg font-semibold text-[#2B1B0E]">
                        {lang === 'hi' ? item.titleHi : item.titleEn}
                      </h3>
                      <p className="text-xs text-[#5E4B39]">
                        {lang === 'hi' ? item.courtNameHi : item.courtNameEn}
                      </p>
                      <p className={`text-xs font-semibold pt-0.5 ${formatCaseStatusTone(item.statusType)}`}>
                        {lang === 'hi' ? item.statusHi : item.statusEn}
                      </p>
                    </article>
                  ))
                )}
              </div>

              <p className="text-xs text-[#6B5744] pt-2 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#9F7227] shrink-0 mt-0.5" />
                <span>
                  {lang === 'hi'
                    ? 'क्लाइंट की निजी जानकारी या गोपनीय दस्तावेज सार्वजनिक नहीं किए जाते।'
                    : 'No private client details or confidential documents are ever made public.'}
                </span>
              </p>
            </div>

            {/* Legal News & Articles Column */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-end justify-between border-b border-[#DCD1BD] pb-4">
                <div>
                  <p className="text-xs text-[#7B5416] font-medium mb-1">
                    {lang === 'hi' ? 'विधिक जागरूकता' : 'Legal Literacy'}
                  </p>
                  <h2 className="font-display text-2xl text-[#2B1B0E] font-semibold">
                    {lang === 'hi' ? 'कानूनी समाचार एवं लेख' : 'Legal News & Articles'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('news')}
                  className="text-xs font-semibold text-[#7B5416] hover:text-[#2B1B0E] cursor-pointer whitespace-nowrap"
                >
                  {lang === 'hi' ? 'सभी लेख →' : 'All articles →'}
                </button>
              </div>

              <div className="divide-y divide-[#EBE2D2]">
                {recentArticles.length === 0 ? (
                  <p className="py-8 text-sm text-[#6B5744]">
                    {lang === 'hi'
                      ? 'अभी कोई कानूनी लेख प्रकाशित नहीं है।'
                      : 'No legal articles have been published yet.'}
                  </p>
                ) : (
                  recentArticles.map((art) => (
                    <article key={art.id} className="py-5 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-[#6B5744] tabular-nums">
                        <span>{formatCategoryLabel(art.category, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDisplayDate(art.publishedDate, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {art.readTimeMin} {lang === 'hi' ? 'मिनट' : 'min read'}
                        </span>
                      </div>
                      <h3 className="font-serif text-lg font-semibold text-[#2B1B0E]">
                        <button
                          type="button"
                          onClick={() => onNavigate('news')}
                          className="text-left hover:text-[#7B5416] transition-colors cursor-pointer"
                        >
                          {lang === 'hi' ? art.titleHi : art.titleEn}
                        </button>
                      </h3>
                      <p className="text-sm text-[#5E4B39] line-clamp-2 leading-relaxed">
                        {lang === 'hi' ? art.excerptHi : art.excerptEn}
                      </p>
                    </article>
                  ))
                )}
              </div>

              <div className="pt-2 flex items-center gap-2 text-xs text-[#6B5744]">
                <Scale className="w-4 h-4 text-[#9F7227] shrink-0" />
                <span>
                  {lang === 'hi'
                    ? 'अधिवक्ता अभिषेक प्रजापति द्वारा समय-समय पर प्रकाशित।'
                    : 'Periodically published by Adv. Abhishek Prajapati.'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
