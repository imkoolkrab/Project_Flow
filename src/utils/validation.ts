/**
 * Validation utilities for authentication forms
 * Pure functions — no side effects, fully testable
 */

export interface ValidationResult {
  valid: boolean;
  message: string;
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'None' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  checks: {
    minLength: boolean;
    hasUppercase: boolean;
    hasNumber: boolean;
    hasSpecialChar: boolean;
  };
}

export function validateEmail(email: string): ValidationResult {
  const trimmed = email.trim();
  if (!trimmed) return { valid: false, message: 'Email is required' };
  const regex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!regex.test(trimmed)) return { valid: false, message: 'Enter a valid email address' };
  return { valid: true, message: '' };
}

export function validateUsername(username: string): ValidationResult {
  const trimmed = username.trim();
  if (!trimmed) return { valid: false, message: 'Username is required' };
  if (trimmed.length < 2) return { valid: false, message: 'Must be at least 2 characters' };
  if (trimmed.length > 30) return { valid: false, message: 'Must be 30 characters or fewer' };
  if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) return { valid: false, message: 'Only letters, numbers, and underscores' };
  return { valid: true, message: '' };
}

export function validateDisplayName(name: string): ValidationResult {
  const trimmed = name.trim();
  if (!trimmed) return { valid: false, message: 'Name is required' };
  if (trimmed.length < 2) return { valid: false, message: 'Must be at least 2 characters' };
  if (trimmed.length > 50) return { valid: false, message: 'Must be 50 characters or fewer' };
  return { valid: true, message: '' };
}

export function getPasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 6,
    hasUppercase: /[A-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{}|;:'"\\,.<>?/`~]/.test(password),
  };

  const passed = Object.values(checks).filter(Boolean).length;

  let score: 0 | 1 | 2 | 3 | 4;
  let label: PasswordStrengthResult['label'];

  if (password.length === 0) { score = 0; label = 'None'; }
  else if (passed <= 1) { score = 1; label = 'Weak'; }
  else if (passed === 2) { score = 2; label = 'Fair'; }
  else if (passed === 3) { score = 3; label = 'Strong'; }
  else { score = 4; label = 'Very Strong'; }

  return { score, label, checks };
}

export function validatePasswordMatch(password: string, confirm: string): ValidationResult {
  if (!confirm) return { valid: false, message: '' };
  if (password !== confirm) return { valid: false, message: 'Passwords do not match' };
  return { valid: true, message: 'Passwords match' };
}
