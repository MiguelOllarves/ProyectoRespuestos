import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Cookie,
  Download,
  FileText,
  RefreshCw,
  Shield,
  Smartphone,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import {
  isInstallPromptDismissed,
  loadCookieConsent,
  markInstallPromptDismissed,
  saveCookieConsent,
  type CookieConsentState,
} from '../utils/cookieManager';
import {
  applyPendingSwUpdate,
  clearAllAppCaches,
  isIosSafari,
  isRunningAsStandaloneApp,
  registerPwaServiceWorker,
  type BeforeInstallPromptEvent,
  type SystemModalTab,
} from '../utils/pwaManager';

interface AppSystemChromeProps {
  routeView: 'catalog' | 'prospector' | 'canales' | 'preview' | 'demo';
}

export function AppSystemChrome({ routeView }: AppSystemChromeProps) {
  const [consent, setConsent] = useState<CookieConsentState | null>(() => loadCookieConsent());
  const [prefToggle, setPrefToggle] = useState<boolean>(() => loadCookieConsent()?.preferences ?? true);
  const [analyticsToggle, setAnalyticsToggle] = useState<boolean>(
    () => loadCookieConsent()?.analytics ?? true
  );

  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof window !== 'undefined' && 'navigator' in window ? !window.navigator.onLine : false
  );
  const [isStandalone, setIsStandalone] = useState<boolean>(() => isRunningAsStandaloneApp());
  const [iosSafari] = useState<boolean>(() => isIosSafari());
  const [installDismissed, setInstallDismissed] = useState<boolean>(() =>
    isInstallPromptDismissed()
  );
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const [updateAvailable, setUpdateAvailable] = useState(false);
  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SystemModalTab>('cookies');
  const [cacheMessage, setCacheMessage] = useState<string | null>(null);
  const [isClearingCache, setIsClearingCache] = useState(false);

  useEffect(() => {
    void registerPwaServiceWorker((reg) => {
      swRegRef.current = reg;
      setUpdateAvailable(true);
    }).then((reg) => {
      if (reg) swRegRef.current = reg;
    });
  }, []);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    const onOpenModal = (e: Event) => {
      const custom = e as CustomEvent<SystemModalTab>;
      const tab = custom.detail ?? 'cookies';
      setActiveTab(tab);
      setModalOpen(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('maom:open-system-modal', onOpenModal);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('maom:open-system-modal', onOpenModal);
    };
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const handleSaveConsent = (preferences: boolean, analytics: boolean) => {
    const saved = saveCookieConsent({ preferences, analytics });
    setConsent(saved);
    setPrefToggle(saved.preferences);
    setAnalyticsToggle(saved.analytics);
    setCacheMessage('Preferencias guardadas correctamente.');
    window.setTimeout(() => setCacheMessage(null), 2600);
  };

  const handleTriggerInstall = async () => {
    if (!deferredPrompt) {
      setActiveTab('pwa');
      setModalOpen(true);
      return;
    }
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsStandalone(true);
        setDeferredPrompt(null);
      } else {
        markInstallPromptDismissed();
        setInstallDismissed(true);
      }
    } catch {
      setActiveTab('pwa');
      setModalOpen(true);
    }
  };

  const handleClearCaches = async () => {
    setIsClearingCache(true);
    try {
      const removed = await clearAllAppCaches();
      setCacheMessage(
        removed > 0
          ? `Se limpiaron ${removed} almacenamientos en caché. Recarga para descargar lo más reciente.`
          : 'Caché limpia en este dispositivo.'
      );
    } finally {
      setIsClearingCache(false);
    }
  };

  const isAgencyRoute =
    routeView === 'catalog' || routeView === 'prospector' || routeView === 'canales';

  const showInstallBanner =
    isAgencyRoute &&
    consent !== null &&
    !isStandalone &&
    !installDismissed &&
    (Boolean(deferredPrompt) || iosSafari);

  return (
    <>
      {/* Offline Indicator */}
      {isOffline && (
        <div
          role="status"
          className="fixed top-2 left-1/2 z-80 flex -translate-x-1/2 items-center gap-2 rounded-full border border-amber-300 bg-amber-50/95 px-3.5 py-1.5 text-[11px] font-extrabold text-amber-900 shadow-lg backdrop-blur-md dark:border-amber-400/40 dark:bg-[#1E1608]/95 dark:text-amber-200"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" />
          <span>Sin conexión · Usando páginas guardadas en caché</span>
        </div>
      )}

      {/* New App Version Toast */}
      {updateAvailable && (
        <div
          role="status"
          className="fixed top-14 right-4 z-80 flex items-center gap-2.5 rounded-2xl border border-sky-300 bg-white/95 px-4 py-2.5 text-xs font-bold text-slate-900 shadow-xl backdrop-blur-md dark:border-sky-400/40 dark:bg-[#141820]/95 dark:text-white"
        >
          <RefreshCw className="h-4 w-4 text-sky-600 dark:text-sky-400" />
          <span>Nueva versión disponible</span>
          <button
            type="button"
            onClick={() => applyPendingSwUpdate(swRegRef.current)}
            className="cursor-pointer rounded-xl bg-sky-600 px-3 py-1 text-[11px] font-black text-white hover:bg-sky-500"
          >
            Actualizar
          </button>
        </div>
      )}

      {/* Cookie Consent Banner (bottom centered, clears mobile bottom nav bars) */}
      {consent === null && (
        <aside
          aria-label="Aviso de cookies y almacenamiento"
          className="fixed bottom-20 left-1/2 z-75 w-[min(94vw,35rem)] -translate-x-1/2 rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-2xl backdrop-blur-md pb-safe sm:p-5 lg:bottom-4 dark:border-white/15 dark:bg-[#141820]/95"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
              <Cookie className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-xs font-black text-slate-900 sm:text-sm dark:text-white">
                Cookies y caché para carga instantánea
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600 sm:text-xs dark:text-slate-300">
                Usamos cookies esenciales y caché local para recordar tu tema, guardar demos sin conexión y mejorar tu experiencia.
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveConsent(true, true)}
                  className="cursor-pointer rounded-xl bg-[#0284C7] px-3.5 py-2 text-xs font-extrabold text-white transition-colors hover:bg-[#0369A1]"
                >
                  Aceptar todas
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveConsent(false, false)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
                >
                  Solo esenciales
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('cookies');
                    setModalOpen(true);
                  }}
                  className="cursor-pointer px-2 py-2 text-xs font-bold text-sky-700 underline hover:text-sky-600 dark:text-sky-300"
                >
                  Configurar
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* PWA Install Bar (only on agency routes and after cookie decision) */}
      {showInstallBanner && (
        <aside
          aria-label="Instalar aplicación móvil"
          className="fixed bottom-20 left-1/2 z-70 w-[min(94vw,26rem)] -translate-x-1/2 rounded-2xl border border-sky-300 bg-white/95 px-4 py-3 shadow-2xl backdrop-blur-md lg:bottom-4 dark:border-sky-400/35 dark:bg-[#141820]/95"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src="/icons/icon-192.png"
                alt="Demos Para Ti"
                className="h-9 w-9 shrink-0 rounded-xl shadow-xs"
              />
              <div className="min-w-0">
                <p className="truncate font-display text-xs font-black text-slate-900 dark:text-white">
                  Instala Demos Para Ti en tu teléfono
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {deferredPrompt
                    ? 'Acceso directo rápido y soporte sin conexión'
                    : 'Toca Compartir → "Agregar a inicio" en Safari'}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleTriggerInstall()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#0284C7] px-3 py-1.5 text-[11px] font-black text-white hover:bg-[#0369A1]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{deferredPrompt ? 'Instalar' : 'Ver guía'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  markInstallPromptDismissed();
                  setInstallDismissed(true);
                }}
                aria-label="Cerrar aviso de instalación"
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Unified System Modal: App PWA, Cookies/Cache, Privacy, Terms */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="system-chrome-modal-title"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6 dark:border-white/15 dark:bg-[#141820]"
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Cerrar"
              className="absolute top-4 right-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-white/15 dark:bg-white/10 dark:text-slate-300"
            >
              <X className="h-4 w-4" />
            </button>

            <h2
              id="system-chrome-modal-title"
              className="pr-8 font-display text-lg font-black text-slate-900 sm:text-xl dark:text-white"
            >
              Centro de App, Cookies y Privacidad
            </h2>

            {/* Modal Tabs */}
            <div className="mt-4 flex flex-wrap gap-1.5 border-b border-slate-200 pb-3 dark:border-white/10">
              {(
                [
                  { id: 'cookies', label: 'Cookies y Caché', icon: Cookie },
                  { id: 'pwa', label: 'Instalar App', icon: Smartphone },
                  { id: 'privacy', label: 'Privacidad', icon: Shield },
                  { id: 'terms', label: 'Términos', icon: FileText },
                ] as const
              ).map((tab) => {
                const IconComp = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      active
                        ? 'bg-[#0284C7] text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300'
                    }`}
                  >
                    <IconComp className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Cookies & Cache */}
            {activeTab === 'cookies' && (
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#0E1219]">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      Cookies esenciales y sesión local
                    </p>
                    <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                      Necesarias para guardar tu carrito/caja armada, caché offline y preferencias de seguridad.
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-black text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                    Siempre activas
                  </span>
                </div>

                <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-[#181D27]">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      Preferencias de interfaz
                    </p>
                    <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                      Recuerda tu modo Claro/Oscuro, ciudad de búsqueda y vistas guardadas.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefToggle}
                    onChange={(e) => setPrefToggle(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#0284C7]"
                  />
                </label>

                <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-[#181D27]">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      Analítica de vistas de demos
                    </p>
                    <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                      Registra visitas básicas para optimizar velocidad de carga y avisos del catálogo.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={analyticsToggle}
                    onChange={(e) => setAnalyticsToggle(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#0284C7]"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    disabled={isClearingCache}
                    onClick={() => void handleClearCaches()}
                    className={`inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-300 ${
                      isClearingCache ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-rose-100'
                    }`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{isClearingCache ? 'Limpiando...' : 'Limpiar caché de la app'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSaveConsent(prefToggle, analyticsToggle)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-black text-white hover:bg-[#0369A1]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Guardar preferencias</span>
                  </button>
                </div>

                {cacheMessage && (
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    {cacheMessage}
                  </p>
                )}
              </div>
            )}

            {/* Tab 2: Install App (PWA) */}
            {activeTab === 'pwa' && (
              <div className="mt-4 space-y-4 text-xs">
                {isStandalone ? (
                  <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200">
                    <p className="font-display text-sm font-black">
                      ✅ ¡Ya estás usando la App instalada!
                    </p>
                    <p className="mt-1">
                      DEMOS PARA TI se está ejecutando en modo aplicación independiente con caché offline activa.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#0E1219]">
                      <p className="font-display text-sm font-black text-slate-900 dark:text-white">
                        Instálala en tu teléfono o PC en 5 segundos
                      </p>
                      <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                        Se guarda en tu pantalla de inicio como app nativa, abre a pantalla completa sin barras del navegador y carga al instante gracias al Service Worker.
                      </p>

                      {deferredPrompt && (
                        <button
                          type="button"
                          onClick={() => void handleTriggerInstall()}
                          className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-black text-white shadow-md hover:bg-[#0369A1]"
                        >
                          <Download className="h-4 w-4" />
                          <span>Instalar App ahora</span>
                        </button>
                      )}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-slate-200 p-3.5 dark:border-white/10">
                        <p className="font-black text-slate-900 dark:text-white">
                          🤖 Android (Chrome / Edge)
                        </p>
                        <p className="mt-1 text-slate-600 dark:text-slate-300">
                          Toca el menú <strong>⋮</strong> arriba a la derecha y elige{' '}
                          <strong>“Instalar aplicación”</strong> o <strong>“Agregar a pantalla principal”</strong>.
                        </p>
                      </div>
                      <div className="rounded-2xl border border-slate-200 p-3.5 dark:border-white/10">
                        <p className="font-black text-slate-900 dark:text-white">
                          🍎 iPhone / iPad (Safari)
                        </p>
                        <p className="mt-1 text-slate-600 dark:text-slate-300">
                          Toca el botón <strong>Compartir (cuadro con flecha ↑)</strong> abajo y selecciona{' '}
                          <strong>“Agregar a inicio”</strong>.
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Tab 3: Privacy */}
            {activeTab === 'privacy' && (
              <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <p className="font-bold text-slate-900 dark:text-white">
                  Política de Privacidad y Uso de Datos
                </p>
                <p>
                  • Los formularios de cotización y armado de pedidos de cada sitio demo no almacenan contraseñas ni datos bancarios en este servidor: redactan un mensaje directo hacia el WhatsApp del comercio correspondiente.
                </p>
                <p>
                  • Usamos cookies de primera parte (<code className="rounded bg-slate-100 px-1 dark:bg-white/10">maom_cookie_consent</code>) y <code className="rounded bg-slate-100 px-1 dark:bg-white/10">localStorage</code> únicamente para recordar preferencias visuales, pedidos armados en vivo y caché offline.
                </p>
                <p>
                  • En vistas previas comerciales (<code className="rounded bg-slate-100 px-1 dark:bg-white/10">/preview/*</code>) se registra un conteo anónimo agregado de apertura para medir interés sin capturar datos personales sensibles del visitante.
                </p>
              </div>
            )}

            {/* Tab 4: Terms */}
            {activeTab === 'terms' && (
              <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <p className="font-bold text-slate-900 dark:text-white">
                  Términos de Uso y Servicio
                </p>
                <p>
                  • Las vistas previas mostradas en <strong>DEMOS PARA TI</strong> son prototipos funcionales creados para demostrar diseño móvil, catálogo y conexión directa a WhatsApp para negocios locales.
                </p>
                <p>
                  • La activación definitiva con fotos reales, personalizaciones o dominio propio (<code className="rounded bg-slate-100 px-1 dark:bg-white/10">.com</code> / <code className="rounded bg-slate-100 px-1 dark:bg-white/10">.com.ve</code>) se coordina directamente por WhatsApp bajo modalidad 50% inicial y 50% contra entrega.
                </p>
                <p>
                  • Puedes limpiar la caché offline y revocar cookies opcionales en cualquier momento desde la pestaña <strong>Cookies y Caché</strong>.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
