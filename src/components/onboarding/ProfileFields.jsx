import { useRef, useState } from 'react';
import { Calendar, Camera, Upload, User } from 'lucide-react';
import { AppImage, Button, Chip, Input, Select } from '@/components/ui';
import { useUploadRules } from '@/hooks/useUploadRules';
import { uploadProfilePhoto } from '@/services/onboardingService';
import { sizeLabel, typeNames } from '@/utils/uploadRules';
import OnboardingSection from './OnboardingSection';
import { errorMessage } from '@/utils/errors';

/** Checks the file against the upload rules, then uploads it. */
function usePhotoFile(rules, onChange, upload = uploadProfilePhoto) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const types = rules.contentTypes;

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!types.includes(file.type)) return setError(`Choose a ${typeNames(types)} image.`);
    if (file.size > rules.maxBytes)
      return setError(`That photo is over ${sizeLabel(rules.maxBytes)}. Choose a smaller one.`);

    setError('');
    setUploading(true);
    try {
      const { photoUrl: url } = await upload(file);
      onChange(url);
    } catch (uploadError) {
      setError(errorMessage(uploadError));
    } finally {
      setUploading(false);
    }
  };

  const input = (
    <input
      ref={inputRef}
      type="file"
      accept={types.join(',')}
      onChange={handleFile}
      className="sr-only"
      tabIndex={-1}
      aria-label="Upload photo"
    />
  );
  return { input, uploading, error, pick: () => inputRef.current?.click() };
}

/** `upload` is the upload kind from the app config (types and size limit). */
export function PhotoPicker({
  photoUrl,
  onChange,
  upload = 'customerAvatar',
  note,
  onUpload,
  buttonLabel = 'Upload photo',
}) {
  const rules = useUploadRules(upload);
  const { input, uploading, error, pick } = usePhotoFile(rules, onChange, onUpload);
  const limits = `${typeNames(rules.contentTypes)}, up to ${sizeLabel(rules.maxBytes)}`;
  const hint = note ? `${limits}. ${note}` : limits;

  return (
    <div className="flex items-center gap-5">
      <AppImage src={photoUrl} alt="Your profile photo" className="size-18 shrink-0 rounded-full" />
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-5">
          <Button variant="secondary" leftIcon={<Camera />} loading={uploading} onClick={pick}>
            {buttonLabel}
          </Button>
          {photoUrl && (
            <Button variant="ghost" className="text-lead" onClick={() => onChange(null)}>
              Remove
            </Button>
          )}
        </div>
        <p className={error ? 'text-sm text-danger' : 'text-sm text-muted'}>{error || hint}</p>
        {input}
      </div>
    </div>
  );
}

export default function ProfileFields({ profile, options, errors = {}, onChange }) {
  const toggleLanguage = (value) =>
    onChange({
      otherLanguages: profile.otherLanguages.includes(value)
        ? profile.otherLanguages.filter((item) => item !== value)
        : [...profile.otherLanguages, value],
    });

  return (
    <>
      <OnboardingSection contentClassName="flex flex-col gap-5">
        <PhotoPicker photoUrl={profile.photoUrl} onChange={(photoUrl) => onChange({ photoUrl })} />
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <Input
            label="Full name"
            leftIcon={<User />}
            value={profile.fullName}
            onChange={(event) => onChange({ fullName: event.target.value })}
            error={errors.fullName}
            autoComplete="name"
          />
          <Input
            label="Date of birth"
            type="date"
            leftIcon={<Calendar />}
            value={profile.dateOfBirth}
            onChange={(event) => onChange({ dateOfBirth: event.target.value })}
            formatValue={(value) => value.split('-').reverse().join(' / ')}
            autoComplete="bday"
          />
          <Select
            label="Gender"
            placeholder="Choose one"
            options={options.genders}
            value={profile.gender}
            onChange={(event) => onChange({ gender: event.target.value })}
          />
          <Select
            label="Preferred language"
            options={options.languages}
            value={profile.language}
            onChange={(event) => onChange({ language: event.target.value })}
            helperText="Used for voice typing and notifications"
          />
        </div>
      </OnboardingSection>

      <OnboardingSection title="Other languages you speak (optional)">
        <div className="flex flex-wrap gap-2.5">
          {options.languages.map((language) => (
            <Chip
              key={language.value}
              selected={profile.otherLanguages.includes(language.value)}
              onClick={() => toggleLanguage(language.value)}
            >
              {language.label}
            </Chip>
          ))}
        </div>
      </OnboardingSection>
    </>
  );
}
