import { useState } from 'react';
import { ImageOff } from 'lucide-react';

/**
 * Image de section avec fallback propre : si la photo ne charge pas,
 * un panneau discret aux couleurs de la marque prend le relais
 * (le contenu texte de la section reste comprehensible sans image).
 */
export default function Photo({
  src,
  alt,
  width,
  height,
  loading = 'lazy',
  fetchPriority,
  srcSet,
  sizes,
  className = '',
}: {
  src: string;
  alt: string;
  width: number | string;
  height: number | string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  srcSet?: string;
  sizes?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex aspect-[3/2] flex-col items-center justify-center gap-3 rounded-3xl bg-pine-900/10 text-pine-800 ${className}`}
      >
        <ImageOff className="h-8 w-8" aria-hidden="true" />
        <span className="px-6 text-center text-sm text-mute-600">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      fetchPriority={fetchPriority}
      srcSet={srcSet}
      sizes={sizes}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
