import { useNavigate } from 'react-router';
import SearchBar from '@/components/landing/SearchBar';
import { ROUTES } from '@/routes/paths';
import { searchUrl } from '@/utils/searchParams';

/** Signed-in service search box. Searching opens /search; `onVoice` opens voice search. */
export default function ServiceSearch({ query = '', location, onVoice }) {
  const navigate = useNavigate();

  return (
    <SearchBar
      key={query} // Back / Forward changes the query in the URL: start again from it
      flat
      placeholder="What service do you need?"
      defaultQuery={query}
      location={location}
      onVoice={onVoice}
      onSearch={({ query: q }) => navigate(q ? searchUrl({ q }) : ROUTES.discoverCategories)}
    />
  );
}
