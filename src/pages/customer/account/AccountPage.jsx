import { useState } from 'react';
import {
  Bell,
  BriefcaseBusiness,
  CreditCard,
  LayoutGrid,
  LogOut,
  MapPin,
  MessageCircle,
  Pencil,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import {
  Alert,
  AppImage,
  Button,
  Card,
  LinkRow,
  LoadError,
  StatusPill,
  TextLink,
} from '@/components/ui';
import { useCustomer } from '@/hooks/useCustomer';
import { useServiceData } from '@/hooks/useServiceData';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import { ROUTES } from '@/routes/paths';
import { getAccount } from '@/services/accountService';
import { ROLES, roleHome } from '@/constants/roles';
import { switchRole } from '@/services/authService';
import { accountUrl } from '@/utils/accountLinks';
import { getRoles } from '@/utils/tokenStorage';

function Section({ title, children }) {
  return (
    <Card rounded="xl" as="section" className="flex flex-col gap-5 p-4 sm:p-6">
      <h2 className="text-lead font-bold text-ink">{title}</h2>
      {children}
    </Card>
  );
}

function Rows({ children }) {
  return <ul className="flex flex-col gap-4">{children}</ul>;
}

const memberSince = (value) =>
  new Date(value).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

function ProfileCard({ user }) {
  return (
    <Card
      rounded="xl"
      className="flex flex-col gap-5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div className="flex min-w-0 items-center gap-4 sm:gap-6">
        <AppImage
          src={user.photoUrl}
          alt=""
          className="size-16 shrink-0 rounded-full sm:size-18"
          imgClassName="object-cover"
        />
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink">{user.name}</h2>
            {user.verified && <StatusPill tone="success">Verified customer</StatusPill>}
          </div>
          <p className="wrap-anywhere">
            {user.email} · {user.phoneMasked} · Member since {memberSince(user.memberSince)}
          </p>
        </div>
      </div>
      <Button
        to={accountUrl('profile')}
        variant="secondary"
        leftIcon={<Pencil />}
        className="self-start sm:self-auto"
      >
        Edit profile
      </Button>
    </Card>
  );
}

/** Account: profile, preferences, payments and security, saved items and support. */
export default function AccountPage() {
  const { data: account, error } = useServiceData(getAccount);
  const { logout } = useCustomer();
  const { link: whatsAppLink } = useWhatsApp();
  const { state } = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();
  const [switching, setSwitching] = useState(false);
  // Switch role: a sign-in that also has a business role can go back to it.
  const otherRole = ROLES.find(
    (role) => role.value !== 'client' && getRoles().includes(role.value),
  );

  if (error && !account) {
    return (
      <LoadError title="We couldn’t load your account" error={error}>
        <TextLink to={ROUTES.dashboard}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!account) return <PageLoader />;
  const { user, summary } = account;

  const handleSwitch = async (role) => {
    setSwitching(true);
    await switchRole({ role });
    navigate(roleHome(role), { replace: true });
  };

  const handleLogout = () => {
    setLoggingOut(true);
    logout();
  };

  return (
    <div className="flex flex-col gap-6 lg:mt-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl sm:text-h1">Account</h1>
        <p>Manage your profile, addresses, payments and security.</p>
      </div>
      {state?.saved && (
        <Alert variant="success" title={`${state.saved} saved`}>
          Your changes are live.
        </Alert>
      )}
      <ProfileCard user={user} />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5">
        <div className="flex flex-col gap-6 lg:col-span-3">
          <Section title="Profile & preferences">
            <Rows>
              <li>
                <LinkRow
                  to={ROUTES.accountAddresses}
                  icon={<MapPin />}
                  title="Addresses"
                  description={summary.address}
                />
              </li>
              <li>
                <LinkRow
                  to={accountUrl('preferences')}
                  icon={<LayoutGrid />}
                  title="Service preferences"
                  description={summary.services}
                />
              </li>
              <li>
                <LinkRow
                  to={accountUrl('notifications')}
                  icon={<Bell />}
                  title="Notifications"
                  description={summary.notifications}
                />
              </li>
            </Rows>
          </Section>
          <Section title="Payments & security">
            <Rows>
              <li>
                <LinkRow
                  icon={<CreditCard />}
                  title="Payment methods"
                  description={summary.paymentMethod}
                />
              </li>
              <li>
                <LinkRow
                  to={accountUrl('security')}
                  icon={<ShieldCheck />}
                  tone="success"
                  title="Safety & security"
                  description={summary.security}
                />
              </li>
            </Rows>
          </Section>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-2">
          <Section title="Saved & history">
            <Rows>
              <li>
                <LinkRow
                  to={ROUTES.savedProviders}
                  icon={<Star />}
                  title="Saved providers"
                  description={`${summary.savedProviders} saved`}
                />
              </li>
              <li>
                <LinkRow
                  to={ROUTES.myProjects}
                  icon={<BriefcaseBusiness />}
                  title="My projects"
                  description={`${summary.openProjects} open`}
                />
              </li>
            </Rows>
          </Section>
          <Section title="Support">
            <Rows>
              <li>
                <LinkRow
                  href={whatsAppLink}
                  icon={<MessageCircle />}
                  title="Chat with Mico on WhatsApp"
                  description="Same account, by chat or voice"
                />
              </li>
            </Rows>
            {otherRole && (
              <Button
                variant="secondary"
                loading={switching}
                onClick={() => handleSwitch(otherRole.value)}
              >
                Switch to {otherRole.label.toLowerCase()} mode
              </Button>
            )}
            <Button
              variant="ghost"
              leftIcon={<LogOut />}
              loading={loggingOut}
              onClick={handleLogout}
              className="self-start text-lead"
            >
              Log out
            </Button>
          </Section>
        </div>
      </div>
    </div>
  );
}
