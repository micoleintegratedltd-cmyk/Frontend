const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (value) => EMAIL_PATTERN.test(value.trim());

export function emailError(value) {
  if (!value.trim()) return 'Enter your email address.';
  if (!isValidEmail(value)) return 'Enter a valid email address.';
  return '';
}

export function phoneError(value) {
  if (!value.trim()) return 'Enter your phone number.';
  if (value.replace(/\D/g, '').length < 10) return 'Enter a valid phone number.';
  return '';
}

export function passwordChecks(password) {
  return [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'Includes a number', met: /\d/.test(password) },
    { label: 'Includes an uppercase letter', met: /[A-Z]/.test(password) },
  ];
}

export function passwordStrength(password) {
  if (!password) return { score: 0, label: '' };
  const points =
    passwordChecks(password).filter((check) => check.met).length +
    (/[^A-Za-z0-9]/.test(password) ? 1 : 0);
  const score = Math.max(points, 1);
  const labels = ['', 'Weak', 'Fair', 'Strong', 'Very strong'];
  return { score, label: labels[score] };
}

export const hasErrors = (errors) => Object.values(errors).some(Boolean);
