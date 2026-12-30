import { Glasses } from 'lucide-react';
import { useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  filterCss?: string;
  objectPosition?: string;
  fallbackTitle?: string;
}

export function SmartImage({
  src,
  alt,
  className = '',
  filterCss = 'none',
  objectPosition = 'center center',
  fallbackTitle,
}: SmartImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#F5F3EE] via-[#EFECE5] to-[#E6E1D7] text-[#665F56] ${className}`}
      >
        <Glasses className="h-10 w-10 stroke-[1.25] text-[#8F877B]" aria-hidden="true" />
        {fallbackTitle && (
          <span className="font-display text-lg text-[#181715]">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`transition-[filter,transform] duration-300 ease-out ${className}`}
      style={{
        filter: filterCss !== 'none' ? filterCss : undefined,
        objectPosition,
      }}
    />
  );
}
