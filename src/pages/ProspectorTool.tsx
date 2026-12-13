import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Filter,
  Layers,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/Icons';
import {
  SAMPLE_GOOGLE_MAPS_DUMP,
  buildProspectWhatsAppPitch,
  exportLeadsToCsv,
  parseGoogleMapsText,
  type ParsedProspect,
} from '../utils/googleMapsParser';
import {
  NICHE_TEMPLATES,
  buildPreviewUrl,
  type PreviewNiche,
} from '../utils/previewBuilder';

const STORAGE_CONTACTED_KEY = 'maom_prospector_contacted_v1';

function loadContactedMap(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(STORAGE_CONTACTED_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, boolean>;
    }
    return {};
  } catch {
    return {};
  }
}

interface ProspectorToolProps {
  onNavigate: (path: string) => void;
}

export function ProspectorTool({ onNavigate }: ProspectorToolProps) {
  const [rawText, setRawText] = useState('');
  const [niche, setNiche] = useState<PreviewNiche>('salud');
  const [priceUsd, setPriceUsd] = useState<number>(170);
  const [includeClosingHook, setIncludeClosingHook] = useState<boolean>(true);
  const [closingHookText, setClosingHookText] = useState<string>(
    'su dominio propio (.com / .com.ve), sus fotos reales y cualquier cambio a medida'
  );
  const [activeTab, setActiveTab] = useState<'whatsapp' | 'other'>('whatsapp');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'contacted'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [contactedMap, setContactedMap] = useState<Record<string, boolean>>(() =>
    loadContactedMap()
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Prospector Masivo Google Maps | DEMOS PARA TI';
  }, []);

  const persistContacted = (next: Record<string, boolean>) => {
    setContactedMap(next);
    try {
      window.localStorage.setItem(STORAGE_CONTACTED_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  };

  const markContacted = (id: string, value: boolean) => {
    persistContacted({ ...contactedMap, [id]: value });
  };

  const parsed = useMemo(() => parseGoogleMapsText(rawText), [rawText]);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://demos-para-ti.vercel.app';

  const currentList = activeTab === 'whatsapp' ? parsed.whatsappLeads : parsed.otherLeads;

  const filteredList = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return currentList.filter((lead) => {
      const isDone = Boolean(contactedMap[lead.id]);
      if (statusFilter === 'pending' && isDone) return false;
      if (statusFilter === 'contacted' && !isDone) return false;
      if (!query) return true;
      return (
        lead.name.toLowerCase().includes(query) ||
        lead.address.toLowerCase().includes(query) ||
        lead.phoneDisplay.toLowerCase().includes(query)
      );
    });
  }, [currentList, contactedMap, statusFilter, searchTerm]);

  const readyPendingCount = parsed.whatsappLeads.filter((l) => !contactedMap[l.id]).length;
  const contactedTotalCount = [...parsed.whatsappLeads, ...parsed.otherLeads].filter(
    (l) => contactedMap[l.id]
  ).length;

  const getPreviewLink = (lead: ParsedProspect) =>
    buildPreviewUrl(origin, {
      n: lead.name,
      t: lead.phoneDisplay,
      d: lead.address,
      r: lead.rating,
      c: lead.reviewsCount,
      h: lead.hours,
      nicho: niche,
    });

  const handleSendWhatsApp = (lead: ParsedProspect) => {
    const previewUrl = getPreviewLink(lead);
    const pitch = buildProspectWhatsAppPitch({
      prospect: lead,
      previewUrl,
      priceUsd,
      includeClosingHook,
      closingHookText,
    });
    const waUrl = `https://wa.me/${lead.whatsappNumber}?text=${encodeURIComponent(pitch)}`;
    markContacted(lead.id, true);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyPitch = async (lead: ParsedProspect) => {
    const previewUrl = getPreviewLink(lead);
    const pitch = buildProspectWhatsAppPitch({
      prospect: lead,
      previewUrl,
      priceUsd,
      includeClosingHook,
      closingHookText,
    });
    try {
      await navigator.clipboard.writeText(pitch);
      setCopiedId(lead.id);
      setTimeout(() => setCopiedId((prev) => (prev === lead.id ? null : prev)), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const handleExportCsv = () => {
    const allFiltered = [...parsed.whatsappLeads, ...parsed.otherLeads];
    if (allFiltered.length === 0) return;

    const csvContent = exportLeadsToCsv(
      allFiltered,
      niche,
      origin,
      priceUsd,
      contactedMap,
      includeClosingHook,
      closingHookText
    );

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prospectos-${niche}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#0B0D11] text-white selection:bg-[#EB0A1E] selection:text-white">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0D11]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-[#141820] px-3 py-2 text-xs font-bold text-slate-200 transition-colors hover:border-white/30 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Catálogo</span>
            </button>

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EB0A1E] text-white shadow-lg shadow-[#EB0A1E]/25">
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <p className="font-display text-sm font-black tracking-tight text-white sm:text-base">
                  PROSPECTOR <span className="text-[#EB0A1E]">GOOGLE MAPS</span>
                </p>
                <p className="text-[11px] font-medium text-slate-400">
                  Motor de prospección masiva · Demos dinámicas en /preview
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-1.5 text-xs font-extrabold text-emerald-400">
              <Users className="h-3.5 w-3.5" />
              <span>
                {parsed.whatsappLeads.length} prospectos sin web y con WhatsApp listos para cerrar
              </span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-screen-2xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Top Config + Bulk Paste Module */}
        <section className="grid gap-6 lg:grid-cols-12">
          {/* Left 7 Cols: Bulk Google Maps Textarea */}
          <div className="rounded-3xl border border-white/10 bg-[#141820] p-5 shadow-xl sm:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-widest text-[#EB0A1E] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Paso 1 · Entrada Masiva</span>
                </span>
                <h1 className="mt-1 font-display text-xl font-black text-white sm:text-2xl">
                  Pega resultados directo de Google Maps
                </h1>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRawText(SAMPLE_GOOGLE_MAPS_DUMP)}
                  className="cursor-pointer rounded-xl border border-white/15 bg-[#1C222D] px-3 py-2 text-xs font-bold text-slate-200 transition-colors hover:border-white/30 hover:text-white"
                >
                  Cargar Ejemplo
                </button>
                {rawText && (
                  <button
                    type="button"
                    onClick={() => setRawText('')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Limpiar</span>
                  </button>
                )}
              </div>
            </div>

            <textarea
              aria-label="Bloque de resultados copiados de Google Maps"
              rows={9}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Selecciona y copia 10, 50 o 100 resultados de Google Maps (Ctrl+A / arrastrando sobre la lista lateral) y pégalos aquí. El motor filtra automáticamente los que NO tienen 'Sitio web', elimina duplicados y extrae teléfonos WhatsApp venezolanos (0412/0414/0416/0424/0426)..."
              className="prospector-input mt-4 w-full resize-y rounded-2xl p-4 font-mono text-xs leading-relaxed"
            />

            <p className="mt-2.5 text-xs text-slate-400">
              Tip: Copia el panel izquierdo de resultados en Google Maps (incluyendo la palabra{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-slate-200">Indicaciones</code>
              ). Puedes pegar varias búsquedas seguidas; los repetidos se eliminan solos.
            </p>
          </div>

          {/* Right 5 Cols: Niche Selector & Offer Config */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#141820] p-5 shadow-xl sm:p-6 lg:col-span-5">
            <div className="space-y-5">
              <div>
                <span className="text-[11px] font-extrabold tracking-widest text-[#EB0A1E] uppercase">
                  Paso 2 · Plantilla y Oferta
                </span>
                <h2 className="mt-1 font-display text-xl font-black text-white">
                  Personaliza tu disparo
                </h2>
              </div>

              {/* Niche Selector */}
              <div>
                <label
                  htmlFor="prospector-niche"
                  className="block text-xs font-bold tracking-wide text-slate-300 uppercase"
                >
                  Nicho / Plantilla a asignar
                </label>
                <select
                  id="prospector-niche"
                  value={niche}
                  onChange={(e) => setNiche(e.target.value as PreviewNiche)}
                  className="prospector-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-semibold"
                >
                  {(Object.keys(NICHE_TEMPLATES) as PreviewNiche[]).map((key) => (
                    <option key={key} value={key}>
                      {NICHE_TEMPLATES[key].label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Input */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="prospector-price"
                    className="block text-xs font-bold tracking-wide text-slate-300 uppercase"
                  >
                    Precio de Oferta ($ USD)
                  </label>
                  <input
                    id="prospector-price"
                    type="number"
                    min={1}
                    value={priceUsd}
                    onChange={(e) => setPriceUsd(Math.max(1, Number(e.target.value) || 170))}
                    className="prospector-input mt-1.5 w-full rounded-xl px-4 py-2.5 text-sm font-bold"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={includeClosingHook}
                    onClick={() => setIncludeClosingHook((prev) => !prev)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-all ${
                      includeClosingHook
                        ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-300'
                        : 'border-white/15 bg-[#0E1219] text-slate-400'
                    }`}
                  >
                    <span>Gancho de cierre</span>
                    <span
                      className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                        includeClosingHook ? 'bg-emerald-500' : 'bg-slate-600'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full bg-white transition-transform ${
                          includeClosingHook ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                </div>
              </div>

              {/* Editable Closing Hook */}
              {includeClosingHook && (
                <div>
                  <label
                    htmlFor="prospector-hook"
                    className="block text-xs font-bold tracking-wide text-slate-300 uppercase"
                  >
                    Beneficios incluidos en el cierre
                  </label>
                  <input
                    id="prospector-hook"
                    type="text"
                    value={closingHookText}
                    onChange={(e) => setClosingHookText(e.target.value)}
                    className="prospector-input mt-1.5 w-full rounded-xl px-4 py-2.5 text-xs font-medium"
                  />
                </div>
              )}
            </div>

            {/* Live Filter Stats Grid */}
            <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-5 sm:grid-cols-4">
              <div className="rounded-xl bg-[#0E1219] p-3 text-center">
                <p className="font-display text-xl font-black text-emerald-400">
                  {parsed.whatsappLeads.length}
                </p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">WhatsApp</p>
              </div>
              <div className="rounded-xl bg-[#0E1219] p-3 text-center">
                <p className="font-display text-xl font-black text-amber-400">
                  {parsed.otherLeads.length}
                </p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Llamar / IG</p>
              </div>
              <div className="rounded-xl bg-[#0E1219] p-3 text-center">
                <p className="font-display text-xl font-black text-slate-300">
                  {parsed.discardedWithWebsite}
                </p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Con Web</p>
              </div>
              <div className="rounded-xl bg-[#0E1219] p-3 text-center">
                <p className="font-display text-xl font-black text-sky-400">
                  {parsed.duplicatesRemoved}
                </p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Duplicados</p>
              </div>
            </div>
          </div>
        </section>

        {/* Action Toolbar */}
        <section className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#141820] p-4 sm:flex-row sm:items-center">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('whatsapp')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                activeTab === 'whatsapp'
                  ? 'bg-[#25D366] text-white shadow-lg shadow-[#25D366]/20'
                  : 'border border-white/10 bg-[#0E1219] text-slate-300 hover:text-white'
              }`}
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>WhatsApp Listos ({parsed.whatsappLeads.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('other')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                activeTab === 'other'
                  ? 'bg-amber-500 text-[#0B0D11] shadow-lg'
                  : 'border border-white/10 bg-[#0E1219] text-slate-300 hover:text-white'
              }`}
            >
              <Phone className="h-4 w-4" />
              <span>Solo Llamada / Buscar IG ({parsed.otherLeads.length})</span>
            </button>
          </div>

          {/* Search, Status Filter & Export */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filtrar nombre o zona..."
                className="prospector-input rounded-xl py-2 pr-3 pl-8 text-xs font-medium"
              />
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0E1219] p-1 text-xs">
              <Filter className="ml-1.5 h-3.5 w-3.5 text-slate-500" />
              {(['all', 'pending', 'contacted'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    statusFilter === st
                      ? 'bg-[#EB0A1E] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {st === 'all' ? 'Todos' : st === 'pending' ? `Pendientes (${readyPendingCount})` : `Contactados (${contactedTotalCount})`}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={parsed.whatsappLeads.length + parsed.otherLeads.length === 0}
              onClick={handleExportCsv}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-[#1C222D] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:border-white/35 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Exportar CSV</span>
            </button>

            {contactedTotalCount > 0 && (
              <button
                type="button"
                onClick={() => persistContacted({})}
                title="Reiniciar marcas de contactados"
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-white/10 bg-[#0E1219] px-3 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reiniciar</span>
              </button>
            )}
          </div>
        </section>

        {/* Prospects Board */}
        <section className="mt-6">
          {filteredList.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/15 bg-[#141820]/60 px-6 py-14 text-center">
              <p className="font-display text-lg font-bold text-white">
                {parsed.totalBlocks === 0
                  ? 'Pega tus primeros resultados de Google Maps arriba'
                  : 'No hay prospectos en esta vista con los filtros actuales'}
              </p>
              <p className="mx-auto mt-2 max-w-lg text-sm text-slate-400">
                {parsed.totalBlocks === 0
                  ? 'También puedes hacer clic en "Cargar Ejemplo" para probar el limpiador automático, la vista previa /preview y el envío en 1 clic por WhatsApp.'
                  : 'Prueba cambiar de pestaña o quitar el filtro de búsqueda.'}
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredList.map((lead) => {
                const isContacted = Boolean(contactedMap[lead.id]);
                const previewHref = getPreviewLink(lead);
                const igSearchHref = `https://www.google.com/search?q=${encodeURIComponent(
                  `site:instagram.com "${lead.name}" Caracas`
                )}`;

                return (
                  <article
                    key={lead.id}
                    className={`flex flex-col justify-between rounded-3xl border p-5 transition-all ${
                      isContacted
                        ? 'border-emerald-500/40 bg-emerald-950/15'
                        : 'border-white/10 bg-[#141820] hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-300">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                              <span>
                                {lead.rating} ({lead.reviewsCount})
                              </span>
                            </span>
                            <span className="rounded-full bg-white/8 px-2.5 py-0.5 text-[10px] font-bold text-slate-300 uppercase">
                              {NICHE_TEMPLATES[niche].shortLabel}
                            </span>
                          </div>
                          <h3 className="mt-2.5 font-display text-lg leading-snug font-black text-white">
                            {lead.name}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => markContacted(lead.id, !isContacted)}
                          title={isContacted ? 'Marcar como pendiente' : 'Marcar como contactado'}
                          className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all ${
                            isContacted
                              ? 'border-emerald-400 bg-emerald-500 text-white'
                              : 'border-white/20 bg-[#0E1219] text-slate-400 hover:border-emerald-400 hover:text-emerald-400'
                          }`}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-4 space-y-2 text-xs text-slate-300">
                        <p className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EB0A1E]" />
                          <span>{lead.address}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          <span className="font-bold text-white">{lead.phoneDisplay}</span>
                        </p>
                        <p className="text-[11px] text-slate-400">{lead.hours}</p>
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                      <div className="grid grid-cols-3 gap-2">
                        <a
                          href={previewHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-[#1C222D] px-2.5 py-2 text-[11px] font-bold text-white transition-colors hover:border-white/35"
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-sky-400" />
                          <span>Ver Demo</span>
                        </a>

                        <a
                          href={igSearchHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-[#1C222D] px-2.5 py-2 text-[11px] font-bold text-white transition-colors hover:border-white/35"
                        >
                          <Search className="h-3.5 w-3.5 text-pink-400" />
                          <span>Buscar IG</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => handleCopyPitch(lead)}
                          className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-white/15 bg-[#1C222D] px-2.5 py-2 text-[11px] font-bold text-white transition-colors hover:border-white/35"
                        >
                          {copiedId === lead.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                              <span className="text-emerald-400">Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-slate-300" />
                              <span>Mensaje</span>
                            </>
                          )}
                        </button>
                      </div>

                      {lead.hasMobileWhatsApp ? (
                        <button
                          type="button"
                          onClick={() => handleSendWhatsApp(lead)}
                          className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 font-display text-xs font-black text-white shadow-lg transition-all hover:-translate-y-0.5 sm:text-sm ${
                            isContacted
                              ? 'bg-emerald-700 hover:bg-emerald-600'
                              : 'bg-[#25D366] shadow-[#25D366]/20 hover:bg-[#1ebe5b]'
                          }`}
                        >
                          <WhatsAppIcon className="h-4 w-4" />
                          <span>
                            {isContacted
                              ? `Reenviar WhatsApp ($${priceUsd}) ✅`
                              : `Enviar WhatsApp ($${priceUsd})`}
                          </span>
                        </button>
                      ) : lead.phoneTel ? (
                        <a
                          href={`tel:${lead.phoneTel}`}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 font-display text-xs font-black text-[#0B0D11] transition-colors hover:bg-amber-400 sm:text-sm"
                        >
                          <Phone className="h-4 w-4" />
                          <span>Llamar {lead.phoneDisplay}</span>
                        </a>
                      ) : (
                        <a
                          href={igSearchHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0E1219] px-4 py-3 text-xs font-bold text-slate-300 hover:text-white"
                        >
                          <Search className="h-4 w-4" />
                          <span>Sin teléfono — Contactar por IG</span>
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
