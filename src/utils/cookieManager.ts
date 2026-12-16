export const COOKIE_CONSENT_NAME = 'maom_cookie_consent';
export const COOKIE_VISIT_COUNT_NAME = 'maom_visit_count';
export const COOKIE_LAST_PATH_NAME = 'maom_last_path';
export const COOKIE_PWA_DISMISSED_NAME = 'maom_pwa_dismissed';
export const COOKIE_CONSENT_STORAGE_KEY = 'maom_cookie_consent_v1';

export interface CookieConsentState {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  decidedAt: string;
  version: 1;
}

export interface CookieDocAdapter {
  getCookieString: () => string;
  setCookieString: (raw: string) => void;
  isHttps?: boolean;
}

function getBrowserDocAdapter(explicit?: CookieDocAdapter | null): CookieDocAdapter | null {
  if (explicit) return explicit;
  if (typeof document === 'undefined' || typeof window === 'undefined') return null;
  return {
    getCookieString: () => document.cookie || '',
    setCookieString: (raw: string) => {
      document.cookie = raw;
    },
    isHttps: window.location?.protocol === 'https:',
  };
}

function getSafeStorage(explicit?: Storage | null): Storage | null {
  if (explicit !== undefined) return explicit;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function setCookie(
  name: string,
  value: string,
  maxAgeDays = 180,
  doc?: CookieDocAdapter | null
): void {
  const adapter = getBrowserDocAdapter(doc);
  if (!adapter) return;
  const maxAgeSeconds = Math.max(0, Math.round(maxAgeDays * 86400));
  const secureFlag = adapter.isHttps ? '; Secure' : '';
  adapter.setCookieString(
    `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Max-Age=${maxAgeSeconds}; Path=/; SameSite=Lax${secureFlag}`
  );
}

export function getCookie(name: string, doc?: CookieDocAdapter | null): string | null {
  const adapter = getBrowserDocAdapter(doc);
  if (!adapter) return null;
  const raw = adapter.getCookieString();
  if (!raw) return null;

  const target = `${encodeURIComponent(name)}=`;
  const parts = raw.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(target)) {
      try {
        return decodeURIComponent(trimmed.slice(target.length));
      } catch {
        return trimmed.slice(target.length);
      }
    }
  }
  return null;
}

export function deleteCookie(name: string, doc?: CookieDocAdapter | null): void {
  const adapter = getBrowserDocAdapter(doc);
  if (!adapter) return;
  const secureFlag = adapter.isHttps ? '; Secure' : '';
  adapter.setCookieString(
    `${encodeURIComponent(name)}=; Max-Age=0; Path=/; SameSite=Lax${secureFlag}`
  );
}

export function parseConsentJson(raw: string | null): CookieConsentState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.preferences !== 'boolean' || typeof parsed.analytics !== 'boolean') {
      return null;
    }
    return {
      essential: true,
      preferences: parsed.preferences,
      analytics: parsed.analytics,
      decidedAt: typeof parsed.decidedAt === 'string' ? parsed.decidedAt : new Date().toISOString(),
      version: 1,
    };
  } catch {
    return null;
  }
}

export function loadCookieConsent(
  doc?: CookieDocAdapter | null,
  storage?: Storage | null
): CookieConsentState | null {
  const fromCookie = parseConsentJson(getCookie(COOKIE_CONSENT_NAME, doc));
  if (fromCookie) return fromCookie;

  const store = getSafeStorage(storage);
  if (!store) return null;
  try {
    return parseConsentJson(store.getItem(COOKIE_CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function clearOptionalCookies(doc?: CookieDocAdapter | null): void {
  deleteCookie(COOKIE_VISIT_COUNT_NAME, doc);
  deleteCookie(COOKIE_LAST_PATH_NAME, doc);
}

export function saveCookieConsent(
  consent: { preferences: boolean; analytics: boolean },
  doc?: CookieDocAdapter | null,
  storage?: Storage | null
): CookieConsentState {
  const fullState: CookieConsentState = {
    essential: true,
    preferences: consent.preferences,
    analytics: consent.analytics,
    decidedAt: new Date().toISOString(),
    version: 1,
  };
  const serialized = JSON.stringify(fullState);
  setCookie(COOKIE_CONSENT_NAME, serialized, 180, doc);

  const store = getSafeStorage(storage);
  if (store) {
    try {
      store.setItem(COOKIE_CONSENT_STORAGE_KEY, serialized);
    } catch {
      // ignore quota errors
    }
  }

  if (!fullState.analytics) {
    clearOptionalCookies(doc);
  }

  return fullState;
}

export function recordPageVisitCookie(
  pathname: string,
  doc?: CookieDocAdapter | null,
  storage?: Storage | null
): void {
  const consent = loadCookieConsent(doc, storage);
  if (!consent?.analytics) return;

  const prevCountRaw = getCookie(COOKIE_VISIT_COUNT_NAME, doc);
  const prevCount = prevCountRaw ? Number.parseInt(prevCountRaw, 10) : 0;
  const nextCount = Number.isFinite(prevCount) && prevCount >= 0 ? prevCount + 1 : 1;

  setCookie(COOKIE_VISIT_COUNT_NAME, String(nextCount), 90, doc);
  setCookie(COOKIE_LAST_PATH_NAME, pathname.slice(0, 120) || '/', 30, doc);
}

export function markInstallPromptDismissed(doc?: CookieDocAdapter | null): void {
  setCookie(COOKIE_PWA_DISMISSED_NAME, '1', 14, doc);
}

export function isInstallPromptDismissed(doc?: CookieDocAdapter | null): boolean {
  return getCookie(COOKIE_PWA_DISMISSED_NAME, doc) === '1';
}
