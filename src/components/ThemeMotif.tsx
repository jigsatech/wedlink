import React from 'react';

interface MotifProps {
  componentKey?: string;
  accentColor: string;
  secondaryColor?: string;
}

/**
 * Architectural papercut header trims & editorial section dividers
 * inspired by Keraton Jawa, Rumah Bapang Betawi, Pura Bali, Lentera Kyoto, and Alabaster Minimalist.
 */
export function ThemeHeaderMotif({ componentKey, accentColor, secondaryColor }: MotifProps) {
  if (componentKey === 'jawa-keraton') {
    return (
      <div className="w-full overflow-hidden py-3 flex flex-col items-center" aria-hidden="true">
        <svg viewBox="0 0 360 56" className="w-full max-w-[320px] h-12" fill="none">
          {/* Layered Papercut Gunungan & Gebyok Arch */}
          <path
            d="M180 4 L204 28 L194 48 L166 48 L156 28 Z"
            fill={accentColor}
            fillOpacity="0.16"
            stroke={accentColor}
            strokeWidth="1.2"
          />
          <path
            d="M180 12 L195 29 L188 44 L172 44 L165 29 Z"
            stroke={accentColor}
            strokeWidth="1"
            strokeOpacity="0.7"
          />
          <circle cx="180" cy="29" r="3" fill={accentColor} />
          <path
            d="M16 44 H146 M214 44 H344"
            stroke={accentColor}
            strokeWidth="1"
            strokeOpacity="0.45"
          />
          <path
            d="M44 38 L52 44 L44 50 L36 44 Z M316 38 L324 44 L316 50 L308 44 Z"
            fill={secondaryColor || accentColor}
            fillOpacity="0.35"
          />
        </svg>
      </div>
    );
  }

  if (componentKey === 'betawi-bapang') {
    return (
      <div className="w-full overflow-hidden" aria-hidden="true">
        {/* Iconic Betawi Gigi Balang Architectural Trim */}
        <svg viewBox="0 0 360 28" className="w-full h-6" preserveAspectRatio="none" fill="none">
          <rect x="0" y="0" width="360" height="4" fill={secondaryColor || '#146356'} fillOpacity="0.85" />
          {Array.from({ length: 18 }).map((_, i) => {
            const x = i * 20;
            return (
              <g key={i}>
                <path
                  d={`M${x} 4 L${x + 10} 22 L${x + 20} 4 Z`}
                  fill={accentColor}
                  fillOpacity={i % 2 === 0 ? '0.28' : '0.16'}
                  stroke={secondaryColor || accentColor}
                  strokeWidth="0.9"
                  strokeOpacity="0.6"
                />
                <circle cx={x + 10} cy={11} r="1.6" fill={accentColor} />
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (componentKey === 'bali-pura') {
    return (
      <div className="w-full overflow-hidden py-3 flex flex-col items-center" aria-hidden="true">
        {/* Split Candi Bentar Temple Gate Silhouette */}
        <svg viewBox="0 0 360 54" className="w-full max-w-[320px] h-12" fill="none">
          {/* Left Gate Tower */}
          <path
            d="M166 48 V12 L158 12 V20 L150 20 V28 L142 28 V36 L132 36 V48 Z"
            fill={secondaryColor || '#B5653D'}
            fillOpacity="0.22"
            stroke={accentColor}
            strokeWidth="1.2"
          />
          {/* Right Gate Tower */}
          <path
            d="M194 48 V12 L202 12 V20 L210 20 V28 L218 28 V36 L228 36 V48 Z"
            fill={secondaryColor || '#B5653D'}
            fillOpacity="0.22"
            stroke={accentColor}
            strokeWidth="1.2"
          />
          {/* Horizon Line & Sun */}
          <circle cx="180" cy="24" r="5" fill={accentColor} fillOpacity="0.55" />
          <path
            d="M20 48 H340"
            stroke={accentColor}
            strokeWidth="1"
            strokeOpacity="0.45"
          />
        </svg>
      </div>
    );
  }

  if (componentKey === 'kyoto-sakura') {
    return (
      <div className="w-full overflow-hidden py-3 flex flex-col items-center" aria-hidden="true">
        {/* Kyoto Torii Gate & Soft Sakura Horizon */}
        <svg viewBox="0 0 360 54" className="w-full max-w-[320px] h-12" fill="none">
          {/* Subtle Fuji Curve */}
          <path
            d="M72 48 Q130 42 162 20 L180 14 L198 20 Q230 42 288 48"
            stroke={accentColor}
            strokeWidth="1"
            strokeOpacity="0.3"
          />
          {/* Minimalist Torii Gate */}
          <path
            d="M142 16 Q180 21 218 16"
            stroke={secondaryColor || '#9B2C3E'}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M148 25 H212"
            stroke={secondaryColor || '#9B2C3E'}
            strokeWidth="1.6"
          />
          <path
            d="M160 18 V48 M200 18 V48"
            stroke={secondaryColor || '#9B2C3E'}
            strokeWidth="2"
          />
          {/* Floating Sakura Petals */}
          <circle cx="116" cy="24" r="2.2" fill={accentColor} fillOpacity="0.55" />
          <circle cx="246" cy="20" r="2" fill={accentColor} fillOpacity="0.55" />
          <circle cx="262" cy="34" r="1.6" fill={accentColor} fillOpacity="0.4" />
          <path d="M24 48 H336" stroke={accentColor} strokeWidth="0.9" strokeOpacity="0.35" />
        </svg>
      </div>
    );
  }

  if (componentKey === 'minimalist-alabaster') {
    return (
      <div className="w-full py-2 flex items-center justify-center gap-3" aria-hidden="true">
        <span className="h-px w-12" style={{ backgroundColor: accentColor, opacity: 0.45 }} />
        <span
          className="w-1.5 h-1.5 rotate-45"
          style={{ backgroundColor: accentColor, opacity: 0.7 }}
        />
        <span className="h-px w-12" style={{ backgroundColor: accentColor, opacity: 0.45 }} />
      </div>
    );
  }

  return null;
}

export function ThemeSectionDivider({ componentKey, accentColor }: MotifProps) {
  if (
    !componentKey ||
    componentKey === 'ivory-editorial' ||
    componentKey === 'sage-botanical' ||
    componentKey === 'obsidian-evening'
  ) {
    return null;
  }

  return (
    <div className="flex items-center justify-center gap-3 pt-1" aria-hidden="true">
      <span className="h-px w-8" style={{ backgroundColor: accentColor, opacity: 0.4 }} />
      <svg viewBox="0 0 16 16" className="w-3 h-3" fill="none">
        <path
          d="M8 1 L15 8 L8 15 L1 8 Z"
          stroke={accentColor}
          strokeWidth="1.2"
          fill={accentColor}
          fillOpacity="0.2"
        />
      </svg>
      <span className="h-px w-8" style={{ backgroundColor: accentColor, opacity: 0.4 }} />
    </div>
  );
}
