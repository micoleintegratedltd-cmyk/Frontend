import { ArrowRight } from 'lucide-react';
import SectionHeading from '@/components/landing/SectionHeading';
import PublicLayout from '@/components/layout/PublicLayout';
import CategoryCard from '@/components/marketplace/CategoryCard';
import ProviderCard from '@/components/marketplace/ProviderCard';
import { Alert, Button, Spinner } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getHomeContent } from '@/services/landingService';
import GetStartedBanner from './landing/GetStartedBanner';
import HomeHero from './landing/HomeHero';
import HowItWorksSection from './landing/HowItWorksSection';
import TestimonialsSection from './landing/TestimonialsSection';
import WhatsAppSection from './landing/WhatsAppSection';

function StatsBand({ stats }) {
  return (
    <section className="bg-linear-90 from-navy via-cobalt to-primary px-5 py-10 sm:px-10">
      <dl className="mx-auto grid w-full max-w-312 grid-cols-2 gap-y-8 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse items-center gap-1 text-center">
            <dt className="text-lead text-white/80">{stat.label}</dt>
            <dd className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function CategoriesSection({ categories, count }) {
  return (
    <section className="px-5 pb-16 sm:px-10 lg:py-22">
      <div className="mx-auto w-full max-w-312">
        <SectionHeading
          eyebrow="Popular services"
          title="What do you need done?"
          intro={`Browse ${count} categories, from quick fixes to full renovations.`}
          action={
            <Button to={ROUTES.categories} variant="secondary" rightIcon={<ArrowRight />}>
              All categories
            </Button>
          }
        />
        <ul className="mt-10 grid gap-x-5.5 gap-y-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-10.5">
          {categories.map((category) => (
            <li key={category.id}>
              <CategoryCard
                category={category}
                to={`${ROUTES.categories}?q=${encodeURIComponent(category.name)}`}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ProvidersSection({ providers }) {
  return (
    <section className="px-5 py-16 sm:px-10 lg:py-22">
      <div className="mx-auto w-full max-w-312">
        <SectionHeading
          eyebrow="Top rated near you"
          title="Meet some of our best providers"
          action={
            <Button to={ROUTES.providers} variant="secondary" rightIcon={<ArrowRight />}>
              View all providers
            </Button>
          }
        />
        <ul className="mt-10 grid gap-5.5 sm:grid-cols-2 lg:grid-cols-4">
          {providers.map((provider) => (
            <li key={provider.id}>
              <ProviderCard provider={provider} to={ROUTES.login} imageClassName="h-60" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function LandingPage() {
  const { data: content, error } = useServiceData(getHomeContent);

  return (
    <PublicLayout loginStyle="button" footer ready={Boolean(content)}>
      {error && (
        <div className="mx-auto max-w-312 px-5 py-10 sm:px-10">
          <Alert variant="danger" title="We couldn’t load this page">
            {error.message}
          </Alert>
        </div>
      )}
      {!content && !error && (
        <div className="flex justify-center py-40 text-primary">
          <Spinner size="lg" />
        </div>
      )}
      {content && (
        <>
          <HomeHero content={content} />
          <StatsBand stats={content.stats} />
          <WhatsAppSection />
          <CategoriesSection categories={content.categories} count={content.categoryCount} />
          <HowItWorksSection />
          <ProvidersSection providers={content.providers} />
          <TestimonialsSection testimonials={content.testimonials} />
          <GetStartedBanner />
        </>
      )}
    </PublicLayout>
  );
}
