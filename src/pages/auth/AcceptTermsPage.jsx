import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router';
import { hasRequiredAgreements } from '@/components/auth/agreements';
import TermsAcceptance from '@/components/auth/TermsAcceptance';
import AuthSimpleLayout from '@/components/layout/AuthSimpleLayout';
import { Button, TextLink } from '@/components/ui';
import { useSignupDraft } from '@/hooks/useSignupDraft';
import { roleHome } from '@/constants/roles';
import { ROUTES } from '@/routes/paths';
import { acceptTerms } from '@/services/authService';
import { getRole } from '@/utils/tokenStorage';
import { errorMessage } from '@/utils/errors';

export default function AcceptTermsPage() {
  const navigate = useNavigate();
  const { clear } = useSignupDraft();
  const [opened, setOpened] = useState({}); // { [documentId]: ISO date }
  const [checks, setChecks] = useState({ termsPrivacy: false, escrow: false, marketing: false });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleCheck = (name, checked) => {
    setChecks((current) => ({ ...current, [name]: checked }));
    setError('');
  };

  const handleAccept = async () => {
    if (!hasRequiredAgreements(checks)) {
      setError('Tick both agreements above to continue.');
      return;
    }
    setSubmitting(true);
    try {
      await acceptTerms({ marketingOptIn: checks.marketing, documentsOpened: Object.keys(opened) });
      clear();
      navigate(roleHome(getRole()));
    } catch (acceptError) {
      setError(errorMessage(acceptError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSimpleLayout>
      <div className="flex flex-col gap-7">
        <div className="flex flex-col gap-2.5">
          <h1>Read and accept before you start</h1>
          <p>
            Your account is ready. Open each document below, then accept to continue. We keep a
            record of what you opened and accepted.
          </p>
        </div>

        <TermsAcceptance
          opened={opened}
          onOpen={(id) => setOpened((current) => ({ ...current, [id]: new Date().toISOString() }))}
          checks={checks}
          onCheck={handleCheck}
          error={error}
        />

        <div className="flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
          <TextLink to={ROUTES.signupVerified} leftIcon={<ArrowLeft />} className="text-base">
            Back
          </TextLink>
          <Button rightIcon={<ArrowRight />} loading={submitting} onClick={handleAccept}>
            Accept and go to my dashboard
          </Button>
        </div>
      </div>
    </AuthSimpleLayout>
  );
}
