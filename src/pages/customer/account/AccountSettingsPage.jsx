import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import NotificationFields from '@/components/onboarding/NotificationFields';
import OnboardingStep from '@/components/onboarding/OnboardingStep';
import PreferenceFields from '@/components/onboarding/PreferenceFields';
import ProfileFields from '@/components/onboarding/ProfileFields';
import SecurityFields from '@/components/onboarding/SecurityFields';
import { Alert, Breadcrumbs, TextLink } from '@/components/ui';
import { useCustomer } from '@/hooks/useCustomer';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getAccountSettings, updateAccountSettings } from '@/services/accountService';
import { errorMessage } from '@/utils/errors';

// Each section reuses the onboarding step's fields.
const SECTIONS = {
  profile: {
    title: 'Edit profile',
    intro: 'A photo and a few details help providers trust your requests.',
    validate: (values) => ({ fullName: values.fullName.trim() ? '' : 'Enter your full name' }),
    render: ({ values, data, errors, onChange }) => (
      <ProfileFields profile={values} options={data.options} errors={errors} onChange={onChange} />
    ),
  },
  preferences: {
    title: 'Service preferences',
    intro: 'We use these to personalise your home page and suggestions.',
    validate: (values) => ({
      categories: values.categories.length ? '' : 'Pick at least one category.',
    }),
    render: ({ values, data, onChange }) => (
      <PreferenceFields preferences={values} options={data.options} onChange={onChange} />
    ),
  },
  notifications: {
    title: 'Notifications',
    intro: 'Choose where you get quotes, booking updates and messages.',
    validate: () => ({}),
    render: ({ values, onChange }) => (
      <NotificationFields notifications={values} onChange={onChange} />
    ),
  },
  security: {
    title: 'Safety & security',
    intro: 'Your phone number, two-step verification, security question and login alerts.',
    // Leave the answer empty to keep the one you have.
    validate: (values) => ({
      answer:
        values.answer && values.answer.trim().length < 2 ? 'Enter an answer you’ll remember' : '',
    }),
    render: ({ values, data, errors, onChange, onPhoneVerified }) => (
      <SecurityFields
        security={values}
        options={data.options}
        phoneMasked={data.phoneMasked}
        phone={data.phone}
        onPhoneVerified={onPhoneVerified}
        errors={errors}
        onChange={onChange}
      />
    ),
  },
};

function SettingsForm({ section, data, reload }) {
  const navigate = useNavigate();
  const { refreshShell } = useCustomer();
  const config = SECTIONS[section];
  const [values, setValues] = useState(data.settings[section]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const onChange = (changes) => {
    setValues((current) => ({ ...current, ...changes }));
    setErrors({});
  };

  const save = async () => {
    const nextErrors = config.validate(values);
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    setSaving(true);
    setSaveError('');
    try {
      await updateAccountSettings({ section, values });
      if (section === 'profile') refreshShell();
      navigate(ROUTES.account, { state: { saved: config.title } });
    } catch (error) {
      // Security errors say which section they belong to and show there.
      if (error.section) setErrors({ [error.section]: errorMessage(error) });
      else setSaveError(errorMessage(error));
      setSaving(false);
    }
  };

  const onPhoneVerified = () => {
    reload();
    refreshShell();
  };

  return (
    <OnboardingStep
      title={config.title}
      intro={config.intro}
      back={ROUTES.account}
      onContinue={save}
      continueLabel="Save changes"
      saving={saving}
      error={saveError || errors.categories}
    >
      {config.render({ values, data, errors, onChange, onPhoneVerified })}
    </OnboardingStep>
  );
}

/** Account settings: Edit profile, Service preferences, Notifications, Safety & security. */
export default function AccountSettingsPage() {
  const { section } = useParams();
  const { data, error, reload } = useServiceData(getAccountSettings);

  if (!SECTIONS[section] || (error && !data)) {
    return (
      <Alert variant="danger" title="We couldn’t open these settings">
        {errorMessage(error, 'This page doesn’t exist.')}{' '}
        <TextLink to={ROUTES.account}>Back to account</TextLink>
      </Alert>
    );
  }
  if (!data) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        items={[{ label: 'Account', to: ROUTES.account }, { label: SECTIONS[section].title }]}
      />
      <SettingsForm key={section} section={section} data={data} reload={reload} />
    </div>
  );
}
