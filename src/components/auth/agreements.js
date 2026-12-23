export const AGREEMENTS = [
  {
    name: 'termsPrivacy',
    label: 'I have read and agree to the Terms of service and Privacy policy',
    required: true,
  },
  { name: 'escrow', label: 'I agree to the Escrow & payments policy', required: true },
  { name: 'marketing', label: 'Send me tips and offers (optional)', required: false },
];

export function hasRequiredAgreements(checks) {
  return AGREEMENTS.every((agreement) => !agreement.required || checks[agreement.name]);
}
