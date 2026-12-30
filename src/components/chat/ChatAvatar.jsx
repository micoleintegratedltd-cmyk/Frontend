import { AppImage } from '@/components/ui';
import { cn } from '@/utils/cn';

/** Photo, or initials on a tinted circle. Size it with className. */
export default function ChatAvatar({ image, initials, tone = 'primary', className }) {
  if (image) {
    return (
      <AppImage
        src={image}
        alt=""
        className={cn('shrink-0 rounded-full', className)}
        imgClassName="object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full font-bold text-white',
        tone === 'navy' ? 'bg-navy' : 'bg-primary',
        className,
      )}
    >
      {initials}
    </span>
  );
}
