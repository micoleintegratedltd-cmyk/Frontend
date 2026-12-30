import {
  Bell,
  BriefcaseBusiness,
  Calendar,
  ChartLine,
  CircleHelp,
  Download,
  Flag,
  Hammer,
  House,
  Inbox,
  MessageCircle,
  Plus,
  Search,
  Settings,
  Star,
  Store,
  User,
  Wallet,
} from 'lucide-react';
import { matchPath } from 'react-router';
import { ROUTES } from '@/routes/paths';
import { searchUrl } from '@/utils/searchParams';

/** Without `active()`, an item is active on its path and below (`end` for the home). */

const startsWith = (pathname, path) => Boolean(matchPath({ path, end: false }, pathname));
const isRequest = (p) => startsWith(p, ROUTES.requestService) || startsWith(p, '/requests');
const isQuoteChat = (p) => startsWith(p, ROUTES.quoteChat) || startsWith(p, ROUTES.quoteCall);

export function isNavItemActive(item, pathname) {
  if (item.active) return item.active(pathname);
  return Boolean(matchPath({ path: item.to, end: Boolean(item.end) }, pathname));
}

const customer = {
  home: ROUTES.dashboard,
  account: ROUTES.account,
  messages: ROUTES.messages,
  notifications: ROUTES.notifications,
  search: {
    placeholder: 'Search services, providers or categories…',
    voice: 'modal',
    to: (query) => (query ? searchUrl({ q: query }) : ROUTES.discover),
  },
  action: { label: 'Post a project', icon: <Plus />, onAction: true },
  // "Post a project" owns /projects/new, "My projects" the rest.
  items: [
    { label: 'Home', icon: <House />, to: ROUTES.dashboard, end: true },
    {
      label: 'Find services',
      icon: <Search />,
      to: ROUTES.discover,
      active: (p) =>
        startsWith(p, ROUTES.discover) ||
        startsWith(p, ROUTES.search) ||
        (startsWith(p, '/providers') && !isRequest(p)),
    },
    {
      label: 'Post a project',
      icon: <Plus />,
      onAction: true,
      active: (p) => startsWith(p, ROUTES.projectNew),
    },
    {
      label: 'My projects',
      icon: <BriefcaseBusiness />,
      to: ROUTES.myProjects,
      active: (p) =>
        (startsWith(p, ROUTES.myProjects) && !startsWith(p, ROUTES.projectNew)) ||
        (startsWith(p, '/quotes') && !isQuoteChat(p)) ||
        isRequest(p) ||
        startsWith(p, '/bookings') ||
        startsWith(p, '/jobs') ||
        startsWith(p, '/reports'),
    },
    { label: 'Disputes', icon: <Flag />, to: ROUTES.disputes },
    { label: 'Saved providers', icon: <Star />, to: ROUTES.savedProviders },
    {
      label: 'Messages',
      icon: <MessageCircle />,
      to: ROUTES.messages,
      count: 'messages',
      active: (p) => startsWith(p, ROUTES.messages) || isQuoteChat(p),
    },
    { label: 'Notifications', icon: <Bell />, to: ROUTES.notifications, count: 'notifications' },
    { label: 'Account', icon: <User />, to: ROUTES.account },
  ],
};

export const APP_NAV = { customer };
