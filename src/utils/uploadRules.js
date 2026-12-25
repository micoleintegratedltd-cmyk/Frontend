const MB = 1024 * 1024;

const NAMES = { 'image/jpeg': 'JPG', 'application/pdf': 'PDF', 'video/mp4': 'MP4' };

/** ["image/jpeg", "image/png", "image/webp"] → "JPG, PNG or WEBP". */
export function typeNames(types) {
  const names = types.map((type) => NAMES[type] ?? type.split('/')[1].toUpperCase());
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names.at(-1)}` : names[0];
}

export const sizeLabel = (bytes) => `${Math.round(bytes / MB)} MB`;

const GROUPS = [
  { test: (type) => type.startsWith('image/'), name: 'photos' },
  { test: (type) => type.startsWith('video/'), name: 'videos' },
  { test: (type) => type === 'application/pdf', name: 'PDFs' },
  {
    test: (type) => !/^(image|video|audio)\//.test(type) && type !== 'application/pdf',
    name: 'documents',
  },
];

/** ["image/jpeg", "image/png", "video/mp4", "application/pdf"] → "Photos, videos or PDFs". */
export function friendlyTypes(types) {
  const names = GROUPS.filter((group) => types.some(group.test)).map((group) => group.name);
  const text =
    names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names.at(-1)}` : (names[0] ?? '');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Why `file` can't be uploaded under `rules` ({ maxBytes, contentTypes }), or null. */
export function uploadError(file, rules) {
  if (!rules.contentTypes.includes(file.type)) {
    return `${file.name} can’t be added. Use ${typeNames(rules.contentTypes)} files.`;
  }
  if (file.size > rules.maxBytes) return `${file.name} is over ${sizeLabel(rules.maxBytes)}.`;
  return null;
}
