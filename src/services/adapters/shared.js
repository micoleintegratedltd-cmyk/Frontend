import { api } from '../api';

let categories = null;

// Loaded once: [{ id, slug, name, description, services }].
export function getApiCategories() {
  categories ??= api
    .get('/catalog/categories')
    .then(({ data }) => data)
    .catch((error) => {
      categories = null;
      throw error;
    });
  return categories;
}

export const slugify = (text = '') =>
  text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
