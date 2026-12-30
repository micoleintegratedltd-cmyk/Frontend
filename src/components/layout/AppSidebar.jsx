import { CircleCheck, LogOut, X } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { AppImage, Logo } from '@/components/ui';
import { initialsOf } from '@/utils/format';
import { isNavItemActive } from '@/constants/appNav';
import { useAppConfig } from '@/hooks/useAppConfig';
import { cn } from '@/utils/cn';

const itemClass = (active) =>
  cn(
    'flex h-10 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-left font-medium transition-colors',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
    active ? 'bg-primary-soft text-primary' : 'text-ink hover:bg-surface',
  );

function NavItem({ item, active, count, onAction, onNavigate }) {
  const content = (
    <>
      <span className={cn('flex shrink-0 *:size-5', active ? 'text-primary' : 'text-muted')}>
        {item.icon}
      </span>
      <span className="flex-1">{item.label}</span>
      {count > 0 && (
        <span className="flex size-5 items-center justify-center rounded-full bg-danger text-xs font-bold text-white">
          {count}
          <span className="sr-only"> unread</span>
        </span>
      )}
    </>
  );

  if (item.onAction) {
    return (
      <button
        type="button"
        className={itemClass(active)}
        onClick={() => {
          onNavigate?.();
          onAction?.();
        }}
      >
        {content}
      </button>
    );
  }
  return (
    <Link
      to={item.to}
      aria-current={active ? 'page' : undefined}
      className={itemClass(active)}
      onClick={onNavigate}
    >
      {content}
    </Link>
  );
}

function UserCard({ user, to, onNavigate }) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      className="flex items-center gap-3 rounded-lg bg-surface p-3 transition-colors hover:bg-primary-soft"
    >
      <AppImage
        src={user?.avatar}
        alt=""
        className="size-10 shrink-0 rounded-full"
        imgClassName="object-cover"
        fallback={
          <span
            aria-hidden="true"
            className="flex size-full items-center justify-center bg-primary text-sm font-bold text-white"
          >
            {initialsOf(user?.name)}
          </span>
        }
      />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-bold text-ink">{user?.name ?? 'Your account'}</span>
        {user && (
          <span className="flex items-center gap-1 text-footer text-muted">
            {user.verified !== false && (
              <CircleCheck className="size-3.5 shrink-0 text-success" aria-hidden="true" />
            )}
            <span className="truncate">{user.roleLabel}</span>
          </span>
        )}
      </span>
    </Link>
  );
}

/** `onClose` adds a close button (mobile drawer). */
export default function AppSidebar({
  nav,
  user,
  counts,
  onAction,
  onLogout,
  onClose,
  onNavigate,
  className,
}) {
  const { config } = useAppConfig();
  const { pathname } = useLocation();

  return (
    <aside
      className={cn(
        'w-66 shrink-0 flex-col border-r border-border bg-white px-5 pt-7 pb-5',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <Link to={nav.home} aria-label="AskMico home" onClick={onNavigate}>
          <Logo src={config?.logoUrl} />
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex size-10 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-surface"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      <nav aria-label="Main" className="mt-7 flex flex-col gap-1">
        {nav.items.map((item) => (
          <NavItem
            key={item.label}
            item={item}
            active={isNavItemActive(item, pathname)}
            count={item.count ? counts?.[item.count] : 0}
            onAction={onAction}
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-6 pt-8">
        <UserCard user={user} to={nav.account} onNavigate={onNavigate} />
        <button type="button" onClick={onLogout} className={itemClass(false)}>
          <LogOut className="size-5 text-muted" aria-hidden="true" />
          Log out
        </button>
      </div>
    </aside>
  );
}
