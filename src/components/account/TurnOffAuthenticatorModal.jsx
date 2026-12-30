import { useState } from 'react';
import { createPortal } from 'react-dom';
import { KeyRound } from 'lucide-react';
import { Button, IconBadge, Modal, PasswordInput } from '@/components/ui';
import { turnOffAuthenticator } from '@/services/authService';
import { errorMessage } from '@/utils/errors';

/** Confirms turning the authenticator app off; asks for the password when the API wants it. */
export default function TurnOffAuthenticatorModal({ open, onClose, onTurnedOff }) {
  const [password, setPassword] = useState('');
  const [needsPassword, setNeedsPassword] = useState(false);
  const [state, setState] = useState({ busy: false, error: '' });

  const handleSubmit = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    setState({ busy: true, error: '' });
    try {
      await turnOffAuthenticator({ password: needsPassword ? password : undefined });
      onTurnedOff();
    } catch (error) {
      if (error.code === 'current_password_incorrect') setNeedsPassword(true);
      setState({ busy: false, error: errorMessage(error) });
    }
  };

  return createPortal(
    <Modal
      open={open}
      onClose={onClose}
      icon={<IconBadge icon={<KeyRound />} tone="warning" />}
      title="Turn off the authenticator app?"
      description="You’ll stop getting sign-in codes from the app."
    >
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
        {needsPassword ? (
          <PasswordInput
            label="Current password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={state.error}
            autoComplete="current-password"
            autoFocus
          />
        ) : (
          state.error && <p className="text-sm text-danger">{state.error}</p>
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" disabled={state.busy} onClick={onClose}>
            Keep it on
          </Button>
          <Button type="submit" variant="danger" loading={state.busy}>
            Turn off
          </Button>
        </div>
      </form>
    </Modal>,
    document.body,
  );
}
