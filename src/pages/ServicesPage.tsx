import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { JusticeDivider } from '../components/LawIcons';
import { LEGAL_SERVICES } from '../i18n/content';
import type { Language, PageRoute } from '../types';

interface ServicesPageProps {
  lang: Language;
  onNavigate: (route: PageRoute, subject?: string) => void;
}

type FilterKey = 'all' | 'litigation' | 'property' | 'public' | 'advisory';

export function ServicesPage({ lang, onNavigate }: ServicesPageProps) {
  const [filter, setFilter] = useState<FilterKey>('all');

  const tabs: { key: FilterKey; labelHi: string; labelEn: string }[] = [
    { key: 'all', labelHi: 'सभी सेवाएँ (11)', labelEn: 'All Services (11)' },
    { key: 'litigation', labelHi: 'न्यायालय एवं जमानत', labelEn: 'Litigation & Bail' },
    { key: 'property', labelHi: 'भूमि एवं राजस्व', labelEn: 'Property & Revenue' },
    { key: 'public', labelHi: 'जनहित एवं आयोग', labelEn: 'Consumer / RTI / Rail' },
    { key: 'advisory', labelHi: 'नोटिस एवं दस्तावेज', labelEn: 'Notices & Drafting' },
  ];

  const filtered =
    filter === 'all' ? LEGAL_SERVICES : LEGAL_SERVICES.filter((s) => s.category === filter);

  return (
    <div className="bg-[#FBF8F2] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-medium tracking-wider text-[#7B5416]">
            {lang === 'hi' ? 'श्री हरि कमला लॉ चैम्बर' : 'Shree Hari Kamla Law Chamber'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#2B1B0E] font-semibold">
            {lang === 'hi' ? 'कानूनी सेवाएँ' : 'Legal Services'}
          </h1>
          <JusticeDivider />
          <p className="text-sm sm:text-base text-[#5E4B39]">
            {lang === 'hi'
              ? 'जिला एवं सत्र न्यायालय, राजस्व न्यायालय, उपभोक्ता आयोग एवं उच्च न्यायालय से संबंधित सभी प्रमुख विधिक सेवाएँ।'
              : 'Dedicated legal assistance spanning District & Sessions Court, Revenue Courts, Consumer Commissions, and High Court filings.'}
          </p>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {tabs.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#2B1B0E] text-[#FBF8F2] border-[#2B1B0E]'
                    : 'bg-[#FFFFFF] text-[#3F2A17] border-[#DCD1BD] hover:border-[#9F7227]'
                }`}
              >
                {lang === 'hi' ? tab.labelHi : tab.labelEn}
              </button>
            );
          })}
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((service) => (
            <article
              key={service.id}
              className="bg-[#FFFFFF] border border-[#DCD1BD] p-7 flex flex-col justify-between hover:border-[#9F7227] transition-colors"
            >
              <div>
                <p className="font-display text-xs tracking-widest text-[#9F7227] mb-3 tabular-nums">
                  {service.index} / 11
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#2B1B0E] mb-3">
                  {lang === 'hi' ? service.titleHi : service.titleEn}
                </h2>
                <p className="text-sm text-[#5E4B39] leading-relaxed">
                  {lang === 'hi' ? service.descHi : service.descEn}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#EBE2D2]">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('contact', lang === 'hi' ? service.titleHi : service.titleEn)
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7B5416] hover:text-[#2B1B0E] cursor-pointer"
                >
                  <span>
                    {lang === 'hi' ? 'परामर्श के लिए संपर्क करें' : 'Request Consultation'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
