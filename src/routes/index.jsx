import { createBrowserRouter } from 'react-router';
import SimpleAppFrame from '@/components/layout/SimpleAppFrame';
import SuspenseOutlet from '@/components/layout/SuspenseOutlet';
import {
  AcceptTermsPage,
  AccountVerifiedPage,
  CategoriesPage,
  ChatPage,
  CheckInboxPage,
  ComingSoonPage,
  ForgotPasswordPage,
  GoogleSignupPage,
  LandingPage,
  LegalPage,
  LoginPage,
  NotFoundPage,
  PasswordUpdatedPage,
  ProvidersPage,
  ResetLinkExpiredPage,
  ResetPasswordPage,
  SignupDetailsPage,
  SignupRolePage,
  SupportPage,
  TwoStepPage,
  VerifyEmailPage,
  WelcomePage,
} from './pages';
import { ROUTES } from './paths';

const COMING_SOON = [
  [ROUTES.dashboard, 'Customer dashboard'],
  ['/onboarding/*', 'Customer onboarding'],
  [`${ROUTES.artisanHome}/*`, 'Artisan app'],
  [`${ROUTES.businessHome}/*`, 'SME app'],
  [`${ROUTES.agencyHome}/*`, 'Agency app'],
  [`${ROUTES.staffJobs}/*`, 'Staff app'],
  [ROUTES.officerHome, 'Field officer app'],
  [ROUTES.vendorHome, 'Vendor app'],
];

export const router = createBrowserRouter([
  {
    element: <SuspenseOutlet />,
    children: [
      { path: ROUTES.home, element: <LandingPage /> },
      { path: ROUTES.categories, element: <CategoriesPage /> },
      { path: ROUTES.providers, element: <ProvidersPage /> },
      { path: ROUTES.chat, element: <ChatPage /> },

      { path: ROUTES.welcome, element: <WelcomePage /> },
      { path: ROUTES.login, element: <LoginPage /> },
      { path: ROUTES.loginTwoStep, element: <TwoStepPage /> },

      { path: ROUTES.signup, element: <SignupRolePage /> },
      { path: ROUTES.signupDetails, element: <SignupDetailsPage /> },
      { path: ROUTES.signupVerify, element: <VerifyEmailPage /> },
      { path: ROUTES.signupVerified, element: <AccountVerifiedPage /> },
      { path: ROUTES.signupTerms, element: <AcceptTermsPage /> },
      { path: ROUTES.signupGoogle, element: <GoogleSignupPage /> },

      { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },
      { path: ROUTES.forgotPasswordSent, element: <CheckInboxPage /> },
      { path: ROUTES.resetPassword, element: <ResetPasswordPage /> },
      { path: ROUTES.resetPasswordDone, element: <PasswordUpdatedPage /> },
      { path: ROUTES.resetPasswordExpired, element: <ResetLinkExpiredPage /> },

      { path: ROUTES.support, element: <SupportPage /> },
      { path: ROUTES.terms, element: <LegalPage type="terms" /> },
      { path: ROUTES.privacy, element: <LegalPage type="privacy" /> },

      ...COMING_SOON.map(([path, title]) => ({
        path,
        element: (
          <SimpleAppFrame homeTo={ROUTES.home}>
            <ComingSoonPage title={title} homeTo={null} />
          </SimpleAppFrame>
        ),
      })),

      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
