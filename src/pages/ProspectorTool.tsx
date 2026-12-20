import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookmarkPlus,
  Briefcase,
  Check,
  CheckCircle2,
  Cloud,
  CloudOff,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Filter,
  Flame,
  Globe,
  Layers,
  Link2,
  MapPin,
  MessageCircle,
  Phone,
  Radar,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AgencyMobileBottomNav } from '../components/AgencyMobileBottomNav';
import { EasySalesMode } from '../components/EasySalesMode';
import { GlobalMassiveFinder } from '../components/GlobalMassiveFinder';
import { InstagramIcon, WhatsAppIcon } from '../components/Icons';
import { ProspectorCrmBoard } from '../components/ProspectorCrmBoard';
import { ThemeToggle } from '../components/ThemeToggle';
import { VenezuelaLocationPicker } from '../components/VenezuelaLocationPicker';
import {
  addDeletedCrmIds,
  clearDeletedCrmIds,
  fetchCloudCrm,
  loadDeletedCrmIds,
  pushCloudCrm,
  resolveInitialWorkspaceKey,
} from '../utils/crmCloudSync';
import {
  advanceCrmFollowUp,
  appendOwnerParam,
  buildWhatsAppDirectHref,
  formatRelativeTimeEs,
  getLeadUrgency,
  loadCrmLeads,
  mergeCrmLeadLists,
  mergeRedisStatsIntoCrm,
  saveCrmLeads,
  upsertCrmLeadFromProspect,
  type CrmChannel,
  type CrmLeadRecord,
  type PreviewStatsDto,
  type WhatsAppLaunchMode,
} from '../utils/crmStore';
import {
  SAMPLE_GOOGLE_MAPS_DUMP,
  buildProspectWhatsAppPitch,
  buildSocialDiscoveryUrl,
  buildSocialDmPitch,
  computeLeadVariantIndex,
  detectNicheFromGoogleMaps,
  exportLeadsToCsv,
  parseGoogleMapsText,
  type DiscoveryPlatform,
  type ParsedProspect,
} from '../utils/googleMapsParser';
import {
  DEFAULT_SELLER_LINES,
  NICHE_TEMPLATES,
  buildPreviewUrl,
  buildShortPreviewUrl,
  normalizeVenezuelanPhone,
  sanitizeSlug,
  saveLocalPreviewCache,
  type PreviewNiche,
} from '../utils/previewBuilder';

const STORAGE_CONTACTED_KEY = 'maom_prospector_contacted_v1';
const STORAGE_CUSTOM_PHONES_KEY = 'maom_prospector_custom_phones_v1';
const STORAGE_NICHE_KEY = 'maom_prospector_niche_v1';
const STORAGE_ZONE_KEY = 'maom_prospector_zone_v1';
const STORAGE_WA_MODE_KEY = 'maom_prospector_wa_mode_v2';
const STORAGE_ACTIVE_SELLER_KEY = 'maom_prospector_active_seller_v1';
const STORAGE_CUSTOM_SELLER_KEY = 'maom_prospector_custom_seller_v1';
const STORAGE_DAILY_SENDS_KEY = 'maom_prospector_daily_sends_v1';
const STORAGE_UI_MODE_KEY = 'maom_prospector_ui_mode_v1';
const STORAGE_GLOBAL_SCANNED_KEY = 'maom_global_scanned_leads_v1';

function loadSavedScannedLeads(): ParsedProspect[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_GLOBAL_SCANNED_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ParsedProspect[]) : [];
  } catch {
    return [];
  }
}

type ProspectorUiMode = 'easy' | 'expert';

function loadSavedUiMode(): ProspectorUiMode {
  if (typeof window === 'undefined') return 'easy';
  try {
    const val = window.localStorage.getItem(STORAGE_UI_MODE_KEY);
    return val === 'expert' ? 'expert' : 'easy';
  } catch {
    return 'easy';
  }
}

type StorageHealthStatus = 'checking' | 'ready' | 'unconfigured';
type StorageProvider = 'redis' | 'none';
type ActiveSellerId = 'linea-1' | 'linea-2' | 'custom';

function loadSavedNiche(): PreviewNiche {
  if (typeof window === 'undefined') return 'salud';
  try {
    const val = window.localStorage.getItem(STORAGE_NICHE_KEY);
    if (val && val in NICHE_TEMPLATES) {
      return val as PreviewNiche;
    }
  } catch {
    // ignore storage errors
  }
  return 'salud';
}

function loadSavedZone(): string {
  if (typeof window === 'undefined') return 'Caracas';
  try {
    return window.localStorage.getItem(STORAGE_ZONE_KEY) || 'Caracas';
  } catch {
    return 'Caracas';
  }
}

function loadCustomPhonesMap(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_CUSTOM_PHONES_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadActiveSellerId(): ActiveSellerId {
  if (typeof window === 'undefined') return 'linea-1';
  try {
    const val = window.localStorage.getItem(STORAGE_ACTIVE_SELLER_KEY);
    if (val === 'linea-1' || val === 'linea-2' || val === 'custom') return val;
  } catch {
    // ignore storage errors
  }
  return 'linea-1';
}

function loadCustomSellerRaw(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(STORAGE_CUSTOM_SELLER_KEY) ?? '';
  } catch {
    return '';
  }
}

function loadDailySendsMap(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_DAILY_SENDS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function loadDefaultWaMode(): WhatsAppLaunchMode {
  if (typeof window === 'undefined') return 'desktop';
  try {
    const saved = window.localStorage.getItem(STORAGE_WA_MODE_KEY);
    if (saved === 'desktop' || saved === 'web' || saved === 'mobile') return saved;
  } catch {
    // ignore storage errors
  }
  return /Android|iPhone|iPad|iPod/i.test(window.navigator.userAgent) ? 'mobile' : 'desktop';
}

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
  const [niche, setNiche] = useState<PreviewNiche>(() => loadSavedNiche());
  const [radarZone, setRadarZone] = useState<string>(() => loadSavedZone());
  const [autoDetectedNiche, setAutoDetectedNiche] = useState<PreviewNiche | null>(null);
  const [priceUsd, setPriceUsd] = useState<number>(150);
  const [includePrice, setIncludePrice] = useState<boolean>(false);
  const [includeClosingHook, setIncludeClosingHook] = useState<boolean>(true);
  const [rotateCopy, setRotateCopy] = useState<boolean>(true);
  const [closingHookText, setClosingHookText] = useState<string>(
    'su dominio propio (.com / .com.ve), sus fotos reales y cualquier cambio a medida'
  );
  const [uiMode, setUiMode] = useState<ProspectorUiMode>(() => loadSavedUiMode());
  const [workspaceKey] = useState<string>(() => resolveInitialWorkspaceKey());
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'offline'>(
    'idle'
  );
  const pushTimerRef = useRef<number | null>(null);
  const [scannedLeads, setScannedLeads] = useState<ParsedProspect[]>(() =>
    loadSavedScannedLeads()
  );
  const [activeTab, setActiveTab] = useState<
    'global' | 'whatsapp' | 'other' | 'website' | 'followup' | 'crm'
  >('global');
  const [crmLeads, setCrmLeads] = useState<CrmLeadRecord[]>(() => loadCrmLeads());
  const [previewStatsBySlug, setPreviewStatsBySlug] = useState<Record<string, PreviewStatsDto>>({});
  const [isSyncingStats, setIsSyncingStats] = useState(false);
  const [lastStatsSyncAt, setLastStatsSyncAt] = useState<string | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'contacted'>('all');
  const [onlyHighRated, setOnlyHighRated] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [contactedMap, setContactedMap] = useState<Record<string, boolean>>(() =>
    loadContactedMap()
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [storageStatus, setStorageStatus] = useState<StorageHealthStatus>('checking');
  const [storageProvider, setStorageProvider] = useState<StorageProvider>('none');
  const [customSlugs, setCustomSlugs] = useState<Record<string, string>>({});
  const [customPhones, setCustomPhones] = useState<Record<string, string>>(() =>
    loadCustomPhonesMap()
  );
  const [publishedSlugs, setPublishedSlugs] = useState<Record<string, string>>({});
  const [isSyncingShortLinks, setIsSyncingShortLinks] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [showStorageGuide, setShowStorageGuide] = useState(true);
  const [waMode, setWaMode] = useState<WhatsAppLaunchMode>(() => loadDefaultWaMode());
  const [activeSellerId, setActiveSellerId] = useState<ActiveSellerId>(() =>
    loadActiveSellerId()
  );
  const [customSellerRaw, setCustomSellerRaw] = useState<string>(() => loadCustomSellerRaw());
  const [dailySendsMap, setDailySendsMap] = useState<Record<string, number>>(() =>
    loadDailySendsMap()
  );
  const [lastSendTimestamp, setLastSendTimestamp] = useState<number | null>(null);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const activeSeller = useMemo(() => {
    if (activeSellerId === 'linea-2') return DEFAULT_SELLER_LINES[1];
    if (activeSellerId === 'custom') {
      const normalized = normalizeVenezuelanPhone(customSellerRaw);
      if (normalized.whatsapp.length >= 10 && customSellerRaw.replace(/\D/g, '').length >= 7) {
        return {
          id: 'custom',
          label: 'Respaldo',
          display: normalized.display,
          whatsapp: normalized.whatsapp,
        };
      }
    }
    return DEFAULT_SELLER_LINES[0];
  }, [activeSellerId, customSellerRaw]);

  const changeSellerLine = (nextId: ActiveSellerId) => {
    setActiveSellerId(nextId);
    try {
      window.localStorage.setItem(STORAGE_ACTIVE_SELLER_KEY, nextId);
    } catch {
      // ignore storage errors
    }
  };

  const changeCustomSellerRaw = (raw: string) => {
    setCustomSellerRaw(raw);
    try {
      window.localStorage.setItem(STORAGE_CUSTOM_SELLER_KEY, raw);
    } catch {
      // ignore storage errors
    }
  };

  const todayKey = getTodayDateKey();
  const activeDailyKey = `${todayKey}:${activeSeller.whatsapp}`;
  const sentTodayOnActive = dailySendsMap[activeDailyKey] ?? 0;

  const recordSendForActiveLine = () => {
    const now = Date.now();
    setNowTick(now);
    setLastSendTimestamp(now);
    const nextMap = {
      ...dailySendsMap,
      [activeDailyKey]: (dailySendsMap[activeDailyKey] ?? 0) + 1,
    };
    setDailySendsMap(nextMap);
    try {
      window.localStorage.setItem(STORAGE_DAILY_SENDS_KEY, JSON.stringify(nextMap));
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    if (!lastSendTimestamp) return;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNowTick(current);
      if (current - lastSendTimestamp >= 45_000) {
        window.clearInterval(timer);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lastSendTimestamp]);

  const cooldownSecondsLeft =
    lastSendTimestamp !== null
      ? Math.max(0, Math.ceil((lastSendTimestamp + 45_000 - nowTick) / 1000))
      : 0;

  const changeWaMode = (nextMode: WhatsAppLaunchMode) => {
    setWaMode(nextMode);
    try {
      window.localStorage.setItem(STORAGE_WA_MODE_KEY, nextMode);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    document.title = 'Prospector Masivo Google Maps | DEMOS PARA TI';
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/preview?health=1', { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as {
          configured?: boolean;
          provider?: StorageProvider;
        };
        setStorageProvider(json.provider ?? 'none');
        setStorageStatus(json.configured ? 'ready' : 'unconfigured');
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setStorageProvider('none');
        setStorageStatus('unconfigured');
      });
    return () => controller.abort();
  }, []);

  const persistContacted = (next: Record<string, boolean>) => {
    setContactedMap(next);
    try {
      window.localStorage.setItem(STORAGE_CONTACTED_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  };

  const selectNiche = (nextNiche: PreviewNiche, fromAuto = false) => {
    setNiche(nextNiche);
    setAutoDetectedNiche(fromAuto ? nextNiche : null);
    try {
      window.localStorage.setItem(STORAGE_NICHE_KEY, nextNiche);
    } catch {
      // ignore storage errors
    }
  };

  const updateRadarZone = (nextZone: string) => {
    setRadarZone(nextZone);
    try {
      window.localStorage.setItem(STORAGE_ZONE_KEY, nextZone);
    } catch {
      // ignore storage errors
    }
  };

  const handleRawTextChange = (nextText: string) => {
    const wasEmpty = !rawText.trim();
    setRawText(nextText);
    if (!nextText.trim()) {
      setAutoDetectedNiche(null);
      return;
    }
    if (wasEmpty) {
      const detected = detectNicheFromGoogleMaps(nextText);
      if (detected) {
        selectNiche(detected, true);
      }
    }
  };

  const updateScannedLeads = useCallback((next: ParsedProspect[]) => {
    setScannedLeads(next);
    try {
      window.localStorage.setItem(STORAGE_GLOBAL_SCANNED_KEY, JSON.stringify(next.slice(0, 300)));
    } catch {
      // ignore quota errors
    }
  }, []);

  const markContacted = (id: string, value: boolean) => {
    persistContacted({ ...contactedMap, [id]: value });
  };

  const updateCustomPhone = (id: string, rawPhone: string) => {
    const next = { ...customPhones };
    if (rawPhone.trim()) {
      next[id] = rawPhone;
    } else {
      delete next[id];
    }
    setCustomPhones(next);
    try {
      window.localStorage.setItem(STORAGE_CUSTOM_PHONES_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const parsed = useMemo(() => parseGoogleMapsText(rawText), [rawText]);

  const resolveEffectiveLead = useCallback(
    (lead: ParsedProspect): ParsedProspect => {
      const manualRaw = customPhones[lead.id]?.trim() ?? '';
      if (manualRaw.replace(/\D/g, '').length >= 7) {
        const norm = normalizeVenezuelanPhone(manualRaw);
        return {
          ...lead,
          phoneDisplay: norm.display,
          phoneTel: norm.tel,
          whatsappNumber: norm.whatsapp,
          hasMobileWhatsApp: norm.isMobile,
        };
      }
      return lead;
    },
    [customPhones]
  );

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://demos-para-ti.vercel.app';

  const getEffectiveSlug = useCallback(
    (lead: ParsedProspect) => sanitizeSlug(customSlugs[lead.id] ?? lead.slug),
    [customSlugs]
  );

  const getEffectiveNiche = useCallback(
    (lead: ParsedProspect): PreviewNiche => lead.detectedNiche ?? niche,
    [niche]
  );

  const getPublishKey = useCallback(
    (lead: ParsedProspect, slugOverride?: string) => {
      const eff = resolveEffectiveLead(lead);
      const effNiche = getEffectiveNiche(lead);
      return `${lead.id}:${effNiche}:${slugOverride ?? getEffectiveSlug(lead)}:${activeSeller.whatsapp}:${eff.whatsappNumber || eff.phoneDisplay}`;
    },
    [activeSeller.whatsapp, getEffectiveNiche, getEffectiveSlug, resolveEffectiveLead]
  );

  const allLeads = useMemo(() => {
    const pasted =
      activeTab === 'website'
        ? [...parsed.whatsappLeads, ...parsed.otherLeads, ...parsed.websiteLeads]
        : [...parsed.whatsappLeads, ...parsed.otherLeads];
    return pasted;
  }, [activeTab, parsed.whatsappLeads, parsed.otherLeads, parsed.websiteLeads]);

  const leadsToPublish = useMemo(() => {
    const seen = new Set<string>();
    const combined: ParsedProspect[] = [];
    for (const lead of [
      ...parsed.whatsappLeads,
      ...parsed.otherLeads,
      ...parsed.websiteLeads,
      ...scannedLeads,
    ]) {
      if (seen.has(lead.id)) continue;
      seen.add(lead.id);
      combined.push(lead);
      if (combined.length >= 200) break;
    }
    return combined;
  }, [parsed.otherLeads, parsed.websiteLeads, parsed.whatsappLeads, scannedLeads]);

  const publishLeadsBatch = useCallback(
    async (leads: ParsedProspect[]): Promise<Record<string, string>> => {
      if (leads.length === 0) return {};

      const resolvedLeads = leads.map((lead) => resolveEffectiveLead(lead));

      for (const eff of resolvedLeads) {
        const slug = getEffectiveSlug(eff);
        const effNiche = getEffectiveNiche(eff);
        saveLocalPreviewCache(slug, {
          n: eff.name,
          t: eff.phoneDisplay,
          d: eff.address,
          r: eff.rating,
          c: eff.reviewsCount,
          h: eff.hours,
          nicho: effNiche,
          s: activeSeller.whatsapp,
        });
      }

      if (storageStatus !== 'ready') return {};

      setIsSyncingShortLinks(true);
      setSyncError(null);
      const newlyPublished: Record<string, string> = {};

      try {
        for (let i = 0; i < resolvedLeads.length; i += 100) {
          const chunk = resolvedLeads.slice(i, i + 100);
          const payload = {
            items: chunk.map((eff) => ({
              id: eff.id,
              slug: getEffectiveSlug(eff),
              n: eff.name,
              t: eff.phoneDisplay,
              d: eff.address,
              r: eff.rating,
              c: eff.reviewsCount,
              h: eff.hours,
              nicho: getEffectiveNiche(eff),
              s: activeSeller.whatsapp,
            })),
          };

          const res = await fetch('/api/preview', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }

          const json = (await res.json()) as {
            ok?: boolean;
            results?: Array<{ id?: string; slug: string }>;
          };

          if (json?.ok && Array.isArray(json.results)) {
            const chunkById = new Map(chunk.map((item) => [item.id, item]));
            for (const item of json.results) {
              if (!item.id) continue;
              const matched = chunkById.get(item.id);
              const phoneToken = matched ? matched.whatsappNumber || matched.phoneDisplay : '';
              const effNiche = matched ? getEffectiveNiche(matched) : niche;
              const shortUrl = buildShortPreviewUrl(origin, item.slug);
              const key = `${item.id}:${effNiche}:${item.slug}:${activeSeller.whatsapp}:${phoneToken}`;
              newlyPublished[key] = shortUrl;
            }
          }
        }

        if (Object.keys(newlyPublished).length > 0) {
          setPublishedSlugs((prev) => ({ ...prev, ...newlyPublished }));
        }
      } catch {
        setSyncError('No se pudo sincronizar con Storage; usando enlace completo de respaldo.');
      } finally {
        setIsSyncingShortLinks(false);
      }

      return newlyPublished;
    },
    [
      activeSeller.whatsapp,
      getEffectiveNiche,
      getEffectiveSlug,
      niche,
      origin,
      resolveEffectiveLead,
      storageStatus,
    ]
  );

  useEffect(() => {
    for (const lead of leadsToPublish) {
      const eff = resolveEffectiveLead(lead);
      const slug = getEffectiveSlug(eff);
      const effNiche = getEffectiveNiche(eff);
      saveLocalPreviewCache(slug, {
        n: eff.name,
        t: eff.phoneDisplay,
        d: eff.address,
        r: eff.rating,
        c: eff.reviewsCount,
        h: eff.hours,
        nicho: effNiche,
        s: activeSeller.whatsapp,
      });
    }
  }, [activeSeller.whatsapp, getEffectiveNiche, getEffectiveSlug, leadsToPublish, resolveEffectiveLead]);

  useEffect(() => {
    if (storageStatus !== 'ready' || leadsToPublish.length === 0) return;
    const pendingLeads = leadsToPublish.filter((lead) => !publishedSlugs[getPublishKey(lead)]);
    if (pendingLeads.length === 0) return;

    const timer = window.setTimeout(() => {
      void publishLeadsBatch(pendingLeads);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [getPublishKey, leadsToPublish, publishLeadsBatch, publishedSlugs, storageStatus]);

  const scheduleCloudPush = useCallback(
    (snapshotLeads: CrmLeadRecord[]) => {
      if (storageStatus !== 'ready') {
        setCloudSyncStatus('offline');
        return;
      }
      if (pushTimerRef.current !== null) {
        window.clearTimeout(pushTimerRef.current);
      }
      pushTimerRef.current = window.setTimeout(() => {
        pushTimerRef.current = null;
        setCloudSyncStatus('syncing');
        const deletedIds = loadDeletedCrmIds();
        void pushCloudCrm(workspaceKey, snapshotLeads, deletedIds)
          .then((res) => {
            if (res.ok && res.configured) {
              clearDeletedCrmIds();
              if (res.statsBySlug && Object.keys(res.statsBySlug).length > 0) {
                setPreviewStatsBySlug((prev) => ({ ...prev, ...res.statsBySlug }));
              }
              setCrmLeads((curr) => {
                const mergedList = mergeCrmLeadLists(curr, res.leads, loadDeletedCrmIds());
                const withStats = res.statsBySlug
                  ? mergeRedisStatsIntoCrm(mergedList, res.statsBySlug).leads
                  : mergedList;
                saveCrmLeads(withStats);
                return withStats;
              });
              setLastStatsSyncAt(new Date().toISOString());
              setCloudSyncStatus('synced');
            } else {
              setCloudSyncStatus('offline');
            }
          })
          .catch(() => {
            setCloudSyncStatus('offline');
          });
      }, 600);
    },
    [storageStatus, workspaceKey]
  );

  const updateCrmLeads = useCallback(
    (updater: (prev: CrmLeadRecord[]) => CrmLeadRecord[], skipCloudPush = false) => {
      setCrmLeads((prev) => {
        const next = updater(prev);
        saveCrmLeads(next);
        if (!skipCloudPush) {
          scheduleCloudPush(next);
        }
        return next;
      });
    },
    [scheduleCloudPush]
  );

  const changeUiMode = (nextMode: ProspectorUiMode) => {
    setUiMode(nextMode);
    try {
      window.localStorage.setItem(STORAGE_UI_MODE_KEY, nextMode);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    return () => {
      if (pushTimerRef.current !== null) {
        window.clearTimeout(pushTimerRef.current);
      }
    };
  }, []);

  const fetchBatchPreviewStats = useCallback(async (slugs: string[]) => {
    const unique = Array.from(new Set(slugs.map((s) => sanitizeSlug(s)).filter(Boolean)));
    if (unique.length === 0) return;

    const aggregated: Record<string, PreviewStatsDto> = {};
    for (let i = 0; i < unique.length; i += 100) {
      const chunk = unique.slice(i, i + 100);
      const res = await fetch(
        `/api/preview?stats=${encodeURIComponent(chunk.join(','))}`,
        { cache: 'no-store' }
      );
      if (!res.ok) continue;
      const json = (await res.json()) as {
        ok?: boolean;
        statsBySlug?: Record<string, PreviewStatsDto>;
      };
      if (json?.ok && json.statsBySlug) {
        Object.assign(aggregated, json.statsBySlug);
      }
    }

    const nowMs = Date.now();
    setLastStatsSyncAt(new Date(nowMs).toISOString());
    if (Object.keys(aggregated).length > 0) {
      setPreviewStatsBySlug((prev) => ({ ...prev, ...aggregated }));
      updateCrmLeads((prev) => {
        const merged = mergeRedisStatsIntoCrm(prev, aggregated, nowMs);
        return merged.changed ? merged.leads : prev;
      });
    }
  }, [updateCrmLeads]);

  const handleRefreshStats = useCallback(() => {
    const slugs = [
      ...crmLeads.map((l) => l.slug),
      ...allLeads.map((l) => getEffectiveSlug(l)),
    ];
    if (slugs.length === 0) return;
    setIsSyncingStats(true);
    void fetchBatchPreviewStats(slugs).finally(() => {
      setIsSyncingStats(false);
    });
  }, [allLeads, crmLeads, fetchBatchPreviewStats, getEffectiveSlug]);

  useEffect(() => {
    if (storageStatus !== 'ready') return;

    let cancelled = false;
    const syncCloudAndStats = () => {
      if (cancelled) return;
      void fetchCloudCrm(workspaceKey)
        .then((cloud) => {
          if (cancelled || !cloud.ok || !cloud.configured) return;
          const nowMs = Date.now();
          setLastStatsSyncAt(new Date(nowMs).toISOString());
          setCloudSyncStatus('synced');

          if (cloud.statsBySlug && Object.keys(cloud.statsBySlug).length > 0) {
            setPreviewStatsBySlug((prev) => ({ ...prev, ...cloud.statsBySlug }));
          }

          let shouldPushBack = false;
          updateCrmLeads((prev) => {
            const deletedIds = loadDeletedCrmIds();
            const merged = mergeCrmLeadLists(prev, cloud.leads, deletedIds);
            const withStats = cloud.statsBySlug
              ? mergeRedisStatsIntoCrm(merged, cloud.statsBySlug, nowMs).leads
              : merged;
            if (prev.length > cloud.leads.length || deletedIds.length > 0) {
              shouldPushBack = true;
            }
            return withStats;
          }, true);

          if (shouldPushBack) {
            scheduleCloudPush(loadCrmLeads());
          }
        })
        .catch(() => {
          if (!cancelled) setCloudSyncStatus('offline');
        });
    };

    const initTimer = window.setTimeout(syncCloudAndStats, 250);
    const intervalId = window.setInterval(syncCloudAndStats, 60_000);
    return () => {
      cancelled = true;
      window.clearTimeout(initTimer);
      window.clearInterval(intervalId);
    };
  }, [scheduleCloudPush, storageStatus, updateCrmLeads, workspaceKey]);

  useEffect(() => {
    if (storageStatus !== 'ready') return;
    const extraSlugs = allLeads.map((l) => getEffectiveSlug(l));
    if (extraSlugs.length === 0) return;

    let cancelled = false;
    const runPoll = () => {
      if (cancelled) return;
      void fetchBatchPreviewStats(extraSlugs).catch(() => undefined);
    };

    const initTimer = window.setTimeout(runPoll, 500);
    const intervalId = window.setInterval(runPoll, 60_000);
    return () => {
      cancelled = true;
      window.clearTimeout(initTimer);
      window.clearInterval(intervalId);
    };
  }, [allLeads, fetchBatchPreviewStats, getEffectiveSlug, storageStatus]);

  const crmMapBySlug = useMemo(() => {
    const map = new Map<string, CrmLeadRecord>();
    for (const item of crmLeads) {
      map.set(item.slug, item);
    }
    return map;
  }, [crmLeads]);

  const crmMapById = useMemo(() => {
    const map = new Map<string, CrmLeadRecord>();
    for (const item of crmLeads) {
      map.set(item.id, item);
    }
    return map;
  }, [crmLeads]);

  const crmDueTodayCount = useMemo(() => {
    let count = 0;
    for (const item of crmLeads) {
      const urg = getLeadUrgency(item, nowTick);
      if (
        urg === 'hot_cta' ||
        urg === 'hot_viewer' ||
        urg === 'due_day2' ||
        urg === 'due_day5'
      ) {
        count += 1;
      }
    }
    return count;
  }, [crmLeads, nowTick]);

  const currentList =
    activeTab === 'whatsapp'
      ? parsed.whatsappLeads
      : activeTab === 'other'
        ? parsed.otherLeads
        : parsed.websiteLeads;

  const filteredList = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return currentList.filter((lead) => {
      const isDone = Boolean(contactedMap[lead.id]);
      if (statusFilter === 'pending' && isDone) return false;
      if (statusFilter === 'contacted' && !isDone) return false;
      if (onlyHighRated) {
        const numericRating = Number.parseFloat(lead.rating.replace(',', '.'));
        if (!Number.isFinite(numericRating) || numericRating < 4.5) return false;
      }
      if (!query) return true;
      return (
        lead.name.toLowerCase().includes(query) ||
        lead.address.toLowerCase().includes(query) ||
        lead.phoneDisplay.toLowerCase().includes(query) ||
        (lead.instagramHandle ?? '').toLowerCase().includes(query) ||
        (lead.tiktokHandle ?? '').toLowerCase().includes(query) ||
        (lead.telegramHandle ?? '').toLowerCase().includes(query)
      );
    });
  }, [currentList, contactedMap, statusFilter, onlyHighRated, searchTerm]);

  const readyPendingCount = parsed.whatsappLeads.filter((l) => !contactedMap[l.id]).length;
  const contactedTotalCount = [
    ...parsed.whatsappLeads,
    ...parsed.otherLeads,
    ...parsed.websiteLeads,
  ].filter((l) => contactedMap[l.id]).length;

  const getPreviewLink = (lead: ParsedProspect, extraPublished?: Record<string, string>) => {
    const eff = resolveEffectiveLead(lead);
    const pubKey = getPublishKey(lead);
    const shortUrl = extraPublished?.[pubKey] ?? publishedSlugs[pubKey];
    if (shortUrl) return shortUrl;

    return buildPreviewUrl(origin, {
      n: eff.name,
      t: eff.phoneDisplay,
      d: eff.address,
      r: eff.rating,
      c: eff.reviewsCount,
      h: eff.hours,
      nicho: getEffectiveNiche(eff),
      s: activeSeller.whatsapp,
    });
  };

  const saveProspectToCrm = useCallback(
    (lead: ParsedProspect, channel: CrmChannel, previewUrlOverride?: string) => {
      const eff = resolveEffectiveLead(lead);
      const effectiveSlug = getEffectiveSlug(eff);
      const pubKey = getPublishKey(lead, effectiveSlug);
      const resolvedUrl =
        previewUrlOverride ||
        publishedSlugs[pubKey] ||
        (storageStatus === 'ready'
          ? buildShortPreviewUrl(origin, effectiveSlug)
          : buildPreviewUrl(origin, {
              n: eff.name,
              t: eff.phoneDisplay,
              d: eff.address,
              r: eff.rating,
              c: eff.reviewsCount,
              h: eff.hours,
              nicho: niche,
              s: activeSeller.whatsapp,
            }));

      updateCrmLeads((prev) =>
        upsertCrmLeadFromProspect({
          lead: eff,
          slug: effectiveSlug,
          nicho: niche,
          previewUrl: resolvedUrl,
          channel,
          existingLeads: prev,
          dealUsd: priceUsd,
        })
      );
    },
    [
      activeSeller.whatsapp,
      getEffectiveSlug,
      getPublishKey,
      niche,
      origin,
      priceUsd,
      publishedSlugs,
      resolveEffectiveLead,
      storageStatus,
      updateCrmLeads,
    ]
  );

  const handleUpdateCrmLead = useCallback(
    (id: string, patch: Partial<CrmLeadRecord>) => {
      const nowIso = new Date().toISOString();
      updateCrmLeads((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch, updatedAt: nowIso } : item))
      );
    },
    [updateCrmLeads]
  );

  const handleAdvanceCrmFollowUp = useCallback(
    (id: string) => {
      updateCrmLeads((prev) =>
        prev.map((item) => (item.id === id ? advanceCrmFollowUp(item) : item))
      );
    },
    [updateCrmLeads]
  );

  const handleDeleteCrmLead = useCallback(
    (id: string) => {
      const target = crmLeads.find((item) => item.id === id);
      addDeletedCrmIds(target ? [id, target.slug] : [id]);
      updateCrmLeads((prev) => prev.filter((item) => item.id !== id));
    },
    [crmLeads, updateCrmLeads]
  );

  const handleClearCrm = useCallback(() => {
    const allIds = crmLeads.flatMap((item) => [item.id, item.slug]);
    addDeletedCrmIds(allIds);
    updateCrmLeads(() => []);
  }, [crmLeads, updateCrmLeads]);

  const handleImportCrmLeads = useCallback(
    (imported: CrmLeadRecord[]) => {
      updateCrmLeads((prev) => {
        const byKey = new Map<string, CrmLeadRecord>();
        for (const item of prev) byKey.set(item.slug || item.id, item);
        for (const item of imported) byKey.set(item.slug || item.id, item);
        return Array.from(byKey.values());
      });
    },
    [updateCrmLeads]
  );

  const handleCopySocialDm = async (lead: ParsedProspect, step: 'hook' | 'demo') => {
    const eff = resolveEffectiveLead(lead);
    let previewUrl = '';
    if (step === 'demo') {
      const pubKey = getPublishKey(lead);
      let extraPublished: Record<string, string> | undefined;
      if (storageStatus === 'ready' && !publishedSlugs[pubKey]) {
        extraPublished = await publishLeadsBatch([lead]);
      }
      previewUrl = getPreviewLink(lead, extraPublished);
    }

    const platform: 'instagram' | 'tiktok' | 'facebook' | 'telegram' =
      lead.source === 'tiktok'
        ? 'tiktok'
        : lead.source === 'facebook'
          ? 'facebook'
          : lead.source === 'telegram'
            ? 'telegram'
            : 'instagram';

    if (step === 'demo') {
      saveProspectToCrm(lead, platform, previewUrl);
    }

    const dmText = buildSocialDmPitch({
      prospect: eff,
      previewUrl,
      step,
      platform,
      includeClosingHook,
      closingHookText,
      priceUsd,
      includePrice,
      variantIndex: rotateCopy ? computeLeadVariantIndex(eff.id) : 0,
    });

    const feedbackKey = `${step}:${eff.id}`;
    try {
      await navigator.clipboard.writeText(dmText);
      setCopiedId(feedbackKey);
      setTimeout(() => setCopiedId((prev) => (prev === feedbackKey ? null : prev)), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const handleExportCsv = () => {
    const allFiltered = [...parsed.whatsappLeads, ...parsed.otherLeads].map((lead) =>
      resolveEffectiveLead(lead)
    );
    if (allFiltered.length === 0) return;

    const shortSlugsMap: Record<string, string> = {};
    for (const lead of allFiltered) {
      const pubKey = getPublishKey(lead);
      if (publishedSlugs[pubKey]) {
        shortSlugsMap[lead.id] = getEffectiveSlug(lead);
      }
    }

    const csvContent = exportLeadsToCsv(
      allFiltered,
      niche,
      origin,
      priceUsd,
      contactedMap,
      includeClosingHook,
      closingHookText,
      shortSlugsMap,
      includePrice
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
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-slate-50 text-slate-900 transition-colors duration-200 selection:bg-[#EB0A1E] selection:text-white dark:bg-[#0B0D11] dark:text-white">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-white/10 dark:bg-[#0B0D11]/92">
        <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3.5 lg:px-8">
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
              onClick={() => onNavigate('/canales')}
              className="hidden cursor-pointer items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-extrabold text-amber-800 transition-colors hover:bg-amber-100 md:inline-flex dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Canales Exitosos</span>
            </button>

            <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EB0A1E] text-white shadow-lg shadow-[#EB0A1E]/25 sm:h-9 sm:w-9">
                <Layers className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-xs font-black tracking-tight text-slate-900 sm:text-base dark:text-white">
                  PROSPECTOR <span className="hidden text-[#EB0A1E] sm:inline">MUNDIAL IA</span>
                </p>
                <p className="hidden truncate text-[11px] font-medium text-slate-500 sm:block dark:text-slate-400">
                  Buscador masivo global · Sin Web, Con Web y Demos en /preview
                </p>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {storageStatus === 'ready' ? (
              <div className="hidden items-center gap-2 2xl:flex">
                <span
                  title={storageProvider === 'redis' ? 'Upstash Redis' : 'Storage'}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-extrabold text-sky-700 dark:border-sky-500/35 dark:bg-sky-500/12 dark:text-sky-300"
                >
                  <Cloud className="h-3.5 w-3.5" />
                  <span>Links Cortos Activos</span>
                </span>
                {allLeads.length > 0 && (
                  <button
                    type="button"
                    disabled={isSyncingShortLinks}
                    onClick={() => {
                      void publishLeadsBatch(allLeads);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-slate-300 hover:text-slate-900 disabled:opacity-50 dark:border-white/15 dark:bg-[#141820] dark:text-slate-200 dark:hover:border-white/30 dark:hover:text-white"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isSyncingShortLinks ? 'animate-spin text-sky-500 dark:text-sky-400' : ''}`}
                    />
                    <span>{isSyncingShortLinks ? 'Publicando...' : 'Sincronizar'}</span>
                  </button>
                )}
              </div>
            ) : storageStatus === 'unconfigured' ? (
              <span
                title="Links Cortos: falta activar Storage"
                className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-extrabold text-amber-700 2xl:inline-flex dark:border-amber-500/35 dark:bg-amber-500/12 dark:text-amber-300"
              >
                <CloudOff className="h-3.5 w-3.5" />
                <span>Storage inactivo</span>
              </span>
            ) : (
              <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-600 2xl:inline-flex dark:border-white/15 dark:bg-white/5 dark:text-slate-300">
                <span>Verificando...</span>
              </span>
            )}

            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-700 2xl:inline-flex dark:border-emerald-500/35 dark:bg-emerald-500/12 dark:text-emerald-400">
              <Users className="h-3.5 w-3.5 shrink-0" />
              <span>{parsed.whatsappLeads.length} WhatsApp listos</span>
            </span>

            <div className="inline-flex items-center gap-0.5 rounded-xl border border-slate-200 bg-slate-100 p-0.5 sm:gap-1 sm:p-1 dark:border-white/15 dark:bg-[#141820]">
              <button
                type="button"
                onClick={() => changeUiMode('easy')}
                className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-extrabold transition-colors sm:px-3 sm:py-1.5 sm:text-xs ${
                  uiMode === 'easy'
                    ? 'bg-[#EB0A1E] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <span className="sm:hidden">Fácil</span>
                <span className="hidden sm:inline">🌟 Modo Fácil</span>
              </button>
              <button
                type="button"
                onClick={() => changeUiMode('expert')}
                className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-extrabold transition-colors sm:px-3 sm:py-1.5 sm:text-xs ${
                  uiMode === 'expert'
                    ? 'bg-slate-900 text-white shadow-xs dark:bg-white dark:text-[#0B0D11]'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <span className="sm:hidden">Experto</span>
                <span className="hidden sm:inline">⚙️ Modo Experto</span>
              </button>
            </div>

            <ThemeToggle compact />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-screen-2xl px-4 pt-6 pb-24 sm:px-6 sm:pt-10 md:pb-10 lg:px-8">
        {uiMode === 'easy' ? (
          <EasySalesMode
            origin={origin}
            niche={niche}
            onSelectNiche={(nextNiche) => selectNiche(nextNiche, false)}
            radarZone={radarZone}
            onChangeZone={updateRadarZone}
            rawText={rawText}
            onChangeRawText={handleRawTextChange}
            pastedLeads={[...parsed.whatsappLeads, ...parsed.otherLeads, ...parsed.websiteLeads]}
            scannedLeads={scannedLeads}
            onChangeScannedLeads={updateScannedLeads}
            contactedMap={contactedMap}
            onMarkContacted={markContacted}
            resolveEffectiveLead={resolveEffectiveLead}
            getPreviewLink={getPreviewLink}
            publishLeadsBatch={publishLeadsBatch}
            publishedSlugs={publishedSlugs}
            getPublishKey={getPublishKey}
            getEffectiveSlug={getEffectiveSlug}
            customPhones={customPhones}
            onUpdateCustomPhone={updateCustomPhone}
            storageStatus={storageStatus}
            waMode={waMode}
            priceUsd={priceUsd}
            activeSeller={activeSeller}
            todaySendsCount={sentTodayOnActive}
            dailySafeLimit={20}
            onRecordSend={recordSendForActiveLine}
            crmLeads={crmLeads}
            dueTodayCount={crmDueTodayCount}
            workspaceKey={workspaceKey}
            cloudSyncStatus={cloudSyncStatus}
            isSyncingStats={isSyncingStats}
            lastStatsSyncAt={lastStatsSyncAt}
            onRefreshStats={handleRefreshStats}
            onSaveProspectToCrm={saveProspectToCrm}
            onUpdateCrmLead={handleUpdateCrmLead}
            onAdvanceCrmFollowUp={handleAdvanceCrmFollowUp}
            onDeleteCrmLead={handleDeleteCrmLead}
            onClearCrm={handleClearCrm}
            onImportCrmLeads={handleImportCrmLeads}
          />
        ) : (
          <>
        {/* Omnichannel Free Social & Maps Discovery Radar */}
        <section className="mb-6 rounded-3xl border border-sky-200 bg-linear-to-r from-sky-50 via-white to-indigo-50/70 p-5 shadow-sm sm:p-6 dark:border-sky-500/25 dark:from-[#131926] dark:via-[#141820] dark:to-[#1A1423] dark:shadow-xl">
          <div className="flex flex-col gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-100/80 px-3 py-1 text-[11px] font-extrabold tracking-widest text-sky-800 uppercase dark:border-sky-500/35 dark:bg-sky-500/12 dark:text-sky-300">
                <Radar className="h-3.5 w-3.5" />
                <span>Radar Omnicanal Gratis · Cero API Keys</span>
              </div>
              <h2 className="mt-2 font-display text-lg font-black text-slate-900 sm:text-xl dark:text-white">
                Busca negocios de{' '}
                <span className="text-sky-600 dark:text-sky-300">
                  {NICHE_TEMPLATES[niche].shortLabel}
                </span>{' '}
                en Redes y Google en 1 clic
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                1) Elige estado/ciudad en Venezuela y abre cualquier red → 2) Copia los resultados (
                <code className="rounded bg-slate-200/80 px-1 py-0.5 text-slate-800 dark:bg-white/10 dark:text-slate-100">
                  Ctrl+A
                </code>{' '}
                y{' '}
                <code className="rounded bg-slate-200/80 px-1 py-0.5 text-slate-800 dark:bg-white/10 dark:text-slate-100">
                  Ctrl+C
                </code>
                ) → 3) Pégalos abajo y generamos sus demos{' '}
                <code className="rounded bg-sky-100 px-1 py-0.5 text-sky-700 dark:bg-white/10 dark:text-sky-300">
                  /preview
                </code>{' '}
                + DMs anti-spam.
              </p>
            </div>

            <VenezuelaLocationPicker
              idPrefix="expert-loc"
              title="Estado, Ciudad y Mapa en Venezuela (24 Estados)"
              value={radarZone}
              onChange={updateRadarZone}
              nicheSearchTerm={NICHE_TEMPLATES[niche].shortLabel}
              nicheLabel={NICHE_TEMPLATES[niche].shortLabel}
              defaultMapOpen={false}
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {(
              [
                {
                  id: 'ig-wa',
                  label: 'IG + WhatsApp 🔥',
                  sub: 'Bios con celular',
                  cls: 'border-pink-200 bg-linear-to-r from-pink-50 to-amber-50 text-pink-800 hover:border-pink-400 dark:border-pink-500/40 dark:from-pink-600/25 dark:to-amber-500/20 dark:text-pink-200',
                },
                {
                  id: 'ig',
                  label: 'Instagram Perfiles',
                  sub: 'Cuentas @ de nicho',
                  cls: 'border-pink-200 bg-pink-50/70 text-pink-800 hover:border-pink-400 dark:border-pink-500/30 dark:bg-pink-500/12 dark:text-pink-200',
                },
                {
                  id: 'tiktok',
                  label: 'TikTok @Negocios',
                  sub: 'Creadores locales',
                  cls: 'border-cyan-200 bg-cyan-50/70 text-cyan-900 hover:border-cyan-400 dark:border-cyan-500/30 dark:bg-cyan-500/12 dark:text-cyan-200',
                },
                {
                  id: 'facebook',
                  label: 'Facebook Páginas',
                  sub: 'Con WhatsApp / Messenger',
                  cls: 'border-blue-200 bg-blue-50/70 text-blue-800 hover:border-blue-400 dark:border-blue-500/30 dark:bg-blue-500/12 dark:text-blue-200',
                },
                {
                  id: 'telegram',
                  label: 'Telegram t.me',
                  sub: 'Canales y chats',
                  cls: 'border-sky-200 bg-sky-50/70 text-sky-800 hover:border-sky-400 dark:border-sky-500/30 dark:bg-sky-500/12 dark:text-sky-200',
                },
                {
                  id: 'google-local',
                  label: 'Google Más Sitios',
                  sub: 'Lista con teléfonos',
                  cls: 'border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:border-emerald-400 dark:border-emerald-500/30 dark:bg-emerald-500/12 dark:text-emerald-200',
                },
              ] as Array<{ id: DiscoveryPlatform; label: string; sub: string; cls: string }>
            ).map((btn) => (
              <a
                key={btn.id}
                href={buildSocialDiscoveryUrl(btn.id, niche, radarZone)}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex flex-col justify-center rounded-2xl border px-3.5 py-2.5 transition-all hover:-translate-y-0.5 ${btn.cls}`}
              >
                <span className="text-xs font-extrabold">{btn.label}</span>
                <span className="mt-0.5 text-[10px] opacity-80">{btn.sub}</span>
              </a>
            ))}
          </div>
        </section>

        {/* Top Config + Bulk Paste Module */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 Cols: Bulk Google Maps Textarea */}
          <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-7 dark:border-white/10 dark:bg-[#141820] dark:shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-widest text-[#EB0A1E] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Paso 1 · Entrada Masiva</span>
                </span>
                <h1 className="mt-1 font-display text-xl font-black text-slate-900 sm:text-2xl dark:text-white">
                  Pega resultados directo de Google Maps
                </h1>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleRawTextChange(SAMPLE_GOOGLE_MAPS_DUMP)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-white/15 dark:bg-[#1C222D] dark:text-slate-200 dark:hover:border-white/30 dark:hover:bg-[#1C222D] dark:hover:text-white"
                >
                  Cargar Ejemplo
                </button>
                {rawText && (
                  <button
                    type="button"
                    onClick={() => handleRawTextChange('')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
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
              onChange={(e) => handleRawTextChange(e.target.value)}
              placeholder="Pega aquí una lista de resultados o la ficha completa de un negocio en Google Maps (incluso con reseñas y 'Agregar sitio web'). El motor extrae nombre, teléfono WhatsApp, rating y descarta reseñas falsas..."
              className="prospector-input mt-4 w-full resize-y rounded-2xl p-4 font-mono text-xs leading-relaxed"
            />

            <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
              Tip: Funciona tanto con la lista lateral de resultados (
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-800 dark:bg-white/10 dark:text-slate-200">
                Indicaciones
              </code>
              ) como con fichas completas con reseñas. Puedes pegar varias búsquedas seguidas; los repetidos se eliminan solos.
            </p>
          </div>

          {/* Right 5 Cols: Niche Selector & Offer Config */}
          <div className="flex min-w-0 flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-5 dark:border-white/10 dark:bg-[#141820] dark:shadow-xl">
            <div className="space-y-5">
              <div>
                <span className="text-[11px] font-extrabold tracking-widest text-[#EB0A1E] uppercase">
                  Paso 2 · Plantilla y Oferta
                </span>
                <h2 className="mt-1 font-display text-xl font-black text-slate-900 dark:text-white">
                  Personaliza tu disparo
                </h2>
              </div>

              {/* Niche Selector */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="prospector-niche"
                    className="block text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                  >
                    Nicho / Plantilla a asignar
                  </label>
                  {autoDetectedNiche === niche && (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/12 dark:text-emerald-300">
                      Auto-detectado ✓
                    </span>
                  )}
                </div>
                <select
                  id="prospector-niche"
                  value={niche}
                  onChange={(e) => selectNiche(e.target.value as PreviewNiche, false)}
                  className="prospector-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-semibold"
                >
                  {(Object.keys(NICHE_TEMPLATES) as PreviewNiche[]).map((key) => (
                    <option key={key} value={key}>
                      {NICHE_TEMPLATES[key].label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price, Closing Hook & Variant Toggles */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={includePrice}
                  onClick={() => setIncludePrice((prev) => !prev)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-[11px] font-bold transition-all ${
                    includePrice
                      ? 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-500/40 dark:bg-sky-500/12 dark:text-sky-300'
                      : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-white/15 dark:bg-[#0E1219] dark:text-slate-400'
                  }`}
                >
                  <span>Precio</span>
                  <span
                    className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                      includePrice ? 'bg-sky-500' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  >
                    <span
                      className={`h-4 w-4 rounded-full bg-white transition-transform ${
                        includePrice ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={includeClosingHook}
                  onClick={() => setIncludeClosingHook((prev) => !prev)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-[11px] font-bold transition-all ${
                    includeClosingHook
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/12 dark:text-emerald-300'
                      : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-white/15 dark:bg-[#0E1219] dark:text-slate-400'
                  }`}
                >
                  <span>Gancho</span>
                  <span
                    className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                      includeClosingHook ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  >
                    <span
                      className={`h-4 w-4 rounded-full bg-white transition-transform ${
                        includeClosingHook ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={rotateCopy}
                  onClick={() => setRotateCopy((prev) => !prev)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-[11px] font-bold transition-all ${
                    rotateCopy
                      ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/12 dark:text-amber-300'
                      : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-white/15 dark:bg-[#0E1219] dark:text-slate-400'
                  }`}
                >
                  <span>5 estilos</span>
                  <span
                    className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                      rotateCopy ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  >
                    <span
                      className={`h-4 w-4 rounded-full bg-white transition-transform ${
                        rotateCopy ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>
              </div>

              {includePrice && (
                <div>
                  <label
                    htmlFor="prospector-price"
                    className="block text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                  >
                    Precio de Oferta ($ USD)
                  </label>
                  <input
                    id="prospector-price"
                    type="number"
                    min={1}
                    value={priceUsd}
                    onChange={(e) => setPriceUsd(Math.max(1, Number(e.target.value) || 150))}
                    className="prospector-input mt-1.5 w-full rounded-xl px-4 py-2.5 text-sm font-bold"
                  />
                </div>
              )}

              {/* Multi-line Sales Selector + Safe Daily Pacing */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#0E1219]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300">
                    Tu línea activa de ventas
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      sentTodayOnActive >= 25
                        ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300'
                        : sentTodayOnActive >= 15
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    }`}
                  >
                    Hoy {activeSeller.display}: {sentTodayOnActive} / 15 seguros
                  </span>
                </div>

                <div className="mt-2 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => changeSellerLine('linea-1')}
                    className={`cursor-pointer rounded-xl border px-2 py-2 text-[11px] font-extrabold transition-all ${
                      activeSellerId === 'linea-1'
                        ? 'border-sky-400 bg-sky-50 text-sky-700 dark:border-sky-400/60 dark:bg-sky-500/15 dark:text-sky-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#141820] dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    0416-0695955
                  </button>
                  <button
                    type="button"
                    onClick={() => changeSellerLine('linea-2')}
                    className={`cursor-pointer rounded-xl border px-2 py-2 text-[11px] font-extrabold transition-all ${
                      activeSellerId === 'linea-2'
                        ? 'border-sky-400 bg-sky-50 text-sky-700 dark:border-sky-400/60 dark:bg-sky-500/15 dark:text-sky-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#141820] dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    0414-5176772
                  </button>
                  <button
                    type="button"
                    onClick={() => changeSellerLine('custom')}
                    className={`cursor-pointer rounded-xl border px-2 py-2 text-[11px] font-extrabold transition-all ${
                      activeSellerId === 'custom'
                        ? 'border-sky-400 bg-sky-50 text-sky-700 dark:border-sky-400/60 dark:bg-sky-500/15 dark:text-sky-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#141820] dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    Otra línea
                  </button>
                </div>

                {activeSellerId === 'custom' && (
                  <input
                    type="tel"
                    aria-label="Número WhatsApp de respaldo"
                    value={customSellerRaw}
                    onChange={(e) => changeCustomSellerRaw(e.target.value)}
                    placeholder="Ej: 0412-1234567"
                    className="prospector-input mt-2 w-full rounded-xl px-3 py-2 text-xs font-bold"
                  />
                )}

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>
                    Actualiza el botón{' '}
                    <strong className="text-slate-800 dark:text-slate-200">Activar web</strong> de tus demos.
                  </span>
                  {cooldownSecondsLeft > 0 ? (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                      Pausa recomendada: {cooldownSecondsLeft}s
                    </span>
                  ) : sentTodayOnActive >= 15 ? (
                    <button
                      type="button"
                      onClick={() =>
                        changeSellerLine(activeSellerId === 'linea-1' ? 'linea-2' : 'linea-1')
                      }
                      className="cursor-pointer font-bold text-sky-600 underline hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200"
                    >
                      Cambiar a {activeSellerId === 'linea-1' ? '0414-5176772' : '0416-0695955'}
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Editable Closing Hook */}
              {includeClosingHook && (
                <div>
                  <label
                    htmlFor="prospector-hook"
                    className="block text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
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

              {/* WhatsApp Launch Mode Toggle */}
              <div>
                <p className="block text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300">
                  Abrir chats desde tu sesión en:
                </p>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => changeWaMode('desktop')}
                    className={`cursor-pointer rounded-xl border px-2.5 py-2 text-xs font-extrabold transition-all ${
                      waMode === 'desktop'
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-[#25D366]/60 dark:bg-[#25D366]/15 dark:text-[#4ade80]'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-white/15 dark:bg-[#0E1219] dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    App PC ⚡
                  </button>
                  <button
                    type="button"
                    onClick={() => changeWaMode('web')}
                    className={`cursor-pointer rounded-xl border px-2.5 py-2 text-xs font-extrabold transition-all ${
                      waMode === 'web'
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-[#25D366]/60 dark:bg-[#25D366]/15 dark:text-[#4ade80]'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-white/15 dark:bg-[#0E1219] dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    WhatsApp Web
                  </button>
                  <button
                    type="button"
                    onClick={() => changeWaMode('mobile')}
                    className={`cursor-pointer rounded-xl border px-2.5 py-2 text-xs font-extrabold transition-all ${
                      waMode === 'mobile'
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-[#25D366]/60 dark:bg-[#25D366]/15 dark:text-[#4ade80]'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-white/15 dark:bg-[#0E1219] dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    Móvil
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  {waMode === 'desktop' ? (
                    <>
                      Salta directo al chat en tu{' '}
                      <strong className="text-slate-800 dark:text-slate-200">
                        App de WhatsApp para Windows
                      </strong>{' '}
                      sin abrir pestañas ni recargar (marca &quot;Permitir siempre&quot; la primera vez).
                    </>
                  ) : waMode === 'web' ? (
                    <>
                      Por seguridad del navegador, WhatsApp Web abre una pestaña nueva cada vez. Para 0 recargas, instala{' '}
                      <strong className="text-slate-800 dark:text-slate-200">
                        WhatsApp para Windows
                      </strong>{' '}
                      y usa{' '}
                      <strong className="text-emerald-700 dark:text-[#4ade80]">App PC ⚡</strong>.
                    </>
                  ) : (
                    <>
                      Abre directo el chat en la app móvil de WhatsApp (
                      <strong className="text-slate-800 dark:text-slate-200">
                        {activeSeller.display}
                      </strong>
                      ) con el mensaje ya escrito; solo presiona Enviar.
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Live Filter Stats Grid */}
            <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-slate-200 pt-5 sm:grid-cols-4 dark:border-white/10">
              <button
                type="button"
                onClick={() => setActiveTab('whatsapp')}
                className={`cursor-pointer rounded-xl border p-3 text-center transition-colors ${
                  activeTab === 'whatsapp'
                    ? 'border-emerald-400 bg-emerald-50/70 dark:border-emerald-500/50 dark:bg-[#0E1219]'
                    : 'border-slate-200/80 bg-slate-50 hover:border-slate-300 dark:border-transparent dark:bg-[#0E1219] dark:hover:border-white/15'
                }`}
              >
                <p className="font-display text-xl font-black text-emerald-600 dark:text-emerald-400">
                  {parsed.whatsappLeads.length}
                </p>
                <p className="text-[10px] font-bold text-slate-500 uppercase dark:text-slate-400">
                  WhatsApp
                </p>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('other')}
                className={`cursor-pointer rounded-xl border p-3 text-center transition-colors ${
                  activeTab === 'other'
                    ? 'border-amber-400 bg-amber-50/70 dark:border-amber-500/50 dark:bg-[#0E1219]'
                    : 'border-slate-200/80 bg-slate-50 hover:border-slate-300 dark:border-transparent dark:bg-[#0E1219] dark:hover:border-white/15'
                }`}
              >
                <p className="font-display text-xl font-black text-amber-600 dark:text-amber-400">
                  {parsed.otherLeads.length}
                </p>
                <p className="text-[10px] font-bold text-slate-500 uppercase dark:text-slate-400">
                  Redes / Llamar
                </p>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('website')}
                className={`cursor-pointer rounded-xl border p-3 text-center transition-colors ${
                  activeTab === 'website'
                    ? 'border-sky-400 bg-sky-50/70 dark:border-sky-500/50 dark:bg-[#0E1219]'
                    : 'border-slate-200/80 bg-slate-50 hover:border-slate-300 dark:border-transparent dark:bg-[#0E1219] dark:hover:border-white/15'
                }`}
              >
                <p className="font-display text-xl font-black text-sky-600 dark:text-sky-300">
                  {parsed.websiteLeads.length}
                </p>
                <p className="text-[10px] font-bold text-slate-500 uppercase dark:text-slate-400">
                  Con Web
                </p>
              </button>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-center dark:border-transparent dark:bg-[#0E1219]">
                <p className="font-display text-xl font-black text-slate-700 dark:text-slate-300">
                  {parsed.duplicatesRemoved}
                </p>
                <p className="text-[10px] font-bold text-slate-500 uppercase dark:text-slate-400">
                  Duplicados
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Storage Setup Guide / Sync Notice */}
        {(storageStatus === 'unconfigured' && showStorageGuide) || syncError ? (
          <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <p className="font-display text-sm font-black text-amber-800 dark:text-amber-300">
                    {syncError
                      ? syncError
                      : 'Activa Vercel Storage en 3 clics para enviar enlaces cortos (/preview/odontoya)'}
                  </p>
                  {!syncError && (
                    <p className="mt-1 leading-relaxed text-amber-800/85 dark:text-amber-100/85">
                      Mientras no esté conectado Storage, los botones envían el enlace largo seguro para no dar error 404. Para activar links cortos en producción:{' '}
                      <strong className="text-amber-950 dark:text-white">
                        Vercel Dashboard → Tu proyecto → Storage → Create Database → Upstash Redis (recomendado, plan gratis 500K/mes) o Vercel Blob → Connect &amp; Redeploy
                      </strong>
                      .
                    </p>
                  )}
                </div>
              </div>
              {!syncError && (
                <button
                  type="button"
                  onClick={() => setShowStorageGuide(false)}
                  className="shrink-0 cursor-pointer rounded-lg border border-amber-300 px-2.5 py-1 text-[11px] font-bold text-amber-800 hover:bg-amber-100 dark:border-amber-400/30 dark:text-amber-200 dark:hover:bg-amber-400/15"
                >
                  Ocultar
                </button>
              )}
            </div>
          </section>
        ) : null}

        {/* Action Toolbar */}
        <section className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('global')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                activeTab === 'global'
                  ? 'bg-[#EB0A1E] text-white shadow-lg shadow-[#EB0A1E]/25'
                  : 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/35 dark:bg-rose-500/12 dark:text-rose-200'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>Buscador Mundial + IA ({scannedLeads.length + parsed.whatsappLeads.length + parsed.otherLeads.length + parsed.websiteLeads.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('whatsapp')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                activeTab === 'whatsapp'
                  ? 'bg-[#25D366] text-white shadow-lg shadow-[#25D366]/20'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300 dark:hover:text-white'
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
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <MessageCircle className="h-4 w-4" />
              <span>Redes Sociales / Llamar ({parsed.otherLeads.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('website')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                activeTab === 'website'
                  ? 'bg-sky-500 text-white shadow-lg dark:text-[#0B0D11]'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Globe className="h-4 w-4" />
              <span>Con Web ({parsed.websiteLeads.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('followup')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                activeTab === 'followup'
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/20'
                  : 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/12 dark:text-rose-200 dark:hover:bg-rose-500/20'
              }`}
            >
              <Flame className="h-4 w-4" />
              <span>Seguimiento Hoy ({crmDueTodayCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('crm')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                activeTab === 'crm'
                  ? 'bg-slate-900 text-white shadow-lg dark:bg-white dark:text-[#0B0D11]'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:text-slate-900 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-200 dark:hover:text-white'
              }`}
            >
              <Briefcase className="h-4 w-4" />
              <span>Mi CRM ({crmLeads.length})</span>
            </button>
          </div>

          {/* Search, Status Filter & Export */}
          {activeTab !== 'followup' && activeTab !== 'crm' && activeTab !== 'global' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filtrar nombre o zona..."
                className="prospector-input rounded-xl py-2 pr-3 pl-8 text-xs font-medium"
              />
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs dark:border-white/10 dark:bg-[#0E1219]">
              <Filter className="ml-1.5 h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
              {(['all', 'pending', 'contacted'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    statusFilter === st
                      ? 'bg-[#EB0A1E] text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {st === 'all' ? 'Todos' : st === 'pending' ? `Pendientes (${readyPendingCount})` : `Contactados (${contactedTotalCount})`}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setOnlyHighRated((prev) => !prev)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors ${
                onlyHighRated
                  ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-400/60 dark:bg-amber-400/15 dark:text-amber-300'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300 dark:hover:border-white/25 dark:hover:text-white'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${onlyHighRated ? 'fill-amber-400 text-amber-400' : 'text-amber-500 dark:text-amber-400'}`} />
              <span>Solo 4.5★+</span>
            </button>

            <button
              type="button"
              disabled={allLeads.length === 0}
              onClick={handleExportCsv}
              className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 transition-colors dark:border-white/15 dark:bg-[#1C222D] dark:text-white ${
                allLeads.length === 0
                  ? 'cursor-not-allowed opacity-40'
                  : 'cursor-pointer hover:border-slate-300 hover:bg-slate-100 dark:hover:border-white/35 dark:hover:bg-[#1C222D]'
              }`}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Exportar CSV</span>
            </button>

            {contactedTotalCount > 0 && (
              <button
                type="button"
                onClick={() => persistContacted({})}
                title="Reiniciar marcas de contactados"
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-400 dark:hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reiniciar</span>
              </button>
            )}
          </div>
          )}
        </section>

        {/* Prospects Board or CRM Follow-Up View */}
        {activeTab === 'global' ? (
          <div className="mt-6">
            <GlobalMassiveFinder
              origin={origin}
              niche={niche}
              onSelectNiche={(nextNiche) => selectNiche(nextNiche, false)}
              radarZone={radarZone}
              onChangeZone={updateRadarZone}
              rawText={rawText}
              onChangeRawText={handleRawTextChange}
              pastedLeads={[...parsed.whatsappLeads, ...parsed.otherLeads, ...parsed.websiteLeads]}
              scannedLeads={scannedLeads}
              onChangeScannedLeads={updateScannedLeads}
              contactedMap={contactedMap}
              onMarkContacted={markContacted}
              resolveEffectiveLead={resolveEffectiveLead}
              getPreviewLink={getPreviewLink}
              publishLeadsBatch={publishLeadsBatch}
              publishedSlugs={publishedSlugs}
              getPublishKey={getPublishKey}
              getEffectiveSlug={getEffectiveSlug}
              storageStatus={storageStatus}
              waMode={waMode}
              priceUsd={priceUsd}
              includePrice={includePrice}
              includeClosingHook={includeClosingHook}
              closingHookText={closingHookText}
              onSaveProspectToCrm={saveProspectToCrm}
              onRecordSend={recordSendForActiveLine}
              customPhones={customPhones}
              onUpdateCustomPhone={updateCustomPhone}
            />
          </div>
        ) : activeTab === 'followup' || activeTab === 'crm' ? (
          <ProspectorCrmBoard
            mode={activeTab}
            leads={crmLeads}
            waMode={waMode}
            priceUsd={priceUsd}
            storageStatus={storageStatus}
            isSyncingStats={isSyncingStats}
            lastStatsSyncAt={lastStatsSyncAt}
            onRefreshStats={handleRefreshStats}
            onUpdateLead={handleUpdateCrmLead}
            onAdvanceFollowUp={handleAdvanceCrmFollowUp}
            onDeleteLead={handleDeleteCrmLead}
            onClearCrm={handleClearCrm}
            onImportLeads={handleImportCrmLeads}
            onRecordSend={recordSendForActiveLine}
          />
        ) : (
        <section className="mt-6">
          {filteredList.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-white/15 dark:bg-[#141820]/60">
              <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {parsed.totalBlocks === 0
                  ? 'Pega tus primeros resultados de Google Maps arriba'
                  : activeTab === 'whatsapp' &&
                      parsed.whatsappLeads.length === 0 &&
                      parsed.otherLeads.length + parsed.websiteLeads.length > 0
                    ? 'Ningún negocio de este bloque tiene celular WhatsApp sin web'
                    : 'No hay prospectos en esta vista con los filtros actuales'}
              </p>
              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500 dark:text-slate-400">
                {parsed.totalBlocks === 0
                  ? 'También puedes hacer clic en "Cargar Ejemplo" para probar el limpiador automático, la vista previa /preview y el envío en 1 clic por WhatsApp.'
                  : activeTab === 'whatsapp' &&
                      parsed.whatsappLeads.length === 0 &&
                      parsed.otherLeads.length + parsed.websiteLeads.length > 0
                    ? `Google Maps oculta los teléfonos en la lista lateral de algunos rubros (como Barberías y Salones). Hay ${parsed.otherLeads.length} negocios sin web en "Redes Sociales / Llamar": entra ahí, abre su Maps en 1 clic y pega su WhatsApp directo en la tarjeta para activarlos.`
                    : 'Prueba cambiar de pestaña o quitar el filtro de búsqueda.'}
              </p>
              {parsed.totalBlocks > 0 && (
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  {parsed.otherLeads.length > 0 && activeTab !== 'other' && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('other')}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-[#0B0D11] transition hover:bg-amber-400"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>Ver Redes Sociales / Llamar ({parsed.otherLeads.length})</span>
                    </button>
                  )}
                  {parsed.websiteLeads.length > 0 && activeTab !== 'website' && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('website')}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-sky-400 dark:text-[#0B0D11]"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>Ver Con Web ({parsed.websiteLeads.length})</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredList.map((lead) => {
                const effLead = resolveEffectiveLead(lead);
                const isContacted = Boolean(contactedMap[lead.id]);
                const effectiveSlug = getEffectiveSlug(lead);
                const pubKey = getPublishKey(lead, effectiveSlug);
                const isShortPublished = Boolean(publishedSlugs[pubKey]);
                const previewHref = getPreviewLink(lead);
                const liveStats = previewStatsBySlug[effectiveSlug];
                const crmMatch = crmMapBySlug.get(effectiveSlug) ?? crmMapById.get(lead.id);
                const cardViews = Math.max(liveStats?.views ?? 0, crmMatch?.views ?? 0);
                const cardCtaClicks = Math.max(liveStats?.ctaClicks ?? 0, crmMatch?.ctaClicks ?? 0);
                const cardLastViewed = liveStats?.lastViewedAt || crmMatch?.lastViewedAt;
                const isInCrm = Boolean(crmMatch);
                const pitchText = buildProspectWhatsAppPitch({
                  prospect: effLead,
                  previewUrl: previewHref,
                  priceUsd,
                  includePrice,
                  includeClosingHook,
                  closingHookText,
                  variantIndex: rotateCopy ? computeLeadVariantIndex(lead.id) : 0,
                });
                const waHref = buildWhatsAppDirectHref(effLead.whatsappNumber, pitchText, waMode);
                const igHref = lead.instagramHandle
                  ? `https://ig.me/m/${lead.instagramHandle}`
                  : `https://www.google.com/search?q=${encodeURIComponent(
                      `site:instagram.com "${lead.name}" ${radarZone || 'Venezuela'}`
                    )}`;
                const tiktokHref = lead.tiktokHandle
                  ? `https://www.tiktok.com/@${lead.tiktokHandle}`
                  : `https://www.google.com/search?q=${encodeURIComponent(
                      `site:tiktok.com/@ "${lead.name}"`
                    )}`;
                const fbHref = lead.facebookHandle
                  ? `https://m.me/${lead.facebookHandle}`
                  : lead.facebookUrl ||
                    `https://www.google.com/search?q=${encodeURIComponent(
                      `site:facebook.com "${lead.name}"`
                    )}`;
                const tgHref = lead.telegramHandle
                  ? `https://t.me/${lead.telegramHandle}`
                  : `https://www.google.com/search?q=${encodeURIComponent(
                      `site:t.me "${lead.name}"`
                    )}`;
                const mapsHref =
                  lead.mapsUrl ||
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${lead.name} ${lead.address}`
                  )}`;

                const sourceLabel =
                  lead.source === 'instagram'
                    ? lead.instagramHandle
                      ? `IG @${lead.instagramHandle}`
                      : 'Instagram'
                    : lead.source === 'tiktok'
                      ? lead.tiktokHandle
                        ? `TikTok @${lead.tiktokHandle}`
                        : 'TikTok'
                      : lead.source === 'facebook'
                        ? 'Facebook'
                        : lead.source === 'telegram'
                          ? lead.telegramHandle
                            ? `Telegram @${lead.telegramHandle}`
                            : 'Telegram'
                          : 'Google Maps';

                return (
                  <article
                    key={lead.id}
                    className={`flex flex-col justify-between rounded-3xl border p-5 shadow-xs transition-all ${
                      isContacted
                        ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-500/40 dark:bg-emerald-950/15'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md dark:border-white/10 dark:bg-[#141820] dark:hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-500 dark:text-amber-400" />
                              <span>
                                {lead.rating} ({lead.reviewsCount})
                              </span>
                            </span>
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700 uppercase dark:bg-white/8 dark:text-slate-300">
                              {NICHE_TEMPLATES[niche].shortLabel}
                            </span>
                            <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold text-sky-700 dark:border-white/10 dark:bg-[#0E1219] dark:text-sky-300">
                              {sourceLabel}
                            </span>
                            {lead.hasWebsite && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                                <Globe className="h-2.5 w-2.5" />
                                <span>Tiene Web</span>
                              </span>
                            )}
                            {cardCtaClicks > 0 ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-black text-white">
                                <Flame className="h-2.5 w-2.5" />
                                <span>Clic Activar ({cardCtaClicks})</span>
                              </span>
                            ) : cardViews > 0 ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-extrabold text-amber-800 dark:bg-amber-400/20 dark:text-amber-300">
                                <Eye className="h-2.5 w-2.5" />
                                <span>
                                  {cardViews} {cardViews === 1 ? 'vista' : 'vistas'}
                                  {cardLastViewed ? ` · ${formatRelativeTimeEs(cardLastViewed, nowTick)}` : ''}
                                </span>
                              </span>
                            ) : null}
                          </div>
                          <h3 className="mt-2.5 font-display text-lg leading-snug font-black text-slate-900 dark:text-white">
                            {lead.name}
                          </h3>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              saveProspectToCrm(
                                lead,
                                effLead.hasMobileWhatsApp
                                  ? 'whatsapp'
                                  : lead.instagramHandle
                                    ? 'instagram'
                                    : 'call',
                                previewHref
                              )
                            }
                            title={isInCrm ? 'Ya está en tu CRM' : 'Guardar en CRM con seguimiento automático'}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-extrabold transition-colors ${
                              isInCrm
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-400 hover:text-sky-700 dark:border-white/15 dark:bg-[#0E1219] dark:text-slate-300 dark:hover:border-sky-400 dark:hover:text-sky-300'
                            }`}
                          >
                            <BookmarkPlus className="h-3 w-3" />
                            <span>{isInCrm ? 'En CRM' : '+ CRM'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => markContacted(lead.id, !isContacted)}
                            title={isContacted ? 'Marcar como pendiente' : 'Marcar como contactado'}
                            className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all ${
                              isContacted
                                ? 'border-emerald-500 bg-emerald-500 text-white'
                                : 'border-slate-300 bg-slate-50 text-slate-400 hover:border-emerald-500 hover:text-emerald-600 dark:border-white/20 dark:bg-[#0E1219] dark:hover:border-emerald-400 dark:hover:text-emerald-400'
                            }`}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                        <p className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EB0A1E]" />
                          <span>{lead.address}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span className="font-bold text-slate-900 dark:text-white">
                            {effLead.phoneDisplay}
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{lead.hours}</p>
                      </div>

                      {!lead.hasMobileWhatsApp && (
                        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 p-2.5 dark:border-amber-500/25 dark:bg-amber-500/8">
                          <label
                            htmlFor={`phone-manual-${lead.id}`}
                            className="block text-[10px] font-extrabold tracking-wide text-amber-800 uppercase dark:text-amber-300"
                          >
                            Pegar WhatsApp (actualiza demo y botón)
                          </label>
                          <div className="mt-1 flex items-center gap-1.5">
                            <input
                              id={`phone-manual-${lead.id}`}
                              type="tel"
                              value={customPhones[lead.id] ?? ''}
                              onChange={(e) => updateCustomPhone(lead.id, e.target.value)}
                              placeholder="Ej. 0412-9360419"
                              className="prospector-input min-w-0 flex-1 rounded-lg px-2.5 py-1.5 font-mono text-xs"
                            />
                            {effLead.hasMobileWhatsApp && (
                              <span className="shrink-0 rounded-lg bg-emerald-100 px-2 py-1 text-[10px] font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                                Listo ✓
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Short Link Slug Editor */}
                      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-white/10 dark:bg-[#0E1219]">
                        <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                          <span className="inline-flex items-center gap-1 text-slate-500 uppercase dark:text-slate-400">
                            <Link2 className="h-3 w-3 text-sky-600 dark:text-sky-400" />
                            <span>Link personalizado</span>
                          </span>
                          <span
                            className={
                              isShortPublished
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : storageStatus === 'ready'
                                  ? 'text-sky-700 dark:text-sky-300'
                                  : 'text-amber-700 dark:text-amber-300'
                            }
                          >
                            {isShortPublished
                              ? '✓ Corto listo'
                              : storageStatus === 'ready'
                                ? 'Sincronizando...'
                                : 'Respaldo largo'}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-1 text-[11px]">
                          <span className="shrink-0 font-mono text-slate-500">/preview/</span>
                          <input
                            type="text"
                            aria-label={`Slug personalizado para ${lead.name}`}
                            value={customSlugs[lead.id] ?? lead.slug}
                            onChange={(e) => {
                              const rawVal = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
                              setCustomSlugs((prev) => ({ ...prev, [lead.id]: rawVal }));
                            }}
                            onBlur={() => {
                              const clean = getEffectiveSlug(lead);
                              setCustomSlugs((prev) => ({ ...prev, [lead.id]: clean }));
                            }}
                            className="prospector-input min-w-0 flex-1 rounded-lg px-2 py-1 font-mono text-[11px] font-bold text-sky-700 dark:text-sky-300"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 dark:border-white/10">
                      {/* Open Social / Demo Links */}
                      <div className="grid grid-cols-3 gap-1.5">
                        <a
                          href={appendOwnerParam(previewHref)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            saveLocalPreviewCache(effectiveSlug, {
                              n: effLead.name,
                              t: effLead.phoneDisplay,
                              d: effLead.address,
                              r: effLead.rating,
                              c: effLead.reviewsCount,
                              h: effLead.hours,
                              nicho: niche,
                              s: activeSeller.whatsapp,
                            });
                          }}
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-[11px] font-bold text-slate-700 transition-colors hover:border-sky-400 hover:bg-sky-50 dark:border-white/15 dark:bg-[#1C222D] dark:text-white dark:hover:border-sky-400 dark:hover:bg-[#1C222D]"
                        >
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                          <span>Demo</span>
                        </a>

                        <a
                          href={igHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-[11px] font-bold text-slate-700 transition-colors hover:border-pink-400 hover:bg-pink-50 dark:border-white/15 dark:bg-[#1C222D] dark:text-white dark:hover:border-pink-400 dark:hover:bg-[#1C222D]"
                        >
                          <InstagramIcon className="h-3.5 w-3.5 shrink-0 text-pink-600 dark:text-pink-400" />
                          <span>IG DM</span>
                        </a>

                        <a
                          href={tiktokHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-[11px] font-bold text-slate-700 transition-colors hover:border-cyan-400 hover:bg-cyan-50 dark:border-white/15 dark:bg-[#1C222D] dark:text-white dark:hover:border-cyan-400 dark:hover:bg-[#1C222D]"
                        >
                          <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-600 dark:text-cyan-300" />
                          <span>TikTok</span>
                        </a>

                        <a
                          href={fbHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-[11px] font-bold text-slate-700 transition-colors hover:border-blue-400 hover:bg-blue-50 dark:border-white/15 dark:bg-[#1C222D] dark:text-white dark:hover:border-blue-400 dark:hover:bg-[#1C222D]"
                        >
                          <MessageCircle className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                          <span>FB Chat</span>
                        </a>

                        <a
                          href={tgHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-[11px] font-bold text-slate-700 transition-colors hover:border-sky-400 hover:bg-sky-50 dark:border-white/15 dark:bg-[#1C222D] dark:text-white dark:hover:border-sky-400 dark:hover:bg-[#1C222D]"
                        >
                          <Send className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                          <span>Telegram</span>
                        </a>

                        <a
                          href={mapsHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-[11px] font-bold text-slate-700 transition-colors hover:border-[#EB0A1E] hover:bg-red-50 dark:border-white/15 dark:bg-[#1C222D] dark:text-white dark:hover:border-[#EB0A1E] dark:hover:bg-[#1C222D]"
                        >
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#EB0A1E]" />
                          <span>Maps</span>
                        </a>
                      </div>

                      {/* 2-Step Safe Anti-Spam DM Copy Buttons */}
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopySocialDm(lead, 'hook')}
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-pink-200 bg-pink-50 px-2.5 py-2 text-[11px] font-extrabold text-pink-700 transition-colors hover:bg-pink-100 dark:border-pink-500/35 dark:bg-pink-500/12 dark:text-pink-200 dark:hover:bg-pink-500/20"
                        >
                          {copiedId === `hook:${lead.id}` ? (
                            <>
                              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                              <span className="text-emerald-700 dark:text-emerald-300">¡DM 1 copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 shrink-0" />
                              <span>DM 1 (Sin link)</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopySocialDm(lead, 'demo')}
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-2.5 py-2 text-[11px] font-extrabold text-sky-700 transition-colors hover:bg-sky-100 dark:border-sky-500/35 dark:bg-sky-500/12 dark:text-sky-200 dark:hover:bg-sky-500/20"
                        >
                          {copiedId === `demo:${lead.id}` ? (
                            <>
                              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                              <span className="text-emerald-700 dark:text-emerald-300">¡DM 2 copiado!</span>
                            </>
                          ) : (
                            <>
                              <Link2 className="h-3.5 w-3.5 shrink-0" />
                              <span>DM 2 (Con Demo)</span>
                            </>
                          )}
                        </button>
                      </div>

                      {effLead.hasMobileWhatsApp ? (
                        <a
                          href={waHref}
                          target={waMode === 'desktop' ? undefined : '_blank'}
                          rel={waMode === 'desktop' ? undefined : 'noopener noreferrer'}
                          onClick={() => {
                            markContacted(lead.id, true);
                            saveProspectToCrm(lead, 'whatsapp', previewHref);
                            recordSendForActiveLine();
                            if (storageStatus === 'ready' && !isShortPublished) {
                              void publishLeadsBatch([lead]);
                            }
                          }}
                          className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 font-display text-xs font-black text-white shadow-lg transition-all hover:-translate-y-0.5 sm:text-sm ${
                            isContacted
                              ? 'bg-emerald-700 hover:bg-emerald-600'
                              : 'bg-[#25D366] shadow-[#25D366]/20 hover:bg-[#1ebe5b]'
                          }`}
                        >
                          <WhatsAppIcon className="h-4 w-4" />
                          <span>
                            {includePrice
                              ? isContacted
                                ? `Reenviar WhatsApp ($${priceUsd}) ✅`
                                : `Enviar WhatsApp ($${priceUsd})`
                              : isContacted
                                ? 'Reenviar WhatsApp ✅'
                                : 'Enviar WhatsApp'}
                          </span>
                        </a>
                      ) : lead.instagramHandle ? (
                        <a
                          href={igHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            markContacted(lead.id, true);
                            saveProspectToCrm(lead, 'instagram', previewHref);
                            if (storageStatus === 'ready' && !isShortPublished) {
                              void publishLeadsBatch([lead]);
                            }
                          }}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] px-4 py-3 font-display text-xs font-black text-white shadow-lg transition-all hover:brightness-110 sm:text-sm"
                        >
                          <InstagramIcon className="h-4 w-4" />
                          <span>
                            {isContacted
                              ? `Abrir DM IG (@${lead.instagramHandle}) ✅`
                              : `Enviar DM en Instagram (@${lead.instagramHandle})`}
                          </span>
                        </a>
                      ) : lead.telegramHandle ? (
                        <a
                          href={tgHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            markContacted(lead.id, true);
                            saveProspectToCrm(lead, 'telegram', previewHref);
                            if (storageStatus === 'ready' && !isShortPublished) {
                              void publishLeadsBatch([lead]);
                            }
                          }}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0088CC] px-4 py-3 font-display text-xs font-black text-white shadow-lg transition-all hover:brightness-110 sm:text-sm"
                        >
                          <Send className="h-4 w-4" />
                          <span>Abrir Telegram (@{lead.telegramHandle})</span>
                        </a>
                      ) : lead.tiktokHandle ? (
                        <a
                          href={tiktokHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            markContacted(lead.id, true);
                            saveProspectToCrm(lead, 'tiktok', previewHref);
                            if (storageStatus === 'ready' && !isShortPublished) {
                              void publishLeadsBatch([lead]);
                            }
                          }}
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-cyan-50 px-4 py-3 font-display text-xs font-black text-cyan-900 transition-colors hover:bg-cyan-100 sm:text-sm dark:border-cyan-400/40 dark:bg-[#0E1821] dark:text-cyan-200 dark:hover:bg-cyan-500/20"
                        >
                          <Sparkles className="h-4 w-4" />
                          <span>Abrir TikTok (@{lead.tiktokHandle})</span>
                        </a>
                      ) : lead.facebookUrl ? (
                        <a
                          href={fbHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            markContacted(lead.id, true);
                            saveProspectToCrm(lead, 'facebook', previewHref);
                            if (storageStatus === 'ready' && !isShortPublished) {
                              void publishLeadsBatch([lead]);
                            }
                          }}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1877F2] px-4 py-3 font-display text-xs font-black text-white transition-all hover:brightness-110 sm:text-sm"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>Abrir Chat Facebook / Messenger</span>
                        </a>
                      ) : effLead.phoneTel ? (
                        <a
                          href={`tel:${effLead.phoneTel}`}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 font-display text-xs font-black text-[#0B0D11] transition-colors hover:bg-amber-400 sm:text-sm"
                        >
                          <Phone className="h-4 w-4" />
                          <span>Llamar {effLead.phoneDisplay}</span>
                        </a>
                      ) : (
                        <a
                          href={igHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-pink-200 bg-pink-50 px-4 py-3 text-xs font-bold text-pink-700 hover:bg-pink-100 dark:border-pink-500/35 dark:bg-pink-500/10 dark:text-pink-200 dark:hover:bg-pink-500/20"
                        >
                          <InstagramIcon className="h-4 w-4" />
                          <span>Buscar Instagram para enviar DM</span>
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
        )}
          </>
        )}
      </main>
      <AgencyMobileBottomNav active="prospector" onNavigate={onNavigate} />
    </div>
  );
}
