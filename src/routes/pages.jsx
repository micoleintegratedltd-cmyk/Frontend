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
