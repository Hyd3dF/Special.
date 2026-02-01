import type { Locale } from '../i18n';
import type { ThemeMode } from '../settingsData';
import type { NocoUser } from '../nocodb';

const AUTH_STORAGE_KEY = 'mindless.authUser';
const LOCALE_STORAGE_KEY = 'mindless.locale';
const THEME_STORAGE_KEY = 'mindless.theme';

const readStoredUser = (): NocoUser | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }
    return parsed as NocoUser;
  } catch {
    return null;
  }
};

const writeStoredUser = (user: NocoUser | null) => {
  if (typeof window === 'undefined') {
    return;
  }

  if (!user) {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    return;
  }

  const { password_hash, ...safeUser } = user;
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(safeUser));
};

const readStoredLocale = (): Locale => {
  if (typeof window === 'undefined') {
    return 'en';
  }

  const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  if (raw === 'ku') {
    return 'tr';
  }
  if (raw === 'en' || raw === 'tr' || raw === 'ar') {
    return raw;
  }

  return 'en';
};

const writeStoredLocale = (locale: Locale) => {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
};

const readStoredTheme = (): ThemeMode => {
  if (typeof window === 'undefined') {
    return 'art';
  }

  const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (raw === 'dark' || raw === 'art') {
    return raw;
  }

  return 'art';
};

const writeStoredTheme = (theme: ThemeMode) => {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
};

export {
  readStoredUser,
  writeStoredUser,
  readStoredLocale,
  writeStoredLocale,
  readStoredTheme,
  writeStoredTheme
};
