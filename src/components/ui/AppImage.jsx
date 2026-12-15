import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * Image from the backend (avatars, artisan photos…).
 * Shows a pulsing placeholder while loading and an icon placeholder if it fails or `src` is empty.
 * Size it with `className` (e.g. "size-16 rounded-full" or "aspect-video w-full").
 */
export default function AppImage({ src, alt = '', className, imgClassName, ...props }) {
  // Status is stored per URL, so a new `src` automatically starts as "loading".
  const [loaded, setLoaded] = useState({ src: null, status: 'loading' });
  const status = !src ? 'error' : loaded.src === src ? loaded.status : 'loading';

  return (
    <div className={cn('relative overflow-hidden bg-surface', className)}>
      {status !== 'loaded' && (
        <div
          className={cn(
            'absolute inset-0 flex items-center justify-center text-muted',
            status === 'loading' && 'animate-pulse bg-border',
          )}
        >
          {status === 'error' && (
            <ImageOff className="size-1/3 max-h-10 max-w-10" aria-hidden="true" />
          )}
        </div>
      )}

      {src && status !== 'error' && (
        <img
          src={src}
          alt={alt}
          onLoad={() => setLoaded({ src, status: 'loaded' })}
          onError={() => setLoaded({ src, status: 'error' })}
          className={cn(
            'size-full object-cover transition-opacity duration-300',
            status === 'loaded' ? 'opacity-100' : 'opacity-0',
            imgClassName,
          )}
          {...props}
        />
      )}
    </div>
  );
}
