import { useState } from 'react';
import { cn } from '@/utils/cn';

/**
 * App logo. `src` comes from the backend (see useAppConfig).
 * Without a URL (or if it fails to load) it shows the built-in mark + "AskMico" wordmark.
 * `tone="light"` for dark backgrounds (white text), `tone="dark"` for light ones (ink text).
 */
export default function Logo({ src, alt = 'AskMico', tone = 'dark', className }) {
  // Remember which URL failed, so a new URL from the backend gets a fresh try.
  const [failedSrc, setFailedSrc] = useState(null);

  if (src && failedSrc !== src) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setFailedSrc(src)}
        className={cn('h-9 w-auto object-contain', className)}
      />
    );
  }

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-linear-135 from-accent from-0% to-sky to-50% text-lg font-extrabold text-navy"
      >
        M
      </span>
      <span className={cn('text-logo', tone === 'light' ? 'text-white' : 'text-ink')}>{alt}</span>
    </span>
  );
}
