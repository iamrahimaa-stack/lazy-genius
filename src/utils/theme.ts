export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'dgh-theme';

export const THEME_META_COLORS: Record<Theme, string> = {
  light: '#FFF1A8',
  dark: '#0A5C6B',
};

export function isValidTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

export function resolveInitialTheme(
  savedValue: string | null | undefined,
  prefersDark: boolean,
): Theme {
  if (isValidTheme(savedValue)) {
    return savedValue;
  }
  return prefersDark ? 'dark' : 'light';
}

export function readInitialTheme(): Theme {
  if (typeof document !== 'undefined') {
    const attrTheme = document.documentElement.getAttribute('data-theme');
    if (isValidTheme(attrTheme)) {
      return attrTheme;
    }
  }

  let saved: string | null = null;
  try {
    saved = typeof window !== 'undefined' ? window.localStorage.getItem(THEME_STORAGE_KEY) : null;
  } catch {
    saved = null;
  }

  let prefersDark = false;
  try {
    prefersDark =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    prefersDark = false;
  }

  return resolveInitialTheme(saved, prefersDark);
}

export function saveThemePreference(theme: Theme): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  } catch {
    // Ignore storage failures (e.g. private browsing or restricted iframe)
  }
}

export function applyThemeToDocument(theme: Theme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', THEME_META_COLORS[theme]);
  }
}
