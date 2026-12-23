import { useState } from 'react';
import { MapPin, Mic, Search } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/utils/cn';

export default function SearchBar({
  placeholder,
  location,
  defaultQuery = '',
  onSearch,
  onVoice,
  flat = false,
  className,
}) {
  const [query, setQuery] = useState(defaultQuery);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch?.({ query: query.trim() });
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        'flex items-center gap-2 rounded-lg border border-border bg-white p-2 pl-4 sm:gap-3',
        !flat && 'shadow-lg',
        className,
      )}
    >
      <Search className="size-5 shrink-0 text-muted" aria-hidden="true" />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-12 min-w-0 flex-1 bg-transparent text-lead text-ink outline-none placeholder:text-muted"
      />
      {location && (
        <span className="hidden shrink-0 items-center gap-2 px-2 font-semibold text-ink sm:flex">
          <MapPin className="size-5 text-muted" aria-hidden="true" />
          {location}
        </span>
      )}
      <button
        type="button"
        onClick={onVoice}
        aria-label="Search by voice"
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md bg-primary-soft text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Mic className="size-5" aria-hidden="true" />
      </button>
      <Button type="submit" className="px-5">
        Search
      </Button>
    </form>
  );
}
