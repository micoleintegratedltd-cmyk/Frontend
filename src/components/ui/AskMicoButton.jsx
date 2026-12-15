import { MessageCircle } from 'lucide-react';
import { Link } from 'react-router';
import { ROUTES } from '@/routes/paths';
import { cn } from '@/utils/cn';

/**
 * Floating "Ask Mico" assistant button, fixed to the bottom-right corner.
 * Opens the Mico chat page by default; pass `to` or `onClick` to change that.
 */
export default function AskMicoButton({ to = ROUTES.chat, className, ...props }) {
  return (
    <Link
      to={to}
      aria-label="Ask Mico, our assistant"
      className={cn(
        'group fixed right-5 bottom-5 z-30 flex items-center gap-3 rounded-full sm:right-8 sm:bottom-8',
        'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary',
        className,
      )}
      {...props}
    >
      <span className="hidden h-10 items-center rounded-md bg-white px-4 text-sm font-semibold text-ink shadow-md sm:flex">
        Ask Mico
      </span>
      <span className="flex size-15 items-center justify-center rounded-full bg-linear-135 from-navy to-primary text-white shadow-button transition-transform group-hover:scale-105">
        <MessageCircle className="size-6" aria-hidden="true" />
      </span>
    </Link>
  );
}
