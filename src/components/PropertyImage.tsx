import { useState } from 'react';
import { Home } from 'lucide-react';

interface PropertyImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  scale?: string;
  loading?: 'lazy' | 'eager';
}

export function PropertyImage({
  src,
  alt,
  className = '',
  objectPosition = 'object-center',
  scale = '',
  loading = 'lazy',
}: PropertyImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#181612] via-[#101010] to-[#080808] text-[#C9A227]/70 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Home className="w-8 h-8 mb-3 stroke-[1.25]" />
        <span className="font-display text-lg text-[#F5F3EE]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${objectPosition} ${scale} ${className}`}
    />
  );
}
