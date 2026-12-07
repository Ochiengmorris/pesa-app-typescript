import { isValidPhone } from "./phone";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type SignUpForm = {
  username: string;
  email: string;
  phone: string;
  password: string;
};
export type SignUpErrors = Partial<Record<keyof SignUpForm, string>>;

export function validateSignUp(form: SignUpForm): SignUpErrors {
  const errors: SignUpErrors = {};
  if (form.username.trim().length < 3) {
    errors.username = "Username must be at least 3 characters";
  }
  if (!EMAIL_RE.test(form.email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!isValidPhone(form.phone)) {
    errors.phone = "Enter a valid phone number, e.g. 0712345678";
  }
  if (form.password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  }
  return errors;
}

export type SignInForm = { email: string; password: string };
export type SignInErrors = Partial<Record<keyof SignInForm, string>>;

export function validateSignIn(form: SignInForm): SignInErrors {
  const errors: SignInErrors = {};
  if (!EMAIL_RE.test(form.email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!form.password) {
    errors.password = "Enter your password";
  }
  return errors;
}