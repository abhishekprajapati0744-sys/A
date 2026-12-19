import { BookOpen, Building2, GraduationCap, ShieldCheck } from 'lucide-react';
import { ChamberLogo } from '../components/ChamberLogo';
import { JusticeDivider } from '../components/LawIcons';
import { ADVOCATE_CREDENTIALS, COPY } from '../i18n/content';
import type { Language, PageRoute, ProfileData } from '../types';

interface AboutPageProps {
  lang: Language;
  profile: ProfileData;
  onNavigate: (route: PageRoute) => void;
}

export function AboutPage({ lang, profile, onNavigate }: AboutPageProps) {
  return (
    <div className="bg-[#FBF8F2] py-12 lg:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Page Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-medium tracking-wider text-[#7B5416]">
            {lang === 'hi' ? ADVOCATE_CREDENTIALS.chamberHi : ADVOCATE_CREDENTIALS.chamberEn}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#2B1B0E] font-semibold">
            {lang === 'hi' ? 'अधिवक्ता का परिचय' : 'About the Advocate'}
          </h1>
          <JusticeDivider />
          <p className="font-serif italic text-lg text-[#4A321C]">
            {COPY[lang].sloganLine1} {COPY[lang].sloganLine2}
          </p>
        </div>

        {/* Profile Split */}
        <div className="bg-[#FFFFFF] border border-[#DCD1BD] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-4 flex flex-col items-center space-y-5">
            {profile.photoUrl ? (
              <div className="w-full max-w-xs border border-[#DCD1BD] p-2 bg-[#FBF8F2]">
                <img
                  src={profile.photoUrl}
                  alt={ADVOCATE_CREDENTIALS.nameEn}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/5] object-cover object-top"
                />
              </div>
            ) : (
              <div className="p-4 border border-[#DCD1BD] bg-[#FFFFFF]">
                <ChamberLogo size="hero" className="border-0 w-56 h-56" />
              </div>
            )}

            <div className="text-center space-y-1">
              <h2 className="font-display text-xl text-[#2B1B0E] font-semibold">
                {lang === 'hi' ? ADVOCATE_CREDENTIALS.nameHi : ADVOCATE_CREDENTIALS.nameEn}
              </h2>
              <p className="text-xs text-[#7B5416] tabular-nums">
                {ADVOCATE_CREDENTIALS.enrollmentNumber}
              </p>
              <p className="text-xs text-[#6B5744]">
                {lang === 'hi' ? ADVOCATE_CREDENTIALS.courtHi : ADVOCATE_CREDENTIALS.courtEn}
              </p>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-4">
              <h3 className="font-serif text-2xl text-[#2B1B0E] font-semibold border-b border-[#EBE2D2] pb-2">
                {lang === 'hi' ? 'प्रोफेशनल परिचय' : 'Professional Biography'}
              </h3>
              <p className="text-sm sm:text-base text-[#4B3929] leading-relaxed whitespace-pre-line">
                {lang === 'hi' ? profile.bioHi : profile.bioEn}
              </p>
            </div>

            {/* Official Bar Credentials */}
            <div className="space-y-4">
              <h3 className="font-serif text-2xl text-[#2B1B0E] font-semibold border-b border-[#EBE2D2] pb-2 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#9F7227]" />
                <span>{lang === 'hi' ? 'पंजीकरण एवं बार सदस्यता' : 'Bar Enrollment & Membership'}</span>
              </h3>

              <dl className="divide-y divide-[#EBE2D2] text-sm">
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="text-[#6B5744] font-medium">
                    {lang === 'hi' ? 'एडवोकेट एनरोलमेंट नंबर' : 'Advocate Enrollment No.'}
                  </dt>
                  <dd className="sm:col-span-2 text-[#2B1B0E] font-semibold tabular-nums">
                    {ADVOCATE_CREDENTIALS.enrollmentNumber}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="text-[#6B5744] font-medium">
                    {lang === 'hi' ? 'नामांकन की तारीख' : 'Date of Enrollment'}
                  </dt>
                  <dd className="sm:col-span-2 text-[#2B1B0E] tabular-nums">
                    {ADVOCATE_CREDENTIALS.enrollmentDate}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="text-[#6B5744] font-medium">State Bar Council</dt>
                  <dd className="sm:col-span-2 text-[#2B1B0E]">
                    {lang === 'hi' ? ADVOCATE_CREDENTIALS.barCouncilHi : ADVOCATE_CREDENTIALS.barCouncilEn}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="text-[#6B5744] font-medium">Bar Association</dt>
                  <dd className="sm:col-span-2 text-[#2B1B0E]">
                    {lang === 'hi'
                      ? ADVOCATE_CREDENTIALS.barAssociationHi
                      : ADVOCATE_CREDENTIALS.barAssociationEn}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="text-[#6B5744] font-medium">
                    {lang === 'hi' ? 'कार्यालय' : 'Chamber Office'}
                  </dt>
                  <dd className="sm:col-span-2 text-[#2B1B0E]">
                    {lang === 'hi' ? profile.chamberAddressHi : profile.chamberAddressEn}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Academic Qualifications */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl text-[#2B1B0E] font-semibold flex items-center gap-2.5">
            <GraduationCap className="w-6 h-6 text-[#9F7227]" />
            <span>{lang === 'hi' ? 'शैक्षणिक योग्यता' : 'Academic Qualifications'}</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ADVOCATE_CREDENTIALS.education.map((edu) => (
              <div key={edu.degree} className="bg-[#FFFFFF] border border-[#DCD1BD] p-6 space-y-2">
                <p className="font-display text-2xl font-semibold text-[#7B5416]">{edu.degree}</p>
                <p className="text-base font-medium text-[#2B1B0E]">
                  {lang === 'hi' ? edu.institutionHi : edu.institutionEn}
                </p>
                <p className="text-xs text-[#6B5744]">{lang === 'hi' ? edu.noteHi : edu.noteEn}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Chamber Values */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#2B1B0E] text-[#F4EFE5] p-8 space-y-3">
            <BookOpen className="w-6 h-6 text-[#DFBA73]" />
            <h3 className="font-display text-xl text-white font-semibold">
              {lang === 'hi' ? 'पारदर्शी एवं नैतिक पैरवी' : 'Principled & Transparent Practice'}
            </h3>
            <p className="text-sm text-[#DFD5C5] leading-relaxed">
              {lang === 'hi'
                ? 'प्रत्येक प्रकरण में तथ्यों का गहन अध्ययन, सटीक दस्तावेज तैयारी और पक्षकार को सरल भाषा में सही विधिक स्थिति से अवगत कराना हमारा प्रमुख सिद्धांत है।'
                : 'Every matter is approached through careful fact analysis, disciplined drafting, and clear, honest communication so clients understand their exact legal standing.'}
            </p>
          </div>
          <div className="bg-[#FFFFFF] border border-[#DCD1BD] p-8 space-y-4">
            <Building2 className="w-6 h-6 text-[#9F7227]" />
            <h3 className="font-display text-xl text-[#2B1B0E] font-semibold">
              {lang === 'hi' ? 'चैम्बर समय एवं मुलाकात' : 'Chamber Hours & Consultation'}
            </h3>
            <p className="text-sm text-[#5E4B39] leading-relaxed">
              {lang === 'hi' ? profile.officeHoursHi : profile.officeHoursEn}
              <br />
              {lang === 'hi' ? profile.chamberAddressHi : profile.chamberAddressEn}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="px-6 py-2.5 bg-[#2B1B0E] text-[#FBF8F2] text-sm font-medium hover:bg-[#3F2A17] transition-colors cursor-pointer"
            >
              {COPY[lang].bookConsultation}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
