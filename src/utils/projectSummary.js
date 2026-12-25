import { formatDay } from './format';

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** { photos: 3, voiceNotes: 1 } → "3 photos · 1 voice note" ("None" when empty). */
export function attachmentSummary({ photos = 0, videos = 0, documents = 0, voiceNotes = 0 }) {
  const parts = [
    photos && plural(photos, 'photo'),
    videos && plural(videos, 'video'),
    documents && plural(documents, 'document'),
    voiceNotes && plural(voiceNotes, 'voice note'),
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : 'None';
}

/** ("2026-11-08", "Morning") → "Sat 08 Nov · Morning" */
export function dateTimeSummary(date, timeLabel) {
  return [date && formatDay(`${date}T00:00`), timeLabel].filter(Boolean).join(' · ') || 'Flexible';
}
