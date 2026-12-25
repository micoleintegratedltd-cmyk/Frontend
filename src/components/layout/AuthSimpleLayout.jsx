import { Link } from 'react-router';
import HelpLink from '@/components/auth/HelpLink';
import { Logo } from '@/components/ui';
import { useAppConfig } from '@/hooks/useAppConfig';
import { ROUTES } from '@/routes/paths';

export default function AuthSimpleLayout({ children }) {
  const { config } = useAppConfig();

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="border-b border-border bg-white">
        <div className="flex h-24 flex-wrap items-center justify-between gap-4 px-6 sm:h-35 sm:px-16">
          <Link to={ROUTES.welcome}>
            <Logo src={config?.logoUrl} tone="dark" />
          </Link>
          <HelpLink />
        </div>
      </header>

      <main className="mx-auto w-full max-w-260 flex-1 px-6 py-10 sm:py-14">{children}</main>
    </div>
  );
}
