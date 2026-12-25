import { useEffect } from 'react';
import { RotateCw } from 'lucide-react';
import { useRouteError } from 'react-router';
import { Button, Logo, ResultCard } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

/** The router's error screen (a page crashed or its code didn't download): Retry reloads. */
export default function RouteError() {
  const error = useRouteError();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center gap-10 bg-canvas px-4 py-10">
      <Logo />
      <ResultCard
        icon={<RotateCw />}
        tone="danger"
        title="Something went wrong"
        actions={
          <div className="flex w-full flex-col gap-4">
            <Button leftIcon={<RotateCw />} fullWidth onClick={() => window.location.reload()}>
              Retry
            </Button>
            <Button href={ROUTES.home} variant="secondary" fullWidth>
              Go to the home page
            </Button>
          </div>
        }
      >
        Something went wrong loading this page. Try again.
      </ResultCard>
    </div>
  );
}
