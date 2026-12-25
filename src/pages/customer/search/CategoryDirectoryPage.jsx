import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import { AppImage, Breadcrumbs, Card, LoadError, StatusPill } from '@/components/ui';
import { CATEGORY_ICONS, DEFAULT_CATEGORY_ICON } from '@/constants/categories';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getCategoryDirectory } from '@/services/searchService';
import { searchUrl } from '@/utils/searchParams';

function FeaturedCard({ item }) {
  return (
    <Link
      to={searchUrl(item.search)}
      className="flex flex-col overflow-hidden rounded-xl border border-border bg-white transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <AppImage src={item.image} alt="" className="h-30 w-full" imgClassName="object-cover" />
      <span className="flex flex-col items-start gap-1 px-4.5 pt-3.5 pb-4">
        <StatusPill dot={false}>Featured</StatusPill>
        <span className="text-lead font-bold text-ink">{item.title}</span>
        <span className="text-sm text-muted">{item.text}</span>
      </span>
    </Link>
  );
}

function CategoryPanel({ category }) {
  return (
    <Card as="section" rounded="xl" className="flex flex-col gap-2 p-6">
      <h2 className="text-lead font-bold text-ink">
        <Link
          to={searchUrl({ category: category.id })}
          className="flex items-center gap-2.5 hover:text-primary"
        >
          <span className="flex shrink-0 text-primary *:size-5.5">
            {CATEGORY_ICONS[category.id] ?? DEFAULT_CATEGORY_ICON}
          </span>
          {category.label}
        </Link>
      </h2>
      <ul className="flex flex-col">
        {category.services.map((service) => (
          <li key={service}>
            <Link
              to={searchUrl({ q: service, category: category.id })}
              className="flex h-7.5 items-center justify-between gap-2 text-sm hover:text-primary"
            >
              {service}
              <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function CategoryDirectoryPage() {
  const { data, error } = useServiceData(getCategoryDirectory);

  return (
    <div className="flex flex-col">
      <Breadcrumbs
        items={[{ label: 'Find services', to: ROUTES.discover }, { label: 'All categories' }]}
      />
      <div className="mt-8 flex flex-col gap-2 sm:mt-15">
        <h1 className="text-3xl">All categories</h1>
        <p>Pick a category or sub-category to see providers.</p>
      </div>
      {error && (
        <LoadError title="We couldn’t load the categories" error={error} className="mt-6" />
      )}
      {!data && !error && <PageLoader />}
      {data && (
        <>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {data.featured.map((item) => (
              <FeaturedCard key={item.id} item={item} />
            ))}
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {data.categories.map((category) => (
              <CategoryPanel key={category.id} category={category} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
