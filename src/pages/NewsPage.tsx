import { ArrowRight, X } from 'lucide-react';
import { useState } from 'react';
import { JusticeDivider } from '../components/LawIcons';
import { COPY, formatCategoryLabel, formatDisplayDate } from '../i18n/content';
import type { Language, LegalArticle } from '../types';

interface NewsPageProps {
  lang: Language;
  articles: LegalArticle[];
}

export function NewsPage({ lang, articles }: NewsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeArticle, setActiveArticle] = useState<LegalArticle | null>(null);

  const categories = Array.from(new Set(articles.map((a) => a.category)));
  const filtered =
    selectedCategory === 'all'
      ? articles
      : articles.filter((a) => a.category === selectedCategory);

  const [lead, ...rest] = filtered;

  return (
    <div className="bg-[#FBF8F2] py-12 lg:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-medium tracking-wider text-[#7B5416]">
            {lang === 'hi' ? 'विधिक ज्ञान एवं जागरूकता' : 'Legal Knowledge & Awareness'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#2B1B0E] font-semibold">
            {lang === 'hi' ? 'कानूनी समाचार एवं लेख' : 'Legal News & Articles'}
          </h1>
          <JusticeDivider />
          <p className="text-sm sm:text-base text-[#5E4B39]">
            {lang === 'hi'
              ? 'आम नागरिकों के लिए सरल भाषा में कानूनी अधिकार, प्रक्रियाएँ एवं महत्वपूर्ण विधिक जानकारियाँ।'
              : 'Accessible explanations of citizens’ rights, statutory procedures, and legal updates.'}
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 text-xs font-medium border cursor-pointer transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#2B1B0E] text-[#FBF8F2] border-[#2B1B0E]'
                : 'bg-[#FFFFFF] text-[#3F2A17] border-[#DCD1BD] hover:border-[#9F7227]'
            }`}
          >
            {lang === 'hi' ? 'सभी लेख' : 'All Articles'}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-xs font-medium border cursor-pointer transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#2B1B0E] text-[#FBF8F2] border-[#2B1B0E]'
                  : 'bg-[#FFFFFF] text-[#3F2A17] border-[#DCD1BD] hover:border-[#9F7227]'
              }`}
            >
              {formatCategoryLabel(cat, lang)}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#DCD1BD] p-12 text-center text-sm text-[#6B5744]">
            {lang === 'hi'
              ? 'अभी कोई कानूनी लेख प्रकाशित नहीं है।'
              : 'No legal articles published in this category yet.'}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Lead Story */}
            {lead && (
              <article className="bg-[#FFFFFF] border border-[#DCD1BD] p-6 sm:p-10 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B5744] tabular-nums">
                  <span className="font-semibold text-[#7B5416]">
                    {formatCategoryLabel(lead.category, lang)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDisplayDate(lead.publishedDate, lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {lead.readTimeMin} {lang === 'hi' ? 'मिनट पढ़ें' : 'min read'}
                  </span>
                </div>
                {lead.imageUrl && (
                  <div className="max-h-80 overflow-hidden border border-[#EBE2D2] bg-[#FBF8F2]">
                    <img
                      src={lead.imageUrl}
                      alt={lang === 'hi' ? lead.titleHi : lead.titleEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B1B0E] leading-snug">
                  {lang === 'hi' ? lead.titleHi : lead.titleEn}
                </h2>
                <p className="text-sm sm:text-base text-[#5E4B39] leading-relaxed max-w-3xl">
                  {lang === 'hi' ? lead.excerptHi : lead.excerptEn}
                </p>
                <div className="pt-2 flex items-center justify-between flex-wrap gap-3 border-t border-[#EBE2D2]">
                  <span className="text-xs text-[#6B5744]">
                    {lang === 'hi' ? 'लेखक:' : 'By'} {lead.author}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveArticle(lead)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7B5416] hover:text-[#2B1B0E] cursor-pointer"
                  >
                    <span>{COPY[lang].readArticle}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            )}

            {/* Archive Grid */}
            {rest.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {rest.map((art) => (
                  <article
                    key={art.id}
                    className="bg-[#FFFFFF] border border-[#DCD1BD] p-6 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B5744] tabular-nums">
                        <span className="font-semibold text-[#7B5416]">
                          {formatCategoryLabel(art.category, lang)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDisplayDate(art.publishedDate, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {art.readTimeMin} {lang === 'hi' ? 'मिनट' : 'min'}
                        </span>
                      </div>
                      <h3 className="font-serif text-xl font-semibold text-[#2B1B0E] leading-snug">
                        {lang === 'hi' ? art.titleHi : art.titleEn}
                      </h3>
                      <p className="text-sm text-[#5E4B39] leading-relaxed">
                        {lang === 'hi' ? art.excerptHi : art.excerptEn}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#EBE2D2] flex items-center justify-between">
                      <span className="text-xs text-[#6B5744]">{art.author}</span>
                      <button
                        type="button"
                        onClick={() => setActiveArticle(art)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#7B5416] hover:text-[#2B1B0E] cursor-pointer"
                      >
                        <span>{COPY[lang].readArticle}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Article Reading Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-[#1E1208]/80 flex items-center justify-center p-4"
          onClick={() => setActiveArticle(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-[#FFFFFF] border border-[#9F7227] max-w-3xl w-full max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EBE2D2] bg-[#FBF8F2]">
              <div className="text-xs text-[#6B5744] tabular-nums">
                {formatCategoryLabel(activeArticle.category, lang)} ·{' '}
                {formatDisplayDate(activeArticle.publishedDate, lang)}
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="w-8 h-8 flex items-center justify-center text-[#2B1B0E] hover:bg-[#EBE2D2] cursor-pointer"
                aria-label="Close article"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-10 overflow-y-auto space-y-6">
              <div className="space-y-2 border-b border-[#EBE2D2] pb-5">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B1B0E] leading-snug">
                  {lang === 'hi' ? activeArticle.titleHi : activeArticle.titleEn}
                </h2>
                <p className="text-xs text-[#6B5744]">
                  {lang === 'hi' ? 'लेखक:' : 'By'} {activeArticle.author} ·{' '}
                  {activeArticle.readTimeMin} {lang === 'hi' ? 'मिनट पढ़ें' : 'min read'}
                </p>
              </div>
              {activeArticle.imageUrl && (
                <img
                  src={activeArticle.imageUrl}
                  alt={lang === 'hi' ? activeArticle.titleHi : activeArticle.titleEn}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-72 object-cover border border-[#EBE2D2]"
                />
              )}
              <div className="text-sm sm:text-base text-[#3F2A17] leading-[1.85] whitespace-pre-line max-w-prose">
                {lang === 'hi' ? activeArticle.bodyHi : activeArticle.bodyEn}
              </div>
            </div>
            <div className="px-6 py-3 border-t border-[#EBE2D2] bg-[#FBF8F2] text-right">
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="px-5 py-2 bg-[#2B1B0E] text-[#FBF8F2] text-xs font-medium cursor-pointer"
              >
                {COPY[lang].close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
