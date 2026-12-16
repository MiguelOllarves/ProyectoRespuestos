import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  Check,
  Clock,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  Flame,
  Laptop,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Smartphone,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CRM_STAGE_META,
  SOCIAL_SOURCE_META,
  appendOwnerParam,
  buildFollowUpPitch,
  buildWhatsAppDirectHref,
  exportCrmToCsv,
  formatDueLabelEs,
  formatRelativeTimeEs,
  getDailySalesProgress,
  getLeadUrgency,
  sortCrmLeadsByUrgency,
  type CrmLeadRecord,
  type CrmStage,
  type PreviewTrafficSource,
  type WhatsAppLaunchMode,
} from '../utils/crmStore';
import { NICHE_TEMPLATES } from '../utils/previewBuilder';
import { WhatsAppIcon } from './Icons';
import { SocialShareKit } from './SocialShareKit';

interface ProspectorCrmBoardProps {
  mode: 'followup' | 'crm';
  leads: CrmLeadRecord[];
  waMode: WhatsAppLaunchMode;
  priceUsd: number;
  storageStatus: 'checking' | 'ready' | 'unconfigured';
  isSyncingStats: boolean;
  lastStatsSyncAt?: string;
  onRefreshStats: () => void;
  onUpdateLead: (id: string, patch: Partial<CrmLeadRecord>) => void;
  onAdvanceFollowUp: (id: string) => void;
  onDeleteLead: (id: string) => void;
  onClearCrm: () => void;
  onImportLeads: (imported: CrmLeadRecord[]) => void;
  onRecordSend: () => void;
}

function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function ProspectorCrmBoard({
  mode,
  leads,
  waMode,
  priceUsd,
  storageStatus,
  isSyncingStats,
  lastStatsSyncAt,
  onRefreshStats,
  onUpdateLead,
  onAdvanceFollowUp,
  onDeleteLead,
  onClearCrm,
  onImportLeads,
  onRecordSend,
}: ProspectorCrmBoardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<'all' | CrmStage>('all');
  const [showScheduledInFollowup, setShowScheduledInFollowup] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedShareId, setExpandedShareId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [nowSnapshot] = useState(() => Date.now());
  const effectiveNow = lastStatsSyncAt ? Math.max(nowSnapshot, Date.parse(lastStatsSyncAt) || 0) : nowSnapshot;

  const statsSummary = useMemo(() => {
    const daily = getDailySalesProgress(leads, priceUsd, effectiveNow);
    let hotViews = 0;
    let ctaClicksCount = 0;
    let dueToday = 0;
    let closedCount = 0;

    for (const lead of leads) {
      if (lead.views > 0) hotViews += 1;
      if (lead.ctaClicks > 0) ctaClicksCount += 1;
      const urgency = getLeadUrgency(lead, effectiveNow);
      if (
        urgency === 'hot_cta' ||
        urgency === 'hot_viewer' ||
        urgency === 'due_day2' ||
        urgency === 'due_day5'
      ) {
        dueToday += 1;
      }
      if (lead.stage === 'cerrado') {
        closedCount += 1;
      }
    }

    const topSources = (
      Object.entries(daily.sourcesBreakdown) as Array<[PreviewTrafficSource, number | undefined]>
    )
      .filter((entry): entry is [PreviewTrafficSource, number] => typeof entry[1] === 'number' && entry[1] > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    return {
      total: leads.length,
      hotViews,
      ctaClicksCount,
      dueToday,
      closedCount,
      closedRevenueUsd: daily.closedTotalUsd,
      topSources,
    };
  }, [effectiveNow, leads, priceUsd]);

  const sortedFilteredLeads = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const sorted = sortCrmLeadsByUrgency(leads, effectiveNow);

    return sorted.filter((lead) => {
      if (mode === 'followup') {
        const urgency = getLeadUrgency(lead, effectiveNow);
        if (urgency === 'done') return false;
        if (!showScheduledInFollowup && urgency === 'scheduled') return false;
      } else if (stageFilter !== 'all' && lead.stage !== stageFilter) {
        return false;
      }

      if (!query) return true;
      return (
        lead.name.toLowerCase().includes(query) ||
        lead.address.toLowerCase().includes(query) ||
        lead.phoneDisplay.toLowerCase().includes(query) ||
        lead.slug.toLowerCase().includes(query) ||
        (lead.notes ?? '').toLowerCase().includes(query)
      );
    });
  }, [effectiveNow, leads, mode, searchTerm, showScheduledInFollowup, stageFilter]);

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2200);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleExportCsv = () => {
    if (leads.length === 0) return;
    const csv = exportCrmToCsv(sortCrmLeadsByUrgency(leads, effectiveNow));
    downloadFile(
      `crm-maom-${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      'text/csv;charset=utf-8;'
    );
  };

  const handleExportJson = () => {
    if (leads.length === 0) return;
    downloadFile(
      `crm-maom-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(leads, null, 2),
      'application/json'
    );
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      if (!Array.isArray(parsed)) {
        setImportFeedback('El archivo no contiene una lista válida de leads.');
        return;
      }
      const valid = parsed.filter(
        (item): item is CrmLeadRecord =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as Partial<CrmLeadRecord>).id === 'string' &&
          typeof (item as Partial<CrmLeadRecord>).name === 'string' &&
          typeof (item as Partial<CrmLeadRecord>).slug === 'string'
      );
      onImportLeads(valid);
      setImportFeedback(`Se importaron ${valid.length} prospectos al CRM.`);
      window.setTimeout(() => setImportFeedback(null), 3500);
    } catch {
      setImportFeedback('No se pudo leer el archivo JSON de respaldo.');
    }
  };

  return (
    <div className="mt-6 space-y-6">
      {/* Live KPIs Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
          <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Total en CRM
          </p>
          <p className="mt-1 font-display text-2xl font-black text-slate-900 dark:text-white">
            {statsSummary.total}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Prospectos guardados
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-xs dark:border-amber-500/25 dark:bg-amber-500/10 dark:shadow-none">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold tracking-wider text-amber-800 uppercase dark:text-amber-300">
              Vieron tu Demo 👀
            </p>
            <Eye className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="mt-1 font-display text-2xl font-black text-amber-900 dark:text-amber-200">
            {statsSummary.hotViews}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300/80">
            {statsSummary.topSources.length > 0
              ? statsSummary.topSources
                  .map(([src, cnt]) => `${SOCIAL_SOURCE_META[src].emoji} ${SOCIAL_SOURCE_META[src].shortLabel}: ${cnt}`)
                  .join(' · ')
              : statsSummary.ctaClicksCount > 0
                ? `🔥 ${statsSummary.ctaClicksCount} tocaron Activar Web`
                : 'Aperturas reales sin bots'}
          </p>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 shadow-xs dark:border-rose-500/25 dark:bg-rose-500/10 dark:shadow-none">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold tracking-wider text-rose-800 uppercase dark:text-rose-300">
              Por Atender Hoy
            </p>
            <Flame className="h-4 w-4 text-rose-600 dark:text-rose-400" />
          </div>
          <p className="mt-1 font-display text-2xl font-black text-rose-900 dark:text-rose-200">
            {statsSummary.dueToday}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300/80">
            Calientes + Día 2 / Día 5
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-xs dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:shadow-none">
          <p className="text-[11px] font-bold tracking-wider text-emerald-800 uppercase dark:text-emerald-300">
            Cerrados ({statsSummary.closedCount})
          </p>
          <p className="mt-1 font-display text-2xl font-black text-emerald-700 dark:text-emerald-300">
            ${statsSummary.closedRevenueUsd}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-emerald-700/80 dark:text-emerald-300/80">
            Ingresos acumulados USD
          </p>
        </div>
      </div>

      {/* Toolbar: Sync, Filters & Backup */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isSyncingStats || leads.length === 0}
              onClick={onRefreshStats}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-colors ${
                isSyncingStats || leads.length === 0
                  ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-500'
                  : 'cursor-pointer border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25'
              }`}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncingStats ? 'animate-spin' : ''}`} />
              <span>{isSyncingStats ? 'Consultando vistas...' : 'Actualizar Vistas 👀'}</span>
            </button>

            {lastStatsSyncAt && (
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Último chequeo: {formatRelativeTimeEs(lastStatsSyncAt, effectiveNow) || 'recién'}
              </span>
            )}

            {storageStatus === 'unconfigured' && (
              <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                Sin Redis activo en este entorno (solo seguimiento local)
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar en CRM..."
                className="prospector-input rounded-xl py-1.5 pr-3 pl-8 text-xs font-medium"
              />
            </div>

            <button
              type="button"
              disabled={leads.length === 0}
              onClick={handleExportCsv}
              className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors dark:border-white/15 dark:bg-[#1C222D] dark:text-white ${
                leads.length === 0 ? 'cursor-not-allowed opacity-40' : 'cursor-pointer hover:bg-slate-100 dark:hover:border-white/35'
              }`}
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              disabled={leads.length === 0}
              onClick={handleExportJson}
              title="Descargar respaldo JSON completo del CRM"
              className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors dark:border-white/15 dark:bg-[#1C222D] dark:text-white ${
                leads.length === 0 ? 'cursor-not-allowed opacity-40' : 'cursor-pointer hover:bg-slate-100 dark:hover:border-white/35'
              }`}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Backup JSON</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Restaurar respaldo JSON del CRM"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-[#1C222D] dark:text-white dark:hover:border-white/35"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Restaurar</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleImportFile(e)}
              className="hidden"
            />

            {leads.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (confirmClear) {
                    onClearCrm();
                    setConfirmClear(false);
                  } else {
                    setConfirmClear(true);
                    window.setTimeout(() => setConfirmClear(false), 3500);
                  }
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  confirmClear
                    ? 'border-red-500 bg-red-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-red-300 hover:text-red-600 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-400 dark:hover:text-red-400'
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{confirmClear ? 'Confirmar borrado' : 'Vaciar'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Stage / Urgency Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-white/10">
          {mode === 'followup' ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Cola prioritaria: primero quienes abrieron tu demo en tiempo real, luego seguimientos Día 2 y Día 5.
              </span>
              <button
                type="button"
                onClick={() => setShowScheduledInFollowup((prev) => !prev)}
                className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  showScheduledInFollowup
                    ? 'border-sky-400 bg-sky-50 text-sky-700 dark:border-sky-400/40 dark:bg-sky-500/15 dark:text-sky-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-400'
                }`}
              >
                {showScheduledInFollowup ? '✓ Mostrando futuros programados' : 'Ver también futuros programados'}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'contactado', 'vio_demo', 'interesado', 'cerrado', 'descartado'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStageFilter(st)}
                    className={`cursor-pointer rounded-lg px-3 py-1 text-[11px] font-extrabold transition-colors ${
                      stageFilter === st
                        ? 'bg-[#EB0A1E] text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {st === 'all' ? `Todos (${leads.length})` : CRM_STAGE_META[st].label}
                  </button>
                )
              )}
            </div>
          )}

          {importFeedback && (
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {importFeedback}
            </span>
          )}
        </div>
      </div>

      {/* Empty State or Cards Grid */}
      {sortedFilteredLeads.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-white/15 dark:bg-[#141820]/60">
          <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {leads.length === 0
              ? 'Tu CRM de prospectos todavía está vacío'
              : mode === 'followup'
                ? '¡Estás al día! No hay toques pendientes por hoy'
                : 'No hay prospectos en esta etapa o búsqueda'}
          </p>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500 dark:text-slate-400">
            {leads.length === 0
              ? 'Cada vez que envíes un WhatsApp, DM o hagas clic en "+ CRM" en las tarjetas de arriba, el negocio se guarda aquí automáticamente con seguimiento Día 2 y Día 5 y detección de vistas en vivo.'
              : mode === 'followup'
                ? 'Cuando algún cliente abra tu demo en /preview/..., o se cumplan las 48 horas del primer mensaje, aparecerá aquí automáticamente arriba de todo.'
                : 'Prueba cambiar el filtro de etapa o limpiar el buscador.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {sortedFilteredLeads.map((lead) => {
            const urgency = getLeadUrgency(lead, effectiveNow);
            const dueLabel = formatDueLabelEs(lead, effectiveNow);
            const effectiveDeal = lead.dealUsd ?? priceUsd;
            const ownerPreviewHref = appendOwnerParam(lead.previewUrl);

            const autoPitch = buildFollowUpPitch({
              lead,
              kind: 'auto',
              priceLabel: `$${effectiveDeal} USD`,
            });
            const closingPitch = buildFollowUpPitch({
              lead,
              kind: 'closing',
              priceLabel: `$${effectiveDeal} USD`,
            });

            const autoWaHref = lead.whatsappNumber
              ? buildWhatsAppDirectHref(lead.whatsappNumber, autoPitch, waMode)
              : '';
            const closingWaHref = lead.whatsappNumber
              ? buildWhatsAppDirectHref(lead.whatsappNumber, closingPitch, waMode)
              : '';

            const cardBorderClass =
              urgency === 'hot_cta'
                ? 'border-rose-400 bg-rose-50/40 shadow-md shadow-rose-500/10 dark:border-rose-500/60 dark:bg-rose-950/20'
                : urgency === 'hot_viewer'
                  ? 'border-amber-400 bg-amber-50/45 shadow-md shadow-amber-500/10 dark:border-amber-500/55 dark:bg-amber-950/15'
                  : urgency === 'due_day2' || urgency === 'due_day5'
                    ? 'border-sky-300 bg-sky-50/35 dark:border-sky-500/45 dark:bg-sky-950/15'
                    : lead.stage === 'cerrado'
                      ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-500/45 dark:bg-emerald-950/15'
                      : 'border-slate-200 bg-white dark:border-white/10 dark:bg-[#141820]';

            const autoBtnLabel =
              urgency === 'hot_cta' || urgency === 'hot_viewer'
                ? 'Responder en caliente'
                : lead.followUpStep === 0
                  ? 'Enviar Día 2'
                  : lead.followUpStep === 1
                    ? 'Enviar Día 5'
                    : 'Reenviar seguimiento';

            return (
              <article
                key={lead.id}
                className={`flex flex-col justify-between rounded-3xl border p-5 transition-all ${cardBorderClass}`}
              >
                <div>
                  {/* Top Badges & Delete */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {lead.ctaClicks > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-black text-white shadow-xs">
                          <Flame className="h-3 w-3" />
                          <span>
                            {lead.lastIntent === 'activate_100'
                              ? '🔥 Pidió Plan $100'
                              : lead.lastIntent === 'activate_150'
                                ? '🔥 Pidió Plan $150'
                                : lead.lastIntent === 'customize'
                                  ? '✏️ Pidió cambios'
                                  : `Clic Activar (${lead.ctaClicks})`}
                          </span>
                        </span>
                      ) : lead.views > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-black text-[#0B0D11]">
                          <Eye className="h-3 w-3" />
                          <span>
                            {lead.views} {lead.views === 1 ? 'vista' : 'vistas'}
                            {lead.lastViewedAt ? ` · ${formatRelativeTimeEs(lead.lastViewedAt, effectiveNow)}` : ''}
                          </span>
                          {lead.lastDevice === 'mobile' ? (
                            <Smartphone className="h-2.5 w-2.5" />
                          ) : lead.lastDevice === 'desktop' ? (
                            <Laptop className="h-2.5 w-2.5" />
                          ) : null}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                          <Clock className="h-3 w-3" />
                          <span>Sin abrir aún</span>
                        </span>
                      )}

                      {lead.lastSource && lead.lastSource !== 'direct' && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${SOCIAL_SOURCE_META[lead.lastSource].badgeClass}`}
                        >
                          <span>{SOCIAL_SOURCE_META[lead.lastSource].emoji}</span>
                          <span>{SOCIAL_SOURCE_META[lead.lastSource].shortLabel}</span>
                        </span>
                      )}

                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 uppercase dark:bg-white/8 dark:text-slate-300">
                        {NICHE_TEMPLATES[lead.nicho]?.shortLabel ?? lead.nicho}
                      </span>

                      {lead.rating && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
                          <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-500" />
                          <span>{lead.rating}</span>
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteLead(lead.id)}
                      title="Eliminar del CRM"
                      className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Business Name + Due Tag */}
                  <h3 className="mt-2.5 font-display text-lg leading-snug font-black text-slate-900 dark:text-white">
                    {lead.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-extrabold text-sky-700 dark:text-sky-300">
                    {dueLabel}
                  </p>

                  {/* Stage Selector + Deal USD */}
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label
                        htmlFor={`crm-stage-${lead.id}`}
                        className="mb-1 block text-[10px] font-bold text-slate-500 uppercase dark:text-slate-400"
                      >
                        Etapa
                      </label>
                      <select
                        id={`crm-stage-${lead.id}`}
                        value={lead.stage}
                        onChange={(e) =>
                          onUpdateLead(lead.id, { stage: e.target.value as CrmStage })
                        }
                        className="prospector-input w-full rounded-xl px-2.5 py-1.5 text-xs font-bold"
                      >
                        <option value="contactado">Contactado</option>
                        <option value="vio_demo">👀 Vio Demo</option>
                        <option value="interesado">🔥 Interesado</option>
                        <option value="cerrado">✅ Cerrado ($)</option>
                        <option value="descartado">Descartado</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor={`crm-deal-${lead.id}`}
                        className="mb-1 block text-[10px] font-bold text-slate-500 uppercase dark:text-slate-400"
                      >
                        Precio USD
                      </label>
                      <input
                        id={`crm-deal-${lead.id}`}
                        type="number"
                        min={50}
                        max={5000}
                        value={effectiveDeal}
                        onChange={(e) => {
                          const parsed = Number.parseInt(e.target.value, 10);
                          onUpdateLead(lead.id, {
                            dealUsd: Number.isFinite(parsed) && parsed > 0 ? parsed : priceUsd,
                          });
                        }}
                        className="prospector-input w-full rounded-xl px-2.5 py-1.5 font-mono text-xs font-bold"
                      />
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EB0A1E]" />
                      <span className="line-clamp-1">{lead.address}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span className="font-bold text-slate-900 dark:text-white">
                        {lead.phoneDisplay}
                      </span>
                      {lead.instagramHandle && (
                        <span className="text-[11px] font-semibold text-pink-600 dark:text-pink-400">
                          · @{lead.instagramHandle}
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Inline Notes */}
                  <div className="mt-3">
                    <input
                      type="text"
                      aria-label={`Notas para ${lead.name}`}
                      value={lead.notes ?? ''}
                      onChange={(e) => onUpdateLead(lead.id, { notes: e.target.value })}
                      placeholder="Anotar respuesta o detalle (ej. pidió logo rojo)..."
                      className="prospector-input w-full rounded-xl px-3 py-1.5 text-xs"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedShareId((prev) => (prev === lead.id ? null : lead.id))
                    }
                    className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-600 transition-colors hover:border-sky-300 hover:text-sky-700 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300"
                  >
                    {expandedShareId === lead.id
                      ? '▲ Ocultar redes sociales'
                      : '📲 Enviar por Instagram, Facebook, TikTok o Telegram'}
                  </button>

                  {expandedShareId === lead.id && (
                    <div className="pt-1">
                      <SocialShareKit
                        variant="compact"
                        businessName={lead.name}
                        previewUrl={lead.previewUrl}
                        nicheLabel={NICHE_TEMPLATES[lead.nicho]?.shortLabel}
                        whatsappNumber={lead.whatsappNumber}
                        waMode={waMode}
                        instagramHandle={lead.instagramHandle}
                        tiktokHandle={lead.tiktokHandle}
                        facebookHandle={lead.facebookHandle}
                        facebookUrl={lead.facebookUrl}
                        telegramHandle={lead.telegramHandle}
                        onShared={(channel) => {
                          onUpdateLead(lead.id, { channel });
                          onAdvanceFollowUp(lead.id);
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-4 space-y-2 border-t border-slate-200/80 pt-3.5 dark:border-white/10">
                  <div className="grid grid-cols-2 gap-1.5">
                    <a
                      href={ownerPreviewHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] font-bold text-slate-700 transition-colors hover:border-sky-400 hover:bg-sky-50 dark:border-white/15 dark:bg-[#1C222D] dark:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                      <span>Ver Demo (Tuyo)</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => void handleCopyText(`auto:${lead.id}`, autoPitch)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] font-bold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 dark:border-white/15 dark:bg-[#1C222D] dark:text-white"
                    >
                      {copiedKey === `auto:${lead.id}` ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-700 dark:text-emerald-300">¡Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copiar toque</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {autoWaHref ? (
                      <a
                        href={autoWaHref}
                        target={waMode === 'desktop' ? undefined : '_blank'}
                        rel={waMode === 'desktop' ? undefined : 'noopener noreferrer'}
                        onClick={() => {
                          onAdvanceFollowUp(lead.id);
                          onRecordSend();
                        }}
                        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2.5 font-display text-xs font-black text-white shadow-sm transition-colors hover:bg-[#1ebe5b]"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                        <span>{autoBtnLabel}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          void handleCopyText(`dm:${lead.id}`, autoPitch);
                          onAdvanceFollowUp(lead.id);
                        }}
                        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-linear-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] px-3 py-2.5 font-display text-xs font-black text-white shadow-sm transition-all hover:brightness-110"
                      >
                        <Copy className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {copiedKey === `dm:${lead.id}` ? '¡Toque copiado!' : autoBtnLabel}
                        </span>
                      </button>
                    )}

                    {closingWaHref ? (
                      <a
                        href={closingWaHref}
                        target={waMode === 'desktop' ? undefined : '_blank'}
                        rel={waMode === 'desktop' ? undefined : 'noopener noreferrer'}
                        onClick={onRecordSend}
                        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 font-display text-xs font-black text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200 dark:hover:bg-emerald-500/25"
                      >
                        <CreditCard className="h-3.5 w-3.5 shrink-0" />
                        <span>Propuesta Pago (${effectiveDeal})</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleCopyText(`close:${lead.id}`, closingPitch)}
                        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 font-display text-xs font-black text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200 dark:hover:bg-emerald-500/25"
                      >
                        <CreditCard className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {copiedKey === `close:${lead.id}`
                            ? '¡Pago copiado!'
                            : `Propuesta Pago ($${effectiveDeal})`}
                        </span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedShareId((prev) => (prev === lead.id ? null : lead.id))
                    }
                    className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-600 transition-colors hover:border-sky-300 hover:text-sky-700 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300"
                  >
                    {expandedShareId === lead.id
                      ? '▲ Ocultar redes sociales'
                      : '📲 Enviar por Instagram, Facebook, TikTok o Telegram'}
                  </button>

                  {expandedShareId === lead.id && (
                    <div className="pt-1">
                      <SocialShareKit
                        variant="compact"
                        businessName={lead.name}
                        previewUrl={lead.previewUrl}
                        nicheLabel={NICHE_TEMPLATES[lead.nicho]?.shortLabel}
                        whatsappNumber={lead.whatsappNumber}
                        waMode={waMode}
                        instagramHandle={lead.instagramHandle}
                        tiktokHandle={lead.tiktokHandle}
                        facebookHandle={lead.facebookHandle}
                        facebookUrl={lead.facebookUrl}
                        telegramHandle={lead.telegramHandle}
                        onShared={(channel) => {
                          onUpdateLead(lead.id, { channel });
                          onAdvanceFollowUp(lead.id);
                        }}
                      />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
