import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookmarkCheck,
  BookmarkPlus,
  CalendarCheck,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Film,
  Flame,
  Lightbulb,
  Link2,
  Radar,
  Rocket,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { AgencyMobileBottomNav } from '../components/AgencyMobileBottomNav';
import { ThemeToggle } from '../components/ThemeToggle';
import {
  DEFAULT_PRESENTER_PROFILE_EN,
  DEFAULT_PRESENTER_PROFILE_ES,
  PLATFORM_META,
  PROVEN_NICHES,
  SAMPLE_SALES_CHANNEL_DUMP,
  SAMPLE_YOUTUBE_CHANNEL_DUMP,
  STUDIO_SHORTCUTS,
  TARGET_MARKETS,
  VEO_STYLE_OPTIONS,
  analyzePastedChannel,
  buildChannelDiscoveryLinks,
  buildReplicaBlueprint,
  buildWeeklyVeoPack,
  exportSavedChannelsCsv,
  exportWeeklyPackText,
  getNicheById,
  type ChannelGoalMode,
  type ChannelPlatform,
  type ChannelStatus,
  type SavedChannelRecord,
  type VeoLanguage,
  type VeoVisualStyle,
} from '../utils/channelRadar';

interface ChannelSpyToolProps {
  onNavigate: (path: string) => void;
}

const STORAGE_BANK_KEY = 'maom_channels_bank_v1';
const STORAGE_NICHE_KEY = 'maom_channels_niche_v1';
const STORAGE_MARKET_KEY = 'maom_channels_market_v1';
const STORAGE_GOAL_KEY = 'maom_channels_goal_v1';
const STORAGE_VEO_CTA_KEY = 'maom_veo_cta_v1';
const STORAGE_VEO_SCHEDULED_KEY = 'maom_veo_scheduled_v1';
const STORAGE_VEO_PRESENTER_KEY = 'maom_veo_presenter_v1';
const STORAGE_VEO_CLIPS_DONE_KEY = 'maom_veo_clips_done_v1';

const STATUS_META: Record<
  ChannelStatus,
  { label: string; badgeCls: string }
> = {
  investigando: {
    label: 'Investigando',
    badgeCls:
      'border-slate-200 bg-slate-100 text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-200',
  },
  modelando: {
    label: 'Modelando',
    badgeCls:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300',
  },
  publicando: {
    label: 'Publicando',
    badgeCls:
      'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/35 dark:bg-sky-500/15 dark:text-sky-300',
  },
  monetizando: {
    label: 'Monetizando 💰',
    badgeCls:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
};

function readInitialBank(): SavedChannelRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_BANK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedChannelRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function ChannelSpyTool({ onNavigate }: ChannelSpyToolProps) {
  const [goalMode, setGoalMode] = useState<ChannelGoalMode>(() => {
    if (typeof window === 'undefined') return 'ambos';
    try {
      const saved = window.localStorage.getItem(STORAGE_GOAL_KEY);
      if (saved === 'ambos' || saved === 'contenido' || saved === 'ventas') return saved;
    } catch {
      // ignore
    }
    return 'ambos';
  });

  const [selectedNicheId, setSelectedNicheId] = useState<string>(() => {
    if (typeof window === 'undefined') return PROVEN_NICHES[0].id;
    try {
      const saved = window.localStorage.getItem(STORAGE_NICHE_KEY);
      if (saved && PROVEN_NICHES.some((n) => n.id === saved)) return saved;
    } catch {
      // ignore
    }
    return PROVEN_NICHES[0].id;
  });

  const [market, setMarket] = useState<string>(() => {
    if (typeof window === 'undefined') return TARGET_MARKETS[0];
    try {
      return window.localStorage.getItem(STORAGE_MARKET_KEY) || TARGET_MARKETS[0];
    } catch {
      return TARGET_MARKETS[0];
    }
  });

  const [customTopic, setCustomTopic] = useState('');
  const [channelUrl, setChannelUrl] = useState('');
  const [platformHint, setPlatformHint] = useState<ChannelPlatform>('youtube');
  const [rawText, setRawText] = useState(SAMPLE_YOUTUBE_CHANNEL_DUMP);
  const [channelNotes, setChannelNotes] = useState('');
  const [blueprintTab, setBlueprintTab] = useState<
    'veo' | 'identity' | 'scripts' | 'roadmap' | 'prompt'
  >('veo');
  const [veoStyle, setVeoStyle] = useState<VeoVisualStyle>('cinematic-realista');
  const [veoLang, setVeoLang] = useState<VeoLanguage>('es');
  const [presenterProfile, setPresenterProfile] = useState<string>(() => {
    if (typeof window === 'undefined') return DEFAULT_PRESENTER_PROFILE_ES;
    try {
      return (
        window.localStorage.getItem(STORAGE_VEO_PRESENTER_KEY) ?? DEFAULT_PRESENTER_PROFILE_ES
      );
    } catch {
      return DEFAULT_PRESENTER_PROFILE_ES;
    }
  });
  const [doneClipsMap, setDoneClipsMap] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(STORAGE_VEO_CLIPS_DONE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as Record<string, boolean>;
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });
  const [veoCtaTarget, setVeoCtaTarget] = useState<string>(() => {
    if (typeof window === 'undefined') return 'WhatsApp directo / link en bio · demos-para-ti.vercel.app';
    try {
      return (
        window.localStorage.getItem(STORAGE_VEO_CTA_KEY) ??
        'WhatsApp directo / link en bio · demos-para-ti.vercel.app'
      );
    } catch {
      return 'WhatsApp directo / link en bio · demos-para-ti.vercel.app';
    }
  });
  const [selectedPackDay, setSelectedPackDay] = useState<number>(1);
  const [scheduledDaysMap, setScheduledDaysMap] = useState<Record<string, number[]>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(STORAGE_VEO_SCHEDULED_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as Record<string, number[]>;
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });
  const [bankFilter, setBankFilter] = useState<'all' | ChannelStatus>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  const [savedBank, setSavedBank] = useState<SavedChannelRecord[]>(readInitialBank);

  useEffect(() => {
    document.title = 'Radar de Canales Exitosos | Maom IA · Demos Para Ti';
  }, []);

  const persistBank = (next: SavedChannelRecord[]) => {
    setSavedBank(next);
    try {
      window.localStorage.setItem(STORAGE_BANK_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const changeGoalMode = (mode: ChannelGoalMode) => {
    setGoalMode(mode);
    try {
      window.localStorage.setItem(STORAGE_GOAL_KEY, mode);
    } catch {
      // ignore
    }
    if (mode !== 'ambos') {
      const current = getNicheById(selectedNicheId);
      if (current.mode !== mode) {
        const firstMatch = PROVEN_NICHES.find((n) => n.mode === mode);
        if (firstMatch) changeNiche(firstMatch.id);
      }
    }
  };

  const changeNiche = (nicheId: string) => {
    setSelectedNicheId(nicheId);
    try {
      window.localStorage.setItem(STORAGE_NICHE_KEY, nicheId);
    } catch {
      // ignore
    }
  };

  const changeMarket = (nextMarket: string) => {
    setMarket(nextMarket);
    try {
      window.localStorage.setItem(STORAGE_MARKET_KEY, nextMarket);
    } catch {
      // ignore
    }
  };

  const visibleNiches = useMemo(() => {
    if (goalMode === 'ambos') return PROVEN_NICHES;
    return PROVEN_NICHES.filter((n) => n.mode === goalMode);
  }, [goalMode]);

  const activeNiche = useMemo(() => getNicheById(selectedNicheId), [selectedNicheId]);

  const discoveryLinks = useMemo(
    () => buildChannelDiscoveryLinks(selectedNicheId, customTopic, market),
    [selectedNicheId, customTopic, market]
  );

  const analysis = useMemo(
    () =>
      analyzePastedChannel({
        rawText,
        channelUrl,
        platformHint,
        nicheId: selectedNicheId,
      }),
    [rawText, channelUrl, platformHint, selectedNicheId]
  );

  const blueprint = useMemo(
    () => buildReplicaBlueprint(analysis, selectedNicheId, goalMode),
    [analysis, selectedNicheId, goalMode]
  );

  const weeklyPack = useMemo(
    () =>
      buildWeeklyVeoPack({
        analysis,
        nicheId: selectedNicheId,
        goalMode,
        visualStyle: veoStyle,
        language: veoLang,
        ctaTarget: veoCtaTarget,
        presenterProfile,
      }),
    [analysis, selectedNicheId, goalMode, veoStyle, veoLang, veoCtaTarget, presenterProfile]
  );

  const activePackItem =
    weeklyPack.find((item) => item.dayNumber === selectedPackDay) ?? weeklyPack[0];
  const scheduledDaysForNiche = scheduledDaysMap[selectedNicheId] ?? [];

  const updatePresenterProfile = (value: string) => {
    setPresenterProfile(value);
    try {
      window.localStorage.setItem(STORAGE_VEO_PRESENTER_KEY, value);
    } catch {
      // ignore
    }
  };

  const toggleClipDone = (dayNumber: number, clipNumber: number) => {
    const key = `${selectedNicheId}:${dayNumber}:${clipNumber}`;
    const next = { ...doneClipsMap, [key]: !doneClipsMap[key] };
    setDoneClipsMap(next);
    try {
      window.localStorage.setItem(STORAGE_VEO_CLIPS_DONE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const updateVeoCta = (value: string) => {
    setVeoCtaTarget(value);
    try {
      window.localStorage.setItem(STORAGE_VEO_CTA_KEY, value);
    } catch {
      // ignore
    }
  };

  const toggleScheduledDay = (dayNumber: number) => {
    const current = scheduledDaysMap[selectedNicheId] ?? [];
    const exists = current.includes(dayNumber);
    const updatedDays = exists
      ? current.filter((d) => d !== dayNumber)
      : [...current, dayNumber].sort((a, b) => a - b);
    const nextMap = { ...scheduledDaysMap, [selectedNicheId]: updatedDays };
    setScheduledDaysMap(nextMap);
    try {
      window.localStorage.setItem(STORAGE_VEO_SCHEDULED_KEY, JSON.stringify(nextMap));
    } catch {
      // ignore
    }
  };

  const resetScheduledWeek = () => {
    const nextMap = { ...scheduledDaysMap, [selectedNicheId]: [] };
    setScheduledDaysMap(nextMap);
    try {
      window.localStorage.setItem(STORAGE_VEO_SCHEDULED_KEY, JSON.stringify(nextMap));
    } catch {
      // ignore
    }
  };

  const handleDownloadPackTxt = () => {
    const content = exportWeeklyPackText(weeklyPack, analysis.channelName, activeNiche.shortLabel);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lote-7-videos-${selectedNicheId}-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredBank = useMemo(() => {
    if (bankFilter === 'all') return savedBank;
    return savedBank.filter((item) => item.status === bankFilter);
  }, [savedBank, bankFilter]);

  const copyValue = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 2200);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleSaveCurrentChannel = () => {
    const newRecord: SavedChannelRecord = {
      id: `${analysis.platform}-${analysis.handle.toLowerCase()}-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      channelName: analysis.channelName,
      handle: analysis.handle,
      channelUrl:
        channelUrl.trim() ||
        (analysis.platform === 'youtube'
          ? `https://www.youtube.com/${analysis.handle}`
          : analysis.platform === 'tiktok'
            ? `https://www.tiktok.com/${analysis.handle}`
            : analysis.platform === 'instagram'
              ? `https://www.instagram.com/${analysis.handle.replace(/^@/, '')}`
              : analysis.platform === 'telegram'
                ? `https://t.me/${analysis.handle.replace(/^@/, '')}`
                : 'https://www.facebook.com/ads/library/'),
      platform: analysis.platform,
      nicheId: selectedNicheId,
      goalMode,
      subscribersLabel: analysis.subscribersLabel,
      replicabilityScore: analysis.replicabilityScore,
      status: 'investigando',
      notes: channelNotes.trim(),
      topHooks: analysis.detectedHooks.slice(0, 3).map((h) => h.name),
      monetizationSignals: analysis.monetizationSignals.slice(0, 3),
      completedDays: [],
      rawSnippet: rawText.slice(0, 1200),
    };

    const deduped = savedBank.filter(
      (item) =>
        !(
          item.handle.toLowerCase() === newRecord.handle.toLowerCase() &&
          item.platform === newRecord.platform
        )
    );
    persistBank([newRecord, ...deduped]);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  };

  const updateSavedStatus = (id: string, status: ChannelStatus) => {
    persistBank(savedBank.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  const toggleSavedDay = (id: string, dayIndex: number) => {
    persistBank(
      savedBank.map((item) => {
        if (item.id !== id) return item;
        const exists = item.completedDays.includes(dayIndex);
        const completedDays = exists
          ? item.completedDays.filter((d) => d !== dayIndex)
          : [...item.completedDays, dayIndex].sort((a, b) => a - b);
        return { ...item, completedDays };
      })
    );
  };

  const deleteSavedChannel = (id: string) => {
    persistBank(savedBank.filter((item) => item.id !== id));
  };

  const loadIntoAnalyzer = (item: SavedChannelRecord) => {
    setSelectedNicheId(item.nicheId);
    setPlatformHint(item.platform);
    setChannelUrl(item.channelUrl);
    setChannelNotes(item.notes);
    if (item.rawSnippet) setRawText(item.rawSnippet);
    window.scrollTo({ top: 320, behavior: 'smooth' });
  };

  const handleExportCsv = () => {
    if (savedBank.length === 0) return;
    const csv = exportSavedChannelsCsv(savedBank);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `canales-exitosos-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const monetizingCount = savedBank.filter(
    (c) => c.status === 'monetizando' || c.status === 'publicando'
  ).length;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-slate-50 text-slate-900 transition-colors duration-200 selection:bg-[#EB0A1E] selection:text-white dark:bg-[#0B0D11] dark:text-white">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-white/10 dark:bg-[#0B0D11]/92">
        <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3.5 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:flex-none sm:gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hidden cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 md:inline-flex dark:border-white/15 dark:bg-[#141820] dark:text-slate-200 dark:hover:border-white/30 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Catálogo</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/prospector')}
              className="hidden cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:border-[#EB0A1E]/40 hover:text-[#EB0A1E] md:inline-flex dark:border-white/15 dark:bg-[#141820] dark:text-slate-200 dark:hover:border-[#EB0A1E]/50"
            >
              <Radar className="h-3.5 w-3.5 text-[#EB0A1E]" />
              <span>Prospector Negocios</span>
            </button>

            <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-lg shadow-amber-500/25 sm:h-9 sm:w-9">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-xs font-black tracking-tight text-slate-900 sm:text-base dark:text-white">
                  RADAR DE <span className="text-amber-600 dark:text-amber-400">CANALES EXITOSOS</span>
                </p>
                <p className="hidden truncate text-[11px] font-medium text-slate-500 sm:block dark:text-slate-400">
                  Encuentra fórmulas probadas y replícalas con IA · $0 en APIs
                </p>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-700 lg:inline-flex dark:border-emerald-500/35 dark:bg-emerald-500/12 dark:text-emerald-300">
              <BookmarkCheck className="h-3.5 w-3.5" />
              <span>
                {savedBank.length} guardados · {monetizingCount} en ejecución
              </span>
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-screen-2xl px-4 pt-6 pb-24 sm:px-6 sm:pt-10 md:pb-10 lg:px-8">
        {/* SECTION 1: 1-Click Free Discovery Radar */}
        <section className="rounded-3xl border border-amber-200 bg-linear-to-br from-amber-50/80 via-white to-sky-50/70 p-5 shadow-sm sm:p-6 dark:border-amber-500/25 dark:from-[#16141C] dark:via-[#12161F] dark:to-[#0F172A] dark:shadow-xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100/80 px-3 py-1 text-[11px] font-extrabold tracking-widest text-amber-800 uppercase dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300">
                <Flame className="h-3.5 w-3.5" />
                <span>Paso 1 · Radar de Canales que Ya Hacen Dinero</span>
              </span>
              <h1 className="mt-2 font-display text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Busca canales ganadores en 1 clic e{' '}
                <span className="text-[#EB0A1E]">imita lo que ya convierte</span>
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                Elige si quieres modelar{' '}
                <strong className="text-slate-900 dark:text-white">
                  canales de contenido viral / faceless
                </strong>{' '}
                o{' '}
                <strong className="text-slate-900 dark:text-white">
                  canales que ya venden servicios/productos hoy
                </strong>
                . Abre cualquier plataforma filtrada gratis, copia el texto del canal y pégalo abajo.
              </p>
            </div>

            {/* Goal Mode Switcher */}
            <div className="inline-flex shrink-0 flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs dark:border-white/10 dark:bg-[#0D1118]">
              {(
                [
                  { id: 'ambos', label: 'Todos (Contenido + Ventas)' },
                  { id: 'contenido', label: 'Contenido / Faceless' },
                  { id: 'ventas', label: 'Ventas Directas 💰' },
                ] as const
              ).map((tab) => {
                const active = goalMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => changeGoalMode(tab.id)}
                    className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all ${
                      active
                        ? 'bg-[#EB0A1E] text-white shadow'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nichos Rentables Grid */}
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {visibleNiches.map((niche) => {
              const selected = selectedNicheId === niche.id;
              return (
                <button
                  key={niche.id}
                  type="button"
                  onClick={() => changeNiche(niche.id)}
                  className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-3.5 text-left transition-all ${
                    selected
                      ? 'border-[#EB0A1E] bg-red-50/70 ring-2 ring-[#EB0A1E]/20 dark:border-[#EB0A1E] dark:bg-[#EB0A1E]/12'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-[#0E1219] dark:hover:border-white/25'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                          niche.mode === 'ventas'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300'
                        }`}
                      >
                        {niche.mode === 'ventas' ? 'Dinero Rápido' : 'Contenido / RPM'}
                      </span>
                    </div>
                    <p className="mt-2 font-display text-xs font-black text-slate-900 dark:text-white">
                      {niche.shortLabel}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                      {niche.monetizationSummary}
                    </p>
                  </div>
                  <p className="mt-2 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                    {niche.speedLabel}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Market Selector + Custom Topic */}
          <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/90 bg-white/90 p-4 lg:grid-cols-12 lg:items-center dark:border-white/10 dark:bg-[#0E1219]/90">
            <div className="min-w-0 lg:col-span-7">
              <p className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Mercado / Idioma Objetivo (si eliges Inglés el Radar busca RPM más alto)
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {TARGET_MARKETS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => changeMarket(m)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-bold transition-colors ${
                      market === m
                        ? 'border-sky-500 bg-sky-100 text-sky-800 dark:border-sky-400 dark:bg-sky-500/20 dark:text-sky-200'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-[#141820] dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <label
                htmlFor="channel-custom-topic"
                className="block text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400"
              >
                Tema o palabra clave específica (opcional)
              </label>
              <input
                id="channel-custom-topic"
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder={`Ej. ${activeNiche.searchQueryEs.split(' ').slice(0, 3).join(' ')}...`}
                className="prospector-input mt-1.5 w-full rounded-xl px-3.5 py-2 text-xs font-semibold"
              />
            </div>
          </div>

          {/* 7 Discovery Launch Cards */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {discoveryLinks.map((btn) => {
              const plat = PLATFORM_META[btn.platform];
              return (
                <a
                  key={btn.id}
                  href={btn.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex flex-col justify-between rounded-2xl border p-3 transition-all hover:-translate-y-0.5 ${plat.badgeCls}`}
                >
                  <div>
                    <span className="inline-block rounded-md bg-white/75 px-1.5 py-0.5 text-[9px] font-black uppercase dark:bg-black/30">
                      {btn.badge}
                    </span>
                    <p className="mt-1.5 text-xs leading-tight font-extrabold">{btn.label}</p>
                  </div>
                  <p className="mt-1.5 text-[10px] opacity-85">{btn.sublabel}</p>
                </a>
              );
            })}
          </div>
        </section>

        {/* SECTION 2: Channel Formula Analyzer */}
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 Cols: Paste Area */}
          <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-7 dark:border-white/10 dark:bg-[#141820] dark:shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-widest text-[#EB0A1E] uppercase">
                  <Target className="h-3.5 w-3.5" />
                  <span>Paso 2 · Analizador de Fórmula Ganadora</span>
                </span>
                <h2 className="mt-1 font-display text-xl font-black text-slate-900 dark:text-white">
                  Pega el canal o perfil exitoso aquí
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPlatformHint('youtube');
                    setChannelUrl('https://www.youtube.com/@iapracticalatam');
                    setRawText(SAMPLE_YOUTUBE_CHANNEL_DUMP);
                  }}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:border-slate-300 hover:text-slate-900 dark:border-white/15 dark:bg-[#1C222D] dark:text-slate-200 dark:hover:text-white"
                >
                  Ejemplo YouTube Faceless
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlatformHint('instagram');
                    setSelectedNicheId('agencias-web');
                    setChannelUrl('https://www.instagram.com/impulsoweb.ccs');
                    setRawText(SAMPLE_SALES_CHANNEL_DUMP);
                  }}
                  className="cursor-pointer rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/12 dark:text-emerald-300"
                >
                  Ejemplo Canal Ventas 💰
                </button>
                {rawText && (
                  <button
                    type="button"
                    onClick={() => {
                      setRawText('');
                      setChannelUrl('');
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-red-600 hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Limpiar</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="channel-url-input"
                  className="block text-[11px] font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400"
                >
                  Link o @handle del canal que vas a imitar
                </label>
                <input
                  id="channel-url-input"
                  type="text"
                  value={channelUrl}
                  onChange={(e) => setChannelUrl(e.target.value)}
                  placeholder="Ej. https://www.youtube.com/@canal o @cuenta.ig"
                  className="prospector-input mt-1 w-full rounded-xl px-3.5 py-2.5 text-xs font-medium"
                />
              </div>

              <div>
                <label
                  htmlFor="channel-platform-select"
                  className="block text-[11px] font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400"
                >
                  Plataforma
                </label>
                <select
                  id="channel-platform-select"
                  value={platformHint}
                  onChange={(e) => setPlatformHint(e.target.value as ChannelPlatform)}
                  className="prospector-input mt-1 w-full rounded-xl px-3 py-2.5 text-xs font-semibold"
                >
                  {(Object.keys(PLATFORM_META) as ChannelPlatform[]).map((p) => (
                    <option key={p} value={p}>
                      {PLATFORM_META[p].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <textarea
              aria-label="Texto copiado del canal exitoso"
              rows={8}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Entra al canal exitoso en YouTube, TikTok, Instagram o Telegram → presiona Ctrl+A y Ctrl+C → pégalo aquí. Extraemos automáticamente su nombre, títulos virales, ganchos psicológicos y señales de monetización..."
              className="prospector-input mt-3.5 w-full resize-y rounded-2xl p-4 font-mono text-xs leading-relaxed"
            />

            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Tip: Cuantos más títulos de videos o publicaciones pegues juntos, más precisa será la
              detección de sus palabras ganadoras y ganchos.
            </p>
          </div>

          {/* Right 5 Cols: Diagnostic + Save Button */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-5 dark:border-white/10 dark:bg-[#141820] dark:shadow-xl">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${PLATFORM_META[analysis.platform].badgeCls}`}
                  >
                    {PLATFORM_META[analysis.platform].label}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-black text-slate-900 dark:text-white">
                    {analysis.channelName}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {analysis.handle} · {analysis.subscribersLabel}
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-center dark:border-emerald-500/30 dark:bg-emerald-500/12">
                  <p className="font-display text-2xl font-black text-emerald-700 dark:text-emerald-300">
                    {analysis.replicabilityScore}
                  </p>
                  <p className="text-[9px] font-extrabold tracking-wider text-emerald-800 uppercase dark:text-emerald-200">
                    Score Réplica
                  </p>
                </div>
              </div>

              <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-200">
                {analysis.verdict}
              </p>

              {/* Detected Hooks */}
              <div className="mt-4">
                <p className="text-[11px] font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                  Fórmula de Ganchos Detectada
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {analysis.detectedHooks.length > 0 ? (
                    analysis.detectedHooks.map((hook) => (
                      <span
                        key={hook.name}
                        title={hook.explanation}
                        className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200"
                      >
                        {hook.name} ({hook.count})
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Pega títulos del canal para detectar patrones exactos.
                    </span>
                  )}
                </div>
              </div>

              {/* Monetization Signals */}
              <div className="mt-4">
                <p className="text-[11px] font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                  Cómo Monetiza / Hace Dinero
                </p>
                <ul className="mt-2 space-y-1.5">
                  {analysis.monetizationSignals.map((sig) => (
                    <li
                      key={sig}
                      className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{sig}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {analysis.extractedTitles.length > 0 && (
                <div className="mt-4">
                  <p className="text-[11px] font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                    Títulos / Posts Extraídos ({analysis.extractedTitles.length})
                  </p>
                  <ul className="mt-1.5 max-h-28 space-y-1 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-700 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300">
                    {analysis.extractedTitles.slice(0, 5).map((title) => (
                      <li key={title} className="truncate">
                        • {title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-4">
                <label
                  htmlFor="channel-notes"
                  className="block text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400"
                >
                  Nota rápida para recordar este canal (opcional)
                </label>
                <input
                  id="channel-notes"
                  type="text"
                  value={channelNotes}
                  onChange={(e) => setChannelNotes(e.target.value)}
                  placeholder="Ej. Usa subtítulos amarillos + linktree con guía gratis"
                  className="prospector-input mt-1 w-full rounded-xl px-3 py-2 text-xs font-medium"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveCurrentChannel}
              className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#EB0A1E] px-4 py-3 font-display text-sm font-black text-white shadow-lg shadow-[#EB0A1E]/25 transition hover:bg-[#c80818]"
            >
              {savedToast ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>¡Guardado en tu Banco de Canales!</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-4 w-4" />
                  <span>Guardar Canal en mi Banco</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* SECTION 3: Replica Blueprint Laboratory */}
        <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-white/10 dark:bg-[#141820] dark:shadow-xl">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center dark:border-white/10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-widest text-sky-600 uppercase dark:text-sky-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Paso 3 · Laboratorio de Réplica Listo para Grabar o Publicar</span>
              </span>
              <h2 className="mt-1 font-display text-xl font-black text-slate-900 sm:text-2xl dark:text-white">
                Tu plan para imitar a{' '}
                <span className="text-[#EB0A1E]">{analysis.channelName}</span> sin empezar de cero
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 dark:border-white/10 dark:bg-[#0E1219]">
              {(
                [
                  { id: 'veo', label: 'Fábrica Veo (7 Días) 🎬' },
                  { id: 'identity', label: 'Identidad y Bio' },
                  { id: 'scripts', label: 'Ganchos y Guion' },
                  { id: 'roadmap', label: 'Monetización y 7 Días' },
                  { id: 'prompt', label: 'Prompt Maestro IA' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBlueprintTab(tab.id)}
                  className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all ${
                    blueprintTab === tab.id
                      ? 'bg-[#EB0A1E] text-white shadow'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {blueprintTab === 'veo' && (
            <div className="mt-6 space-y-6">
              {/* Batching Shortcuts & 20-Min Weekly Workflow */}
              <div className="rounded-2xl border border-indigo-200 bg-linear-to-r from-indigo-50/80 via-white to-sky-50/80 p-4 dark:border-indigo-500/30 dark:from-indigo-950/25 dark:via-[#0E1219] dark:to-sky-950/20">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-indigo-700 uppercase dark:text-indigo-300">
                      <Film className="h-3.5 w-3.5" />
                      <span>Rutina sin editar (1 vez por semana = 7 días publicando solos)</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      1) Copia el <strong>Prompt Veo</strong> de cada día y genéralo con tus créditos
                      de <strong>Gemini Pro / Google Flow</strong> → 2) Descarga los 7 clips → 3)
                      Arrástralos a <strong>YouTube Studio</strong> y <strong>TikTok Studio Web</strong>{' '}
                      y prográmalos 1 por día gratis (0 edición manual).
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {STUDIO_SHORTCUTS.map((sc) => (
                      <a
                        key={sc.id}
                        href={sc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-extrabold transition-transform hover:-translate-y-0.5 ${sc.cls}`}
                      >
                        <ExternalLink className="h-3 w-3 shrink-0" />
                        <span>{sc.label}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Controls: Style, Language, CTA, Batch Export */}
              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:grid-cols-12 dark:border-white/10 dark:bg-[#0E1219]">
                <div className="min-w-0 lg:col-span-4">
                  <label
                    htmlFor="veo-style-select"
                    className="block text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400"
                  >
                    Estilo visual de los videos (Gemini Pro / Veo)
                  </label>
                  <select
                    id="veo-style-select"
                    value={veoStyle}
                    onChange={(e) => setVeoStyle(e.target.value as VeoVisualStyle)}
                    className="prospector-input mt-1 w-full rounded-xl px-3 py-2 text-xs font-semibold"
                  >
                    {VEO_STYLE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-3">
                  <p className="block text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    Idioma del video / nicho
                  </p>
                  <div className="mt-1 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setVeoLang('es');
                        if (presenterProfile === DEFAULT_PRESENTER_PROFILE_EN) {
                          updatePresenterProfile(DEFAULT_PRESENTER_PROFILE_ES);
                        }
                      }}
                      className={`cursor-pointer rounded-xl border px-2.5 py-2 text-xs font-extrabold transition-colors ${
                        veoLang === 'es'
                          ? 'border-[#EB0A1E] bg-[#EB0A1E] text-white'
                          : 'border-slate-200 bg-white text-slate-700 dark:border-white/15 dark:bg-[#141820] dark:text-slate-300'
                      }`}
                    >
                      Español
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVeoLang('en');
                        if (presenterProfile === DEFAULT_PRESENTER_PROFILE_ES) {
                          updatePresenterProfile(DEFAULT_PRESENTER_PROFILE_EN);
                        }
                      }}
                      className={`cursor-pointer rounded-xl border px-2.5 py-2 text-xs font-extrabold transition-colors ${
                        veoLang === 'en'
                          ? 'border-sky-600 bg-sky-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 dark:border-white/15 dark:bg-[#141820] dark:text-slate-300'
                      }`}
                    >
                      English (RPM)
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-3">
                  <label
                    htmlFor="veo-cta-input"
                    className="block text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400"
                  >
                    Tu enlace o WhatsApp en descripciones
                  </label>
                  <input
                    id="veo-cta-input"
                    type="text"
                    value={veoCtaTarget}
                    onChange={(e) => updateVeoCta(e.target.value)}
                    placeholder="Ej. wa.me/584160695955 o demos-para-ti.vercel.app"
                    className="prospector-input mt-1 w-full rounded-xl px-3 py-2 text-xs font-medium"
                  />
                </div>

                <div className="flex items-end gap-2 lg:col-span-2">
                  <button
                    type="button"
                    onClick={() =>
                      copyValue(
                        'pack-all',
                        exportWeeklyPackText(
                          weeklyPack,
                          analysis.channelName,
                          activeNiche.shortLabel
                        )
                      )
                    }
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-extrabold text-slate-800 hover:border-[#EB0A1E] dark:border-white/15 dark:bg-[#141820] dark:text-slate-200"
                    title="Copiar todo el lote de 7 días"
                  >
                    {copiedKey === 'pack-all' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        <span>¡Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Lote 7D</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPackTxt}
                    className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-[11px] font-extrabold text-white hover:bg-[#EB0A1E] dark:bg-white/10"
                    title="Descargar paquete semanal .TXT"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>.TXT</span>
                  </button>
                </div>

                {/* Editable Presenter Appearance */}
                <div className="lg:col-span-12">
                  <label
                    htmlFor="veo-presenter-input"
                    className="block text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400"
                  >
                    Tu apariencia en cámara (se inyecta en Clip 1 y Clip 4 para mantener tu imagen)
                  </label>
                  <input
                    id="veo-presenter-input"
                    type="text"
                    value={presenterProfile}
                    onChange={(e) => updatePresenterProfile(e.target.value)}
                    placeholder={DEFAULT_PRESENTER_PROFILE_ES}
                    className="prospector-input mt-1 w-full rounded-xl px-3.5 py-2 text-xs font-medium"
                  />
                </div>
              </div>

              {/* Token-Saver Rule Alert */}
              <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <p className="leading-relaxed">
                  <strong>Regla anti-desperdicio de tokens:</strong> cada día está dividido en{' '}
                  <strong>4 clips de 8 segundos MÁXIMO (32s total)</strong> con frases cortas sin
                  marcas registradas. En Google AI Studio / Kling: elige un modelo de{' '}
                  <strong>VIDEO</strong> (ej. Gemini Omni / Veo, <strong>NO</strong> Gemini 4
                  Hydrogen), pon <strong>Aspect ratio = 9:16</strong>,{' '}
                  <strong>Duration = 8s</strong> y abre un <strong>chat nuevo</strong> por cada clip.
                </p>
              </div>

              {/* 7-Day Selector Strip + Scheduled Progress */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-extrabold tracking-wide text-slate-700 uppercase dark:text-slate-300">
                    Semana de {activeNiche.shortLabel}: {scheduledDaysForNiche.length}/7 videos
                    generados o programados
                  </p>
                  {scheduledDaysForNiche.length > 0 && (
                    <button
                      type="button"
                      onClick={resetScheduledWeek}
                      className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-[#EB0A1E] dark:text-slate-400"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reiniciar semana</span>
                    </button>
                  )}
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                  {weeklyPack.map((day) => {
                    const isActive = day.dayNumber === activePackItem.dayNumber;
                    const isScheduled = scheduledDaysForNiche.includes(day.dayNumber);
                    return (
                      <button
                        key={day.dayNumber}
                        type="button"
                        onClick={() => setSelectedPackDay(day.dayNumber)}
                        className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-3 text-left transition-all ${
                          isActive
                            ? 'border-[#EB0A1E] bg-red-50/80 ring-2 ring-[#EB0A1E]/20 dark:border-[#EB0A1E] dark:bg-[#EB0A1E]/15'
                            : isScheduled
                              ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                              : 'border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-white/10 dark:bg-[#0E1219]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-black text-slate-900 dark:text-white">
                            Día {day.dayNumber}
                          </span>
                          {isScheduled && (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          )}
                        </div>
                        <span className="mt-1 truncate text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                          {day.formatTag}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Day Production Workspace */}
              <div className="rounded-3xl border border-slate-200 bg-slate-50/80 p-5 sm:p-6 dark:border-white/10 dark:bg-[#0E1219]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/10">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#EB0A1E] px-3 py-0.5 text-[11px] font-extrabold text-white">
                        {activePackItem.dayLabel}
                      </span>
                      <span className="rounded-full border border-slate-200 bg-white px-3 py-0.5 text-[11px] font-bold text-slate-700 dark:border-white/15 dark:bg-[#141820] dark:text-slate-200">
                        {activePackItem.formatTag}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-black text-slate-900 dark:text-white">
                      {activePackItem.viralTitle}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleScheduledDay(activePackItem.dayNumber)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-extrabold transition-all ${
                      scheduledDaysForNiche.includes(activePackItem.dayNumber)
                        ? 'border-emerald-500 bg-emerald-500 text-white shadow'
                        : 'border-slate-300 bg-white text-slate-800 hover:border-emerald-500 dark:border-white/15 dark:bg-[#141820] dark:text-slate-200'
                    }`}
                  >
                    <CalendarCheck className="h-4 w-4" />
                    <span>
                      {scheduledDaysForNiche.includes(activePackItem.dayNumber)
                        ? 'Programado ✅'
                        : 'Marcar Programado'}
                    </span>
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
                  {/* Left 7 Cols: 4 Atomic 8-Second Clips (32s total) */}
                  <div className="min-w-0 space-y-4 lg:col-span-7">
                    {activePackItem.scenes.map((scene) => {
                      const clipKey = `${selectedNicheId}:${activePackItem.dayNumber}:${scene.clipNumber}`;
                      const clipDone = Boolean(doneClipsMap[clipKey]);
                      const promptCopyId = `veo-clip-${activePackItem.dayNumber}-${scene.clipNumber}`;

                      return (
                        <div
                          key={scene.clipNumber}
                          className={`rounded-2xl border p-4 shadow-xs transition-colors ${
                            clipDone
                              ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-500/35 dark:bg-emerald-950/15'
                              : 'border-indigo-200 bg-white dark:border-indigo-500/30 dark:bg-[#141820]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-lg bg-indigo-600 px-2 py-0.5 text-[10px] font-black text-white uppercase">
                                Clip {scene.clipNumber}/4 · {scene.timeRange}
                              </span>
                              <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                                {scene.label}
                              </span>
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                                Máx {scene.maxSeconds}s · {scene.wordCount} pal.
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  toggleClipDone(activePackItem.dayNumber, scene.clipNumber)
                                }
                                className={`cursor-pointer rounded-lg border px-2 py-1 text-[10px] font-extrabold transition ${
                                  clipDone
                                    ? 'border-emerald-500 bg-emerald-500 text-white'
                                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-400 dark:border-white/15 dark:bg-[#0E1219] dark:text-slate-300'
                                }`}
                              >
                                {clipDone ? 'Generado ✓' : 'Marcar clip'}
                              </button>
                              <button
                                type="button"
                                onClick={() => copyValue(promptCopyId, scene.prompt)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-xs hover:bg-indigo-500"
                              >
                                {copiedKey === promptCopyId ? (
                                  <>
                                    <Check className="h-3 w-3" />
                                    <span>¡Copiado!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    <span>Copiar 8s</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          <p className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-200">
                            <span className="text-[#EB0A1E]">Diálogo exacto:</span> “
                            {scene.spokenLine}”
                          </p>

                          <pre className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-slate-700 dark:border-white/10 dark:bg-[#0B0D11] dark:text-slate-300">
                            {scene.prompt}
                          </pre>

                          {scene.screenRecordTip && (
                            <p className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                              💡 {scene.screenRecordTip}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Right 5 Cols: Full 30s HeyGen Script, Title, SEO Caption, Pinned Comment */}
                  <div className="min-w-0 space-y-4 lg:col-span-5">
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-500/25 dark:bg-amber-500/10">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold tracking-wide text-amber-800 uppercase dark:text-amber-300">
                          Guion 30s Completo (HeyGen / Hedra / Grabarte)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyValue(
                              `veo-voice-${activePackItem.dayNumber}`,
                              activePackItem.voiceoverScript
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100 dark:border-amber-500/35 dark:bg-[#141820] dark:text-amber-200"
                        >
                          {copiedKey === `veo-voice-${activePackItem.dayNumber}` ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-500" />
                              <span>¡Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copiar 30s</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="mt-2 font-sans text-xs leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-200">
                        {activePackItem.voiceoverScript}
                      </pre>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                          Título (Shorts / TikTok)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyValue(
                              `veo-title-${activePackItem.dayNumber}`,
                              activePackItem.viralTitle
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-[#EB0A1E] dark:border-white/15 dark:bg-[#0E1219] dark:text-slate-200"
                        >
                          {copiedKey === `veo-title-${activePackItem.dayNumber}` ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-500" />
                              <span>¡Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="mt-2 text-xs font-bold text-slate-900 dark:text-white">
                        {activePackItem.viralTitle}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                          Descripción SEO + Hashtags
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyValue(
                              `veo-desc-${activePackItem.dayNumber}`,
                              activePackItem.captionSeo
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-[#EB0A1E] dark:border-white/15 dark:bg-[#0E1219] dark:text-slate-200"
                        >
                          {copiedKey === `veo-desc-${activePackItem.dayNumber}` ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-500" />
                              <span>¡Copiada!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="mt-2 font-sans text-xs leading-relaxed whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                        {activePackItem.captionSeo}
                      </pre>
                    </div>

                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/25 dark:bg-emerald-500/10">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold tracking-wide text-emerald-800 uppercase dark:text-emerald-300">
                          Primer Comentario Fijado (CTA)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyValue(
                              `veo-comment-${activePackItem.dayNumber}`,
                              activePackItem.pinnedComment
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/35 dark:bg-[#141820] dark:text-emerald-200"
                        >
                          {copiedKey === `veo-comment-${activePackItem.dayNumber}` ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>¡Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="mt-2 text-xs font-medium text-emerald-950 dark:text-emerald-100">
                        {activePackItem.pinnedComment}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {blueprintTab === 'identity' && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="min-w-0 space-y-4 lg:col-span-6">
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-500/25 dark:bg-amber-500/10">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-amber-800 uppercase dark:text-amber-300">
                    <Lightbulb className="h-4 w-4" />
                    <span>Ángulo Diferenciador (Para superar al original)</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {blueprint.differentiatorAngle}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                    3 Ideas de Nombre para tu Canal / Cuenta
                  </p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    {blueprint.suggestedNames.map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => copyValue(`name-${name}`, name)}
                        className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs font-black text-slate-900 transition-colors hover:border-[#EB0A1E] dark:border-white/10 dark:bg-[#0E1219] dark:text-white"
                      >
                        <span className="truncate">{name}</span>
                        {copiedKey === `name-${name}` ? (
                          <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:col-span-6 dark:border-white/10 dark:bg-[#0E1219]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold tracking-wide text-slate-700 uppercase dark:text-slate-300">
                    Bio Optimizada Lista para Copiar
                  </p>
                  <button
                    type="button"
                    onClick={() => copyValue('bio', blueprint.optimizedBio)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-[#EB0A1E] dark:border-white/15 dark:bg-[#141820] dark:text-slate-200"
                  >
                    {copiedKey === 'bio' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        <span>¡Copiada!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copiar Bio</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-3 rounded-xl border border-slate-200 bg-white p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap text-slate-800 dark:border-white/10 dark:bg-[#141820] dark:text-slate-200">
                  {blueprint.optimizedBio}
                </pre>
              </div>
            </div>
          )}

          {blueprintTab === 'scripts' && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="min-w-0 space-y-2.5 lg:col-span-6">
                <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                  6 Títulos / Ganchos Listos para Grabar Hoy
                </p>
                {blueprint.readyHooks.map((hook, idx) => (
                  <div
                    key={hook}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#0E1219]"
                  >
                    <p className="text-xs leading-snug font-bold text-slate-800 dark:text-slate-200">
                      <span className="mr-2 text-[#EB0A1E]">#{idx + 1}</span>
                      {hook}
                    </p>
                    <button
                      type="button"
                      onClick={() => copyValue(`hook-${idx}`, hook)}
                      aria-label={`Copiar gancho ${idx + 1}`}
                      className="shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:text-slate-900 dark:border-white/15 dark:bg-[#141820] dark:text-slate-300 dark:hover:text-white"
                    >
                      {copiedKey === `hook-${idx}` ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>

              <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:col-span-6 dark:border-white/10 dark:bg-[#0E1219]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold tracking-wide text-slate-700 uppercase dark:text-slate-300">
                    Estructura de Guion Corto (45-60 seg)
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      copyValue(
                        'full-script',
                        [
                          blueprint.scriptTemplate.hook,
                          blueprint.scriptTemplate.tension,
                          blueprint.scriptTemplate.value,
                          blueprint.scriptTemplate.cta,
                        ].join('\n\n')
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-[#EB0A1E] dark:border-white/15 dark:bg-[#141820] dark:text-slate-200"
                  >
                    {copiedKey === 'full-script' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        <span>¡Guion copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copiar Guion</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-3 space-y-2.5">
                  {[
                    { tag: '1. Gancho', text: blueprint.scriptTemplate.hook, cls: 'border-red-200 dark:border-red-500/30' },
                    { tag: '2. Tensión', text: blueprint.scriptTemplate.tension, cls: 'border-amber-200 dark:border-amber-500/30' },
                    { tag: '3. Valor / Demo', text: blueprint.scriptTemplate.value, cls: 'border-sky-200 dark:border-sky-500/30' },
                    { tag: '4. Cierre / CTA', text: blueprint.scriptTemplate.cta, cls: 'border-emerald-200 dark:border-emerald-500/30' },
                  ].map((part) => (
                    <div
                      key={part.tag}
                      className={`rounded-xl border bg-white p-3 text-xs leading-relaxed text-slate-700 dark:bg-[#141820] dark:text-slate-200 ${part.cls}`}
                    >
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        {part.tag}:{' '}
                      </span>
                      {part.text}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {blueprintTab === 'roadmap' && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="min-w-0 space-y-3 lg:col-span-5">
                <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                  Escalera de Monetización
                </p>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                  <p className="text-xs font-extrabold text-emerald-800 uppercase dark:text-emerald-300">
                    Fase 1 · Dinero Rápido
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {blueprint.monetizationRoadmap.fastCash}
                  </p>
                </div>
                <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-500/30 dark:bg-sky-500/10">
                  <p className="text-xs font-extrabold text-sky-800 uppercase dark:text-sky-300">
                    Fase 2 · Consolidación (Días 8-30)
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {blueprint.monetizationRoadmap.mediumTerm}
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
                  <p className="text-xs font-extrabold text-amber-800 uppercase dark:text-amber-300">
                    Fase 3 · Escala y Automatización
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {blueprint.monetizationRoadmap.scale}
                  </p>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-7">
                <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                  Plan de Ejecución de 7 Días (De 0 a Lanzado)
                </p>
                <div className="mt-3 space-y-2">
                  {blueprint.sevenDayPlan.map((stepText) => (
                    <div
                      key={stepText}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-200"
                    >
                      <Rocket className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EB0A1E]" />
                      <span>{stepText}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {blueprintTab === 'prompt' && (
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Copia este prompt y pégalo en ChatGPT, Claude o Gemini para generar 10 ideas y 3
                  guiones completos modelados de <strong>{analysis.channelName}</strong>:
                </p>
                <button
                  type="button"
                  onClick={() => copyValue('ai-prompt', blueprint.aiMasterPrompt)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#EB0A1E] px-4 py-2 text-xs font-extrabold text-white shadow hover:bg-[#c80818]"
                >
                  {copiedKey === 'ai-prompt' ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>¡Prompt copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copiar Prompt Maestro IA</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-slate-800 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-200">
                {blueprint.aiMasterPrompt}
              </pre>
            </div>
          )}
        </section>

        {/* SECTION 4: Saved Channels Bank */}
        <section className="mt-8">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
            <div>
              <h2 className="font-display text-lg font-black text-slate-900 dark:text-white">
                Banco de Canales Guardados ({savedBank.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Guarda todos los canales que estés probando estos días y marca tu progreso de 7 días.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                ['all', 'investigando', 'modelando', 'publicando', 'monetizando'] as const
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setBankFilter(st)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                    bankFilter === st
                      ? 'bg-[#EB0A1E] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {st === 'all' ? 'Todos' : STATUS_META[st].label}
                </button>
              ))}

              <button
                type="button"
                disabled={savedBank.length === 0}
                onClick={handleExportCsv}
                className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 dark:border-white/15 dark:bg-[#1C222D] dark:text-white ${
                  savedBank.length === 0
                    ? 'cursor-not-allowed opacity-40'
                    : 'cursor-pointer hover:border-slate-300 dark:hover:border-white/30'
                }`}
              >
                <Download className="h-3.5 w-3.5" />
                <span>Exportar CSV</span>
              </button>
            </div>
          </div>

          {filteredBank.length === 0 ? (
            <div className="mt-4 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-white/15 dark:bg-[#141820]/60">
              <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                {savedBank.length === 0
                  ? 'Todavía no has guardado canales en tu Banco'
                  : 'No hay canales en este estado'}
              </p>
              <p className="mx-auto mt-1.5 max-w-lg text-xs text-slate-500 dark:text-slate-400">
                Usa el Radar arriba para abrir YouTube, TikTok, Instagram o Telegram, pega el texto
                del canal que te guste y haz clic en <strong>Guardar Canal en mi Banco</strong>.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredBank.map((item) => {
                const plat = PLATFORM_META[item.platform];
                const niche = getNicheById(item.nicheId);
                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300 hover:shadow-md dark:border-white/10 dark:bg-[#141820] dark:hover:border-white/25"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${plat.badgeCls}`}
                          >
                            {plat.label}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-white/10 dark:text-slate-300">
                            {niche.shortLabel}
                          </span>
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                            {item.replicabilityScore}/100
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => deleteSavedChannel(item.id)}
                          aria-label={`Eliminar ${item.channelName}`}
                          className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/15 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <h3 className="mt-2.5 font-display text-lg font-black text-slate-900 dark:text-white">
                        {item.channelName}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.handle} · {item.subscribersLabel}
                      </p>

                      {item.notes && (
                        <p className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-700 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300">
                          {item.notes}
                        </p>
                      )}

                      {item.topHooks.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1">
                          {item.topHooks.map((h) => (
                            <span
                              key={h}
                              className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200"
                            >
                              {h}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* 7-Day Progress Tracker */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase dark:text-slate-400">
                          <span>Plan 7 días</span>
                          <span>{item.completedDays.length}/7 completados</span>
                        </div>
                        <div className="mt-1.5 grid grid-cols-7 gap-1">
                          {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => {
                            const done = item.completedDays.includes(dayNum);
                            return (
                              <button
                                key={dayNum}
                                type="button"
                                onClick={() => toggleSavedDay(item.id, dayNum)}
                                className={`cursor-pointer rounded-lg border py-1 text-[10px] font-extrabold transition ${
                                  done
                                    ? 'border-emerald-500 bg-emerald-500 text-white'
                                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-400'
                                }`}
                              >
                                D{dayNum}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-slate-200 pt-3.5 dark:border-white/10">
                      <select
                        aria-label={`Estado de ${item.channelName}`}
                        value={item.status}
                        onChange={(e) => updateSavedStatus(item.id, e.target.value as ChannelStatus)}
                        className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
                      >
                        {(Object.keys(STATUS_META) as ChannelStatus[]).map((st) => (
                          <option key={st} value={st}>
                            Estado: {STATUS_META[st].label}
                          </option>
                        ))}
                      </select>

                      <div className="grid grid-cols-2 gap-2">
                        <a
                          href={item.channelUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-[#1C222D] dark:text-slate-200"
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                          <span>Abrir Canal</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => loadIntoAnalyzer(item)}
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#EB0A1E]/30 bg-red-50 px-3 py-2 text-xs font-bold text-[#EB0A1E] hover:bg-red-100 dark:border-[#EB0A1E]/40 dark:bg-[#EB0A1E]/15 dark:text-red-300"
                        >
                          <Link2 className="h-3.5 w-3.5" />
                          <span>Cargar Plan</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
      <AgencyMobileBottomNav active="canales" onNavigate={onNavigate} />
    </div>
  );
}
