import { Search, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { JusticeDivider } from '../components/LawIcons';
import {
  COPY,
  formatCaseStatusTone,
  formatCategoryLabel,
  formatDisplayDate,
} from '../i18n/content';
import type { CaseUpdate, Language } from '../types';

interface CasesPageProps {
  lang: Language;
  cases: CaseUpdate[];
}

export function CasesPage({ lang, cases }: CasesPageProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = Array.from(new Set(cases.map((c) => c.category)));

  const filtered = cases.filter((c) => {
    const matchesCat = selectedCategory === 'all' || c.category === selectedCategory;
    if (!matchesCat) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      c.titleHi.toLowerCase().includes(q) ||
      c.titleEn.toLowerCase().includes(q) ||
      c.caseNumber.toLowerCase().includes(q) ||
      c.courtNameHi.toLowerCase().includes(q) ||
      c.courtNameEn.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-[#FBF8F2] py-12 lg:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-medium tracking-wider text-[#7B5416]">
            {lang === 'hi' ? 'सार्वजनिक अद्यतन' : 'Public Updates'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#2B1B0E] font-semibold">
            {lang === 'hi' ? 'केस अपडेट' : 'Case Updates'}
          </h1>
          <JusticeDivider />
        </div>

        {/* Privacy Notice */}
        <div className="bg-[#FFFFFF] border border-[#C8B899] p-4 sm:p-5 flex items-start gap-3 text-sm text-[#4B3929]">
          <ShieldCheck className="w-5 h-5 text-[#9F7227] shrink-0 mt-0.5" />
          <p className="leading-relaxed">{COPY[lang].privacyBanner}</p>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#6B5744] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'hi'
                  ? 'केस शीर्षक, केस नंबर या न्यायालय खोजें...'
                  : 'Search title, case number, or court...'
              }
              className="w-full pl-10 pr-4 py-2.5 bg-[#FFFFFF] border border-[#DCD1BD] text-sm text-[#2B1B0E] placeholder:text-[#8E7C69]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-2 text-xs font-medium border cursor-pointer transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#2B1B0E] text-[#FBF8F2] border-[#2B1B0E]'
                  : 'bg-[#FFFFFF] text-[#3F2A17] border-[#DCD1BD] hover:border-[#9F7227]'
              }`}
            >
              {lang === 'hi' ? 'सभी' : 'All'}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium border cursor-pointer transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#2B1B0E] text-[#FBF8F2] border-[#2B1B0E]'
                    : 'bg-[#FFFFFF] text-[#3F2A17] border-[#DCD1BD] hover:border-[#9F7227]'
                }`}
              >
                {formatCategoryLabel(cat, lang)}
              </button>
            ))}
          </div>
        </div>

        {/* Case Updates List */}
        {filtered.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#DCD1BD] p-12 text-center text-sm text-[#6B5744]">
            {lang === 'hi'
              ? 'आपकी खोज से मेल खाने वाला कोई सार्वजनिक केस अपडेट नहीं मिला।'
              : 'No public case updates match your current filter.'}
          </div>
        ) : (
          <div className="space-y-5">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="bg-[#FFFFFF] border border-[#DCD1BD] p-6 sm:p-7 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6B5744] tabular-nums border-b border-[#EBE2D2] pb-3">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="font-semibold text-[#7B5416]">
                      {formatCategoryLabel(item.category, lang)}
                    </span>
                    {item.caseNumber && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {lang === 'hi' ? 'केस नंबर:' : 'Case No.:'} {item.caseNumber}
                        </span>
                      </>
                    )}
                  </div>
                  <span>
                    {lang === 'hi' ? 'अपडेट तिथि:' : 'Updated:'}{' '}
                    {formatDisplayDate(item.updatedDate, lang)}
                  </span>
                </div>

                <div className="space-y-2">
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2B1B0E]">
                    {lang === 'hi' ? item.titleHi : item.titleEn}
                  </h2>
                  <p className="text-sm font-medium text-[#5E4B39]">
                    {lang === 'hi' ? 'न्यायालय:' : 'Court:'}{' '}
                    {lang === 'hi' ? item.courtNameHi : item.courtNameEn}
                  </p>
                  <p className="text-sm text-[#4B3929] leading-relaxed">
                    {lang === 'hi' ? item.summaryHi : item.summaryEn}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#EBE2D2] flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#6B5744]">
                    {lang === 'hi' ? 'वर्तमान सार्वजनिक स्थिति:' : 'Current Public Status:'}
                  </span>
                  <span className={`font-semibold ${formatCaseStatusTone(item.statusType)}`}>
                    {lang === 'hi' ? item.statusHi : item.statusEn}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
