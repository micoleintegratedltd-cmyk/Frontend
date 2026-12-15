/**
 * Mock JSON can't import images, so it names them with an "asset:" prefix,
 * e.g. "image": "asset:providers/chidi-okeke.jpg" (a path inside src/assets/images).
 * Services call withMockImages(data) in mock mode to swap those for real URLs.
 * With the real API, image fields are plain URLs from the backend.
 */
const files = import.meta.glob('/src/assets/images/**/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});

const PREFIX = 'asset:';

export function mockImage(path) {
  return files[`/src/assets/images/${path}`] ?? null;
}

export function withMockImages(value) {
  if (typeof value === 'string') {
    return value.startsWith(PREFIX) ? mockImage(value.slice(PREFIX.length)) : value;
  }
  if (Array.isArray(value)) return value.map(withMockImages);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withMockImages(v)]));
  }
  return value;
}
