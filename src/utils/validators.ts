// ─────────────────────────────────────────────────────────────
//  Form Validation Utilities
// ─────────────────────────────────────────────────────────────

import { ValidationResult, UserProfile } from '../types';

type ProfileFormInput = Partial<
  Pick<UserProfile, 'name' | 'email' | 'age' | 'height' | 'weight'>
>;

export const validateProfileForm = (input: ProfileFormInput): ValidationResult => {
  const errors: Record<string, string> = {};

  if (!input.name || input.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!input.age || input.age < 1 || input.age > 120) {
    errors.age = 'Age must be between 1 and 120.';
  }

  if (!input.height || input.height < 50 || input.height > 300) {
    errors.height = 'Height must be between 50 and 300 cm.';
  }

  if (!input.weight || input.weight < 10 || input.weight > 500) {
    errors.weight = 'Weight must be between 10 and 500 kg.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

export const validateTemperatureInput = (value: string, unit: 'C' | 'F'): ValidationResult => {
  const errors: Record<string, string> = {};
  const num = parseFloat(value);

  if (isNaN(num)) {
    errors.temperature = 'Please enter a valid number.';
  } else if (unit === 'C' && (num < 30 || num > 45)) {
    errors.temperature = 'Temperature must be between 30°C and 45°C.';
  } else if (unit === 'F' && (num < 86 || num > 113)) {
    errors.temperature = 'Temperature must be between 86°F and 113°F.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

export const validateEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const validatePassword = (password: string): ValidationResult => {
  const errors: Record<string, string> = {};
  if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  }
  if (!/[A-Z]/.test(password)) {
    errors.password = (errors.password || '') + ' Must contain an uppercase letter.';
  }
  if (!/[0-9]/.test(password)) {
    errors.password = (errors.password || '') + ' Must contain a number.';
  }
  return { isValid: Object.keys(errors).length === 0, errors };
};
