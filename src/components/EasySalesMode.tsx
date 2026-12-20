import { useMemo, useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  ExternalLink,
  Flame,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  SOCIAL_SOURCE_META,
  appendOwnerParam,
  buildFollowUpPitch,
  buildWhatsAppDirectHref,
  formatDueLabelEs,
  formatRelativeTimeEs,
  getDailySalesProgress,
  sortCrmLeadsByUrgency,
  type CrmChannel,
  type CrmLeadRecord,
  type WhatsAppLaunchMode,
} from '../utils/crmStore';
import { buildMobileSyncUrl } from '../utils/crmCloudSync';
import type { ParsedProspect } from '../utils/googleMapsParser';
import {
  NICHE_TEMPLATES,
  buildPreviewUrl,
  buildShortPreviewUrl,
  normalizeVenezuelanPhone,
  saveLocalPreviewCache,
  slugifyBusinessName,
  type PreviewNiche,
} from '../utils/previewBuilder';
import { GlobalMassiveFinder } from './GlobalMassiveFinder';
import { WhatsAppIcon } from './Icons';
import { ProspectorCrmBoard } from './ProspectorCrmBoard';
import { SalesScriptsPanel } from './SalesScriptsPanel';
import { SocialShareKit } from './SocialShareKit';
import { VenezuelaLocationPicker } from './VenezuelaLocationPicker';

interface EasySalesModeProps {
  origin: string;
  niche: PreviewNiche;
  onSelectNiche: (niche: PreviewNiche) => void;
  radarZone: string;
  onChangeZone: (zone: string) => void;
  rawText: string;
  onChangeRawText: (text: string) => void;
  pastedLeads: ParsedProspect[];
  scannedLeads: ParsedProspect[];
  onChangeScannedLeads: (next: ParsedProspect[]) => void;
  contactedMap: Record<string, boolean>;
  onMarkContacted: (id: string, value: boolean) => void;
  resolveEffectiveLead: (lead: ParsedProspect) => ParsedProspect;
  getPreviewLink: (lead: ParsedProspect, extraPublished?: Record<string, string>) => string;
  publishLeadsBatch: (leads: ParsedProspect[]) => Promise<Record<string, string>>;
  publishedSlugs: Record<string, string>;
  getPublishKey: (lead: ParsedProspect, slugOverride?: string) => string;
  getEffectiveSlug: (lead: ParsedProspect) => string;
  customPhones?: Record<string, string>;
  onUpdateCustomPhone?: (id: string, rawPhone: string) => void;
  storageStatus: 'checking' | 'ready' | 'unconfigured';
  waMode: WhatsAppLaunchMode;
  priceUsd: number;
  activeSeller: { label: string; display: string; whatsapp: string };
  todaySendsCount: number;
  dailySafeLimit: number;
  onRecordSend: () => void;
  crmLeads: CrmLeadRecord[];
  dueTodayCount: number;
  workspaceKey: string;
  cloudSyncStatus: 'idle' | 'syncing' | 'synced' | 'offline';
  isSyncingStats: boolean;
  lastStatsSyncAt?: string;
  onRefreshStats: () => void;
  onSaveProspectToCrm: (lead: ParsedProspect, channel: CrmChannel, previewUrl?: string) => void;
  onUpdateCrmLead: (id: string, patch: Partial<CrmLeadRecord>) => void;
  onAdvanceCrmFollowUp: (id: string) => void;
  onDeleteCrmLead: (id: string) => void;
  onClearCrm: () => void;
  onImportCrmLeads: (imported: CrmLeadRecord[]) => void;
}

const EASY_NICHES: Array<{
  id: PreviewNiche;
  emoji: string;
  label: string;
  mapsQuery: string;
}> = [
  { id: 'salud', emoji: '🦷', label: 'Odontología', mapsQuery: 'clinica odontologica' },
  { id: 'automotriz', emoji: '🚗', label: 'Repuestos / Taller', mapsQuery: 'repuestos automotrices' },
  { id: 'barberia', emoji: '💈', label: 'Barbería', mapsQuery: 'barberia' },
  { id: 'salon', emoji: '💅', label: 'Salón / Uñas', mapsQuery: 'salon de belleza' },
  { id: 'tecnico', emoji: '❄️', label: 'Aire / Técnico', mapsQuery: 'refrigeracion aire acondicionado' },
  { id: 'gastronomia', emoji: '🍔', label: 'Comida / Café', mapsQuery: 'hamburguesas restaurante' },
  { id: 'pasteleria', emoji: '🎂', label: 'Pastelería / Tortas', mapsQuery: 'pasteleria tortas postres' },
  { id: 'reposteria', emoji: '🍪', label: 'Galletas / Postres', mapsQuery: 'reposteria galletas cookies' },
  { id: 'fundacion', emoji: '💚', label: 'Fundaciones / ONG', mapsQuery: 'fundacion ong ayuda social' },
  { id: 'futbol', emoji: '⚽', label: 'Fútbol / Academia', mapsQuery: 'academia de futbol escuela club' },
];

export function EasySalesMode({
  origin,
  niche,
  onSelectNiche,
  radarZone,
  onChangeZone,
  rawText,
  onChangeRawText,
  pastedLeads,
  scannedLeads,
  onChangeScannedLeads,
  contactedMap,
  onMarkContacted,
  resolveEffectiveLead,
  getPreviewLink,
  publishLeadsBatch,
  publishedSlugs,
  getPublishKey,
  getEffectiveSlug,
  customPhones,
  onUpdateCustomPhone,
  storageStatus,
  waMode,
  priceUsd,
  activeSeller,
  todaySendsCount,
  dailySafeLimit,
  onRecordSend,
  crmLeads,
  dueTodayCount,
  workspaceKey,
  cloudSyncStatus,
  isSyncingStats,
  lastStatsSyncAt,
  onRefreshStats,
  onSaveProspectToCrm,
  onUpdateCrmLead,
  onAdvanceCrmFollowUp,
  onDeleteCrmLead,
  onClearCrm,
  onImportCrmLeads,
}: EasySalesModeProps) {
  const [easyTab, setEasyTab] = useState<'express' | 'maps' | 'collect'>('maps');
  const [crmSubMode, setCrmSubMode] = useState<'followup' | 'crm'>('followup');

  // Express 10s Page Creator State
  const [expressName, setExpressName] = useState('');
  const [expressPhone, setExpressPhone] = useState('');
  const [expressSocial, setExpressSocial] = useState('');
  const [expressZone, setExpressZone] = useState(radarZone || 'Caracas');
  const [expressResult, setExpressResult] = useState<{
    name: string;
    previewUrl: string;
    whatsappNumber: string;
    instagramHandle?: string;
    tiktokHandle?: string;
    facebookHandle?: string;
    facebookUrl?: string;
    telegramHandle?: string;
    zone: string;
    lead: ParsedProspect;
  } | null>(null);
  const [isCreatingExpress, setIsCreatingExpress] = useState(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [nowSnapshot] = useState(() => Date.now());
  const effectiveNow = lastStatsSyncAt
    ? Math.max(nowSnapshot, Date.parse(lastStatsSyncAt) || 0)
    : nowSnapshot;

  const progress = useMemo(
    () => getDailySalesProgress(crmLeads, priceUsd, effectiveNow),
    [crmLeads, effectiveNow, priceUsd]
  );

  const hottestLead = useMemo(() => {
    const active = crmLeads.filter(
      (l) => l.stage !== 'cerrado' && l.stage !== 'descartado' && (l.views > 0 || l.ctaClicks > 0)
    );
    if (active.length === 0) return null;
    return sortCrmLeadsByUrgency(active, effectiveNow)[0] ?? null;
  }, [crmLeads, effectiveNow]);

  const mobileSyncUrl = buildMobileSyncUrl(origin, workspaceKey);
  const mobileSyncViaWa = buildWhatsAppDirectHref(
    activeSeller.whatsapp,
    `Mi panel de ventas sincronizado (PC + Teléfono):\n👉 ${mobileSyncUrl}`,
    waMode
  );

  const dailyGoalTarget = Math.max(150, priceUsd);
  const goalPct = Math.min(100, Math.round((progress.closedTodayUsd / dailyGoalTarget) * 100));
  const selectedNicheMeta = EASY_NICHES.find((item) => item.id === niche) ?? EASY_NICHES[0];

  const handleCopyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const handleCreateExpressPage = async () => {
    const cleanName = expressName.trim();
    if (cleanName.length < 2) return;

    const rawPhone = expressPhone.trim();
    const normPhone = normalizeVenezuelanPhone(rawPhone);
    const hasPhoneDigits = rawPhone.replace(/\D/g, '').length >= 7;
    const displayPhone = hasPhoneDigits ? normPhone.display : '0412-0000000';
    const waNumber = hasPhoneDigits && normPhone.whatsapp.length >= 10 ? normPhone.whatsapp : '';

    const socialRaw = expressSocial.trim();
    const cleanHandle = socialRaw
      .replace(/^https?:\/\/(?:www\.|m\.)?(?:instagram\.com|tiktok\.com|facebook\.com|t\.me)\//i, '')
      .replace(/^@+/, '')
      .split(/[/?#]/)[0]
      .trim();

    let igHandle: string | undefined;
    let ttHandle: string | undefined;
    let fbHandle: string | undefined;
    let fbUrl: string | undefined;
    let tgHandle: string | undefined;
    let initialChannel: CrmChannel = waNumber ? 'whatsapp' : 'instagram';

    if (socialRaw.toLowerCase().includes('tiktok.com')) {
      ttHandle = cleanHandle || undefined;
      if (!waNumber) initialChannel = 'tiktok';
    } else if (socialRaw.toLowerCase().includes('facebook.com') || socialRaw.toLowerCase().includes('fb.com')) {
      fbUrl = socialRaw.startsWith('http') ? socialRaw : `https://facebook.com/${cleanHandle}`;
      fbHandle = cleanHandle || undefined;
      if (!waNumber) initialChannel = 'facebook';
    } else if (socialRaw.toLowerCase().includes('t.me')) {
      tgHandle = cleanHandle || undefined;
      if (!waNumber) initialChannel = 'telegram';
    } else if (cleanHandle) {
      igHandle = cleanHandle;
    }

    setIsCreatingExpress(true);
    try {
      const slug = slugifyBusinessName(cleanName);
      const zoneClean = expressZone.trim() || 'Caracas';
      const defaultHours = NICHE_TEMPLATES[niche].defaultHours;

      const syntheticLead: ParsedProspect = {
        id: `express-${slug}-${waNumber || cleanHandle || 'direct'}`,
        slug,
        normalizedName: cleanName.toLowerCase(),
        name: cleanName,
        rating: '4.9',
        reviewsCount: '18',
        address: zoneClean,
        hours: defaultHours,
        phoneDisplay: displayPhone,
        phoneTel: hasPhoneDigits ? normPhone.tel : '',
        whatsappNumber: waNumber,
        hasMobileWhatsApp: Boolean(waNumber),
        hasWebsite: false,
        instagramHandle: igHandle,
        tiktokHandle: ttHandle,
        facebookHandle: fbHandle,
        facebookUrl: fbUrl,
        telegramHandle: tgHandle,
        source: initialChannel === 'whatsapp' ? 'maps' : (initialChannel as ParsedProspect['source']),
        rawBlock: cleanName,
      };

      saveLocalPreviewCache(slug, {
        n: cleanName,
        t: displayPhone,
        d: zoneClean,
        r: '4.9',
        c: '18',
        h: defaultHours,
        nicho: niche,
        s: activeSeller.whatsapp,
      });

      let finalUrl = buildPreviewUrl(origin, {
        n: cleanName,
        t: displayPhone,
        d: zoneClean,
        r: '4.9',
        c: '18',
        h: defaultHours,
        nicho: niche,
        s: activeSeller.whatsapp,
      });

      if (storageStatus === 'ready') {
        const res = await publishLeadsBatch([syntheticLead]);
        const pubKey = `${syntheticLead.id}:${niche}:${slug}:${activeSeller.whatsapp}:${syntheticLead.whatsappNumber || syntheticLead.phoneDisplay}`;
        finalUrl = res[pubKey] ?? buildShortPreviewUrl(origin, slug);
      }

      onSaveProspectToCrm(syntheticLead, initialChannel, finalUrl);
      setExpressResult({
        name: cleanName,
        previewUrl: finalUrl,
        whatsappNumber: waNumber,
        instagramHandle: igHandle,
        tiktokHandle: ttHandle,
        facebookHandle: fbHandle,
        facebookUrl: fbUrl,
        telegramHandle: tgHandle,
        zone: zoneClean,
        lead: syntheticLead,
      });
    } finally {
      setIsCreatingExpress(false);
    }
  };

  const canSubmitExpress = expressName.trim().length >= 2;

  return (
    <div className="space-y-6">
      {/* Daily Goal + Cloud Sync Bar */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-black text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>TU META DE HOY: ${dailyGoalTarget} USD</span>
              </span>

              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:border-white/15 dark:bg-white/5 dark:text-slate-300">
                <Cloud className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                <span>
                  {cloudSyncStatus === 'syncing'
                    ? 'Guardando en la nube...'
                    : cloudSyncStatus === 'synced'
                      ? `Guardado en la nube (${workspaceKey})`
                      : 'Guardado local'}
                </span>
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <p className="font-display text-3xl font-black text-slate-900 dark:text-white">
                ${progress.closedTodayUsd}{' '}
                <span className="text-base font-bold text-slate-500 dark:text-slate-400">
                  / ${dailyGoalTarget} hoy
                </span>
              </p>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                · Mensajes hoy: <strong>{todaySendsCount}</strong> / {dailySafeLimit} · En tu lista:{' '}
                <strong>{crmLeads.length}</strong> negocios
              </span>
            </div>

            <div className="mt-2.5 h-2.5 w-full max-w-xl overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-linear-to-r from-emerald-500 to-sky-500 transition-all duration-500"
                style={{ width: `${Math.max(4, goalPct)}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={mobileSyncViaWa}
              target={waMode === 'desktop' ? undefined : '_blank'}
              rel={waMode === 'desktop' ? undefined : 'noopener noreferrer'}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-300 bg-sky-50 px-3.5 py-2.5 text-xs font-extrabold text-sky-800 transition-colors hover:bg-sky-100 dark:border-sky-500/35 dark:bg-sky-500/15 dark:text-sky-200 dark:hover:bg-sky-500/25"
            >
              <Smartphone className="h-4 w-4 shrink-0" />
              <span>Abrir en mi teléfono</span>
            </a>

            <button
              type="button"
              onClick={() => void handleCopyValue('sync-link', mobileSyncUrl)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-[#1C222D] dark:text-white"
            >
              {copiedId === 'sync-link' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-300">¡Link copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar link sync</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Hot Live Alert Banner */}
      {hottestLead && (
        <section className="rounded-3xl border-2 border-amber-400 bg-linear-to-r from-amber-50 via-rose-50 to-white p-5 shadow-md dark:border-amber-500/60 dark:from-amber-950/30 dark:via-rose-950/25 dark:to-[#141820]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-[11px] font-black text-white">
                <Flame className="h-3.5 w-3.5" />
                <span>¡CLIENTE VIENDO TU PÁGINA EN VIVO!</span>
              </span>
              <h2 className="mt-2 font-display text-xl font-black text-slate-900 dark:text-white">
                {hottestLead.name} — {formatDueLabelEs(hottestLead, effectiveNow)}
              </h2>
              <p className="mt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Abrió su muestra {hottestLead.views} {hottestLead.views === 1 ? 'vez' : 'veces'}
                {hottestLead.lastViewedAt
                  ? ` (${formatRelativeTimeEs(hottestLead.lastViewedAt, effectiveNow)})`
                  : ''}
                {hottestLead.lastSource
                  ? ` · desde ${SOCIAL_SOURCE_META[hottestLead.lastSource]?.emoji ?? ''} ${SOCIAL_SOURCE_META[hottestLead.lastSource]?.label ?? hottestLead.lastSource}`
                  : ''}
                . ¡Escríbele ahorita mientras la tiene abierta!
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hottestLead.whatsappNumber ? (
                <a
                  href={buildWhatsAppDirectHref(
                    hottestLead.whatsappNumber,
                    buildFollowUpPitch({
                      lead: hottestLead,
                      kind: 'auto',
                      priceLabel: `$${hottestLead.dealUsd ?? priceUsd} USD`,
                    }),
                    waMode
                  )}
                  target={waMode === 'desktop' ? undefined : '_blank'}
                  rel={waMode === 'desktop' ? undefined : 'noopener noreferrer'}
                  onClick={() => {
                    onAdvanceCrmFollowUp(hottestLead.id);
                    onRecordSend();
                  }}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#25D366] px-5 py-3.5 font-display text-sm font-black text-white shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-[#1ebe5b]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>Responder ahora por WhatsApp</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEasyTab('collect');
                    setCrmSubMode('followup');
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-rose-600 px-5 py-3.5 font-display text-sm font-black text-white shadow-lg"
                >
                  <Flame className="h-4 w-4" />
                  <span>Ver cliente caliente</span>
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 3 Big Intuitive Tabs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setEasyTab('express')}
          className={`flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition-all ${
            easyTab === 'express'
              ? 'border-[#EB0A1E] bg-[#EB0A1E] text-white shadow-lg shadow-[#EB0A1E]/25'
              : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 dark:border-white/10 dark:bg-[#141820] dark:text-white'
          }`}
        >
          <span className="font-display text-base font-black">⚡ Crear 1 Página (10 seg)</span>
          <span
            className={`mt-1 text-xs ${
              easyTab === 'express' ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Para cualquier negocio que veas en Instagram o en la calle
          </span>
        </button>

        <button
          type="button"
          onClick={() => setEasyTab('maps')}
          className={`flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition-all ${
            easyTab === 'maps'
              ? 'border-sky-600 bg-sky-600 text-white shadow-lg shadow-sky-600/25'
              : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 dark:border-white/10 dark:bg-[#141820] dark:text-white'
          }`}
        >
          <span className="font-display text-base font-black">
            🌎 Buscar Clientes Mundial + IA
          </span>
          <span
            className={`mt-1 text-xs ${
              easyTab === 'maps' ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Escanea todo internet · Sin Web, Con Web y Recomendados IA
          </span>
        </button>

        <button
          type="button"
          onClick={() => setEasyTab('collect')}
          className={`flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition-all ${
            easyTab === 'collect'
              ? 'border-emerald-600 bg-emerald-600 text-white shadow-lg shadow-emerald-600/25'
              : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 dark:border-white/10 dark:bg-[#141820] dark:text-white'
          }`}
        >
          <span className="font-display text-base font-black">
            🔥 Quién Vio + Cobrar ({dueTodayCount})
          </span>
          <span
            className={`mt-1 text-xs ${
              easyTab === 'collect' ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Mira quién abrió su demo y responde para cobrar ${dailyGoalTarget}
          </span>
        </button>
      </div>

      {/* TAB 1: EXPRESS 10s PAGE CREATOR */}
      {easyTab === 'express' && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
          <h2 className="font-display text-xl font-black text-slate-900 dark:text-white">
            Crea la página de un cliente en 10 segundos y mándasela ya
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Solo escribe el nombre y el WhatsApp del negocio. Nosotros le armamos la página completa y el mensaje listo para enviar.
          </p>

          {/* Niche Big Buttons */}
          <div className="mt-5">
            <p className="mb-2 text-xs font-extrabold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              1. ¿Qué tipo de negocio es?
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
              {EASY_NICHES.map((item) => {
                const active = niche === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectNiche(item.id)}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border px-3 py-3 text-center transition-all ${
                      active
                        ? 'border-[#EB0A1E] bg-[#EB0A1E]/10 text-[#EB0A1E] ring-2 ring-[#EB0A1E]/30 dark:bg-[#EB0A1E]/20 dark:text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300'
                    }`}
                  >
                    <span className="text-2xl">{item.emoji}</span>
                    <span className="mt-1 text-xs font-extrabold">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 Clean Inputs (Only Name is required!) */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label
                htmlFor="express-name"
                className="mb-1.5 block text-xs font-extrabold tracking-wide text-slate-700 uppercase dark:text-slate-300"
              >
                2. Nombre del negocio *
              </label>
              <input
                id="express-name"
                type="text"
                value={expressName}
                onChange={(e) => setExpressName(e.target.value)}
                placeholder="Ej. Clínica Dental Sonrisa"
                className="prospector-input w-full rounded-2xl px-4 py-3 text-sm font-bold"
              />
            </div>

            <div>
              <label
                htmlFor="express-phone"
                className="mb-1.5 block text-xs font-extrabold tracking-wide text-slate-700 uppercase dark:text-slate-300"
              >
                3. WhatsApp (opcional)
              </label>
              <input
                id="express-phone"
                type="tel"
                value={expressPhone}
                onChange={(e) => setExpressPhone(e.target.value)}
                placeholder="Ej. 0412-5551234"
                className="prospector-input w-full rounded-2xl px-4 py-3 font-mono text-sm font-bold"
              />
            </div>

            <div>
              <label
                htmlFor="express-social"
                className="mb-1.5 block text-xs font-extrabold tracking-wide text-slate-700 uppercase dark:text-slate-300"
              >
                @Usuario o Red (opcional)
              </label>
              <input
                id="express-social"
                type="text"
                value={expressSocial}
                onChange={(e) => setExpressSocial(e.target.value)}
                placeholder="Ej. @clinica o link FB/TikTok"
                className="prospector-input w-full rounded-2xl px-4 py-3 text-sm font-bold"
              />
            </div>
          </div>

          <div className="mt-4">
            <VenezuelaLocationPicker
              idPrefix="express-loc"
              title="4. Estado, Ciudad y Mapa del Negocio (24 Estados)"
              value={expressZone}
              onChange={setExpressZone}
              nicheSearchTerm={selectedNicheMeta.mapsQuery}
              nicheLabel={selectedNicheMeta.label}
              defaultMapOpen={true}
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!canSubmitExpress || isCreatingExpress}
              onClick={() => void handleCreateExpressPage()}
              className={`inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-4 font-display text-sm font-black text-white shadow-lg transition-all sm:text-base ${
                !canSubmitExpress || isCreatingExpress
                  ? 'cursor-not-allowed bg-slate-300 text-slate-500 shadow-none dark:bg-white/10 dark:text-slate-500'
                  : 'cursor-pointer bg-[#EB0A1E] shadow-[#EB0A1E]/25 hover:-translate-y-0.5 hover:bg-[#c80818]'
              }`}
            >
              <Sparkles className="h-5 w-5 shrink-0" />
              <span>
                {isCreatingExpress
                  ? 'Creando página...'
                  : '✨ Crear Página Lista para Todas las Redes'}
              </span>
            </button>

            <span className="text-xs text-slate-500 dark:text-slate-400">
              Funciona aunque no tengas su WhatsApp: te da botones listos para Instagram, Facebook, TikTok, Telegram, X y Correo.
            </span>
          </div>

          {expressResult && (
            <div className="mt-6 space-y-4 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 sm:p-5 dark:border-emerald-500/40 dark:bg-emerald-950/25">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-base font-black text-emerald-900 dark:text-emerald-200">
                    ✅ ¡Página creada para {expressResult.name}!
                  </p>
                  <p className="mt-1 break-all font-mono text-xs text-emerald-800 dark:text-emerald-300">
                    {expressResult.previewUrl}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={appendOwnerParam(expressResult.previewUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-[#141820] dark:text-emerald-200"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>👀 Ver su página</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopyValue('express-url', expressResult.previewUrl)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-[#141820] dark:text-emerald-200"
                  >
                    {copiedId === 'express-url' ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>¡Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copiar link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <SocialShareKit
                variant="full"
                title="Elige por qué red social enviársela ahora (rastrea vistas por red):"
                businessName={expressResult.name}
                previewUrl={expressResult.previewUrl}
                nicheLabel={selectedNicheMeta.label}
                whatsappNumber={expressResult.whatsappNumber}
                waMode={waMode}
                instagramHandle={expressResult.instagramHandle}
                tiktokHandle={expressResult.tiktokHandle}
                facebookHandle={expressResult.facebookHandle}
                facebookUrl={expressResult.facebookUrl}
                telegramHandle={expressResult.telegramHandle}
                zone={expressResult.zone}
                onShared={(channel, trackedUrl) => {
                  onSaveProspectToCrm(expressResult.lead, channel, trackedUrl);
                  onMarkContacted(expressResult.lead.id, true);
                  if (channel === 'whatsapp') onRecordSend();
                }}
              />
            </div>
          )}
        </section>
      )}

      {/* TAB 2: WORLDWIDE MASSIVE FINDER + AI QUALIFIER */}
      {easyTab === 'maps' && (
        <GlobalMassiveFinder
          origin={origin}
          niche={niche}
          onSelectNiche={onSelectNiche}
          radarZone={radarZone}
          onChangeZone={onChangeZone}
          rawText={rawText}
          onChangeRawText={onChangeRawText}
          pastedLeads={pastedLeads}
          scannedLeads={scannedLeads}
          onChangeScannedLeads={onChangeScannedLeads}
          contactedMap={contactedMap}
          onMarkContacted={onMarkContacted}
          resolveEffectiveLead={resolveEffectiveLead}
          getPreviewLink={getPreviewLink}
          publishLeadsBatch={publishLeadsBatch}
          publishedSlugs={publishedSlugs}
          getPublishKey={getPublishKey}
          getEffectiveSlug={getEffectiveSlug}
          storageStatus={storageStatus}
          waMode={waMode}
          priceUsd={priceUsd}
          onSaveProspectToCrm={onSaveProspectToCrm}
          onRecordSend={onRecordSend}
          customPhones={customPhones}
          onUpdateCustomPhone={onUpdateCustomPhone}
        />
      )}

      {/* TAB 3: WHO VIEWED + COLLECT + SCRIPTS */}
      {easyTab === 'collect' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-[#141820]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCrmSubMode('followup')}
                className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-extrabold transition-colors ${
                  crmSubMode === 'followup'
                    ? 'bg-rose-600 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300'
                }`}
              >
                🔥 Pendientes Hoy ({dueTodayCount})
              </button>
              <button
                type="button"
                onClick={() => setCrmSubMode('crm')}
                className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-extrabold transition-colors ${
                  crmSubMode === 'crm'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-[#0B0D11]'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300'
                }`}
              >
                📋 Todos mis clientes ({crmLeads.length})
              </button>
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Cambia la etapa a <strong>✅ Cerrado ($)</strong> cuando te paguen para sumar a tu meta de hoy.
            </p>
          </div>

          <ProspectorCrmBoard
            mode={crmSubMode}
            leads={crmLeads}
            waMode={waMode}
            priceUsd={priceUsd}
            storageStatus={storageStatus}
            isSyncingStats={isSyncingStats}
            lastStatsSyncAt={lastStatsSyncAt}
            onRefreshStats={onRefreshStats}
            onUpdateLead={onUpdateCrmLead}
            onAdvanceFollowUp={onAdvanceCrmFollowUp}
            onDeleteLead={onDeleteCrmLead}
            onClearCrm={onClearCrm}
            onImportLeads={onImportCrmLeads}
            onRecordSend={onRecordSend}
          />

          <SalesScriptsPanel />
        </div>
      )}
    </div>
  );
}
