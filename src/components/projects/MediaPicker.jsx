import { useId, useRef, useState } from 'react';
import { FileText, Film, Upload, X } from 'lucide-react';
import { Spinner } from '@/components/ui';
import { useUploadRules } from '@/hooks/useUploadRules';
import { cn } from '@/utils/cn';
import { friendlyTypes, sizeLabel, typeNames } from '@/utils/uploadRules';

const MB = 1024 * 1024;

// Accepted types, with the largest file size allowed for each.
const KINDS = {
  'image/jpeg': { kind: 'image', maxBytes: 10 * MB },
  'image/png': { kind: 'image', maxBytes: 10 * MB },
  'video/mp4': { kind: 'video', maxBytes: 50 * MB },
  'application/pdf': { kind: 'document', maxBytes: 10 * MB },
};

const typesOf = (kinds) => Object.keys(KINDS).filter((type) => kinds.includes(KINDS[type].kind));

const kindOf = (type) => {
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'video';
  return type.startsWith('audio/') ? 'audio' : 'document';
};

/** The app config’s upload types for `kinds` when given (audio is recorded elsewhere). */
function acceptedTypes(kinds, rules) {
  if (rules)
    return rules.contentTypes
      .filter((type) => kinds.includes(kindOf(type)))
      .map((type) => ({ type, kind: kindOf(type), maxBytes: rules.maxBytes }));
  return typesOf(kinds).map((type) => ({ type, ...KINDS[type] }));
}

/** Checks new files against the type, size and count limits. Returns { added, errors }. */
function checkFiles(files, existingCount, { accepted, maxFiles }) {
  const names = typeNames(accepted.map((item) => item.type));
  const added = [];
  const errors = [];
  files.forEach((file) => {
    const type = accepted.find((item) => item.type === file.type);
    if (!type) errors.push(`${file.name} can’t be added. Use ${names} files.`);
    else if (file.size > type.maxBytes)
      errors.push(`${file.name} is over ${sizeLabel(type.maxBytes)}.`);
    else if (existingCount + added.length >= maxFiles)
      errors.push(
        `You can add up to ${maxFiles} file${maxFiles === 1 ? '' : 's'}. ${file.name} wasn’t added.`,
      );
    else
      added.push({
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`,
        file,
        url: URL.createObjectURL(file),
        kind: type.kind,
        name: file.name,
      });
  });
  return { added, errors };
}

function Preview({ item, onRemove }) {
  return (
    <li className="relative">
      {item.kind === 'image' ? (
        <img src={item.url} alt={item.name} className="h-18 w-24 rounded-md object-cover" />
      ) : (
        <span className="flex h-18 w-24 flex-col items-center justify-center gap-1 rounded-md bg-primary-soft px-2 text-primary">
          {item.kind === 'video' ? <Film className="size-5" /> : <FileText className="size-5" />}
          <span className="w-full truncate text-center text-footer text-ink">{item.name}</span>
        </span>
      )}
      {item.uploading && (
        <span className="absolute inset-0 flex items-center justify-center rounded-md bg-ink/40 text-white">
          <Spinner size="sm" />
          <span className="sr-only">Uploading {item.name}</span>
        </span>
      )}
      <button
        type="button"
        onClick={() => onRemove(item)}
        aria-label={`Remove ${item.name}`}
        className="absolute -top-2 -right-2 flex size-6 cursor-pointer items-center justify-center rounded-full bg-ink text-white hover:bg-ink/80"
      >
        <X className="size-3.5" />
      </button>
    </li>
  );
}

const formatSize = (bytes) =>
  bytes >= MB ? `${(bytes / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** One line per file: name · size. */
function FileRow({ item, onRemove }) {
  return (
    <li className="flex w-full items-center gap-3 rounded-md bg-surface px-4 py-3">
      <FileText className="size-5 shrink-0 text-primary" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate text-sm text-ink">
        {item.name} · {item.uploading ? 'Uploading…' : formatSize(item.size ?? item.file.size)}
      </span>
      <button
        type="button"
        onClick={() => onRemove(item)}
        aria-label={`Remove ${item.name}`}
        className="shrink-0 cursor-pointer text-muted hover:text-ink"
      >
        <X className="size-5" />
      </button>
    </li>
  );
}

/** The page decides when files upload; an item’s `uploading` shows a spinner. */
export default function MediaPicker({
  media,
  onChange,
  title = 'Add photos, videos or documents',
  hint,
  kinds = ['image', 'video', 'document'],
  maxFiles = 10,
  preview = 'thumbnails',
  upload,
}) {
  const rules = useUploadRules(upload);
  const accepted = acceptedTypes(kinds, upload ? rules : null);
  const Item = preview === 'rows' ? FileRow : Preview;
  const inputId = useId();
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState([]);

  const addFiles = (fileList) => {
    const { added, errors: nextErrors } = checkFiles(Array.from(fileList), media.length, {
      accepted,
      maxFiles,
    });
    setErrors(nextErrors);
    if (added.length) onChange([...media, ...added]);
  };

  const remove = (item) => {
    URL.revokeObjectURL(item.url);
    onChange(media.filter((other) => other.id !== item.id));
    setErrors([]);
  };

  return (
    <div className="flex flex-col gap-4">
      <label
        htmlFor={inputId}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-primary/50 px-4 py-8 text-center transition-colors',
          'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary',
          dragging ? 'bg-primary-soft' : 'bg-primary-soft/50 hover:bg-primary-soft',
        )}
      >
        <Upload className="size-6 text-primary" aria-hidden="true" />
        <span className="font-semibold text-primary">{title}</span>
        <span className="text-sm text-muted">
          {upload
            ? [
                hint,
                `${friendlyTypes(accepted.map((item) => item.type))} · up to ${sizeLabel(rules.maxBytes)} each`,
              ]
                .filter(Boolean)
                .join(' · ')
            : (hint ?? 'Up to 10 files · JPG, PNG, MP4 or PDF')}
        </span>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple={maxFiles > 1}
          accept={accepted.map((item) => item.type).join(',')}
          className="sr-only"
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = '';
          }}
        />
      </label>

      {errors.length > 0 && (
        <ul role="alert" className="flex flex-col gap-1 text-sm text-danger">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}

      {media.length > 0 && (
        <ul className="flex flex-wrap gap-2.5" aria-label="Files added">
          {media.map((item) => (
            <Item key={item.id} item={item} onRemove={remove} />
          ))}
        </ul>
      )}
    </div>
  );
}
