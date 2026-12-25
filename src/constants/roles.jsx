import { Briefcase, ChartLine, LayoutGrid, ShieldCheck, Store, User } from 'lucide-react';
import { ROUTES } from '@/routes/paths';

// `home`: the role's app after logging in. `hidden`: not offered at sign-up; `loginOnly`: offered at log-in.
export const ROLES = [
  {
    value: 'artisan',
    home: ROUTES.artisanHome,
    label: 'Artisan',
    description: 'Offer services and get hired',
    cardTitle: 'I’m an artisan',
    cardDescription: 'Offer services and get paid safely',
    icon: <Briefcase />,
  },
  {
    value: 'client',
    home: ROUTES.dashboard,
    label: 'Client',
    description: 'Hire verified professionals',
    cardTitle: 'I’m a client',
    cardDescription: 'Hire verified pros for my home',
    icon: <User />,
  },
  {
    value: 'sme',
    home: ROUTES.businessHome,
    label: 'SME',
    description: 'Book repairs and upkeep for a business',
    cardTitle: 'I’m an SME',
    cardDescription: 'Book repairs and upkeep for my business',
    icon: <ChartLine />,
  },
  {
    value: 'agency',
    home: ROUTES.agencyHome,
    label: 'Agency',
    description: 'Manage a team of artisans',
    cardTitle: 'I’m an agency',
    cardDescription: 'Manage a team of artisans and jobs',
    icon: <LayoutGrid />,
  },
  {
    value: 'vendor',
    home: ROUTES.vendorHome,
    hidden: true,
    label: 'Vendor',
    description: 'Sell tools and materials',
    cardTitle: 'I’m a vendor',
    cardDescription: 'Sell tools, parts and building materials',
    icon: <Store />,
  },
  {
    value: 'staff',
    home: ROUTES.staffJobs,
    hidden: true,
    loginOnly: true, // invited by an agency, never signs up
    label: 'Agency staff',
    description: 'Work on jobs your agency assigns',
    cardTitle: 'I work for an agency',
    cardDescription: 'See and do the jobs your agency assigns',
    icon: <User />,
  },
  {
    value: 'field_verifier',
    home: ROUTES.officerHome,
    label: 'Field verifier',
    description: 'Inspect sites and verify work',
    cardTitle: 'I’m a field verifier',
    cardDescription: 'Inspect sites and verify artisans and work',
    icon: <ShieldCheck />,
  },
];

export const ACCOUNT_TYPES = ROLES.filter((role) => !role.hidden);

export const LOGIN_TYPES = ROLES.filter((role) => !role.hidden || role.loginOnly);

export const roleHome = (role) =>
  ROLES.find((item) => item.value === role)?.home ?? ROUTES.dashboard;
