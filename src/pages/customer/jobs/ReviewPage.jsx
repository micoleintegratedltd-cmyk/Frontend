import { useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { useNavigate } from 'react-router';
import MediaPicker from '@/components/projects/MediaPicker';
import VoiceNoteInput from '@/components/voice/VoiceNoteInput';
import VoiceTypingButton from '@/components/voice/VoiceTypingButton';
import { Alert, Button, Card, Chip, DetailList, IconBadge, Modal, Textarea } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { submitReview } from '@/services/jobService';
import { formatCurrency, formatDay } from '@/utils/format';
import { jobUrl } from '@/utils/jobLinks';
import JobGate from './JobGate';
import { JobBreadcrumbs, Panel } from './JobParts';
import StarRating from '@/components/jobs/StarRating';
import { errorMessage } from '@/utils/errors';

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

const AREAS = [
  { id: 'quality', label: 'Quality of work' },
  { id: 'punctuality', label: 'Punctuality' },
  { id: 'communication', label: 'Communication' },
  { id: 'value', label: 'Value for money' },
];

const HIGHLIGHTS = [
  'On time',
  'Clean work',
  'Fair price',
  'Polite',
  'Explained the problem',
  'Would hire again',
];

/** Thanks: the review is on the provider's profile. */
function PostedModal({ job, rating, onClose }) {
  const navigate = useNavigate();
  const { shortName } = job.provider;
  return (
    <Modal
      open
      onClose={onClose}
      centered
      icon={<IconBadge icon={<Star />} tone="warning" round />}
      title="Thanks for your review!"
    >
      <p className="text-center">
        Your {rating}★ review is now on {shortName}’s profile and helps other customers choose with
        confidence.
      </p>
      <StarRating value={rating} size="sm" className="justify-center" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button variant="secondary" onClick={onClose}>
          Back to project
        </Button>
        <Button onClick={() => navigate(ROUTES.dashboard)}>Go to dashboard</Button>
      </div>
    </Modal>
  );
}

function Review({ job }) {
  const navigate = useNavigate();
  const { shortName, name } = job.provider;
  const saved = job.review;
  const [rating, setRating] = useState(saved?.rating ?? 0);
  const [ratings, setRatings] = useState(
    saved?.ratings ?? Object.fromEntries(AREAS.map((area) => [area.id, 0])),
  );
  const [highlights, setHighlights] = useState(saved?.highlights ?? []);
  const [text, setText] = useState(saved?.text ?? '');
  const [voice, setVoice] = useState(null);
  const [media, setMedia] = useState([]);
  const [state, setState] = useState({ sending: false, error: '', ratingError: '', posted: false });

  const toggle = (item) =>
    setHighlights((current) =>
      current.includes(item) ? current.filter((value) => value !== item) : [...current, item],
    );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!rating) {
      setState((current) => ({ ...current, ratingError: 'Choose an overall star rating' }));
      return;
    }
    setState({ sending: true, error: '', ratingError: '', posted: false });
    try {
      await submitReview({
        id: job.id,
        rating,
        ratings,
        highlights,
        text: text.trim(),
        voiceNote: voice?.blob ?? null,
        voiceSeconds: voice?.seconds,
        photos: media.map((item) => item.file),
      });
      setState({ sending: false, error: '', ratingError: '', posted: true });
    } catch (error) {
      setState({ sending: false, error: errorMessage(error), ratingError: '', posted: false });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <JobBreadcrumbs job={job} current="Rate and review" />
      <div className="flex flex-col gap-2 sm:mt-8">
        <h1 className="text-3xl sm:text-h1">How did {shortName} do?</h1>
        <p>
          {job.service} · completed {formatDay(job.doneAt)}. Your review helps other customers
          choose with confidence.
        </p>
      </div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <Card
          as="form"
          rounded="xl"
          noValidate
          onSubmit={handleSubmit}
          className="flex min-w-0 flex-1 flex-col gap-5 p-5 sm:p-6"
        >
          <div className="flex flex-col gap-3">
            <span className="font-semibold text-ink">Overall rating</span>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StarRating
                label="Overall rating"
                value={rating}
                onChange={(value) => {
                  setRating(value);
                  setState((current) => ({ ...current, ratingError: '' }));
                }}
              />
              <span className="text-lead font-bold text-warning">
                {LABELS[rating] || 'Tap a star'}
              </span>
            </div>
            {state.ratingError && (
              <p role="alert" className="text-sm text-danger">
                {state.ratingError}
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {AREAS.map((area) => (
              <div key={area.id} className="flex flex-col gap-2 rounded-lg bg-surface p-4">
                <span className="text-sm text-ink">{area.label}</span>
                <StarRating
                  label={area.label}
                  size="sm"
                  value={ratings[area.id]}
                  onChange={(value) => setRatings((current) => ({ ...current, [area.id]: value }))}
                />
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-3">
            <span className="font-semibold text-ink">What stood out?</span>
            <div className="flex flex-wrap gap-2.5">
              {HIGHLIGHTS.map((item) => (
                <Chip key={item} selected={highlights.includes(item)} onClick={() => toggle(item)}>
                  {item}
                </Chip>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <label htmlFor="review-text" className="font-semibold text-ink">
              Write your review
            </label>
            <Textarea
              id="review-text"
              placeholder={`What did ${shortName} do well? What could be better?`}
              value={text}
              onChange={(event) => setText(event.target.value)}
              action={<VoiceTypingButton label="Your review" value={text} onText={setText} />}
            />
          </div>
          <VoiceNoteInput
            value={voice}
            onChange={setVoice}
            variant="outline"
            title="Record a voice review"
            hint="English, Pidgin, Yoruba, Igbo or Hausa. It’s saved with your written review."
            label="Your voice review"
          />
          <MediaPicker
            media={media}
            onChange={setMedia}
            title="Add photos (optional)"
            hint="Show the finished work"
            kinds={['image']}
            upload="reviewPhoto"
            maxFiles={5}
          />
          {state.error && (
            <Alert variant="danger" title="We couldn’t post your review">
              {state.error}
            </Alert>
          )}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button to={jobUrl(job.id)} variant="secondary" disabled={state.sending}>
              Skip for now
            </Button>
            <Button type="submit" rightIcon={<ArrowRight />} loading={state.sending}>
              Submit review
            </Button>
          </div>
        </Card>
        <aside className="flex flex-col gap-5 lg:w-95">
          <Panel title={name}>
            <DetailList
              items={[
                { label: 'Service', value: job.service },
                { label: 'Job', value: `#${job.id}` },
                { label: 'Paid', value: `${formatCurrency(job.amount)} · released` },
              ]}
            />
          </Panel>
          <Alert variant="info" title="Reviews are public">
            Your first name, rating and review appear on {shortName}’s profile. You can edit it for
            7 days.
          </Alert>
        </aside>
      </div>
      {state.posted && (
        <PostedModal
          job={job}
          rating={rating}
          onClose={() => navigate(jobUrl(job.id), { replace: true })}
        />
      )}
    </div>
  );
}

/** Rate and review the provider once the job is completed. */
export default function ReviewPage() {
  return (
    <JobGate redirect={(job) => job.status !== 'completed' && jobUrl(job.id)}>
      {(job) => <Review job={job} />}
    </JobGate>
  );
}
