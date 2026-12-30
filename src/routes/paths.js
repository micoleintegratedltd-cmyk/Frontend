export const ROUTES = {
  home: '/',
  howItWorks: '/#how-it-works',
  categories: '/categories',
  providers: '/providers',
  chat: '/chat',

  welcome: '/welcome',
  login: '/login',
  loginTwoStep: '/login/two-step',

  signup: '/signup',
  signupDetails: '/signup/details',
  signupVerify: '/signup/verify',
  signupVerified: '/signup/verified',
  signupTerms: '/signup/terms',
  signupGoogle: '/signup/google',

  forgotPassword: '/forgot-password',
  forgotPasswordSent: '/forgot-password/sent',
  resetPassword: '/reset-password',
  resetPasswordDone: '/reset-password/done',
  resetPasswordExpired: '/reset-password/expired',

  support: '/support',
  terms: '/terms',
  privacy: '/privacy',

  onboardingTerms: '/onboarding/terms',
  onboardingWelcome: '/onboarding/welcome',
  onboardingLocation: '/onboarding/location',
  onboardingProfile: '/onboarding/profile',
  onboardingPreferences: '/onboarding/preferences',
  onboardingNotifications: '/onboarding/notifications',
  onboardingSafety: '/onboarding/safety',

  // Customer app: fill :params with generatePath from react-router.
  dashboard: '/dashboard',
  projectNew: '/projects/new',
  projectNewVoice: '/projects/new/voice',
  projectNewVoiceConfirm: '/projects/new/voice/confirm',
  projectNewRequirements: '/projects/new/requirements',
  projectNewReview: '/projects/new/review',
  projectNewPublished: '/projects/new/published',
  project: '/projects/:id', // ?tab=, ?sort=
  myProjects: '/projects', // ?filter=
  discover: '/discover',
  discoverCategories: '/discover/categories',
  search: '/search', // ?panel=filters opens the filters
  providerProfile: '/providers/:id', // ?tab=reviews | services
  providerCompare: '/providers/compare', // ?ids=a,b,c
  savedProviders: '/saved',
  booking: '/bookings/:id',
  requestService: '/providers/:id/request',
  requestSent: '/requests/:id',
  quote: '/quotes/:id', // the quote's stage decides the screen
  quoteVisit: '/quotes/:id/visit',
  quoteTopUp: '/quotes/:id/top-up',
  quoteTopUpDone: '/quotes/:id/top-up/done',
  quoteMaterials: '/quotes/:id/materials',
  quoteChat: '/quotes/:id/chat',
  quoteCall: '/quotes/:id/call',
  quoteChanges: '/quotes/:id/changes',
  quoteChangesSent: '/quotes/:id/changes/sent',
  quotePay: '/quotes/:id/pay',
  quotePayEscrow: '/quotes/:id/pay/escrow',
  quotePayTransfer: '/quotes/:id/pay/transfer',
  quotePayDone: '/quotes/:id/pay/done', // the payment's status decides the screen
  paymentReturn: '/payments/:id', // back from Payaza
  job: '/jobs/:id',
  jobDocuments: '/jobs/:id/documents',
  jobComplete: '/jobs/:id/complete',
  jobDispute: '/jobs/:id/dispute', // ?reason=
  jobReview: '/jobs/:id/review',
  jobChangeApproved: '/jobs/:id/change/approved',
  jobTopUp: '/jobs/:id/change/top-up',
  jobChangeDeclined: '/jobs/:id/change/declined',
  jobReport: '/jobs/:id/report',
  jobSafety: '/jobs/:id/safety',
  disputes: '/disputes', // ?tab=open | resolved | all
  disputeNew: '/disputes/new', // ?job=
  dispute: '/disputes/:id',
  reportSent: '/reports/:id/sent',
  report: '/reports/:id',
  messages: '/messages', // ?c= a provider id or "support"
  messageCall: '/messages/:id/call',
  notifications: '/notifications', // ?tab=
  account: '/account',
  accountSettings: '/account/:section', // profile | preferences | notifications | security
  accountAddresses: '/account/addresses',
  accountAddressNew: '/account/addresses/new',
  accountAddress: '/account/addresses/:addressId',

  // Where the other roles land after logging in; not built yet, so they show Coming soon.
  artisanHome: '/artisan',
  businessHome: '/business',
  agencyHome: '/agency',
  staffJobs: '/staff',
  officerHome: '/officer',
  vendorHome: '/vendor',
};
