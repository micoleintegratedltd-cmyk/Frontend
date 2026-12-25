import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Bell, Menu, MessageCircle, Mic, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { Logo } from '@/components/ui';
import { useAppConfig } from '@/hooks/useAppConfig';
import { cn } from '@/utils/cn';

const VoiceSearchModal = lazy(() => import('@/components/search/VoiceSearchModal'));

// No display class here: each use adds flex / hidden sm:flex / lg:hidden itself.
const iconButton =
  'relative size-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border bg-white text-ink transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const actionClass =
  'flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-md bg-primary-soft px-3 text-control font-semibold whitespace-nowrap text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-4';

const micClass =
  'flex shrink-0 cursor-pointer rounded-xs text-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary';

/** Search box with a ⌘K / Ctrl+K shortcut. Submitting opens `search.to(query)`. */
function SearchBox({ search }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [voiceOpen, setVoiceOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    navigate(search.to(new FormData(event.currentTarget).get('q').trim()));
  };

  const label = search.placeholder.replace('…', '');

  return (
    <>
      <form
        role="search"
        onSubmit={handleSubmit}
        className="hidden h-11 w-full max-w-105 items-center gap-2.5 rounded-md border border-border bg-surface px-4 focus-within:border-primary focus-within:bg-white md:flex"
      >
        <Search className="size-5 shrink-0 text-muted" aria-hidden="true" />
        <input
          ref={inputRef}
          name="q"
          type="search"
          aria-label={label}
          placeholder={search.placeholder}
          className="h-full min-w-0 flex-1 bg-transparent text-control text-ink outline-none placeholder:text-muted"
        />
        <kbd className="rounded-xs border border-border bg-white px-1.5 py-0.5 font-sans text-eyebrow text-muted">
          ⌘K
        </kbd>
        {search.voice === 'modal' && (
          <button
            type="button"
            onClick={() => setVoiceOpen(true)}
            aria-label="Search by voice"
            className={micClass}
          >
            <Mic className="size-5" />
          </button>
        )}
        {search.voice === true && (
          <Link to={search.to('')} aria-label="Search by voice" className={micClass}>
            <Mic className="size-5" />
          </Link>
        )}
      </form>
      {voiceOpen && (
        <Suspense fallback={null}>
          <VoiceSearchModal open onClose={() => setVoiceOpen(false)} />
        </Suspense>
      )}
    </>
  );
}

function ActionButton({ action, onAction }) {
  const content = (
    <>
      <span className="flex *:size-5" aria-hidden="true">
        {action.icon}
      </span>
      <span className="sr-only sm:not-sr-only">{action.label}</span>
    </>
  );
  if (action.onAction) {
    return (
      <button type="button" onClick={onAction} className={actionClass}>
        {content}
      </button>
    );
  }
  return (
    <Link to={action.to} className={actionClass}>
      {content}
    </Link>
  );
}

export default function AppTopBar({ nav, counts, onMenu, onAction }) {
  const { config } = useAppConfig();
  const notifications = counts?.notifications;

  return (
    <header className="sticky top-0 z-20 flex h-18 items-center gap-2 border-b border-border bg-white px-5 sm:gap-3 sm:px-10">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open menu"
        className={cn(iconButton, 'flex lg:hidden')}
      >
        <Menu className="size-5" />
      </button>
      <Link to={nav.home} aria-label="AskMico home" className="md:hidden">
        <Logo src={config?.logoUrl} />
      </Link>

      <SearchBox search={nav.search} />

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <Link
          to={nav.search.to('')}
          aria-label="Search"
          className={cn(iconButton, 'flex md:hidden')}
        >
          <Search className="size-5" />
        </Link>
        {nav.action && <ActionButton action={nav.action} onAction={onAction} />}
        <Link to={nav.messages} aria-label="Messages" className={cn(iconButton, 'hidden sm:flex')}>
          <MessageCircle className="size-5" />
        </Link>
        <Link
          to={nav.notifications}
          aria-label={notifications ? `Notifications (${notifications} new)` : 'Notifications'}
          className={cn(iconButton, 'flex')}
        >
          <Bell className="size-5" />
          {notifications > 0 && (
            <>
              {/* The sidebar shows the number on lg; the top bar keeps a dot there. */}
              <span className="absolute top-1.5 right-2 hidden size-2 rounded-full bg-danger ring-2 ring-white lg:block" />
              <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-danger text-xs font-bold text-white ring-2 ring-white lg:hidden">
                {notifications}
              </span>
            </>
          )}
        </Link>
      </div>
    </header>
  );
}
