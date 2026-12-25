import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Smartphone } from 'lucide-react';
import { Alert, Button, IconBadge, Input, Modal, OtpInput, PasswordInput } from '@/components/ui';
import { useCountdown } from '@/hooks/useCountdown';
import { PHONE_FORMAT_ERROR, sendPhoneCode, verifyPhoneCode } from '@/services/authService';
import { toNigerianPhone } from '@/utils/format';
import { errorMessage } from '@/utils/errors';

const secondsUntil = (stamp) =>
  stamp ? Math.max(0, Math.ceil((new Date(stamp) - Date.now()) / 1000)) : 30;

/** Texts a code to the number, then verifies it. `change` starts with an empty field. */
export default function PhoneVerifyModal({
  open,
  number = '',
  change = false,
  onClose,
  onVerified,
}) {
  // A masked number (+234 803 ••• 7890) can't be sent back, so it isn't prefilled.
  const [phone, setPhone] = useState(change || !toNigerianPhone(number) ? '' : number);
  const [password, setPassword] = useState('');
  const [needsPassword, setNeedsPassword] = useState(false);
  const [sent, setSent] = useState(null); // { sentTo } once a code is on its way
  const [code, setCode] = useState('');
  const [state, setState] = useState({ busy: false, error: '', field: '' });
  const cooldown = useCountdown(0);

  const fail = (error, field = '') => {
    if (
      error.data?.apiCode === 'current_password_incorrect' ||
      error.code === 'current_password_incorrect'
    ) {
      setNeedsPassword(true);
      setState({ busy: false, error: errorMessage(error), field: 'password' });
    } else {
      setState({ busy: false, error: errorMessage(error), field });
    }
  };

  const send = async (event) => {
    event?.preventDefault();
    event?.stopPropagation();
    if (!toNigerianPhone(phone)) {
      setState({ busy: false, error: PHONE_FORMAT_ERROR, field: 'phone' });
      return;
    }
    setState({ busy: true, error: '', field: '' });
    try {
      const result = await sendPhoneCode({ phone, currentPassword: password });
      setSent(result);
      setCode('');
      cooldown.start(secondsUntil(result.resendAvailableAt));
      setState({ busy: false, error: '', field: '' });
    } catch (error) {
      fail(error, 'phone');
    }
  };

  const verify = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (code.length < 6) {
      setState({ busy: false, error: 'Enter the 6-digit code.', field: 'code' });
      return;
    }
    setState({ busy: true, error: '', field: '' });
    try {
      onVerified(await verifyPhoneCode({ code }));
    } catch (error) {
      fail(error, 'code');
    }
  };

  const fieldError = (field) => (state.field === field ? state.error : '');

  return createPortal(
    <Modal
      open={open}
      onClose={onClose}
      icon={<IconBadge icon={<Smartphone />} />}
      title={change ? 'Change your phone number' : 'Verify your phone'}
      description={
        sent
          ? `We sent a 6-digit code to ${sent.sentTo}.`
          : 'We text you a code. A verified phone protects your escrow payments.'
      }
    >
      {sent ? (
        <form noValidate onSubmit={verify} className="flex flex-col gap-5">
          <OtpInput
            label="Verification code"
            value={code}
            onChange={setCode}
            error={fieldError('code')}
            autoFocus
          />
          {state.error && !state.field && (
            <Alert variant="danger" title="That didn’t work">
              {state.error}
            </Alert>
          )}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <Button
              variant="link"
              disabled={cooldown.remaining > 0 || state.busy}
              onClick={() => send()}
            >
              {cooldown.remaining > 0 ? `Resend code in ${cooldown.remaining}s` : 'Resend code'}
            </Button>
            <Button variant="link" disabled={state.busy} onClick={() => setSent(null)}>
              Use a different number
            </Button>
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" disabled={state.busy} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={state.busy}>
              Verify phone
            </Button>
          </div>
        </form>
      ) : (
        <form noValidate onSubmit={send} className="flex flex-col gap-5">
          <Input
            label="Phone number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            leftIcon={<Smartphone />}
            placeholder="0803 000 0000"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            error={fieldError('phone')}
            autoFocus
          />
          {needsPassword && (
            <PasswordInput
              label="Current password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={fieldError('password')}
              helperText="Needed to change the number that gets your sign-in codes."
              autoComplete="current-password"
            />
          )}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" disabled={state.busy} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={state.busy}>
              Send code
            </Button>
          </div>
        </form>
      )}
    </Modal>,
    document.body,
  );
}
