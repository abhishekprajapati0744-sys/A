interface OrnamentProps {
  className?: string;
}

/** Crisp editorial hairline ornament combining antique gold rules with scales emblem */
export function JusticeDivider({ className = '' }: OrnamentProps) {
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 max-w-28 bg-[#C8B899]" />
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        className="text-[#9F7227] shrink-0"
      >
        <path
          d="M12 3v17M7 20h10M5 7h14M6 7l-2.5 5.5a2.8 2.8 0 0 0 5 0L6 7ZM18 7l-2.5 5.5a2.8 2.8 0 0 0 5 0L18 7Z"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="h-px flex-1 max-w-28 bg-[#C8B899]" />
    </div>
  );
}

/** Subtle architectural Scales of Justice & Law Book line illustration for non-photo editorial frames */
export function LawBookEmblem({ className = '' }: OrnamentProps) {
  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Open Law Book */}
      <path
        d="M24 94 C52 86, 76 86, 90 96 C104 86, 128 86, 156 94 L156 104 C128 96, 104 96, 90 106 C76 96, 52 96, 24 104 Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M30 88 C55 81, 76 81, 90 90 C104 81, 125 81, 150 88"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.65"
      />
      <line x1="90" y1="90" x2="90" y2="106" stroke="currentColor" strokeWidth="1.2" />
      {/* Pillar */}
      <line x1="90" y1="18" x2="90" y2="79" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="90" cy="14" r="3.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M74 79 L106 79" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {/* Balance Beam */}
      <path
        d="M42 29 C60 22, 76 22, 90 25 C104 22, 120 22, 138 29"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Left Scale Pan */}
      <line x1="42" y1="29" x2="30" y2="57" stroke="currentColor" strokeWidth="1" />
      <line x1="42" y1="29" x2="54" y2="57" stroke="currentColor" strokeWidth="1" />
      <path
        d="M27 57 C32 66, 52 66, 57 57 Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* Right Scale Pan */}
      <line x1="138" y1="29" x2="126" y2="57" stroke="currentColor" strokeWidth="1" />
      <line x1="138" y1="29" x2="150" y2="57" stroke="currentColor" strokeWidth="1" />
      <path
        d="M123 57 C128 66, 148 66, 153 57 Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}
