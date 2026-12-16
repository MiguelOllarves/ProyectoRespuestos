export type SystemModalTab = 'cookies' | 'pwa' | 'privacy' | 'terms';

export function openAppSystemModal(tab: SystemModalTab = 'cookies'): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<SystemModalTab>('maom:open-system-modal', { detail: tab }));
}

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt: () => Promise<void>;
}

export function isRunningAsStandaloneApp(): boolean {
  if (typeof window === 'undefined') return false;
  const displayModeStandalone =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  const navWithStandalone = window.navigator as Navigator & { standalone?: boolean };
  return Boolean(displayModeStandalone || navWithStandalone.standalone === true);
}

export function isIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  const isIosDevice = /iPhone|iPad|iPod/i.test(ua);
  const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  return isIosDevice && isSafari;
}

export async function registerPwaServiceWorker(
  onUpdateAvailable?: (registration: ServiceWorkerRegistration) => void
): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in window.navigator)) {
    return null;
  }
  // Register only in production or localhost HTTPS/HTTP
  const isLocal =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (window.location.protocol !== 'https:' && !isLocal) {
    return null;
  }

  try {
    const registration = await window.navigator.serviceWorker.register('/sw.js', { scope: '/' });

    if (registration.waiting && window.navigator.serviceWorker.controller) {
      onUpdateAvailable?.(registration);
    }

    registration.addEventListener('updatefound', () => {
      const installing = registration.installing;
      if (!installing) return;
      installing.addEventListener('statechange', () => {
        if (
          installing.state === 'installed' &&
          window.navigator.serviceWorker.controller
        ) {
          onUpdateAvailable?.(registration);
        }
      });
    });

    return registration;
  } catch {
    return null;
  }
}

export function applyPendingSwUpdate(registration: ServiceWorkerRegistration | null): void {
  if (!registration || typeof window === 'undefined' || !('serviceWorker' in window.navigator)) {
    window.location.reload();
    return;
  }

  if (registration.waiting) {
    let reloaded = false;
    window.navigator.serviceWorker.addEventListener(
      'controllerchange',
      () => {
        if (reloaded) return;
        reloaded = true;
        window.location.reload();
      },
      { once: true }
    );
    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    return;
  }

  window.location.reload();
}

export async function clearAllAppCaches(): Promise<number> {
  if (typeof window === 'undefined') return 0;

  try {
    if ('serviceWorker' in window.navigator && window.navigator.serviceWorker.controller) {
      window.navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_ALL_CACHES' });
    }
  } catch {
    // ignore postMessage errors
  }

  if (!('caches' in window)) return 0;
  try {
    const keys = await window.caches.keys();
    await Promise.all(keys.map((k) => window.caches.delete(k)));
    return keys.length;
  } catch {
    return 0;
  }
}
