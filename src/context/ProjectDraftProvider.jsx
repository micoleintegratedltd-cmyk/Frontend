import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getProjectOptions, uploadProjectAttachment } from '@/services/projectService';
import {
  clearProjectDraft,
  readProjectDraft,
  readProjectMedia,
  saveProjectDraft,
  saveProjectMedia,
} from '@/utils/projectDraftStorage';
import { thumbnailOf } from '@/utils/thumbnail';
import { ProjectDraftContext } from './projectDraftContext';
import { errorMessage } from '@/utils/errors';

const EMPTY_DRAFT = {
  editingId: null,
  category: '',
  title: '',
  description: '',
  address: '',
  date: '',
  time: '',
  budget: '',
  voiceLanguage: '',
};

// The voice note can't go in sessionStorage: it is kept here while the app is open, so it
// survives leaving the flow (to add an address, say) and coming back.
const memory = { voice: null };

/** Files upload when added; their keys and previews persist, so leaving keeps them. */
export default function ProjectDraftProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: null, options: null });
  const [changes, setChanges] = useState(readProjectDraft);
  const [media, setMediaState] = useState(readProjectMedia);
  const [mediaError, setMediaError] = useState('');
  const [voice, setVoiceState] = useState(() => memory.voice);
  const mediaRef = useRef(media);

  useEffect(() => {
    let active = true;
    getProjectOptions()
      .then((options) => active && setState({ loading: false, error: null, options }))
      .catch((error) => active && setState({ loading: false, error, options: null }));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => saveProjectDraft(changes), [changes]);
  useEffect(() => {
    mediaRef.current = media;
    saveProjectMedia(media);
  }, [media]);

  const update = useCallback((next) => setChanges((current) => ({ ...current, ...next })), []);

  const changeMedia = useCallback((item, changesForItem) => {
    setMediaState((current) =>
      current.map((other) => (other.id === item.id ? { ...other, ...changesForItem } : other)),
    );
  }, []);

  const upload = useCallback(
    async (item) => {
      try {
        const [preview, { key }] = await Promise.all([
          item.kind === 'image' ? thumbnailOf(item.file) : null,
          uploadProjectAttachment(item.file),
        ]);
        changeMedia(item, { key, preview, size: item.file.size, uploading: false });
      } catch (error) {
        URL.revokeObjectURL(item.url);
        setMediaState((current) => current.filter((other) => other.id !== item.id));
        setMediaError(`${item.name} didn’t upload: ${errorMessage(error)}`);
      }
    },
    [changeMedia],
  );

  // MediaPicker's list: new files start uploading straight away.
  const setMedia = useCallback(
    (next) => {
      const known = new Set(mediaRef.current.map((item) => item.id));
      const added = next.filter((item) => !known.has(item.id));
      setMediaError('');
      setMediaState(next.map((item) => (known.has(item.id) ? item : { ...item, uploading: true })));
      added.forEach(upload);
    },
    [upload],
  );

  const setVoice = useCallback((next) => {
    memory.voice = next;
    setVoiceState(next);
  }, []);

  // A new address saved from the Requirements step or the setup check.
  const addAddress = useCallback(
    (option) =>
      setState((current) => ({
        ...current,
        options: {
          ...current.options,
          addresses: [
            ...current.options.addresses.filter((item) => item.value !== option.value),
            option,
          ],
        },
      })),
    [],
  );

  const reset = useCallback(() => {
    clearProjectDraft();
    setChanges({});
    setMediaState((current) => {
      current.forEach((item) => URL.revokeObjectURL(item.url));
      return [];
    });
    if (memory.voice) URL.revokeObjectURL(memory.voice.url);
    setVoice(null);
  }, [setVoice]);

  const value = useMemo(() => {
    const defaults = state.options?.defaults ?? {};
    const draft = {
      ...EMPTY_DRAFT,
      address: defaults.address ?? '',
      time: defaults.time ?? '',
      budget: defaults.budget ?? '',
      voiceLanguage: defaults.voiceLanguage ?? '',
      ...changes,
    };
    return {
      ...state,
      draft,
      update,
      media,
      setMedia,
      mediaError,
      uploading: media.some((item) => item.uploading),
      voice,
      setVoice,
      addAddress,
      reset,
    };
  }, [state, changes, update, media, setMedia, mediaError, voice, setVoice, addAddress, reset]);

  return <ProjectDraftContext value={value}>{children}</ProjectDraftContext>;
}
