import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import GoogleButton from '@/components/auth/GoogleButton';
import AuthLayout from '@/components/layout/AuthLayout';
import { Button, Divider, TextLink } from '@/components/ui';
import { ACCOUNT_TYPES } from '@/constants/roles';
import { useSignupDraft } from '@/hooks/useSignupDraft';
import { useGoogleSignIn } from '@/hooks/useGoogleSignIn';
import { ROUTES } from '@/routes/paths';
import { cn } from '@/utils/cn';

function RoleCard({ role, checked, onChange }) {
  return (
    <label
      className={cn(
        'flex cursor-pointer flex-col gap-3 rounded-lg border p-4 transition-colors',
        'has-focus-visible:ring-4 has-focus-visible:ring-primary/10',
        checked
          ? 'border-primary bg-primary-soft ring-1 ring-primary ring-inset'
          : 'border-border bg-white hover:border-primary/40',
      )}
    >
      <input
        type="radio"
        name="role"
        value={role.value}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      <span className="flex items-start justify-between">
        <span
          className={cn(
            'flex size-9 items-center justify-center rounded-sm text-primary *:size-5',
            checked ? 'bg-white' : 'bg-surface',
          )}
        >
          {role.icon}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            'flex size-5 items-center justify-center rounded-full border',
            checked ? 'border-primary bg-primary' : 'border-border bg-white',
          )}
        >
          {checked && <span className="size-2 rounded-full bg-white" />}
        </span>
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-lead font-bold text-ink">{role.cardTitle}</span>
        <span className="text-sm text-muted">{role.cardDescription}</span>
      </span>
    </label>
  );
}

export default function SignupRolePage() {
  const navigate = useNavigate();
  const google = useGoogleSignIn();
  const { draft, update } = useSignupDraft();
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!draft.role) {
      setError('Choose how you’ll use AskMico to continue.');
      return;
    }
    navigate(ROUTES.signupDetails);
  };

  return (
    <AuthLayout panel="signup" back={{ to: ROUTES.welcome }}>
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5.5">
        <AuthHeader step={{ current: 1, label: 'Choose role' }} title="How will you use AskMico?">
          Pick the option that fits you best. You can add another role later.
        </AuthHeader>

        <fieldset aria-describedby={error ? 'role-error' : undefined}>
          <legend className="sr-only">Choose your role</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ACCOUNT_TYPES.map((role) => (
              <RoleCard
                key={role.value}
                role={role}
                checked={draft.role === role.value}
                onChange={() => {
                  update({ role: role.value });
                  setError('');
                }}
              />
            ))}
          </div>
          {error && (
            <p id="role-error" className="mt-2 text-sm text-danger">
              {error}
            </p>
          )}
        </fieldset>

        <Button type="submit" fullWidth rightIcon={<ArrowRight />}>
          Continue
        </Button>

        <Divider>or</Divider>

        <GoogleButton loading={google.busy} onClick={() => google.start(draft.role || undefined)}>
          Sign up with Google
        </GoogleButton>
        {google.error && (
          <p role="alert" className="text-center text-sm text-danger">
            {google.error}
          </p>
        )}

        <p className="text-center">
          Already have an account? <TextLink to={ROUTES.login}>Log in</TextLink>
        </p>
      </form>
    </AuthLayout>
  );
}
