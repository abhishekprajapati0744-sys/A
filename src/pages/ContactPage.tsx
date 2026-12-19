import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send, ShieldCheck } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { JusticeDivider } from '../components/LawIcons';
import { COPY, LEGAL_SERVICES } from '../i18n/content';
import { submitContactInquiry } from '../lib/api';
import type { Language, ProfileData } from '../types';

interface ContactPageProps {
  lang: Language;
  profile: ProfileData;
  initialSubject?: string;
  backendAvailable?: boolean;
}

export function ContactPage({
  lang,
  profile,
  initialSubject = '',
  backendAvailable = true,
}: ContactPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialSubject) setSubject(initialSubject);
  }, [initialSubject]);

  const digits = profile.whatsappNumber.replace(/[^0-9]/g, '') || '918839086864';
  const waHref = `https://wa.me/${digits}?text=${encodeURIComponent(
    lang === 'hi'
      ? 'नमस्ते अधिवक्ता अभिषेक प्रजापति जी, मुझे विधिक परामर्श के संबंध में बात करनी है।'
      : 'Hello Adv. Abhishek Prajapati, I would like to request a legal consultation.'
  )}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitted(false);
    setSubmitting(true);
    try {
      await submitContactInquiry({ name, phone, email, subject, message }, backendAvailable);
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FBF8F2] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-medium tracking-wider text-[#7B5416]">
            {lang === 'hi' ? 'विधिक परामर्श एवं संवाद' : 'Consultation & Chamber Contact'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#2B1B0E] font-semibold">
            {lang === 'hi' ? 'संपर्क करें' : 'Contact Us'}
          </h1>
          <JusticeDivider />
          <p className="text-sm sm:text-base text-[#5E4B39]">
            {lang === 'hi'
              ? 'अपने मामले के संबंध में गोपनीय परामर्श के लिए नीचे दिए गए माध्यमों से सीधे संपर्क करें।'
              : 'Reach out directly through phone, WhatsApp, email, or the confidential inquiry form below.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Chamber Details */}
          <div className="lg:col-span-5 bg-[#2B1B0E] text-[#F4EFE5] p-7 sm:p-9 space-y-7">
            <div className="space-y-1.5 border-b border-[#4B3623] pb-5">
              <h2 className="font-display text-xl text-white font-semibold">
                {lang === 'hi' ? 'श्री हरि कमला लॉ चैम्बर' : 'Shree Hari Kamla Law Chamber'}
              </h2>
              <p className="text-xs text-[#DFBA73]">Adv. Abhishek Prajapati · MP/7273/2025</p>
            </div>

            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#DFBA73] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#DFBA73] mb-0.5">
                    {lang === 'hi' ? 'कार्यालय का पता' : 'Office Address'}
                  </p>
                  <p className="text-[#F4EFE5] leading-relaxed">
                    {lang === 'hi' ? profile.chamberAddressHi : profile.chamberAddressEn}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 tabular-nums">
                <Phone className="w-5 h-5 text-[#DFBA73] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#DFBA73] mb-0.5">
                    {lang === 'hi' ? 'मोबाइल नंबर' : 'Mobile Number'}
                  </p>
                  <a
                    href={`tel:+91${profile.phonePrimary.replace(/[^0-9]/g, '')}`}
                    className="block text-base font-medium text-white hover:text-[#DFBA73]"
                  >
                    +91 {profile.phonePrimary}
                  </a>
                  {profile.phoneSecondary && (
                    <a
                      href={`tel:+91${profile.phoneSecondary.replace(/[^0-9]/g, '')}`}
                      className="block text-xs text-[#DFD5C5] hover:text-[#DFBA73] mt-0.5"
                    >
                      {lang === 'hi' ? 'चैम्बर:' : 'Chamber:'} +91 {profile.phoneSecondary}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#DFBA73] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#DFBA73] mb-0.5">
                    {lang === 'hi' ? 'ईमेल' : 'Email'}
                  </p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-[#F4EFE5] hover:text-[#DFBA73] break-all"
                  >
                    {profile.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#DFBA73] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#DFBA73] mb-0.5">
                    {lang === 'hi' ? 'चैम्बर समय' : 'Office Hours'}
                  </p>
                  <p className="text-[#F4EFE5]">
                    {lang === 'hi' ? profile.officeHoursHi : profile.officeHoursEn}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 space-y-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 bg-[#1E6B3A] hover:bg-[#17542D] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{COPY[lang].whatsappChat}</span>
              </a>
              <p className="text-xs text-[#CFC1AE] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#DFBA73] shrink-0" />
                <span>
                  {lang === 'hi'
                    ? 'आपके द्वारा भेजा गया संदेश केवल अधिवक्ता को दिखाई देगा।'
                    : 'Messages submitted here are private and visible only to the advocate.'}
                </span>
              </p>
            </div>
          </div>

          {/* Client Contact Form */}
          <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#DCD1BD] p-7 sm:p-9">
            <h2 className="font-serif text-2xl font-semibold text-[#2B1B0E] mb-2">
              {lang === 'hi' ? 'संदेश भेजें' : 'Send a Confidential Inquiry'}
            </h2>
            <p className="text-sm text-[#6B5744] mb-6">
              {lang === 'hi'
                ? 'कृपया अपना नाम, मोबाइल नंबर और संक्षिप्त विवरण लिखें। हम शीघ्र ही आपसे संपर्क करेंगे।'
                : 'Please share your name, phone number, and a brief overview of your matter. Do not attach sensitive documents here.'}
            </p>

            {submitted && (
              <div className="mb-6 p-4 bg-[#EEF6F0] border border-[#A3CBAE] text-[#1E5631] text-sm flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <p>
                  {lang === 'hi'
                    ? 'आपका संदेश सफलतापूर्वक प्राप्त हो गया है। अधिवक्ता अभिषेक प्रजापति का कार्यालय शीघ्र ही आपसे संपर्क करेगा।'
                    : 'Your message has been securely received. The chamber of Adv. Abhishek Prajapati will respond shortly.'}
                </p>
              </div>
            )}

            {error && (
              <div className="mb-6 p-4 bg-[#FDF2F0] border border-[#E5B8B0] text-[#8B261D] text-sm">
                {error}
              </div>
            )}

            <form
              name="contact"
              method="POST"
              data-netlify="true"
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <input type="hidden" name="form-name" value="contact" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'पूरा नाम *' : 'Full Name *'}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={lang === 'hi' ? 'आपका नाम' : 'Enter your full name'}
                    className="w-full px-3.5 py-2.5 bg-[#FBF8F2] border border-[#DCD1BD] text-sm text-[#2B1B0E]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'मोबाइल नंबर *' : 'Mobile Number *'}
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    maxLength={20}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="8839086864"
                    className="w-full px-3.5 py-2.5 bg-[#FBF8F2] border border-[#DCD1BD] text-sm text-[#2B1B0E] tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'ईमेल (वैकल्पिक)' : 'Email (Optional)'}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 bg-[#FBF8F2] border border-[#DCD1BD] text-sm text-[#2B1B0E]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#3F2A17]">
                    {lang === 'hi' ? 'कानूनी विषय' : 'Subject / Service'}
                  </label>
                  <select
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FBF8F2] border border-[#DCD1BD] text-sm text-[#2B1B0E]"
                  >
                    <option value="">
                      {lang === 'hi' ? 'सामान्य विधिक परामर्श' : 'General Legal Consultation'}
                    </option>
                    {LEGAL_SERVICES.map((s) => {
                      const val = lang === 'hi' ? s.titleHi : s.titleEn;
                      return (
                        <option key={s.id} value={val}>
                          {val}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-xs font-semibold text-[#3F2A17]">
                  {lang === 'hi' ? 'संक्षिप्त विवरण *' : 'Brief Description *'}
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={5}
                  maxLength={2500}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    lang === 'hi'
                      ? 'कृपया अपनी समस्या का सामान्य विवरण लिखें (गोपनीय दस्तावेज संख्या साझा न करें)...'
                      : 'Briefly explain how we can help (avoid sharing sensitive document numbers)...'
                  }
                  className="w-full px-3.5 py-2.5 bg-[#FBF8F2] border border-[#DCD1BD] text-sm text-[#2B1B0E] resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-8 py-3.5 bg-[#2B1B0E] hover:bg-[#3F2A17] disabled:opacity-60 text-[#FBF8F2] text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>
                  {submitting
                    ? lang === 'hi'
                      ? 'भेजा जा रहा है...'
                      : 'Sending...'
                    : lang === 'hi'
                    ? 'संदेश सुरक्षित रूप से भेजें'
                    : 'Send Inquiry'}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
