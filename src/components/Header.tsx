import { Lock, Menu, Phone, X } from 'lucide-react';
import { useState } from 'react';
import { COPY, NAV_ITEMS, SITE_BRAND, SITE_DOMAIN } from '../i18n/content';
import type { Language, PageRoute, ProfileData } from '../types';
import { ChamberLogo } from './ChamberLogo';

interface HeaderProps {
  route: PageRoute;
  lang: Language;
  profile: ProfileData;
  isAdmin: boolean;
  onNavigate: (route: PageRoute) => void;
  onLanguageChange: (lang: Language) => void;
}

export function Header({
  route,
  lang,
  profile,
  isAdmin,
  onNavigate,
  onLanguageChange,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (next: PageRoute) => {
    setMobileOpen(false);
    onNavigate(next);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#DCD1BD]">
      {/* Quiet Top Utility Bar (Desktop only — keeps mobile sticky compact) */}
      <div className="hidden lg:block bg-[#2B1B0E] text-[#F4EFE5]">
        <div className="max-w-7xl mx-auto px-6 h-9 flex items-center justify-between text-xs tracking-wide">
          <div className="flex items-center gap-4 tabular-nums">
            <a
              href={`tel:+91${profile.phonePrimary.replace(/[^0-9]/g, '')}`}
              className="flex items-center gap-1.5 hover:text-[#DFBA73] transition-colors whitespace-nowrap"
            >
              <Phone className="w-3 h-3" />
              <span>+91 {profile.phonePrimary}</span>
            </a>
            <span className="text-[#6B5744]" aria-hidden="true">|</span>
            <span className="text-[#DFBA73]">{SITE_DOMAIN}</span>
          </div>

          <div className="flex items-center gap-5">
            {/* Bilingual Toggle */}
            <div className="flex items-center gap-1 text-[11px]" role="group" aria-label="Language switcher">
              <button
                type="button"
                onClick={() => onLanguageChange('hi')}
                className={`px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                  lang === 'hi'
                    ? 'text-[#2B1B0E] bg-[#DFBA73] font-semibold'
                    : 'text-[#DFD5C5] hover:text-white'
                }`}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                  lang === 'en'
                    ? 'text-[#2B1B0E] bg-[#DFBA73] font-semibold'
                    : 'text-[#DFD5C5] hover:text-white'
                }`}
              >
                English
              </button>
            </div>

            <span className="text-[#6B5744]" aria-hidden="true">|</span>

            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="flex items-center gap-1.5 text-[#DFD5C5] hover:text-[#DFBA73] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-3 h-3" />
              <span>{isAdmin ? COPY[lang].adminDashboard : COPY[lang].adminLogin}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 lg:h-[72px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Brand Zone */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-3 text-left shrink-0 cursor-pointer group"
        >
          <ChamberLogo size="sm" className="lg:w-11 lg:h-11" />
          <span className="font-display font-semibold text-sm sm:text-base lg:text-[17px] text-[#2B1B0E] tracking-tight whitespace-nowrap group-hover:text-[#7B5416] transition-colors">
            {SITE_BRAND}
          </span>
        </button>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const active = route === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active ? 'text-[#7B5416]' : 'text-[#3F2A17] hover:text-[#7B5416]'
                }`}
              >
                {lang === 'hi' ? item.labelHi : item.labelEn}
                {active && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#9F7227]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Primary Action (Desktop) */}
        <div className="hidden lg:flex items-center shrink-0">
          <button
            type="button"
            onClick={() => handleNav('contact')}
            className="px-5 py-2.5 bg-[#2B1B0E] text-[#FBF8F2] text-sm font-medium tracking-wide hover:bg-[#3F2A17] border border-[#2B1B0E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {COPY[lang].bookConsultation}
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onLanguageChange(lang === 'hi' ? 'en' : 'hi')}
            className="px-2.5 py-1.5 text-xs font-semibold border border-[#DCD1BD] bg-[#FBF8F2] text-[#2B1B0E] cursor-pointer whitespace-nowrap"
            aria-label="Switch language"
          >
            {lang === 'hi' ? 'EN' : 'हि'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="w-10 h-10 flex items-center justify-center border border-[#DCD1BD] text-[#2B1B0E] bg-[#FBF8F2] cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#DCD1BD] bg-[#FFFFFF] px-4 py-4">
          <nav className="flex flex-col divide-y divide-[#EBE2D2]" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => {
              const active = route === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`py-3 text-left text-base font-medium flex items-center justify-between cursor-pointer ${
                    active ? 'text-[#7B5416]' : 'text-[#2B1B0E]'
                  }`}
                >
                  <span>{lang === 'hi' ? item.labelHi : item.labelEn}</span>
                  {active && <span className="text-xs text-[#9F7227]">●</span>}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`py-3 text-left text-base font-medium flex items-center gap-2 cursor-pointer ${
                route === 'admin' ? 'text-[#7B5416]' : 'text-[#3F2A17]'
              }`}
            >
              <Lock className="w-4 h-4 text-[#9F7227]" />
              <span>{isAdmin ? COPY[lang].adminDashboard : COPY[lang].adminLogin}</span>
            </button>
          </nav>

          <div className="mt-4 pt-3 border-t border-[#EBE2D2] flex flex-col gap-2">
            <a
              href={`tel:+91${profile.phonePrimary.replace(/[^0-9]/g, '')}`}
              className="py-2.5 text-center bg-[#2B1B0E] text-[#FBF8F2] text-sm font-medium tabular-nums"
            >
              {COPY[lang].callNow}: {profile.phonePrimary}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
