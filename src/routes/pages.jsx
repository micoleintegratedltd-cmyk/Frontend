import { lazy } from 'react';

// Lazy-loaded so each route downloads only its own code.

export const LandingPage = lazy(() => import('@/pages/shared/LandingPage'));
export const CategoriesPage = lazy(() => import('@/pages/shared/CategoriesPage'));
export const ProvidersPage = lazy(() => import('@/pages/shared/ProvidersPage'));
export const ChatPage = lazy(() => import('@/pages/shared/ChatPage'));
export const ComingSoonPage = lazy(() => import('@/pages/shared/ComingSoonPage'));
export const NotFoundPage = lazy(() => import('@/pages/shared/NotFoundPage'));

export const WelcomePage = lazy(() => import('@/pages/auth/WelcomePage'));
export const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
export const TwoStepPage = lazy(() => import('@/pages/auth/TwoStepPage'));
export const SignupRolePage = lazy(() => import('@/pages/auth/SignupRolePage'));
export const SignupDetailsPage = lazy(() => import('@/pages/auth/SignupDetailsPage'));
export const VerifyEmailPage = lazy(() => import('@/pages/auth/VerifyEmailPage'));
export const AccountVerifiedPage = lazy(() => import('@/pages/auth/AccountVerifiedPage'));
export const AcceptTermsPage = lazy(() => import('@/pages/auth/AcceptTermsPage'));
export const GoogleSignupPage = lazy(() => import('@/pages/auth/GoogleSignupPage'));
export const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
export const CheckInboxPage = lazy(() => import('@/pages/auth/CheckInboxPage'));
export const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));
export const PasswordUpdatedPage = lazy(() => import('@/pages/auth/PasswordUpdatedPage'));
export const ResetLinkExpiredPage = lazy(() => import('@/pages/auth/ResetLinkExpiredPage'));
export const SupportPage = lazy(() => import('@/pages/auth/SupportPage'));
export const LegalPage = lazy(() => import('@/pages/auth/LegalPage'));

export const CustomerLayout = lazy(() => import('@/components/layout/CustomerLayout'));
export const OnboardingLayout = lazy(() => import('@/components/layout/OnboardingLayout'));
export const ProjectDraftLayout = lazy(() => import('@/components/projects/ProjectDraftLayout'));

export const OnboardingLocationPage = lazy(
  () => import('@/pages/customer/onboarding/OnboardingLocationPage'),
);
export const OnboardingNotificationsPage = lazy(
  () => import('@/pages/customer/onboarding/OnboardingNotificationsPage'),
);
export const OnboardingPreferencesPage = lazy(
  () => import('@/pages/customer/onboarding/OnboardingPreferencesPage'),
);
export const OnboardingProfilePage = lazy(
  () => import('@/pages/customer/onboarding/OnboardingProfilePage'),
);
export const OnboardingSafetyPage = lazy(
  () => import('@/pages/customer/onboarding/OnboardingSafetyPage'),
);
export const OnboardingTermsPage = lazy(
  () => import('@/pages/customer/onboarding/OnboardingTermsPage'),
);
export const OnboardingWelcomePage = lazy(
  () => import('@/pages/customer/onboarding/OnboardingWelcomePage'),
);

export const DashboardPage = lazy(() => import('@/pages/customer/DashboardPage'));

export const ProjectDetailsPage = lazy(
  () => import('@/pages/customer/projects/ProjectDetailsPage'),
);
export const VoiceCapturePage = lazy(() => import('@/pages/customer/projects/VoiceCapturePage'));
export const VoiceConfirmPage = lazy(() => import('@/pages/customer/projects/VoiceConfirmPage'));
export const ProjectRequirementsPage = lazy(
  () => import('@/pages/customer/projects/ProjectRequirementsPage'),
);
export const ProjectReviewPage = lazy(() => import('@/pages/customer/projects/ProjectReviewPage'));
export const ProjectPublishedPage = lazy(
  () => import('@/pages/customer/projects/ProjectPublishedPage'),
);
export const ProjectPage = lazy(() => import('@/pages/customer/projects/ProjectPage'));

export const DiscoverPage = lazy(() => import('@/pages/customer/search/DiscoverPage'));
export const CategoryDirectoryPage = lazy(
  () => import('@/pages/customer/search/CategoryDirectoryPage'),
);
export const SearchPage = lazy(() => import('@/pages/customer/search/SearchPage'));

export const ProviderProfilePage = lazy(
  () => import('@/pages/customer/providers/ProviderProfilePage'),
);
export const CompareProvidersPage = lazy(
  () => import('@/pages/customer/providers/CompareProvidersPage'),
);
export const SavedProvidersPage = lazy(
  () => import('@/pages/customer/providers/SavedProvidersPage'),
);

export const BookingPage = lazy(() => import('@/pages/customer/bookings/BookingPage'));
export const BookVisitPage = lazy(() => import('@/pages/customer/bookings/BookVisitPage'));

export const RequestServicePage = lazy(
  () => import('@/pages/customer/requests/RequestServicePage'),
);
export const RequestSentPage = lazy(() => import('@/pages/customer/requests/RequestSentPage'));

export const QuotePage = lazy(() => import('@/pages/customer/quotes/QuotePage'));
export const QuoteChatPage = lazy(() => import('@/pages/customer/quotes/QuoteChatPage'));
export const QuoteCallPage = lazy(() => import('@/pages/customer/quotes/QuoteCallPage'));
export const QuoteChangesPage = lazy(() => import('@/pages/customer/quotes/QuoteChangesPage'));
export const QuoteChangesSentPage = lazy(
  () => import('@/pages/customer/quotes/QuoteChangesSentPage'),
);

export const PaymentMethodPage = lazy(() => import('@/pages/customer/payments/PaymentMethodPage'));
export const FundEscrowPage = lazy(() => import('@/pages/customer/payments/FundEscrowPage'));
export const BankTransferPage = lazy(() => import('@/pages/customer/payments/BankTransferPage'));
export const PaymentDonePage = lazy(() => import('@/pages/customer/payments/PaymentDonePage'));
export const PaymentReturnPage = lazy(() => import('@/pages/customer/payments/PaymentReturnPage'));
export const QuoteTopUpPage = lazy(() => import('@/pages/customer/payments/TopUpPage'));
export const QuoteTopUpDonePage = lazy(() => import('@/pages/customer/payments/TopUpDonePage'));

export const MyProjectsPage = lazy(() => import('@/pages/customer/jobs/MyProjectsPage'));
export const JobPage = lazy(() => import('@/pages/customer/jobs/JobPage'));
export const JobDocumentsPage = lazy(() => import('@/pages/customer/jobs/DocumentsPage'));
export const ConfirmCompletionPage = lazy(
  () => import('@/pages/customer/jobs/ConfirmCompletionPage'),
);
export const JobDisputePage = lazy(() => import('@/pages/customer/jobs/JobDisputePage'));
export const ReviewPage = lazy(() => import('@/pages/customer/jobs/ReviewPage'));
export const ChangeApprovedPage = lazy(() => import('@/pages/customer/jobs/ChangeApprovedPage'));
export const ChangeDeclinedPage = lazy(() => import('@/pages/customer/jobs/ChangeDeclinedPage'));
export const TopUpPage = lazy(() => import('@/pages/customer/jobs/TopUpPage'));

export const DisputesPage = lazy(() => import('@/pages/customer/disputes/DisputesPage'));
export const NewDisputePage = lazy(() => import('@/pages/customer/disputes/NewDisputePage'));
export const DisputePage = lazy(() => import('@/pages/customer/disputes/DisputePage'));

export const ReportExtraMoneyPage = lazy(
  () => import('@/pages/customer/reports/ReportExtraMoneyPage'),
);
export const ReportSentPage = lazy(() => import('@/pages/customer/reports/ReportSentPage'));
export const ReportPage = lazy(() => import('@/pages/customer/reports/ReportPage'));

export const MessagesPage = lazy(() => import('@/pages/customer/messages/MessagesPage'));

export const NotificationsPage = lazy(
  () => import('@/pages/customer/notifications/NotificationsPage'),
);

export const MessageCallPage = lazy(() => import('@/pages/customer/messages/MessageCallPage'));

export const AccountPage = lazy(() => import('@/pages/customer/account/AccountPage'));
export const AccountSettingsPage = lazy(
  () => import('@/pages/customer/account/AccountSettingsPage'),
);
export const AddressesPage = lazy(() => import('@/pages/customer/account/AddressesPage'));
export const AddressFormPage = lazy(() => import('@/pages/customer/account/AddressFormPage'));
