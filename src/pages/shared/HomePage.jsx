import { Logo } from '@/components/ui';
import { useAppConfig } from '@/hooks/useAppConfig';
import ComponentPreview from './home/ComponentPreview';

/** Starter page until the landing page is built. */
export default function HomePage() {
  const { config } = useAppConfig();

  return (
    <main className="min-h-screen bg-canvas">
      <div className="mx-auto flex max-w-3xl flex-col gap-10 px-gutter py-section">
        <header className="flex flex-col gap-5">
          <Logo src={config?.logoUrl} alt={config?.appName} />
          <div className="flex flex-col gap-2.5">
            <h1>Project setup</h1>
            <p className="text-lead">
              The theme, shared components, API client and mock data are in place. Screens arrive in
              the next pull requests.
            </p>
          </div>
        </header>

        <ComponentPreview />
      </div>
    </main>
  );
}
