import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  dark?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  dark = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 text-center p-6 ${
          dark
            ? 'bg-gradient-to-br from-[#23211E] to-[#171614] text-[#C8BFB0]'
            : 'bg-gradient-to-br from-[#EFEAE1] to-[#E5DDD0] text-[#6B635B]'
        } ${className}`}
      >
        <ImageIcon className="w-6 h-6 opacity-60" strokeWidth={1.5} />
        <span className="font-serif text-base italic tracking-wide opacity-80">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
