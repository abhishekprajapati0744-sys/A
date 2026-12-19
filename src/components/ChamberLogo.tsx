import { CHAMBER_LOGO_URL } from '../i18n/content';

interface ChamberLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'hero';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ChamberLogoProps['size']>, string> = {
  sm: 'w-10 h-10 p-0.5',
  md: 'w-12 h-12 p-0.5',
  lg: 'w-28 h-28 p-2',
  hero: 'w-56 h-56 sm:w-64 sm:h-64 lg:w-72 lg:h-72 p-4',
};

export function ChamberLogo({ size = 'md', className = '' }: ChamberLogoProps) {
  return (
    <div
      className={`bg-white flex items-center justify-center shrink-0 overflow-hidden border border-[#DCD1BD] ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src={CHAMBER_LOGO_URL}
        alt="Shree Hari Kamla Law Chamber – Adv. Abhishek Prajapati Official Logo"
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain select-none"
      />
    </div>
  );
}
