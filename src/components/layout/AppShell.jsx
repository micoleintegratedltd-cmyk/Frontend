import { useEffect, useState } from 'react';
import { useMatches } from 'react-router';
import { AskMicoButton } from '@/components/ui';
import AppSidebar from './AppSidebar';
import AppTopBar from './AppTopBar';
import SuspenseOutlet from './SuspenseOutlet';

/** Slide-in sidebar for screens below lg. Closes on Escape, backdrop click or navigation. */
function MobileMenu({ onClose, ...sidebarProps }) {
  useEffect(() => {
    const onKeyDown = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      <button
        type="button"
        aria-label="Close menu"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-ink/40"
      />
      <AppSidebar
        {...sidebarProps}
        onClose={onClose}
        onNavigate={onClose}
        className="relative flex h-full overflow-y-auto shadow-xl"
      />
    </div>
  );
}

/** Signed-in frame: sidebar (a drawer below lg), top bar and page. `children` are overlays. */
export default function AppShell({ nav, user, counts, onAction, onLogout, children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const sidebarProps = { nav, user, counts, onAction, onLogout };
  // Full-page chats (`handle: { chat: true }`) and forms (`form`) end where the floating button sits.
  const hideAskMico = useMatches().some((match) => match.handle?.chat || match.handle?.form);

  return (
    <div className="flex min-h-screen bg-canvas">
      <AppSidebar {...sidebarProps} className="sticky top-0 hidden h-screen lg:flex" />
      {menuOpen && <MobileMenu {...sidebarProps} onClose={() => setMenuOpen(false)} />}

      <div className="flex min-w-0 flex-1 flex-col">
        <AppTopBar nav={nav} counts={counts} onMenu={() => setMenuOpen(true)} onAction={onAction} />
        <main className="flex-1 px-5 pt-8 pb-28 text-control sm:px-10 sm:pt-10">
          <div className="mx-auto w-full max-w-300">
            <SuspenseOutlet />
          </div>
        </main>
      </div>

      {!hideAskMico && <AskMicoButton />}
      {children}
    </div>
  );
}
