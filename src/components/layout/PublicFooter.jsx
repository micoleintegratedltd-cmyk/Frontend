import { Link } from 'react-router';
import { Logo } from '@/components/ui';
import { useAppConfig } from '@/hooks/useAppConfig';
import { ROUTES } from '@/routes/paths';

const COLUMNS = [
  {
    title: 'Customers',
    links: [
      { label: 'Find services', to: ROUTES.categories },
      { label: 'Post a project', to: ROUTES.signup },
      { label: 'How escrow works', to: ROUTES.howItWorks },
      { label: 'Help centre', to: ROUTES.support },
    ],
  },
  {
    title: 'Providers',
    links: [
      { label: 'Become an artisan', to: ROUTES.signup },
      { label: 'For SMEs & agencies', to: ROUTES.signup },
      { label: 'Provider stories', to: ROUTES.providers },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', to: ROUTES.howItWorks },
      { label: 'Careers', to: ROUTES.support },
      { label: 'Terms & privacy', to: ROUTES.terms },
      { label: 'Contact', to: ROUTES.support },
    ],
  },
];

export default function PublicFooter() {
  const { config } = useAppConfig();

  return (
    <footer className="bg-navy px-5 py-14 sm:px-10">
      <div className="mx-auto grid w-full max-w-312 gap-10 md:grid-cols-2 lg:flex lg:gap-0">
        <div className="flex flex-col gap-4 lg:w-96">
          <Link to={ROUTES.home} aria-label="AskMico home">
            <Logo src={config?.logoUrl} tone="light" />
          </Link>
          <p className="max-w-72 text-control text-white/70">
            Connecting you with trusted artisans and businesses.
          </p>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title} className="flex flex-col gap-3 lg:flex-1">
            <h2 className="text-base font-bold text-white">{column.title}</h2>
            <ul className="flex flex-col gap-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-control text-white/60 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}
