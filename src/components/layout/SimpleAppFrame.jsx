import { Link } from 'react-router';
import HelpLink from '@/components/auth/HelpLink';
import { AskMicoButton, Logo } from '@/components/ui';
import { useAppConfig } from '@/hooks/useAppConfig';

export default function SimpleAppFrame({ homeTo, help = false, children }) {
  const { config } = useAppConfig();

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-border bg-white">
        <div className="flex h-20 items-center justify-between gap-4 px-5 sm:h-35 sm:px-16">
          <Link to={homeTo} aria-label="AskMico home">
            <Logo src={config?.logoUrl} />
          </Link>
          {help && (
            <div className="hidden sm:block">
              <HelpLink />
            </div>
          )}
        </div>
      </header>
      <main className="w-full flex-1 px-5 pt-6 pb-28 text-control sm:px-10 sm:pt-10">
        <div className="mx-auto w-full max-w-260">{children}</div>
      </main>
      <AskMicoButton />
    </div>
  );
}
