import { useSyncExternalStore } from 'react';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'maom_theme_pref_v1';

const listeners = new Set<() => void>();
let initialized = false;

function readStoredPreference(): ThemePreference {
  if (typeof window === 'undefined') return 'light';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') {
      return raw;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

function getSystemDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveTheme(pref: ThemePreference): ResolvedTheme {
  if (pref === 'dark') return 'dark';
  if (pref === 'system') return getSystemDark() ? 'dark' : 'light';
  return 'light';
}

export function applyThemeToDom(pref: ThemePreference): ResolvedTheme {
  const resolved = resolveTheme(pref);
  if (typeof document !== 'undefined') {
    const isDark = resolved === 'dark';
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    root.style.colorScheme = resolved;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#0B0D11' : '#F8FAFC');
    }
  }
  return resolved;
}

function ensureStoreListeners() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if (typeof window.matchMedia === 'function') {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onMediaChange = () => {
      const pref = readStoredPreference();
      if (pref === 'system') {
        applyThemeToDom(pref);
        notifyListeners();
      }
    };
    mq.addEventListener('change', onMediaChange);
  }

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      applyThemeToDom(readStoredPreference());
      notifyListeners();
    }
  });
}

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  ensureStoreListeners();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): string {
  const pref = readStoredPreference();
  const sysDark = getSystemDark() ? '1' : '0';
  return `${pref}:${sysDark}`;
}

function getServerSnapshot(): string {
  return 'light:0';
}

export function setThemePreference(next: ThemePreference): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  }
  applyThemeToDom(next);
  notifyListeners();
}

export function useTheme(): {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (next: ThemePreference) => void;
} {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [rawPref, rawSys] = snapshot.split(':') as [ThemePreference, string];
  const resolvedTheme: ResolvedTheme =
    rawPref === 'dark' ? 'dark' : rawPref === 'system' ? (rawSys === '1' ? 'dark' : 'light') : 'light';

  return {
    preference: rawPref,
    resolvedTheme,
    setTheme: setThemePreference,
  };
}
