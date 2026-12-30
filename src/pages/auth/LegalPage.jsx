import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { NavLink } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthLayout from '@/components/layout/AuthLayout';
import { Alert, Button, Spinner } from '@/components/ui';
import { useBackLink } from '@/hooks/useBackLink';
import { ROUTES } from '@/routes/paths';
import { getLegalDocument } from '@/services/legalService';
import { cn } from '@/utils/cn';
import { errorMessage } from '@/utils/errors';

const TABS = [
  { type: 'terms', label: 'Terms of Service', to: ROUTES.terms },
  { type: 'privacy', label: 'Privacy Policy', to: ROUTES.privacy },
];

export default function LegalPage({ type }) {
  const back = useBackLink(ROUTES.welcome);
  // Stored with its type, so switching tabs shows the spinner until the new one loads.
  const [loaded, setLoaded] = useState({ type: null, document: null, error: '' });

  useEffect(() => {
    let active = true;
    getLegalDocument(type)
      .then((document) => active && setLoaded({ type, document, error: '' }))
      .catch((error) => active && setLoaded({ type, document: null, error: errorMessage(error) }));
    return () => {
      active = false;
    };
  }, [type]);

  const ready = loaded.type === type;
  const { document, error } = ready ? loaded : {};

  return (
    <AuthLayout panel="help" back={back} showHelp={false} wide>
      <div className="flex flex-col gap-5.5">
        <AuthHeader icon={<FileText />} title="Terms & Privacy">
          {document ? `Last updated ${document.updated}` : ' '}
        </AuthHeader>

        <nav aria-label="Legal documents" className="flex gap-7 border-b border-border">
          {TABS.map((tab) => (
            <NavLink
              key={tab.type}
              to={tab.to}
              replace
              className={({ isActive }) =>
                cn(
                  '-mb-px border-b-2 pb-3 text-base font-medium transition-colors',
                  isActive
                    ? 'border-primary font-semibold text-primary'
                    : 'border-transparent text-muted hover:text-ink',
                )
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>

        {error && (
          <Alert variant="danger" title="We couldn’t load this document">
            {error}
          </Alert>
        )}

        {!ready && (
          <div className="flex justify-center py-16 text-primary">
            <Spinner size="lg" label="Loading document" />
          </div>
        )}

        {document && (
          <article className="flex flex-col gap-5 rounded-lg bg-surface p-5">
            {document.sections.map((section) => (
              <section key={section.heading} className="flex flex-col gap-2">
                <h2 className="text-lead font-bold text-ink">{section.heading}</h2>
                <p className="text-control">{section.body}</p>
              </section>
            ))}
          </article>
        )}

        <Button fullWidth onClick={back.goBack}>
          I understand
        </Button>
      </div>
    </AuthLayout>
  );
}
