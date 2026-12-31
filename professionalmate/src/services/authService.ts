import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AuthResult, UserAccount } from '@/types';

const USERS_STORAGE_KEY = '@professionalmate_users';
const SESSION_STORAGE_KEY = '@professionalmate_session';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[0-9]{10,15}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
  return null;
}

export function validateMobile(mobile: string): string | null {
  const digits = mobile.replace(/\D/g, '');
  if (!digits) return 'Mobile number is required.';
  if (!MOBILE_REGEX.test(digits)) return 'Enter a valid mobile number (10–15 digits).';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return null;
}

export function validateName(name: string): string | null {
  if (!name.trim()) return 'Full name is required.';
  if (name.trim().length < 2) return 'Name must be at least 2 characters.';
  return null;
}

async function loadUsers(): Promise<UserAccount[]> {
  try {
    const raw = await AsyncStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UserAccount[]) : [];
  } catch {
    return [];
  }
}

async function saveUsers(users: UserAccount[]): Promise<void> {
  await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function sanitizeUser(user: UserAccount): Omit<UserAccount, 'password'> {
  const { password: _password, ...safe } = user;
  return safe;
}

export async function registerUser(input: {
  name: string;
  email: string;
  mobile: string;
  password: string;
}): Promise<AuthResult> {
  const nameErr = validateName(input.name);
  if (nameErr) return { ok: false, error: nameErr };

  const emailErr = validateEmail(input.email);
  if (emailErr) return { ok: false, error: emailErr };

  const mobileErr = validateMobile(input.mobile);
  if (mobileErr) return { ok: false, error: mobileErr };

  const passwordErr = validatePassword(input.password);
  if (passwordErr) return { ok: false, error: passwordErr };

  const normalizedEmail = normalizeEmail(input.email);
  const users = await loadUsers();

  const existing = users.find((u) => normalizeEmail(u.email) === normalizedEmail);
  if (existing) {
    return {
      ok: false,
      error: 'An account with this email already exists. Please sign in instead.',
    };
  }

  const newUser: UserAccount = {
    id: `${Date.now()}`,
    name: input.name.trim(),
    email: normalizedEmail,
    mobile: input.mobile.replace(/\D/g, ''),
    password: input.password,
    createdAt: new Date().toISOString(),
  };

  await saveUsers([...users, newUser]);
  const safeUser = sanitizeUser(newUser);
  await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeUser));

  return { ok: true, user: safeUser };
}

export async function loginUser(email: string, password: string): Promise<AuthResult> {
  const emailErr = validateEmail(email);
  if (emailErr) return { ok: false, error: emailErr };

  if (!password) {
    return { ok: false, error: 'Password is required.' };
  }

  const normalizedEmail = normalizeEmail(email);
  const users = await loadUsers();
  const account = users.find((u) => normalizeEmail(u.email) === normalizedEmail);

  if (!account) {
    return {
      ok: false,
      error: 'No account found with this email. Please register first.',
    };
  }

  if (account.password !== password) {
    return {
      ok: false,
      error: 'Incorrect password. Please try again.',
    };
  }

  const safeUser = sanitizeUser(account);
  await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeUser));

  return { ok: true, user: safeUser };
}

export async function getCurrentUser(): Promise<Omit<UserAccount, 'password'> | null> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Omit<UserAccount, 'password'>) : null;
  } catch {
    return null;
  }
}

export async function verifyRegisteredEmail(email: string): Promise<AuthResult> {
  const emailErr = validateEmail(email);
  if (emailErr) return { ok: false, error: emailErr };

  const normalizedEmail = normalizeEmail(email);
  const users = await loadUsers();
  const account = users.find((u) => normalizeEmail(u.email) === normalizedEmail);

  if (!account) {
    return {
      ok: false,
      error: 'No registered account found with this email address.',
    };
  }

  return { ok: true, user: sanitizeUser(account) };
}

export async function resetPassword(
  email: string,
  newPassword: string,
  confirmPassword: string,
): Promise<AuthResult> {
  const emailErr = validateEmail(email);
  if (emailErr) return { ok: false, error: emailErr };

  const passwordErr = validatePassword(newPassword);
  if (passwordErr) return { ok: false, error: passwordErr };

  if (!confirmPassword) {
    return { ok: false, error: 'Please confirm your new password.' };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: 'Passwords do not match.' };
  }

  const normalizedEmail = normalizeEmail(email);
  const users = await loadUsers();
  const index = users.findIndex((u) => normalizeEmail(u.email) === normalizedEmail);

  if (index === -1) {
    return {
      ok: false,
      error: 'No registered account found with this email address.',
    };
  }

  users[index] = {
    ...users[index],
    password: newPassword,
  };

  await saveUsers(users);
  return { ok: true, user: sanitizeUser(users[index]) };
}

export async function updateCurrentUserProfile(input: {
  name?: string;
  mobile?: string;
  avatarUri?: string;
}): Promise<AuthResult> {
  const current = await getCurrentUser();
  if (!current) {
    return { ok: false, error: 'No active user session found.' };
  }

  const nextName = input.name !== undefined ? input.name.trim() : current.name;
  const nextMobile =
    input.mobile !== undefined ? input.mobile.replace(/\D/g, '') : current.mobile;

  const nameErr = validateName(nextName);
  if (nameErr) return { ok: false, error: nameErr };

  const mobileErr = validateMobile(nextMobile);
  if (mobileErr) return { ok: false, error: mobileErr };

  const users = await loadUsers();
  const index = users.findIndex(
    (u) => normalizeEmail(u.email) === normalizeEmail(current.email),
  );

  const nextAvatar = input.avatarUri !== undefined ? input.avatarUri : current.avatarUri;

  if (index !== -1) {
    users[index] = {
      ...users[index],
      name: nextName,
      mobile: nextMobile,
      avatarUri: nextAvatar,
    };
    await saveUsers(users);
    const safeUser = sanitizeUser(users[index]);
    await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeUser));
    return { ok: true, user: safeUser };
  }

  const updatedSession = {
    ...current,
    name: nextName,
    mobile: nextMobile,
    avatarUri: nextAvatar,
  };
  await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedSession));
  return { ok: true, user: updatedSession };
}

export async function logoutUser(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
}
