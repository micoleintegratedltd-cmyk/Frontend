import { BadgeCheck, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import SearchBar from '@/components/landing/SearchBar';
import heroImage from '@/assets/images/landing/hero-home-visit.jpg';
import { AppImage } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { formatCurrency } from '@/utils/format';

const searchUrl = (query) => `${ROUTES.categories}?q=${encodeURIComponent(query)}`;

function HeroImage({ content }) {
  const { heroEscrow: escrow, heroProvider: provider } = content;
  return (
    <div className="relative mx-auto w-full max-w-130 lg:mx-0 lg:ml-auto">
      <img
        src={heroImage}
        alt="A smiling customer welcomes a technician at her front door"
        className="aspect-9/10 w-full rounded-xl object-cover"
      />
      <div className="absolute top-4 right-3 flex items-center gap-3 rounded-md bg-white px-3.5 py-2.5 shadow-lg sm:top-10 sm:right-0">
        <span className="flex size-8 items-center justify-center rounded-sm bg-success-soft text-success">
          <ShieldCheck className="size-4.5" aria-hidden="true" />
        </span>
        <span className="flex flex-col">
          <span className="text-control font-bold text-ink">
            {formatCurrency(escrow.amount)} held in escrow
          </span>
          <span className="text-sm text-muted">{escrow.note}</span>
        </span>
      </div>
      <div className="absolute bottom-6 left-3 flex items-center gap-3 rounded-lg bg-white py-3 pr-5 pl-3 shadow-xl sm:bottom-33 lg:-left-20">
        <AppImage src={provider.image} alt="" className="size-11 shrink-0 rounded-full" />
        <span className="flex flex-col">
          <span className="flex items-center gap-1.5 text-control font-bold text-ink">
            {provider.name}
            <BadgeCheck className="size-4 text-primary" aria-label="Verified" />
          </span>
          <span className="text-footer text-muted">
            {provider.trade} · ★ {provider.rating} · {provider.eta}
          </span>
        </span>
      </div>
    </div>
  );
}

export default function HomeHero({ content }) {
  const navigate = useNavigate();
  const { rating } = content;

  return (
    <section className="bg-white px-5 pt-10 pb-16 sm:px-10 lg:pt-14 lg:pb-25">
      <div className="mx-auto grid w-full max-w-312 grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-8">
        <div className="flex flex-col">
          <p className="self-start rounded-full bg-success-soft px-2.5 py-1 text-sm font-medium text-success">
            {content.verifiedCount}
          </p>
          <h1 className="mt-6 text-5xl leading-tight font-extrabold tracking-tight sm:text-hero">
            Trusted hands for every job at home
          </h1>
          <p className="mt-7 max-w-148 text-lg">
            Find verified plumbers, electricians, cleaners and more. Book a site visit, get a quote,
            pay safely into escrow, and only release payment when the job is done right.
          </p>

          <SearchBar
            className="mt-7 max-w-148"
            placeholder="What do you need help with?"
            location={content.defaultLocation}
            onSearch={({ query }) => navigate(query ? searchUrl(query) : ROUTES.categories)}
            onVoice={() => navigate(ROUTES.chat)}
          />

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-control text-muted">Popular:</span>
            {content.popularSearches.map((term) => (
              <Link
                key={term}
                to={searchUrl(term)}
                className="rounded-full bg-surface px-3 py-1.5 text-sm text-ink transition-colors hover:bg-primary-soft hover:text-primary"
              >
                {term}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex items-center gap-4">
            <div className="flex -space-x-2.5">
              {rating.avatars.map((avatar) => (
                <AppImage
                  key={avatar}
                  src={avatar}
                  alt=""
                  className="size-9.5 rounded-full ring-2 ring-white"
                />
              ))}
            </div>
            <div className="flex flex-col text-control">
              <span className="font-semibold text-warning">
                ★★★★★ {rating.average} average rating
              </span>
              <span className="text-muted">
                from {rating.homes} homes across {rating.city}
              </span>
            </div>
          </div>
        </div>

        <HeroImage content={content} />
      </div>
    </section>
  );
}
