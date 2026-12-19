import { MessageCircle } from 'lucide-react';
import type { Language, ProfileData } from '../types';

interface FloatingWhatsAppProps {
  profile: ProfileData;
  lang: Language;
}

export function FloatingWhatsApp({ profile, lang }: FloatingWhatsAppProps) {
  const digits = profile.whatsappNumber.replace(/[^0-9]/g, '') || '918839086864';
  const greeting =
    lang === 'hi'
      ? 'नमस्ते अधिवक्ता अभिषेक प्रजापति जी, मुझे विधिक परामर्श के संबंध में जानकारी चाहिए।'
      : 'Hello Adv. Abhishek Prajapati, I would like to seek a legal consultation.';
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(greeting)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={lang === 'hi' ? 'WhatsApp पर संपर्क करें' : 'Chat on WhatsApp'}
      className="no-print fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 bg-[#1E6B3A] hover:bg-[#17542D] text-white shadow-lg border border-[#2C8C4E] transition-colors text-sm font-medium"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">
        {lang === 'hi' ? 'WhatsApp परामर्श' : 'WhatsApp'}
      </span>
    </a>
  );
}
