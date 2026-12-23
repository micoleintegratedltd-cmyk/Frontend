import { ArrowLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import exploreImage from '@/assets/images/landing/explore-services-handshake.jpg';
import SearchBar from '@/components/landing/SearchBar';
import PublicLayout from '@/components/layout/PublicLayout';
import { Alert, AppImage, Button, Chip, Spinner } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getCategories } from '@/services/landingService';

function CategoryServicesCard({ category }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-border bg-white">
      <AppImage src={category.image} alt="" className="h-42.5 w-full" />
      <div className="flex flex-col gap-2 px-5 pt-4.5 pb-4">
        <h2 className="text-xl font-bold text-ink">{category.name}</h2>
        <ul className="flex flex-col">
          {category.services.map((service) => (
            <li key={service}>
              <Link
                to={ROUTES.signup}
                className="flex items-center justify-between py-1 text-control text-body transition-colors hover:text-primary"
              >
                {service}
                <ChevronRight className="size-4 text-muted" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function ExploreBanner({ query, onSearch, onVoice }) {
  return (
    <div className="flex overflow-hidden rounded-xl bg-linear-90 from-navy to-cobalt">
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-4 px-5 py-9 sm:px-12">
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-headline">
          Explore services
        </h1>
        <p className="text-lead text-white/85">
          Every category and sub-category on AskMico, with verified providers near you.
        </p>
        <SearchBar
          key={query}
          className="mt-2 border-transparent"
          placeholder="Search a service, e.g. inverter repair"
          defaultQuery={query}
          onSearch={onSearch}
          onVoice={onVoice}
        />
      </div>
      <img
        src={exploreImage}
        alt="A technician shaking hands with a happy customer"
        className="hidden w-120 shrink-0 object-cover lg:block"
      />
    </div>
  );
}

export default function CategoriesPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const group = params.get('group') ?? 'all';
  const query = params.get('q') ?? '';
  const { data, loading, error } = useServiceData(getCategories, { group, query });

  const selectGroup = (id) => setParams(id === 'all' ? {} : { group: id });
  const search = ({ query: text }) => setParams(text ? { q: text } : {});

  return (
    <PublicLayout className="px-5 pt-8 pb-16 sm:px-10 sm:pt-10">
      <div className="mx-auto flex w-full max-w-312 flex-col gap-9">
        <ExploreBanner query={query} onSearch={search} onVoice={() => navigate(ROUTES.chat)} />

        {data && (
          <div className="-mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            <Chip selected={group === 'all' && !query} onClick={() => selectGroup('all')}>
              All categories
            </Chip>
            {data.groups.map((item) => (
              <Chip
                key={item.id}
                selected={group === item.id && !query}
                onClick={() => selectGroup(item.id)}
              >
                {item.label}
              </Chip>
            ))}
          </div>
        )}

        {error && (
          <Alert variant="danger" title="We couldn’t load categories">
            {error.message}
          </Alert>
        )}
        {!data && !error && (
          <div className="flex justify-center py-20 text-primary">
            <Spinner size="lg" />
          </div>
        )}
        {data && (
          <div aria-busy={loading} className={loading ? 'opacity-60' : undefined}>
            {query && (
              <p className="mb-5 text-lead">
                {data.categories.length
                  ? `Results for “${query}”`
                  : `No services match “${query}”. Try another word or browse a category.`}
              </p>
            )}
            {!query && data.categories.length === 0 && (
              <p className="text-lead">
                No services in this group yet. We’re adding providers soon.
              </p>
            )}
            <ul className="grid gap-x-5.5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {data.categories.map((category) => (
                <li key={category.id}>
                  <CategoryServicesCard category={category} />
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-col gap-5 rounded-xl border border-border bg-white p-6 sm:px-8 lg:flex-row lg:items-center">
          <ShieldCheck className="size-7 shrink-0 text-primary" aria-hidden="true" />
          <div className="flex flex-1 flex-col gap-1">
            <h2 className="text-lg font-bold text-ink">Ready to request a service?</h2>
            <p className="text-sm">
              Create a free account to message providers, request services, book site visits and pay
              with escrow protection.
            </p>
          </div>
          <div className="flex flex-wrap gap-5">
            <Button to={ROUTES.home} variant="secondary" leftIcon={<ArrowLeft />}>
              Back to home
            </Button>
            <Button to={ROUTES.signup}>Create an account</Button>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
