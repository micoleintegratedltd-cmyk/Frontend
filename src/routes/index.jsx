import { createBrowserRouter } from 'react-router';
import RequireRole from '@/components/layout/RequireRole';
import RouteError from '@/components/layout/RouteError';
import SimpleAppFrame from '@/components/layout/SimpleAppFrame';
import SuspenseOutlet from '@/components/layout/SuspenseOutlet';
import {
  AcceptTermsPage,
  AccountPage,
  AccountSettingsPage,
  AccountVerifiedPage,
  AddressFormPage,
  AddressesPage,
  BankTransferPage,
  BookVisitPage,
  BookingPage,
  CategoriesPage,
  CategoryDirectoryPage,
  ChangeApprovedPage,
  ChangeDeclinedPage,
  ChatPage,
  CheckInboxPage,
  ComingSoonPage,
  CompareProvidersPage,
  ConfirmCompletionPage,
  CustomerLayout,
  DashboardPage,
  DiscoverPage,
  DisputePage,
  DisputesPage,
  ForgotPasswordPage,
  FundEscrowPage,
  GoogleSignupPage,
  JobDisputePage,
  JobDocumentsPage,
  JobPage,
  LandingPage,
  LegalPage,
  LoginPage,
  MessageCallPage,
  MessagesPage,
  MyProjectsPage,
  NewDisputePage,
  NotFoundPage,
  NotificationsPage,
  OnboardingLayout,
  OnboardingLocationPage,
  OnboardingNotificationsPage,
  OnboardingPreferencesPage,
  OnboardingProfilePage,
  OnboardingSafetyPage,
  OnboardingTermsPage,
  OnboardingWelcomePage,
  PasswordUpdatedPage,
  PaymentDonePage,
  PaymentMethodPage,
  PaymentReturnPage,
  ProjectDetailsPage,
  ProjectDraftLayout,
  ProjectPage,
  ProjectPublishedPage,
  ProjectRequirementsPage,
  ProjectReviewPage,
  ProviderProfilePage,
  ProvidersPage,
  QuoteCallPage,
  QuoteChangesPage,
  QuoteChangesSentPage,
  QuoteChatPage,
  QuotePage,
  QuoteTopUpDonePage,
  QuoteTopUpPage,
  ReportExtraMoneyPage,
  ReportPage,
  ReportSentPage,
  RequestSentPage,
  RequestServicePage,
  ResetLinkExpiredPage,
  ResetPasswordPage,
  ReviewPage,
  SavedProvidersPage,
  SearchPage,
  SignupDetailsPage,
  SignupRolePage,
  SupportPage,
  TopUpPage,
  TwoStepPage,
  VerifyEmailPage,
  VoiceCapturePage,
  VoiceConfirmPage,
  WelcomePage,
} from './pages';
import { ROUTES } from './paths';

// Customer screens that aren't built yet: [path, page title].
const COMING_SOON = [
  [ROUTES.jobSafety, 'Report a safety issue'],
  [ROUTES.quoteMaterials, 'Vendor Marketplace'],
];

// The other roles' apps aren't built yet.
const APPS_COMING_SOON = [
  [`${ROUTES.artisanHome}/*`, 'Artisan app'],
  [`${ROUTES.businessHome}/*`, 'SME app'],
  [`${ROUTES.agencyHome}/*`, 'Agency app'],
  [`${ROUTES.staffJobs}/*`, 'Staff app'],
  [ROUTES.officerHome, 'Field officer app'],
  [ROUTES.vendorHome, 'Vendor app'],
];

// Form pages end in an action button where the floating Ask Mico button would sit: it's hidden there.
const FORM = { form: true };

export const router = createBrowserRouter([
  {
    element: <SuspenseOutlet />,
    errorElement: <RouteError />,
    children: [
      { path: ROUTES.home, element: <LandingPage /> },
      { path: ROUTES.categories, element: <CategoriesPage /> },
      { path: ROUTES.providers, element: <ProvidersPage /> },
      { path: ROUTES.chat, element: <ChatPage /> },

      // Customer onboarding: the answers are shared through OnboardingProvider.
      {
        element: <RequireRole roles={['client']} />,
        children: [
          {
            element: <OnboardingLayout />,
            handle: FORM,
            children: [
              { path: ROUTES.onboardingTerms, element: <OnboardingTermsPage /> },
              { path: ROUTES.onboardingWelcome, element: <OnboardingWelcomePage /> },
              { path: ROUTES.onboardingLocation, element: <OnboardingLocationPage /> },
              { path: ROUTES.onboardingProfile, element: <OnboardingProfilePage /> },
              { path: ROUTES.onboardingPreferences, element: <OnboardingPreferencesPage /> },
              { path: ROUTES.onboardingNotifications, element: <OnboardingNotificationsPage /> },
              { path: ROUTES.onboardingSafety, element: <OnboardingSafetyPage /> },
            ],
          },
        ],
      },

      // Customer app: RequireRole sends other roles to their own app, and visitors to /login.
      {
        element: <RequireRole roles={['client']} />,
        children: [
          {
            element: <CustomerLayout />,
            children: [
              { path: ROUTES.dashboard, element: <DashboardPage /> },

              // Post a project: the steps share one draft (ProjectDraftLayout).
              {
                element: <ProjectDraftLayout />,
                handle: FORM,
                children: [
                  { path: ROUTES.projectNew, element: <ProjectDetailsPage /> },
                  { path: ROUTES.projectNewVoice, element: <VoiceCapturePage /> },
                  { path: ROUTES.projectNewVoiceConfirm, element: <VoiceConfirmPage /> },
                  { path: ROUTES.projectNewRequirements, element: <ProjectRequirementsPage /> },
                  { path: ROUTES.projectNewReview, element: <ProjectReviewPage /> },
                  { path: ROUTES.projectNewPublished, element: <ProjectPublishedPage /> },
                ],
              },

              { path: ROUTES.project, element: <ProjectPage /> },

              { path: ROUTES.discover, element: <DiscoverPage /> },
              { path: ROUTES.discoverCategories, element: <CategoryDirectoryPage /> },
              { path: ROUTES.search, element: <SearchPage /> },

              { path: ROUTES.providerProfile, element: <ProviderProfilePage /> },
              { path: ROUTES.providerCompare, element: <CompareProvidersPage /> },
              { path: ROUTES.savedProviders, element: <SavedProvidersPage /> },

              { path: ROUTES.booking, element: <BookingPage /> },
              { path: ROUTES.quoteVisit, element: <BookVisitPage />, handle: FORM },
              { path: ROUTES.quoteTopUp, element: <QuoteTopUpPage /> },
              { path: ROUTES.quoteTopUpDone, element: <QuoteTopUpDonePage /> },

              { path: ROUTES.requestService, element: <RequestServicePage />, handle: FORM },
              { path: ROUTES.requestSent, element: <RequestSentPage /> },
              { path: ROUTES.quote, element: <QuotePage /> },
              { path: ROUTES.quoteChat, element: <QuoteChatPage /> },
              { path: ROUTES.quoteCall, element: <QuoteCallPage /> },

              { path: ROUTES.quoteChanges, element: <QuoteChangesPage />, handle: FORM },
              { path: ROUTES.quoteChangesSent, element: <QuoteChangesSentPage /> },

              { path: ROUTES.quotePay, element: <PaymentMethodPage /> },
              { path: ROUTES.quotePayEscrow, element: <FundEscrowPage /> },
              { path: ROUTES.quotePayTransfer, element: <BankTransferPage /> },
              { path: ROUTES.quotePayDone, element: <PaymentDonePage /> },

              { path: ROUTES.myProjects, element: <MyProjectsPage /> },
              { path: ROUTES.job, element: <JobPage /> },
              { path: ROUTES.jobDocuments, element: <JobDocumentsPage /> },
              { path: ROUTES.jobComplete, element: <ConfirmCompletionPage />, handle: FORM },
              { path: ROUTES.jobDispute, element: <JobDisputePage />, handle: FORM },
              { path: ROUTES.jobReview, element: <ReviewPage />, handle: FORM },

              { path: ROUTES.jobChangeApproved, element: <ChangeApprovedPage /> },
              { path: ROUTES.jobTopUp, element: <TopUpPage /> },
              { path: ROUTES.jobChangeDeclined, element: <ChangeDeclinedPage /> },

              { path: ROUTES.disputes, element: <DisputesPage /> },
              { path: ROUTES.disputeNew, element: <NewDisputePage />, handle: FORM },
              { path: ROUTES.dispute, element: <DisputePage /> },
              { path: ROUTES.jobReport, element: <ReportExtraMoneyPage />, handle: FORM },
              { path: ROUTES.reportSent, element: <ReportSentPage /> },
              { path: ROUTES.report, element: <ReportPage /> },

              { path: ROUTES.messages, element: <MessagesPage />, handle: { chat: true } },
              { path: ROUTES.messageCall, element: <MessageCallPage /> },

              { path: ROUTES.notifications, element: <NotificationsPage /> },

              { path: ROUTES.account, element: <AccountPage /> },
              { path: ROUTES.accountSettings, element: <AccountSettingsPage />, handle: FORM },
              { path: ROUTES.accountAddresses, element: <AddressesPage /> },
              { path: ROUTES.accountAddressNew, element: <AddressFormPage />, handle: FORM },
              { path: ROUTES.accountAddress, element: <AddressFormPage />, handle: FORM },

              { path: ROUTES.paymentReturn, element: <PaymentReturnPage /> },
              ...COMING_SOON.map(([path, title]) => ({
                path,
                element: <ComingSoonPage title={title} />,
              })),
            ],
          },
        ],
      },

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

      ...APPS_COMING_SOON.map(([path, title]) => ({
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
