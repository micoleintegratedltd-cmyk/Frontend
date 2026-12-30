import { useState } from 'react';
import { Mail, Smartphone, User } from 'lucide-react';
import { useNavigate } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthLayout from '@/components/layout/AuthLayout';
import { Alert, Button, Checkbox, Input, PasswordInput, TextLink } from '@/components/ui';
import { useFormState } from '@/hooks/useFormState';
import { useSignupDraft } from '@/hooks/useSignupDraft';
import { ROUTES } from '@/routes/paths';
import { register } from '@/services/authService';
import { emailError, hasErrors, phoneError } from '@/utils/validation';
import { errorMessage } from '@/utils/errors';

function validate(values) {
  let password = '';
  if (!values.password) password = 'Create a password.';
  else if (values.password.length < 8 || !/\d/.test(values.password))
    password = 'Use at least 8 characters, including 1 number.';

  return {
    fullName: values.fullName.trim() ? '' : 'Enter your full name.',
    email: emailError(values.email),
    phone: phoneError(values.phone),
    password,
    agreed: values.agreed ? '' : 'Agree to the Terms & Privacy Policy to continue.',
  };
}

export default function SignupDetailsPage() {
  const navigate = useNavigate();
  const { draft, update } = useSignupDraft();
  const { values, errors, setErrors, setField, field } = useFormState({
    fullName: draft.fullName ?? '',
    email: draft.email ?? '',
    phone: draft.phone ?? '',
    password: '',
    agreed: false,
  });
  const [failure, setFailure] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    setFailure('');
    try {
      const { fullName, email, phone, password } = values;
      await register({ role: draft.role, fullName, email, phone, password });
      update({ fullName, email, phone });
      navigate(ROUTES.signupVerify);
    } catch (error) {
      if (error.data?.code === 'EMAIL_TAKEN') setErrors({ email: errorMessage(error) });
      else if (error.errors?.length) {
        // The API's field errors ({ path, message }) go under their fields.
        const fieldErrors = {};
        error.errors.forEach(({ path, message }) => {
          fieldErrors[path] = fieldErrors[path] ? `${fieldErrors[path]} ${message}` : message;
        });
        setErrors(fieldErrors);
        setFailure(errorMessage(error));
      } else setFailure(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout panel="signup" back={{ to: ROUTES.signup }}>
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5.5">
        <AuthHeader step={{ current: 2, label: 'Your details' }} title="Create your account">
          Tell us a little about yourself. It takes under a minute.
        </AuthHeader>

        {failure && (
          <Alert variant="danger" title="Something went wrong">
            {failure}
          </Alert>
        )}

        <div className="flex flex-col gap-4">
          <Input
            label="Full name"
            autoComplete="name"
            placeholder="Enter your full name"
            leftIcon={<User />}
            {...field('fullName')}
          />
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="Enter your email address"
            leftIcon={<Mail />}
            {...field('email')}
          />
          <Input
            label="Phone number"
            type="tel"
            autoComplete="tel"
            placeholder="+234 803 000 0000"
            leftIcon={<Smartphone />}
            {...field('phone')}
          />
          <PasswordInput
            label="Password"
            autoComplete="new-password"
            placeholder="Create a password"
            helperText="At least 8 characters, including 1 number."
            {...field('password')}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Checkbox
            checked={values.agreed}
            onChange={(event) => setField('agreed', event.target.checked)}
            error={errors.agreed}
          >
            I agree to AskMico’s{' '}
            <TextLink to={ROUTES.terms} target="_blank" rel="noreferrer">
              Terms &amp; Privacy Policy
            </TextLink>
          </Checkbox>
          {errors.agreed && <p className="text-sm text-danger">{errors.agreed}</p>}
        </div>

        <Button type="submit" fullWidth loading={submitting}>
          Create account
        </Button>

        <p className="text-center">
          Already have an account? <TextLink to={ROUTES.login}>Log in</TextLink>
        </p>
      </form>
    </AuthLayout>
  );
}
