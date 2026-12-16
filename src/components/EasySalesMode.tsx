import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Cloud,
  Copy,
  ExternalLink,
  Flame,
  MapPin,
  Phone,
  SkipForward,
  Smartphone,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import {
  SOCIAL_SOURCE_META,
  appendOwnerParam,
  buildFollowUpPitch,
  buildQuickWhatsAppPitch,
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
import {
  SAMPLE_GOOGLE_MAPS_DUMP,
  buildSocialDiscoveryUrl,
  type ParsedProspect,
} from '../utils/googleMapsParser';
import {
  NICHE_TEMPLATES,
  buildPreviewUrl,
  buildShortPreviewUrl,
  normalizeVenezuelanPhone,
  saveLocalPreviewCache,
  slugifyBusinessName,
  type PreviewNiche,
} from '../utils/previewBuilder';
import { WhatsAppIcon } from './Icons';
import { ProspectorCrmBoard } from './ProspectorCrmBoard';
import { SalesScriptsPanel } from './SalesScriptsPanel';
import { SocialShareKit } from './SocialShareKit';

interface EasySalesModeProps {
  origin: string;
  niche: PreviewNiche;
  onSelectNiche: (niche: PreviewNiche) => void;
  radarZone: string;
  onChangeZone: (zone: string) => void;
  rawText: string;
  onChangeRawText: (text: string) => void;
  whatsappLeads: ParsedProspect[];
  otherLeads: ParsedProspect[];
  otherLeadsCount: number;
  contactedMap: Record<string, boolean>;
  onMarkContacted: (id: string, value: boolean) => void;
  resolveEffectiveLead: (lead: ParsedProspect) => ParsedProspect;
  getPreviewLink: (lead: ParsedProspect, extraPublished?: Record<string, string>) => string;
  publishLeadsBatch: (leads: ParsedProspect[]) => Promise<Record<string, string>>;
  publishedSlugs: Record<string, string>;
  getPublishKey: (lead: ParsedProspect, slugOverride?: string) => string;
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
  { id: 'reposteria', emoji: '🍪', label: 'Galletas / Postres', mapsQuery: 'reposteria pasteleria galletas' },
];

export function EasySalesMode({
  origin,
  niche,
  onSelectNiche,
  radarZone,
  onChangeZone,
  rawText,
  onChangeRawText,
  whatsappLeads,
  otherLeads,
  otherLeadsCount,
  contactedMap,
  onMarkContacted,
  resolveEffectiveLead,
  getPreviewLink,
  publishLeadsBatch,
  publishedSlugs,
  getPublishKey,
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
  const [easyTab, setEasyTab] = useState<'express' | 'maps' | 'collect'>('express');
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

  // Maps & Social 1-by-1 Queue State
  const [queueSourceTab, setQueueSourceTab] = useState<'whatsapp' | 'social'>('whatsapp');
  const [queueOnlyPending, setQueueOnlyPending] = useState(true);
  const [queueIndex, setQueueIndex] = useState(0);
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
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

  const activeRawQueue = queueSourceTab === 'social' ? otherLeads : whatsappLeads;

  const queueLeads = useMemo(() => {
    if (!queueOnlyPending) return activeRawQueue;
    return activeRawQueue.filter((l) => !contactedMap[l.id]);
  }, [activeRawQueue, contactedMap, queueOnlyPending]);

  const safeQueueIndex = queueLeads.length > 0 ? Math.min(queueIndex, queueLeads.length - 1) : 0;
  const currentQueueLead = queueLeads[safeQueueIndex] ?? null;

  const mobileSyncUrl = buildMobileSyncUrl(origin, workspaceKey);
  const mobileSyncViaWa = buildWhatsAppDirectHref(
    activeSeller.whatsapp,
    `Mi panel de ventas sincronizado (PC + Teléfono):\n👉 ${mobileSyncUrl}`,
    waMode
  );

  const goalPct = Math.min(100, Math.round((progress.closedTodayUsd / 100) * 100));
  const selectedNicheMeta = EASY_NICHES.find((item) => item.id === niche) ?? EASY_NICHES[0];
  const googleMapsSearchHref = `https://www.google.com/maps/search/${encodeURIComponent(
    `${selectedNicheMeta.mapsQuery} en ${radarZone || 'Caracas'} Venezuela`
  )}`;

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

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setPasteNotice('Tu portapapeles está vacío. Primero copia resultados en Google Maps.');
        return;
      }
      onChangeRawText(text);
      setQueueIndex(0);
      setPasteNotice('¡Listo! Ya limpié los resultados abajo.');
      window.setTimeout(() => setPasteNotice(null), 3000);
    } catch {
      setPasteNotice('No pude leer automático: haz clic en la caja de abajo y presiona Ctrl+V.');
    }
  };

  const handleQueueSendAndNext = async (lead: ParsedProspect) => {
    const eff = resolveEffectiveLead(lead);
    const pubKey = getPublishKey(lead);
    let extraPublished: Record<string, string> | undefined;
    if (storageStatus === 'ready' && !publishedSlugs[pubKey]) {
      extraPublished = await publishLeadsBatch([lead]);
    }
    const url = getPreviewLink(lead, extraPublished);
    const pitch = buildQuickWhatsAppPitch({
      businessName: eff.name,
      previewUrl: url,
    });
    const waHref = buildWhatsAppDirectHref(eff.whatsappNumber, pitch, waMode);

    onMarkContacted(lead.id, true);
    onSaveProspectToCrm(lead, 'whatsapp', url);
    onRecordSend();

    if (typeof window !== 'undefined') {
      window.open(waHref, waMode === 'desktop' ? '_self' : '_blank', 'noopener,noreferrer');
    }

    if (!queueOnlyPending) {
      setQueueIndex((prev) => Math.min(queueLeads.length - 1, prev + 1));
    }
  };

  const canSubmitExpress = expressName.trim().length >= 2;

  return (
    <div className="space-y-6">
      {/* Daily $100 Goal + Cloud Sync Bar */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-black text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>TU META DE HOY: $100 USD</span>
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
                  / $100 hoy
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
            🗺️ Buscar Clientes (1 · 2 · 3)
          </span>
          <span
            className={`mt-1 text-xs ${
              easyTab === 'maps' ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Copia de Google Maps y envía WhatsApp uno por uno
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
            Mira quién abrió su demo y responde para cobrar $100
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

          {/* 4 Clean Inputs (Only Name is required!) */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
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

            <div>
              <label
                htmlFor="express-zone"
                className="mb-1.5 block text-xs font-extrabold tracking-wide text-slate-700 uppercase dark:text-slate-300"
              >
                Ciudad o Zona
              </label>
              <input
                id="express-zone"
                type="text"
                value={expressZone}
                onChange={(e) => setExpressZone(e.target.value)}
                placeholder="Ej. Chacao, Caracas"
                className="prospector-input w-full rounded-2xl px-4 py-3 text-sm font-bold"
              />
            </div>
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

      {/* TAB 2: MAPS 1-2-3 + 1-BY-1 QUEUE */}
      {easyTab === 'maps' && (
        <div className="space-y-6">
          {/* Steps 1 & 2 Side by Side */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Step 1 */}
            <section className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
              <span className="inline-flex rounded-full bg-sky-100 px-3 py-1 text-[11px] font-black text-sky-800 dark:bg-sky-500/20 dark:text-sky-300">
                PASO 1 · BUSCAR
              </span>
              <h2 className="mt-2 font-display text-lg font-black text-slate-900 dark:text-white">
                Elige negocio y abre Google Maps
              </h2>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {EASY_NICHES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectNiche(item.id)}
                    className={`cursor-pointer rounded-xl border px-2 py-2 text-center text-[11px] font-bold transition-colors ${
                      niche === item.id
                        ? 'border-sky-500 bg-sky-50 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200'
                        : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300'
                    }`}
                  >
                    <span className="block text-base">{item.emoji}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-3">
                <label
                  htmlFor="easy-maps-zone"
                  className="mb-1 block text-[11px] font-bold text-slate-500 uppercase dark:text-slate-400"
                >
                  Ciudad o Zona
                </label>
                <input
                  id="easy-maps-zone"
                  type="text"
                  value={radarZone}
                  onChange={(e) => onChangeZone(e.target.value)}
                  placeholder="Caracas, Valencia, Maracay..."
                  className="prospector-input w-full rounded-xl px-3.5 py-2 text-xs font-bold"
                />
              </div>

              <div className="mt-4 flex flex-col gap-2">
                <a
                  href={googleMapsSearchHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-600 px-4 py-3 font-display text-xs font-black text-white shadow-md transition-colors hover:bg-sky-500 sm:text-sm"
                >
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span>1. Abrir Google Maps</span>
                </a>

                <div className="grid grid-cols-2 gap-1.5">
                  <a
                    href={buildSocialDiscoveryUrl('ig-wa', niche, radarZone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-pink-200 bg-pink-50 px-2.5 py-2 text-[11px] font-extrabold text-pink-800 hover:bg-pink-100 dark:border-pink-500/35 dark:bg-pink-500/12 dark:text-pink-200"
                  >
                    <span>📸 Instagram</span>
                  </a>
                  <a
                    href={buildSocialDiscoveryUrl('tiktok', niche, radarZone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-cyan-200 bg-cyan-50 px-2.5 py-2 text-[11px] font-extrabold text-cyan-900 hover:bg-cyan-100 dark:border-cyan-500/35 dark:bg-cyan-500/12 dark:text-cyan-200"
                  >
                    <span>🎵 TikTok</span>
                  </a>
                  <a
                    href={buildSocialDiscoveryUrl('facebook', niche, radarZone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-2.5 py-2 text-[11px] font-extrabold text-blue-800 hover:bg-blue-100 dark:border-blue-500/35 dark:bg-blue-500/12 dark:text-blue-200"
                  >
                    <span>📘 Facebook</span>
                  </a>
                  <a
                    href={buildSocialDiscoveryUrl('telegram', niche, radarZone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-2.5 py-2 text-[11px] font-extrabold text-sky-800 hover:bg-sky-100 dark:border-sky-500/35 dark:bg-sky-500/12 dark:text-sky-200"
                  >
                    <span>✈️ Telegram</span>
                  </a>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                En Google Maps presiona <strong>Ctrl+A</strong> y luego <strong>Ctrl+C</strong> para copiar la lista completa.
              </p>
            </section>

            {/* Step 2 */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7 dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-[11px] font-black text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                    PASO 2 · PEGAR Y LIMPIAR
                  </span>
                  <h2 className="mt-2 font-display text-lg font-black text-slate-900 dark:text-white">
                    Pega aquí y sacamos solo los clientes con WhatsApp
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handlePasteFromClipboard()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-black text-white hover:bg-slate-700 dark:bg-white dark:text-[#0B0D11]"
                  >
                    <ClipboardPaste className="h-3.5 w-3.5" />
                    <span>2. Pegar lo copiado</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeRawText(SAMPLE_GOOGLE_MAPS_DUMP);
                      setQueueIndex(0);
                    }}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-[#1C222D] dark:text-slate-200"
                  >
                    Ejemplo
                  </button>
                  {rawText && (
                    <button
                      type="button"
                      onClick={() => onChangeRawText('')}
                      aria-label="Limpiar caja de texto"
                      className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {pasteNotice && (
                <p className="mt-2 text-xs font-bold text-sky-700 dark:text-sky-300">
                  {pasteNotice}
                </p>
              )}

              <textarea
                aria-label="Pegar resultados de Google Maps en Modo Fácil"
                rows={5}
                value={rawText}
                onChange={(e) => {
                  onChangeRawText(e.target.value);
                  setQueueIndex(0);
                }}
                placeholder="Haz clic aquí y presiona Ctrl+V para pegar los resultados de Google Maps..."
                className="prospector-input mt-3 w-full resize-y rounded-2xl p-3.5 font-mono text-xs"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-emerald-700 dark:text-emerald-400">
                  ✅ Con WhatsApp: {whatsappLeads.length}
                </span>
                {otherLeadsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setQueueSourceTab('social');
                      setQueueIndex(0);
                    }}
                    className="cursor-pointer font-bold text-pink-700 underline hover:text-pink-600 dark:text-pink-300"
                  >
                    📱 Ver {otherLeadsCount} en Redes Sociales (IG / FB / TikTok / TG)
                  </button>
                )}
              </div>
            </section>
          </div>

          {/* Step 3: 1-by-1 Focused Card */}
          <section className="rounded-3xl border-2 border-emerald-300 bg-white p-5 shadow-sm sm:p-7 dark:border-emerald-500/40 dark:bg-[#141820] dark:shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-black text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                  PASO 3 · ENVIAR UNO POR UNO
                </span>
                <h2 className="mt-1.5 font-display text-xl font-black text-slate-900 dark:text-white">
                  Tu fila de clientes para hoy
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-[#0E1219]">
                  <button
                    type="button"
                    onClick={() => {
                      setQueueSourceTab('whatsapp');
                      setQueueIndex(0);
                    }}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-extrabold transition-colors ${
                      queueSourceTab === 'whatsapp'
                        ? 'bg-[#25D366] text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    💬 WhatsApp ({whatsappLeads.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQueueSourceTab('social');
                      setQueueIndex(0);
                    }}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-extrabold transition-colors ${
                      queueSourceTab === 'social'
                        ? 'bg-pink-600 text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    📱 Redes Sociales ({otherLeads.length})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setQueueOnlyPending((prev) => !prev);
                    setQueueIndex(0);
                  }}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                    queueOnlyPending
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-white/15 dark:bg-[#0E1219] dark:text-slate-300'
                  }`}
                >
                  {queueOnlyPending ? '✓ Solo pendientes por escribir' : 'Mostrando todos'}
                </button>

                {queueLeads.length > 0 && (
                  <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-bold dark:border-white/10 dark:bg-[#0E1219]">
                    <button
                      type="button"
                      disabled={safeQueueIndex === 0}
                      onClick={() => setQueueIndex((prev) => Math.max(0, prev - 1))}
                      aria-label="Cliente anterior"
                      className={`rounded-lg p-1 ${
                        safeQueueIndex === 0
                          ? 'cursor-not-allowed opacity-35'
                          : 'cursor-pointer hover:bg-slate-200 dark:hover:bg-white/10'
                      }`}
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <span className="px-2">
                      Cliente {safeQueueIndex + 1} de {queueLeads.length}
                    </span>
                    <button
                      type="button"
                      disabled={safeQueueIndex >= queueLeads.length - 1}
                      onClick={() =>
                        setQueueIndex((prev) => Math.min(queueLeads.length - 1, prev + 1))
                      }
                      aria-label="Siguiente cliente"
                      className={`rounded-lg p-1 ${
                        safeQueueIndex >= queueLeads.length - 1
                          ? 'cursor-not-allowed opacity-35'
                          : 'cursor-pointer hover:bg-slate-200 dark:hover:bg-white/10'
                      }`}
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {!currentQueueLead ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center dark:border-white/15 dark:bg-[#0E1219]">
                <p className="font-display text-base font-black text-slate-900 dark:text-white">
                  {whatsappLeads.length === 0
                    ? 'Pega resultados arriba (o presiona "Ejemplo") para ver tu primer cliente aquí'
                    : '¡Genial! Ya le escribiste a todos los clientes de esta lista 🎉'}
                </p>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {whatsappLeads.length === 0
                    ? 'En cuanto pegues, aparecerá aquí un cliente gigante a la vez listo para enviar.'
                    : 'Ve a la pestaña "Quién Vio + Cobrar" para atender al primero que abra tu página.'}
                </p>
              </div>
            ) : (
              (() => {
                const eff = resolveEffectiveLead(currentQueueLead);
                const previewUrl = getPreviewLink(currentQueueLead);
                const isSent = Boolean(contactedMap[currentQueueLead.id]);

                return (
                  <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 dark:border-white/10 dark:bg-[#0E1219]">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                            <span>
                              {eff.rating} ({eff.reviewsCount})
                            </span>
                          </span>
                          <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-800 dark:bg-sky-500/15 dark:text-sky-300">
                            {selectedNicheMeta.label}
                          </span>
                          {isSent && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Ya enviado</span>
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2.5 font-display text-2xl font-black text-slate-900 dark:text-white">
                          {eff.name}
                        </h3>
                        <div className="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                          <p className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                            <span className="font-mono font-bold text-slate-900 dark:text-white">
                              {eff.phoneDisplay}
                            </span>
                          </p>
                          <p className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-[#EB0A1E]" />
                            <span>{eff.address}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <a
                          href={appendOwnerParam(previewUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3.5 text-xs font-extrabold text-slate-800 transition-colors hover:border-sky-400 hover:bg-sky-50 dark:border-white/15 dark:bg-[#141820] dark:text-white"
                        >
                          <ExternalLink className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                          <span>👀 Ver su página</span>
                        </a>

                        {eff.whatsappNumber ? (
                          <button
                            type="button"
                            onClick={() => void handleQueueSendAndNext(currentQueueLead)}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#25D366] px-6 py-3.5 font-display text-sm font-black text-white shadow-lg shadow-[#25D366]/25 transition-all hover:-translate-y-0.5 hover:bg-[#1ebe5b]"
                          >
                            <WhatsAppIcon className="h-4 w-4 shrink-0" />
                            <span>💬 Enviar WhatsApp y pasar al siguiente</span>
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => {
                            if (queueLeads.length > 1) {
                              setQueueIndex((prev) => (prev + 1) % queueLeads.length);
                            }
                          }}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-3.5 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:border-white/15 dark:bg-[#141820] dark:text-slate-300"
                        >
                          <SkipForward className="h-4 w-4" />
                          <span>Saltar</span>
                        </button>
                      </div>
                    </div>

                    <div className="mt-4">
                      <SocialShareKit
                        variant="full"
                        title="O envíale su página por cualquiera de sus redes sociales:"
                        businessName={eff.name}
                        previewUrl={previewUrl}
                        nicheLabel={selectedNicheMeta.label}
                        whatsappNumber={eff.whatsappNumber}
                        waMode={waMode}
                        instagramHandle={eff.instagramHandle}
                        tiktokHandle={eff.tiktokHandle}
                        facebookHandle={eff.facebookHandle}
                        facebookUrl={eff.facebookUrl}
                        telegramHandle={eff.telegramHandle}
                        zone={radarZone || 'Caracas'}
                        onShared={(channel, trackedUrl) => {
                          onSaveProspectToCrm(currentQueueLead, channel, trackedUrl);
                          onMarkContacted(currentQueueLead.id, true);
                          if (channel === 'whatsapp') onRecordSend();
                          if (!queueOnlyPending && queueLeads.length > 1) {
                            setQueueIndex((prev) => (prev + 1) % queueLeads.length);
                          }
                        }}
                      />
                    </div>
                  </div>
                );
              })()
            )}
          </section>
        </div>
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
