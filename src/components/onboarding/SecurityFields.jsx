import { useState } from 'react';
import { CircleAlert, KeyRound, Lock, Smartphone } from 'lucide-react';
import AuthenticatorSetupModal from '@/components/account/AuthenticatorSetupModal';
import PhoneVerifyModal from '@/components/account/PhoneVerifyModal';
import TurnOffAuthenticatorModal from '@/components/account/TurnOffAuthenticatorModal';
import { Button, ChoiceCard, Input, Select, StatusPill } from '@/components/ui';
import VoiceTypingButton from '@/components/voice/VoiceTypingButton';
import OnboardingSection from './OnboardingSection';
import ToggleRow from './ToggleRow';

const SectionError = ({ children }) =>
  children ? (
    <p role="alert" className="text-sm text-danger">
      {children}
    </p>
  ) : null;

/** Phone number with its status, and Verify / Change number (account Safety & security). */
function PhoneSection({ phone, onVerified }) {
  const [dialog, setDialog] = useState(null); // "verify" | "change"

  return (
    <OnboardingSection title="Phone number" contentClassName="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-primary-soft text-primary">
          <Smartphone className="size-5" aria-hidden="true" />
        </span>
        <span className="font-semibold text-ink">{phone.masked || 'No phone number yet'}</span>
        <StatusPill tone={phone.verified ? 'success' : 'warning'} size="sm" dot>
          {phone.verified ? 'Verified' : 'Not verified'}
        </StatusPill>
        <div className="flex flex-wrap gap-2.5 sm:ml-auto">
          {!phone.verified && (
            <Button size="sm" onClick={() => setDialog('verify')}>
              Verify phone
            </Button>
          )}
          <Button size="sm" variant="secondary" onClick={() => setDialog('change')}>
            Change number
          </Button>
        </div>
      </div>
      {!phone.verified && (
        <p className="text-sm text-muted">
          Verify your phone to post projects, pay into escrow and get SMS sign-in codes.
        </p>
      )}
      {dialog && (
        <PhoneVerifyModal
          open
          number={phone.number}
          change={dialog === 'change'}
          onClose={() => setDialog(null)}
          onVerified={(result) => {
            setDialog(null);
            onVerified(result);
          }}
        />
      )}
    </OnboardingSection>
  );
}

/** Choosing the authenticator app sets it up there and then. `phone` adds the phone section. */
export default function SecurityFields({
  security,
  options,
  phoneMasked,
  phone,
  onPhoneVerified,
  errors = {},
  onChange,
}) {
  const [dialog, setDialog] = useState(null); // "setup" | "turn-off"
  const smsBlocked = phone && !phone.verified;

  return (
    <>
      {phone && <PhoneSection phone={phone} onVerified={onPhoneVerified} />}

      <OnboardingSection
        title="Two-step verification (recommended)"
        contentClassName="flex flex-col gap-3"
      >
        <div role="radiogroup" className="flex flex-col gap-3">
          <ChoiceCard
            name="twoStep"
            value="sms"
            icon={<Smartphone />}
            title={`SMS code to ${phone?.masked || phoneMasked}`}
            description={
              smsBlocked
                ? 'Verify your phone number first'
                : 'We’ll text a code when you log in on a new device'
            }
            checked={security.twoStep === 'sms'}
            disabled={smsBlocked}
            onChange={() => onChange({ twoStep: 'sms' })}
          />
          <ChoiceCard
            name="twoStep"
            value="app"
            icon={<KeyRound />}
            title="Authenticator app"
            description={
              security.appEnabled
                ? 'Set up · codes come from your app'
                : 'Use Google Authenticator or similar'
            }
            checked={security.twoStep === 'app'}
            onChange={() =>
              security.appEnabled ? onChange({ twoStep: 'app' }) : setDialog('setup')
            }
          />
        </div>
        {security.appEnabled && (
          <div className="flex flex-wrap items-center gap-2.5 text-sm">
            <StatusPill tone="success" size="sm" dot>
              Authenticator app on
            </StatusPill>
            <Button variant="link" onClick={() => setDialog('turn-off')}>
              Turn off
            </Button>
          </div>
        )}
        <SectionError>{errors.twoStep}</SectionError>
      </OnboardingSection>

      <OnboardingSection title="Security question" contentClassName="flex flex-col gap-4">
        <Select
          label="Question"
          placeholder="Choose a question"
          options={options.securityQuestions}
          value={security.question}
          onChange={(event) => onChange({ question: event.target.value })}
        />
        <Input
          label="Answer"
          type="password"
          leftIcon={<Lock />}
          placeholder="Your answer"
          value={security.answer}
          onChange={(event) => onChange({ answer: event.target.value })}
          error={errors.answer}
          autoComplete="off"
          rightIcon={
            <VoiceTypingButton
              label="Answer"
              value={security.answer}
              onText={(answer) => onChange({ answer })}
            />
          }
        />
        <SectionError>{errors.question}</SectionError>
      </OnboardingSection>

      <OnboardingSection className="py-1 sm:py-2" contentClassName="flex flex-col gap-2">
        <ToggleRow
          icon={<CircleAlert />}
          title="Login alerts"
          description="Email me when someone logs in from a new device"
          checked={security.loginAlerts}
          onChange={(loginAlerts) => onChange({ loginAlerts })}
        />
        <SectionError>{errors.loginAlerts}</SectionError>
      </OnboardingSection>

      {dialog === 'setup' && (
        <AuthenticatorSetupModal
          open
          onClose={() => setDialog(null)}
          onEnabled={() => {
            setDialog(null);
            onChange({ twoStep: 'app', appEnabled: true });
          }}
        />
      )}
      {dialog === 'turn-off' && (
        <TurnOffAuthenticatorModal
          open
          onClose={() => setDialog(null)}
          onTurnedOff={() => {
            setDialog(null);
            onChange({
              appEnabled: false,
              twoStep: security.twoStep === 'app' ? '' : security.twoStep,
            });
          }}
        />
      )}
    </>
  );
}
