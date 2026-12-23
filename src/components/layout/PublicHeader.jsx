import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link } from 'react-router';
import { Logo } from '@/components/ui';
import { useAppConfig } from '@/hooks/useAppConfig';
import { ROUTES } from '@/routes/paths';
import { cn } from '@/utils/cn';

const PUBLIC_NAV = [
  { label: 'Find services', to: ROUTES.categories },
  { label: 'Top providers', to: ROUTES.providers },
  { label: 'How it works', to: ROUTES.howItWorks },
  { label: 'For artisans', to: ROUTES.signup },
];

const navLinkClass = 'text-control font-medium text-body transition-colors hover:text-primary';

export default function PublicHeader({ loginStyle = 'link' }) {
  const { config } = useAppConfig();
  const [open, setOpen] = useState(false);

  const loginClass =
    loginStyle === 'button'
      ? 'h-13 rounded-md border border-border bg-white px-3.5 text-ink hover:bg-surface'
      : 'h-13 px-3.5 text-primary hover:underline';

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-white">
      <div className="flex h-18 items-center gap-8 px-5 sm:px-10 lg:h-23 lg:px-16">
        <Link to={ROUTES.home} aria-label="AskMico home" onClick={() => setOpen(false)}>
          <Logo src={config?.logoUrl} />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {PUBLIC_NAV.map((item) => (
            <Link key={item.label} to={item.to} className={navLinkClass}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3 lg:gap-8">
          <Link
            to={ROUTES.login}
            className={cn(
              'hidden items-center text-control font-semibold transition-colors sm:inline-flex',
              loginClass,
            )}
          >
            Log in
          </Link>
          <Link
            to={ROUTES.signup}
            className="inline-flex h-11 items-center rounded-md bg-primary px-4 text-control font-semibold text-white shadow-button hover:bg-primary/90 lg:h-13 lg:px-5"
          >
            Sign up
          </Link>
          <button
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="flex size-11 cursor-pointer items-center justify-center rounded-md border border-border text-ink lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          aria-label="Main menu"
          className="flex flex-col border-t border-border px-5 py-3 sm:px-10 lg:hidden"
        >
          {PUBLIC_NAV.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => setOpen(false)}
              className={cn(navLinkClass, 'py-3')}
            >
              {item.label}
            </Link>
          ))}
          <Link
            to={ROUTES.login}
            onClick={() => setOpen(false)}
            className="py-3 text-control font-semibold text-primary sm:hidden"
          >
            Log in
          </Link>
        </nav>
      )}
    </header>
  );
}
