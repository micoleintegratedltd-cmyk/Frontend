import { useEffect, useState } from 'react';
import { ArrowRight, Smartphone, User } from 'lucide-react';
import { useNavigate } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthLayout from '@/components/layout/AuthLayout';
import { Alert, Button, Input, MenuSelect, Spinner, TextLink } from '@/components/ui';
import googleIcon from '@/assets/icons/google.svg';
import { ACCOUNT_TYPES } from '@/constants/roles';
import { useBackLink } from '@/hooks/useBackLink';
import { useFormState } from '@/hooks/useFormState';
import { useSignupDraft } from '@/hooks/useSignupDraft';
import { ROUTES } from '@/routes/paths';
import { getGoogleProfile, googleSignup } from '@/services/authService';
import { hasErrors, phoneError } from '@/utils/validation';
import { errorMessage } from '@/utils/errors';

export default function GoogleSignupPage() {
  const navigate = useNavigate();
  const back = useBackLink(ROUTES.welcome);
  const { draft } = useSignupDraft();
  const [profile, setProfile] = useState(null);
  const [failure, setFailure] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { values, errors, setErrors, setField, field } = useFormState({
    role: draft.role ?? '',
    phone: '',
  });

  useEffect(() => {
    let active = true;
    getGoogleProfile()
      .then((result) => active && setProfile(result))
      .catch((error) => active && setFailure(errorMessage(error)));
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {
      role: values.role ? '' : 'Choose how you’ll use AskMico.',
      phone: phoneError(values.phone),
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    setFailure('');
    try {
      await googleSignup(values);
      navigate(ROUTES.signupTerms);
    } catch (error) {
      setFailure(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout panel="google" back={back}>
      {!profile && !failure ? (
        <div className="flex justify-center py-16 text-primary">
          <Spinner size="lg" label="Loading your Google account" />
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5.5">
          <AuthHeader
            icon={<User />}
            title={profile ? `Almost there, ${profile.firstName}` : 'Almost there'}
          >
            Confirm a couple of details to finish creating your account.
          </AuthHeader>

          {failure && (
            <Alert variant="danger" title="Something went wrong">
              {failure}
            </Alert>
          )}

          {profile && (
            <div className="flex items-center gap-3 rounded-md border border-border bg-surface px-4 py-3">
              <img src={googleIcon} alt="" className="size-5 shrink-0" />
              <div className="min-w-0">
                <p className="text-label font-normal text-muted">Signed in with Google</p>
                <p className="truncate font-semibold text-ink">{profile.email}</p>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4">
            <MenuSelect
              label="I’m joining as"
              placeholder="Select your role"
              leftIcon={<User />}
              options={ACCOUNT_TYPES}
              value={values.role}
              onChange={(value) => setField('role', value)}
              error={errors.role}
            />
            <Input
              label="Phone number"
              type="tel"
              autoComplete="tel"
              placeholder="+234 803 000 0000"
              leftIcon={<Smartphone />}
              helperText="We’ll text you about bookings, orders and payments."
              {...field('phone')}
            />
          </div>

          <Button type="submit" fullWidth rightIcon={<ArrowRight />} loading={submitting}>
            Finish setup
          </Button>

          <p className="text-center">
            By continuing you agree to our{' '}
            <TextLink to={ROUTES.terms} target="_blank" rel="noreferrer">
              Terms &amp; Privacy Policy
            </TextLink>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
