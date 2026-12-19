import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import {
  ADVOCATE_CREDENTIALS,
  COPY,
  NAV_ITEMS,
  SITE_BRAND,
  SITE_DOMAIN,
} from '../i18n/content';
import type { Language, PageRoute, ProfileData } from '../types';
import { ChamberLogo } from './ChamberLogo';

interface FooterProps {
  lang: Language;
  profile: ProfileData;
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ lang, profile, onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#2B1B0E] text-[#F4EFE5] border-t border-[#5A422B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Chamber Logo & Brand Identity */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-start gap-4">
              <ChamberLogo size="lg" className="w-24 h-24 p-2 border-[#9F7227]/60" />
              <div className="space-y-1.5 pt-1">
                <h2 className="font-display text-lg font-semibold text-[#FFFFFF] leading-snug">
                  {SITE_BRAND}
                </h2>
                <p className="text-xs text-[#DFBA73]">
                  {lang === 'hi' ? ADVOCATE_CREDENTIALS.chamberHi : ADVOCATE_CREDENTIALS.chamberEn}
                </p>
                <p className="text-xs text-[#CFC1AE] tabular-nums">
                  {lang === 'hi' ? 'एनरोलमेंट:' : 'Enrollment:'} {ADVOCATE_CREDENTIALS.enrollmentNumber}
                </p>
                <p className="text-xs text-[#CFC1AE]">{SITE_DOMAIN}</p>
              </div>
            </div>
            <p className="text-sm text-[#E5DAC8] leading-relaxed font-serif italic">
              {COPY[lang].sloganLine1} {COPY[lang].sloganLine2}
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-[#DFBA73] mb-4 tracking-wide">
              {lang === 'hi' ? 'मुख्य पृष्ठ' : 'Navigation'}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route)}
                    className="text-[#E5DAC8] hover:text-[#DFBA73] transition-colors cursor-pointer"
                  >
                    {lang === 'hi' ? item.labelHi : item.labelEn}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="text-[#E5DAC8] hover:text-[#DFBA73] transition-colors cursor-pointer"
                >
                  {COPY[lang].adminLogin}
                </button>
              </li>
            </ul>
          </div>

          {/* Bar Membership & Jurisdiction */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-[#DFBA73] mb-4 tracking-wide">
              {lang === 'hi' ? 'पंजीकरण एवं न्यायालय' : 'Bar & Jurisdiction'}
            </h3>
            <div className="space-y-2.5 text-sm text-[#E5DAC8]">
              <p>
                {lang === 'hi' ? ADVOCATE_CREDENTIALS.barCouncilHi : ADVOCATE_CREDENTIALS.barCouncilEn}
              </p>
              <p>
                {lang === 'hi'
                  ? ADVOCATE_CREDENTIALS.barAssociationHi
                  : ADVOCATE_CREDENTIALS.barAssociationEn}
              </p>
              <p className="text-xs text-[#CFC1AE] tabular-nums">
                {lang === 'hi' ? 'नामांकन तिथि:' : 'Enrollment Date:'} {ADVOCATE_CREDENTIALS.enrollmentDate}
              </p>
              <p className="text-xs text-[#CFC1AE]">
                {lang === 'hi' ? profile.officeHoursHi : profile.officeHoursEn}
              </p>
            </div>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-[#DFBA73] mb-4 tracking-wide">
              {lang === 'hi' ? 'चैम्बर संपर्क' : 'Chamber Contact'}
            </h3>
            <ul className="space-y-3 text-sm text-[#E5DAC8]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#DFBA73] shrink-0 mt-0.5" />
                <span>{lang === 'hi' ? profile.chamberAddressHi : profile.chamberAddressEn}</span>
              </li>
              <li className="flex items-center gap-2.5 tabular-nums">
                <Phone className="w-4 h-4 text-[#DFBA73] shrink-0" />
                <a
                  href={`tel:+91${profile.phonePrimary.replace(/[^0-9]/g, '')}`}
                  className="hover:text-[#DFBA73] transition-colors"
                >
                  {profile.phonePrimary}
                  {profile.phoneSecondary ? `, ${profile.phoneSecondary}` : ''}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#DFBA73] shrink-0" />
                <a
                  href={`mailto:${profile.email}`}
                  className="hover:text-[#DFBA73] transition-colors break-all"
                >
                  {profile.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Privacy Strip */}
        <div className="mt-12 pt-6 border-t border-[#4B3623] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#CFC1AE]">
          <p>
            © {year} {SITE_BRAND} ({SITE_DOMAIN}).{' '}
            {lang === 'hi' ? 'सर्वाधिकार सुरक्षित।' : 'All rights reserved.'}
          </p>
          <p className="flex items-center gap-1.5 text-[#DFD5C5]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#DFBA73] shrink-0" />
            <span>
              {lang === 'hi'
                ? 'क्लाइंट की गोपनीयता पूर्णतः सुरक्षित रखी जाती है।'
                : 'Client confidentiality is strictly protected.'}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
