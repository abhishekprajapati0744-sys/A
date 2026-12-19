import { ImageOff, X } from 'lucide-react';
import { useState } from 'react';
import { JusticeDivider } from '../components/LawIcons';
import { formatDisplayDate, formatGalleryCategory } from '../i18n/content';
import type { GalleryCategory, GalleryItem, Language } from '../types';

interface GalleryPageProps {
  lang: Language;
  items: GalleryItem[];
}

export function GalleryPage({ lang, items }: GalleryPageProps) {
  const [filter, setFilter] = useState<'all' | GalleryCategory>('all');
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  const categories: ('all' | GalleryCategory)[] = [
    'all',
    'chamber',
    'advocate',
    'court',
    'events',
    'documents',
  ];

  const filtered = filter === 'all' ? items : items.filter((g) => g.category === filter);

  return (
    <div className="bg-[#FBF8F2] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-medium tracking-wider text-[#7B5416]">
            {lang === 'hi' ? 'चैम्बर एवं गतिविधियाँ' : 'Chamber & Activities'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#2B1B0E] font-semibold">
            {lang === 'hi' ? 'फोटो गैलरी' : 'Photo Gallery'}
          </h1>
          <JusticeDivider />
          <p className="text-sm sm:text-base text-[#5E4B39]">
            {lang === 'hi'
              ? 'श्री हरि कमला लॉ चैम्बर, अधिवक्ता अभिषेक प्रजापति एवं विधिक जागरूकता गतिविधियों की झलकियाँ।'
              : 'Photographs from Shree Hari Kamla Law Chamber, Adv. Abhishek Prajapati, and public legal activities.'}
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium border cursor-pointer transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#2B1B0E] text-[#FBF8F2] border-[#2B1B0E]'
                    : 'bg-[#FFFFFF] text-[#3F2A17] border-[#DCD1BD] hover:border-[#9F7227]'
                }`}
              >
                {cat === 'all'
                  ? lang === 'hi'
                    ? 'सभी फोटो'
                    : 'All Photos'
                  : formatGalleryCategory(cat, lang)}
              </button>
            );
          })}
        </div>

        {/* Gallery Grid */}
        {filtered.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#DCD1BD] p-12 text-center text-sm text-[#6B5744]">
            {lang === 'hi'
              ? 'इस श्रेणी में अभी कोई फोटो उपलब्ध नहीं है।'
              : 'No photographs available in this category yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => {
              const isBroken = Boolean(brokenIds[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className="group text-left bg-[#FFFFFF] border border-[#DCD1BD] hover:border-[#9F7227] transition-colors overflow-hidden cursor-pointer flex flex-col"
                >
                  <div className="aspect-[4/3] w-full bg-[#FFFFFF] border-b border-[#EBE2D2] flex items-center justify-center overflow-hidden p-2">
                    {isBroken ? (
                      <div className="flex flex-col items-center justify-center text-[#8E7C69] gap-2">
                        <ImageOff className="w-8 h-8" />
                        <span className="text-xs">
                          {lang === 'hi' ? 'फोटो उपलब्ध नहीं' : 'Image unavailable'}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={item.imageUrl}
                        alt={lang === 'hi' ? item.titleHi : item.titleEn}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenIds((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    )}
                  </div>
                  <div className="p-5 space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 text-xs text-[#6B5744] tabular-nums">
                      <span>{formatGalleryCategory(item.category, lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDisplayDate(item.date, lang)}</span>
                    </div>
                    <h2 className="font-serif text-lg font-semibold text-[#2B1B0E]">
                      {lang === 'hi' ? item.titleHi : item.titleEn}
                    </h2>
                    {(item.captionHi || item.captionEn) && (
                      <p className="text-xs text-[#5E4B39] line-clamp-2 leading-relaxed">
                        {lang === 'hi' ? item.captionHi : item.captionEn}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-[#1E1208]/90 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-[#FFFFFF] max-w-4xl w-full max-h-[90vh] flex flex-col border border-[#9F7227]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#EBE2D2]">
              <div className="text-xs text-[#6B5744] tabular-nums">
                {formatGalleryCategory(selected.category, lang)} ·{' '}
                {formatDisplayDate(selected.date, lang)}
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="w-8 h-8 flex items-center justify-center text-[#2B1B0E] hover:bg-[#F4EFE5] cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-[#FBF8F2] flex items-center justify-center p-4 min-h-[260px]">
              <img
                src={selected.imageUrl}
                alt={lang === 'hi' ? selected.titleHi : selected.titleEn}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] w-auto object-contain"
              />
            </div>
            <div className="p-5 border-t border-[#EBE2D2] space-y-1">
              <h3 className="font-serif text-xl font-semibold text-[#2B1B0E]">
                {lang === 'hi' ? selected.titleHi : selected.titleEn}
              </h3>
              {(selected.captionHi || selected.captionEn) && (
                <p className="text-sm text-[#5E4B39]">
                  {lang === 'hi' ? selected.captionHi : selected.captionEn}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
