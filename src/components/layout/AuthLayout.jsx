import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import AuthFooter from '@/components/auth/AuthFooter';
import BrandPanel from '@/components/auth/BrandPanel';
import { BRAND_PANELS } from '@/components/auth/brandPanels';
import HelpLink from '@/components/auth/HelpLink';
import { Logo, TextLink } from '@/components/ui';
import { useAppConfig } from '@/hooks/useAppConfig';
import { ROUTES } from '@/routes/paths';
import { cn } from '@/utils/cn';

export default function AuthLayout({ panel, back, showHelp = true, wide = false, children }) {
  const { config } = useAppConfig();

  return (
    <div className="flex min-h-screen bg-white">
      <BrandPanel {...BRAND_PANELS[panel]} logoSrc={config?.logoUrl} className="hidden lg:flex" />

      <div className="flex min-w-0 flex-1 flex-col gap-10 px-6 pt-9 pb-8 sm:px-10 xl:px-20">
        <header className="flex min-h-9 flex-wrap items-center justify-between gap-4">
          {back ? (
            <TextLink
              to={back.to}
              onClick={back.onClick}
              leftIcon={<ArrowLeft />}
              className="text-base"
            >
              {back.label ?? 'Back'}
            </TextLink>
          ) : (
            <span />
          )}
          {showHelp && <HelpLink />}
        </header>

        <main className="flex flex-1 items-center justify-center">
          <div className={cn('w-full', wide ? 'max-w-130' : 'max-w-110')}>
            <Link to={ROUTES.welcome} className="mb-10 inline-flex lg:hidden">
              <Logo src={config?.logoUrl} tone="dark" />
            </Link>
            {children}
          </div>
        </main>

        <AuthFooter />
      </div>
    </div>
  );
}
