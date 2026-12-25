import { useState } from 'react';
import { CalendarDays, Clock, Send, X } from 'lucide-react';
import { generatePath, useNavigate } from 'react-router';
import AddressSelect from '@/components/location/AddressSelect';
import MediaPicker from '@/components/projects/MediaPicker';
import VoiceNoteField from '@/components/voice/VoiceNoteField';
import VoiceNotePlayer from '@/components/voice/VoiceNotePlayer';
import VoiceTypingButton from '@/components/voice/VoiceTypingButton';
import { Alert, Button, Card, Input, Select, Textarea } from '@/components/ui';
import { CATEGORY_ICONS, DEFAULT_CATEGORY_ICON } from '@/constants/categories';
import { useFormState } from '@/hooks/useFormState';
import { ROUTES } from '@/routes/paths';
import { sendRequest } from '@/services/requestService';
import { formatTime } from '@/utils/format';
import { hasErrors } from '@/utils/validation';
import { errorMessage } from '@/utils/errors';

function validate(values, { firstDay, hasVoice }) {
  return {
    address: values.address ? '' : 'Choose where the work is, or add a new address',
    description:
      values.description.trim() || hasVoice ? '' : 'Describe the work, or record a voice note',
    date: !values.date
      ? 'Choose a date'
      : values.date < firstDay
        ? 'Choose a date from tomorrow on'
        : '',
  };
}

/** The request form. `options` comes from requestService.getRequestOptions. */
export default function RequestForm({ options }) {
  const { provider, services, firstDay, nextAvailable } = options;
  const navigate = useNavigate();
  const [nextDay, nextTime] = nextAvailable.split('T');
  const times = [...new Set([...options.times, nextTime])].sort();
  const { values, errors, setErrors, setField, field } = useFormState({
    service: services[0].value,
    address: options.address,
    description: '',
    date: nextDay,
    time: nextTime,
    notes: '',
  });
  const [addresses, setAddresses] = useState(options.addresses);
  const [media, setMedia] = useState([]);
  const [voice, setVoice] = useState(null);
  const [state, setState] = useState({ sending: false, error: '' });

  const changeVoice = (next) => {
    if (voice) URL.revokeObjectURL(voice.url);
    setVoice(next);
    if (next) setErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate(values, { firstDay, hasVoice: Boolean(voice) });
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setState({ sending: true, error: '' });
    const { date, time, ...rest } = values;
    try {
      const request = await sendRequest({
        details: {
          ...rest,
          description: values.description.trim(),
          notes: values.notes.trim(),
          providerId: provider.id,
          visitAt: `${date}T${time}`,
        },
        media,
        voiceNote: voice,
      });
      navigate(generatePath(ROUTES.requestSent, { id: request.id }), { replace: true });
    } catch (error) {
      setState({ sending: false, error: errorMessage(error) });
    }
  };

  return (
    <Card
      as="form"
      rounded="xl"
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-4.5 p-5 sm:p-6"
    >
      <VoiceNoteField onRecorded={changeVoice} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Category of service"
          leftIcon={CATEGORY_ICONS[provider.category] ?? DEFAULT_CATEGORY_ICON}
          options={services}
          {...field('service')}
        />
        <AddressSelect
          label="Location / address"
          addresses={addresses}
          value={values.address}
          onChange={(address) => setField('address', address)}
          onAdded={(option) => setAddresses((current) => [...current, option])}
          error={errors.address}
        />
      </div>
      <Textarea
        label="Description of work"
        placeholder="Say what’s wrong, where it is and how long it has been happening"
        {...field('description')}
        action={
          <VoiceTypingButton
            label="Description of work"
            value={values.description}
            onText={(text) => setField('description', text)}
          />
        }
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Preferred date"
          type="date"
          leftIcon={<CalendarDays />}
          min={firstDay}
          {...field('date')}
        />
        <Select
          label="Preferred time"
          leftIcon={<Clock />}
          options={times.map((time) => ({ value: time, label: formatTime(`${firstDay}T${time}`) }))}
          {...field('time')}
        />
      </div>
      <MediaPicker
        media={media}
        onChange={setMedia}
        title="Attach images or files"
        kinds={['image', 'document']}
        upload="projectAttachment"
      />
      <Input
        label="Additional notes (optional)"
        placeholder="Gate code, parking, who to call on arrival"
        {...field('notes')}
        rightIcon={
          <VoiceTypingButton
            label="Additional notes"
            value={values.notes}
            onText={(text) => setField('notes', text)}
          />
        }
      />
      {voice && (
        <VoiceNotePlayer
          url={voice.url}
          seconds={voice.seconds}
          label="Your voice note"
          action={
            <button
              type="button"
              onClick={() => changeVoice(null)}
              aria-label="Remove voice note"
              className="cursor-pointer text-muted hover:text-ink"
            >
              <X className="size-5" />
            </button>
          }
        />
      )}
      {state.error && (
        <Alert variant="danger" title="We couldn’t send your request">
          {state.error}
        </Alert>
      )}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" to={generatePath(ROUTES.providerProfile, { id: provider.id })}>
          Cancel
        </Button>
        <Button type="submit" leftIcon={<Send />} loading={state.sending}>
          Submit request
        </Button>
      </div>
    </Card>
  );
}
