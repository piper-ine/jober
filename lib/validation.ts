export type AuthFieldErrors = {
  email?: string;
  password?: string;
  name?: string;
};

export type AuthResult =
  | { ok: true; data: { email: string; password: string; name?: string } }
  | { ok: false; errors: AuthFieldErrors };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export function validateRegisterForm(formData: FormData): AuthResult {
  const name = clean(formData.get("name"));
  const email = clean(formData.get("email")).toLowerCase();
  const password = clean(formData.get("password"));
  const errors: AuthFieldErrors = {};

  if (name.length < 2) {
    errors.name = "Имя должно быть не короче 2 символов.";
  } else if (name.length > 80) {
    errors.name = "Имя должно быть не длиннее 80 символов.";
  }

  validateEmail(email, errors);
  validatePassword(password, errors);

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, data: { name, email, password } };
}

export function validateLoginForm(formData: FormData): AuthResult {
  const email = clean(formData.get("email")).toLowerCase();
  const password = clean(formData.get("password"));
  const errors: AuthFieldErrors = {};

  validateEmail(email, errors);

  if (!password) {
    errors.password = "Введите пароль.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, data: { email, password } };
}

function validateEmail(email: string, errors: AuthFieldErrors) {
  if (!email) {
    errors.email = "Введите email.";
  } else if (email.length > 254 || !emailPattern.test(email)) {
    errors.email = "Введите корректный email.";
  }
}

function validatePassword(password: string, errors: AuthFieldErrors) {
  if (password.length < 8) {
    errors.password = "Пароль должен быть не короче 8 символов.";
  } else if (password.length > 128) {
    errors.password = "Пароль должен быть не длиннее 128 символов.";
  } else if (!/[a-zа-яё]/i.test(password) || !/\d/.test(password)) {
    errors.password = "Добавьте в пароль хотя бы одну букву и одну цифру.";
  }
}
