import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, KeyRound } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Alert, Button, IconBadge, Modal, OtpInput, Spinner } from '@/components/ui';
import { confirmAuthenticator, startAuthenticatorSetup } from '@/services/authService';
import { errorMessage } from '@/utils/errors';

/** Shows a new secret as a QR code and text, then turns the app on with its 6-digit code. */
export default function AuthenticatorSetupModal({ open, onClose, onEnabled }) {
  const [setup, setSetup] = useState({ loading: true, error: '', secret: '', uri: '' });
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [state, setState] = useState({ busy: false, error: '' });

  useEffect(() => {
    let active = true;
    startAuthenticatorSetup()
      .then(
        ({ secret, otpauthUri }) =>
          active && setSetup({ loading: false, error: '', secret, uri: otpauthUri }),
      )
      .catch(
        (error) =>
          active && setSetup({ loading: false, error: errorMessage(error), secret: '', uri: '' }),
      );
    return () => {
      active = false;
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(setup.secret);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (code.length < 6) {
      setState({ busy: false, error: 'Enter the 6-digit code from your app.' });
      return;
    }
    setState({ busy: true, error: '' });
    try {
      await confirmAuthenticator({ code });
      onEnabled();
    } catch (error) {
      setState({ busy: false, error: errorMessage(error) });
    }
  };

  return createPortal(
    <Modal
      open={open}
      onClose={onClose}
      icon={<IconBadge icon={<KeyRound />} />}
      title="Set up an authenticator app"
      description="Google Authenticator, Microsoft Authenticator or any app that shows 6-digit codes."
    >
      {setup.loading && (
        <div className="flex justify-center py-10 text-primary">
          <Spinner size="lg" />
        </div>
      )}
      {setup.error && (
        <Alert variant="danger" title="We couldn’t start the set-up">
          {setup.error}
        </Alert>
      )}
      {setup.uri && (
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
          <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
            <li>In your app, add an account and scan this code.</li>
            <li>Can’t scan? Enter the key below instead.</li>
            <li>Type the 6-digit code the app shows.</li>
          </ol>
          <div className="flex flex-col items-center gap-4 rounded-lg bg-surface p-5 sm:flex-row">
            <div className="shrink-0 rounded-md bg-white p-3">
              <QRCodeSVG value={setup.uri} size={156} title="QR code for your authenticator app" />
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <span className="text-label text-ink">Set-up key</span>
              <span className="text-sm font-semibold tracking-wider break-all text-ink">
                {setup.secret.match(/.{1,4}/g)?.join(' ')}
              </span>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={copied ? <Check /> : <Copy />}
                onClick={copy}
                className="self-start"
              >
                {copied ? 'Copied' : 'Copy key'}
              </Button>
            </div>
          </div>
          <OtpInput
            label="Code from your app"
            value={code}
            onChange={(next) => {
              setCode(next);
              setState((current) => ({ ...current, error: '' }));
            }}
            error={state.error}
          />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" disabled={state.busy} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={state.busy}>
              Turn on
            </Button>
          </div>
        </form>
      )}
    </Modal>,
    document.body,
  );
}
