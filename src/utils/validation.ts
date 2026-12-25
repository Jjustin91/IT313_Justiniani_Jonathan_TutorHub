const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STUDENT_ID_REGEX = /^\d{10}$/;

export type BookingFormErrors = {
  studentId?: string;
  topic?: string;
};

export function validateBookingForm(
  studentId: string,
  topic: string
): BookingFormErrors {
  const errors: BookingFormErrors = {};

  if (!STUDENT_ID_REGEX.test(studentId.trim())) {
    errors.studentId = 'A student ID has 10 digits.';
  }

  if (topic.trim().length < 5) {
    errors.topic = 'Describe the topic in at least 5 characters.';
  }

  return errors;
}

export type LoginFormErrors = {
  email?: string;
  password?: string;
};

export function validateLoginForm(
  email: string,
  password: string
): LoginFormErrors {
  const errors: LoginFormErrors = {};

  if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
}

export type RegisterFormErrors = LoginFormErrors & {
  confirmPassword?: string;
};

export function validateRegisterForm(
  email: string,
  password: string,
  confirmPassword: string
): RegisterFormErrors {
  const errors: RegisterFormErrors = validateLoginForm(email, password);

  if (confirmPassword.length === 0) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}
