import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  loading?: 'eager' | 'lazy';
  objectPosition?: string;
  fallback: React.ReactNode;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  loading = 'lazy',
  objectPosition,
  fallback,
}: ResilientImageProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(
    src ? 'loading' : 'error'
  );

  if (!src || status === 'error') {
    return <div className={className}>{fallback}</div>;
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-zinc-800/40 animate-pulse"
        />
      )}
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        referrerPolicy="no-referrer"
        style={objectPosition ? { objectPosition } : undefined}
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
        className={`${imgClassName} transition-opacity duration-500 ${
          status === 'loaded' ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
