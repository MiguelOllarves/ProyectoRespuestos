import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  Filter,
  Globe,
  Link2,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Radar,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import type { CrmChannel, WhatsAppLaunchMode } from '../utils/crmStore';
import { appendOwnerParam, buildWhatsAppDirectHref } from '../utils/crmStore';
import {
  SAMPLE_GOOGLE_MAPS_DUMP,
  buildSocialDiscoveryUrl,
  exportLeadsToCsv,
  normalizeBusinessName,
  type CsvLeadExtraMeta,
  type DiscoveryPlatform,
  type LeadWebAudit,
  type ParsedProspect,
} from '../utils/googleMapsParser';
import {
  BUSINESS_SIZE_META,
  matchesBusinessSizeFilter,
  type BusinessSize,
  type BusinessSizeFilter,
} from '../utils/businessSize';
import {
  AI_TIER_META,
  SEGMENT_META,
  buildQualifiedSalesPitch,
  qualifyAndSegmentLeads,
  type QualifiedLead,
} from '../utils/leadQualifier';
import {
  NICHE_TEMPLATES,
  normalizeVenezuelanPhone,
  slugifyBusinessName,
  type PreviewNiche,
} from '../utils/previewBuilder';
import { InstagramIcon, WhatsAppIcon } from './Icons';
import { VenezuelaLocationPicker } from './VenezuelaLocationPicker';

interface GlobalPresetCity {
  city: string;
  country: string;
  countryCode: string;
  flag: string;
}

const WORLD_PRESETS: readonly GlobalPresetCity[] = [
  { city: 'Miami', country: 'Estados Unidos', countryCode: 'US', flag: '🇺🇸' },
  { city: 'Madrid', country: 'España', countryCode: 'ES', flag: '🇪🇸' },
  { city: 'Barcelona', country: 'España', countryCode: 'ES', flag: '🇪🇸' },
  { city: 'Bogotá', country: 'Colombia', countryCode: 'CO', flag: '🇨🇴' },
  { city: 'CDMX', country: 'México', countryCode: 'MX', flag: '🇲🇽' },
  { city: 'Buenos Aires', country: 'Argentina', countryCode: 'AR', flag: '🇦🇷' },
  { city: 'Santiago', country: 'Chile', countryCode: 'CL', flag: '🇨🇱' },
  { city: 'Lima', country: 'Perú', countryCode: 'PE', flag: '🇵🇪' },
  { city: 'Panamá', country: 'Panamá', countryCode: 'PA', flag: '🇵🇦' },
  { city: 'Quito', country: 'Ecuador', countryCode: 'EC', flag: '🇪🇨' },
  { city: 'Santo Domingo', country: 'República Dominicana', countryCode: 'DO', flag: '🇩🇴' },
  { city: 'Orlando', country: 'Estados Unidos', countryCode: 'US', flag: '🇺🇸' },
  { city: 'São Paulo', country: 'Brasil', countryCode: 'BR', flag: '🇧🇷' },
  { city: 'Londres', country: 'Reino Unido', countryCode: 'GB', flag: '🇬🇧' },
];

const NICHE_CHIPS: Array<{ id: PreviewNiche | 'all'; emoji: string; label: string }> = [
  { id: 'all', emoji: '🌐', label: 'Todos los Nichos' },
  { id: 'salud', emoji: '🦷', label: 'Odontología / Salud' },
  { id: 'automotriz', emoji: '🚗', label: 'Repuestos / Taller' },
  { id: 'barberia', emoji: '💈', label: 'Barbería' },
  { id: 'salon', emoji: '💅', label: 'Salón / Estética' },
  { id: 'tecnico', emoji: '❄️', label: 'Aire / Técnico' },
  { id: 'gastronomia', emoji: '🍔', label: 'Comida / Café' },
  { id: 'pasteleria', emoji: '🎂', label: 'Pastelería' },
  { id: 'reposteria', emoji: '🍪', label: 'Galletas / Postres' },
  { id: 'fundacion', emoji: '💚', label: 'Fundaciones / ONG' },
  { id: 'futbol', emoji: '⚽', label: 'Fútbol / Academia' },
];

interface GlobalApiLead {
  id: string;
  name: string;
  niche: PreviewNiche;
  categoryLabel: string;
  address: string;
  city: string;
  country: string;
  countryCode: string;
  mapsUrl: string;
  phoneDisplay: string;
  phoneTel: string;
  whatsappNumber: string;
  hasMobileWhatsApp: boolean;
  email?: string;
  websiteUrl?: string;
  bioLinkUrl?: string;
  hasRealWebsite: boolean;
  instagramHandle?: string;
  tiktokHandle?: string;
  facebookUrl?: string;
  facebookHandle?: string;
  telegramHandle?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  xHandle?: string;
  hours: string;
  source: 'osm' | 'nominatim';
  isChain?: boolean;
  businessSize?: BusinessSize;
}

interface ScanStatsSummary {
  rawScanned: number;
  totalReturned: number;
  withContact: number;
  withoutWeb: number;
  withWeb: number;
  smallCount?: number;
  mediumCount?: number;
  excludedBigChains?: number;
  mirrorUsed: string;
  locationLabel: string;
}

type SegmentTab =
  | 'recommended'
  | 'sin_web_hot'
  | 'sin_web_social'
  | 'con_web_upsell'
  | 'solo_llamada'
  | 'all';

interface GlobalMassiveFinderProps {
  origin: string;
  niche: PreviewNiche;
  onSelectNiche: (next: PreviewNiche) => void;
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
  storageStatus: 'checking' | 'ready' | 'unconfigured';
  waMode: WhatsAppLaunchMode;
  priceUsd: number;
  includePrice?: boolean;
  includeClosingHook?: boolean;
  closingHookText?: string;
  onSaveProspectToCrm: (lead: ParsedProspect, channel: CrmChannel, previewUrl?: string) => void;
  onRecordSend: () => void;
  customPhones?: Record<string, string>;
  onUpdateCustomPhone?: (id: string, rawPhone: string) => void;
}

function mapApiLeadToProspect(item: GlobalApiLead): ParsedProspect {
  const normName = normalizeBusinessName(item.name);
  return {
    id: item.id,
    slug: slugifyBusinessName(item.name),
    normalizedName: normName || item.id,
    name: item.name,
    rating: '4.7',
    reviewsCount: '0',
    address: item.address,
    hours: item.hours || 'Horario por confirmar',
    phoneDisplay: item.phoneDisplay || 'Sin teléfono',
    phoneTel: item.phoneTel || '',
    whatsappNumber: item.whatsappNumber || '',
    hasMobileWhatsApp: Boolean(item.hasMobileWhatsApp),
    hasWebsite: Boolean(item.hasRealWebsite),
    source: item.source,
    mapsUrl: item.mapsUrl,
    email: item.email,
    websiteUrl: item.websiteUrl,
    bioLinkUrl: item.bioLinkUrl,
    instagramHandle: item.instagramHandle,
    tiktokHandle: item.tiktokHandle,
    facebookUrl: item.facebookUrl,
    facebookHandle: item.facebookHandle,
    telegramHandle: item.telegramHandle,
    linkedinUrl: item.linkedinUrl,
    youtubeUrl: item.youtubeUrl,
    xHandle: item.xHandle,
    country: item.country,
    countryCode: item.countryCode,
    city: item.city,
    categoryLabel: item.categoryLabel,
    detectedNiche: item.niche,
    isChain: Boolean(item.isChain),
    businessSize: item.businessSize,
    rawBlock: `${item.name} · ${item.address}`,
  };
}

function mergeProspectLists(existing: ParsedProspect[], incoming: ParsedProspect[]): ParsedProspect[] {
  const seenNames = new Set<string>();
  const seenPhones = new Set<string>();
  const result: ParsedProspect[] = [];

  for (const lead of [...existing, ...incoming]) {
    const nameKey = lead.normalizedName ? `${lead.normalizedName}:${(lead.city ?? '').toLowerCase()}` : '';
    const phoneKey = lead.whatsappNumber || lead.phoneTel.replace(/\D/g, '');
    if (nameKey && seenNames.has(nameKey)) continue;
    if (phoneKey && phoneKey.length >= 9 && !lead.isChain && seenPhones.has(phoneKey)) continue;
    if (nameKey) seenNames.add(nameKey);
    if (phoneKey && phoneKey.length >= 9 && !lead.isChain) seenPhones.add(phoneKey);
    result.push(lead);
  }
  return result;
}

export function GlobalMassiveFinder({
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
  storageStatus,
  waMode,
  priceUsd,
  includePrice = false,
  includeClosingHook = true,
  closingHookText = 'su dominio propio (.com / .com.ve), sus fotos reales y cualquier cambio a medida',
  onSaveProspectToCrm,
  onRecordSend,
  customPhones = {},
  onUpdateCustomPhone,
}: GlobalMassiveFinderProps) {
  const [scope, setScope] = useState<'global' | 'venezuela'>('global');
  const [worldCity, setWorldCity] = useState<string>('Miami');
  const [worldCountry, setWorldCountry] = useState<string>('Estados Unidos');
  const [worldCountryCode, setWorldCountryCode] = useState<string>('US');
  const [scanNiche, setScanNiche] = useState<PreviewNiche | 'all'>('all');
  const [sizeFilter, setSizeFilter] = useState<BusinessSizeFilter>('pyme');
  const [customKeyword, setCustomKeyword] = useState<string>('');
  const [appendMode, setAppendMode] = useState<boolean>(true);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [lastScanStats, setLastScanStats] = useState<ScanStatsSummary | null>(null);
  const [auditingIds, setAuditingIds] = useState<Record<string, boolean>>({});
  const [auditMap, setAuditMap] = useState<Record<string, LeadWebAudit>>({});

  const [segmentTab, setSegmentTab] = useState<SegmentTab>('recommended');
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [onlyWithContact, setOnlyWithContact] = useState<boolean>(true);
  const [onlyPending, setOnlyPending] = useState<boolean>(false);
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [publishingIds, setPublishingIds] = useState<Record<string, boolean>>({});
  const [localPhones, setLocalPhones] = useState<Record<string, string>>({});

  const activeCity = useMemo(() => {
    if (scope === 'global') return worldCity.trim() || 'Miami';
    const firstPart = radarZone.split(',')[0]?.trim();
    return firstPart || 'Caracas';
  }, [radarZone, scope, worldCity]);

  const activeCountry = scope === 'global' ? worldCountry.trim() : 'Venezuela';
  const activeCountryCode = scope === 'global' ? worldCountryCode : 'VE';
  const discoveryZoneLabel =
    scope === 'global' ? [activeCity, activeCountry].filter(Boolean).join(' ') : radarZone || 'Caracas';

  const getPhoneOverride = (leadId: string) => customPhones[leadId] ?? localPhones[leadId] ?? '';
  const setPhoneOverride = (leadId: string, val: string) => {
    if (onUpdateCustomPhone) {
      onUpdateCustomPhone(leadId, val);
    } else {
      setLocalPhones((prev) => ({ ...prev, [leadId]: val }));
    }
  };

  // Merge pasted + live scanned leads, attach audits and manual phone overrides
  const unifiedLeads = useMemo(() => {
    const merged = mergeProspectLists(pastedLeads, scannedLeads);
    return merged.map((lead) => {
      let resolved = resolveEffectiveLead(lead);
      const localRaw = localPhones[lead.id]?.trim() ?? '';
      if (!onUpdateCustomPhone && localRaw.replace(/\D/g, '').length >= 7) {
        const norm = normalizeVenezuelanPhone(localRaw);
        resolved = {
          ...resolved,
          phoneDisplay: norm.display,
          phoneTel: norm.tel,
          whatsappNumber: norm.whatsapp,
          hasMobileWhatsApp: norm.isMobile,
        };
      }
      const audit = auditMap[lead.id];
      return audit ? { ...resolved, audit } : resolved;
    });
  }, [auditMap, localPhones, onUpdateCustomPhone, pastedLeads, resolveEffectiveLead, scannedLeads]);

  const rawSummary = useMemo(
    () => qualifyAndSegmentLeads(unifiedLeads, niche),
    [niche, unifiedLeads]
  );

  const summary = useMemo(() => {
    const filteredAll = rawSummary.all.filter((q) =>
      matchesBusinessSizeFilter(q.businessSize, sizeFilter)
    );
    return {
      all: filteredAll,
      recommended: filteredAll.filter((q) => q.aiRecommended),
      sinWebHot: filteredAll.filter((q) => q.segment === 'sin_web_hot'),
      sinWebSocial: filteredAll.filter((q) => q.segment === 'sin_web_social'),
      conWebUpsell: filteredAll.filter((q) => q.segment === 'con_web_upsell'),
      soloLlamada: filteredAll.filter((q) => q.segment === 'solo_llamada'),
      withAnyContactCount: filteredAll.filter((q) => q.hasAnyContact).length,
      smallCount: rawSummary.smallCount,
      mediumCount: rawSummary.mediumCount,
      bigCount: rawSummary.bigCount,
    };
  }, [rawSummary, sizeFilter]);

  const activeTabList = useMemo((): QualifiedLead[] => {
    switch (segmentTab) {
      case 'recommended':
        return summary.recommended;
      case 'sin_web_hot':
        return summary.sinWebHot;
      case 'sin_web_social':
        return summary.sinWebSocial;
      case 'con_web_upsell':
        return summary.conWebUpsell;
      case 'solo_llamada':
        return summary.soloLlamada;
      case 'all':
        return summary.all;
    }
  }, [segmentTab, summary]);

  const visibleList = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    return activeTabList.filter((item) => {
      if (onlyWithContact && !item.hasAnyContact) return false;
      if (onlyPending && contactedMap[item.lead.id]) return false;
      if (!q) return true;
      const l = item.lead;
      return (
        l.name.toLowerCase().includes(q) ||
        l.address.toLowerCase().includes(q) ||
        (l.city ?? '').toLowerCase().includes(q) ||
        (l.country ?? '').toLowerCase().includes(q) ||
        item.recommendedOffer.toLowerCase().includes(q) ||
        (l.email ?? '').toLowerCase().includes(q) ||
        (l.instagramHandle ?? '').toLowerCase().includes(q) ||
        (l.phoneDisplay ?? '').toLowerCase().includes(q)
      );
    });
  }, [activeTabList, contactedMap, onlyPending, onlyWithContact, searchFilter]);

  const handleRunGlobalScan = async () => {
    setIsScanning(true);
    setScanError(null);
    try {
      const params = new URLSearchParams({
        city: activeCity,
        country: activeCountry,
        niche: scanNiche,
        size: sizeFilter,
        limit: '100',
      });
      if (customKeyword.trim()) params.set('query', customKeyword.trim());

      const res = await fetch(`/api/global-search?${params.toString()}`);
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        location?: { city: string; country: string };
        stats?: Omit<ScanStatsSummary, 'locationLabel'>;
        leads?: GlobalApiLead[];
      };

      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'No se pudo completar el escaneo global.');
      }

      const incoming = (json.leads ?? []).map(mapApiLeadToProspect);
      const nextList = appendMode ? mergeProspectLists(scannedLeads, incoming) : incoming;
      onChangeScannedLeads(nextList);

      if (storageStatus === 'ready' && incoming.length > 0) {
        void publishLeadsBatch(incoming.slice(0, 100));
      }

      if (json.stats) {
        setLastScanStats({
          ...json.stats,
          locationLabel: `${json.location?.city ?? activeCity}, ${json.location?.country ?? activeCountry}`,
        });
      }

      // Switch user automatically to most useful populated tab
      const projected = qualifyAndSegmentLeads(mergeProspectLists(pastedLeads, nextList), niche);
      if (projected.recommended.length > 0) setSegmentTab('recommended');
      else if (projected.sinWebHot.length > 0) setSegmentTab('sin_web_hot');
      else if (projected.sinWebSocial.length > 0) setSegmentTab('sin_web_social');
      else if (projected.conWebUpsell.length > 0) setSegmentTab('con_web_upsell');
      else setSegmentTab('all');
    } catch (error) {
      setScanError(
        error instanceof Error ? error.message : 'Error consultando fuentes gratuitas globales.'
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleAuditWebsite = async (item: QualifiedLead) => {
    const targetUrl = item.lead.websiteUrl;
    if (!targetUrl) return;
    setAuditingIds((prev) => ({ ...prev, [item.lead.id]: true }));
    try {
      const res = await fetch(`/api/global-search?audit=${encodeURIComponent(targetUrl)}`);
      const json = (await res.json()) as { ok?: boolean; audit?: LeadWebAudit };
      if (res.ok && json.ok && json.audit) {
        setAuditMap((prev) => ({ ...prev, [item.lead.id]: json.audit as LeadWebAudit }));
      }
    } finally {
      setAuditingIds((prev) => ({ ...prev, [item.lead.id]: false }));
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setPasteNotice('Portapapeles vacío. Copia resultados en Google Maps o Redes.');
        return;
      }
      onChangeRawText(rawText.trim() ? `${rawText}\n\n${text}` : text);
      setPasteNotice('¡Listo! Sumado y clasificado por IA abajo.');
      window.setTimeout(() => setPasteNotice(null), 3000);
    } catch {
      setPasteNotice('Haz clic en el cuadro y presiona Ctrl+V para pegar.');
    }
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const ensureShortDemoUrl = async (item: QualifiedLead): Promise<string> => {
    const pubKey = getPublishKey(item.lead);
    if (publishedSlugs[pubKey]) {
      return publishedSlugs[pubKey];
    }
    if (storageStatus === 'ready') {
      setPublishingIds((prev) => ({ ...prev, [item.lead.id]: true }));
      try {
        const extra = await publishLeadsBatch([item.lead]);
        const shortUrl = extra[pubKey] ?? publishedSlugs[pubKey];
        if (shortUrl) return shortUrl;
      } finally {
        setPublishingIds((prev) => ({ ...prev, [item.lead.id]: false }));
      }
    }
    return getPreviewLink(item.lead);
  };

  const handleCopyPitchWithShortLink = async (item: QualifiedLead) => {
    const shortDemoUrl = await ensureShortDemoUrl(item);
    const finalPitch = buildQualifiedSalesPitch({
      qualified: item,
      previewUrl: shortDemoUrl,
      priceUsd,
      includePrice,
      channel: item.bestChannel,
    });
    await handleCopyText(`pitch:${item.lead.id}`, finalPitch);
  };

  const handleWhatsAppWithShortLink = async (item: QualifiedLead) => {
    const shortDemoUrl = await ensureShortDemoUrl(item);
    const finalPitch = buildQualifiedSalesPitch({
      qualified: item,
      previewUrl: shortDemoUrl,
      priceUsd,
      includePrice,
      channel: 'whatsapp',
    });
    const href = buildWhatsAppDirectHref(item.lead.whatsappNumber, finalPitch, waMode);
    onMarkContacted(item.lead.id, true);
    onSaveProspectToCrm(item.lead, 'whatsapp', shortDemoUrl);
    onRecordSend();
    if (typeof window !== 'undefined') {
      window.open(href, waMode === 'desktop' ? '_self' : '_blank', 'noopener,noreferrer');
    }
  };

  const handleExportAllCsv = async () => {
    if (summary.all.length === 0) return;

    let extraPublished: Record<string, string> = {};
    if (storageStatus === 'ready') {
      const pending = summary.all
        .map((q) => q.lead)
        .filter((lead) => !publishedSlugs[getPublishKey(lead)])
        .slice(0, 200);
      if (pending.length > 0) {
        extraPublished = await publishLeadsBatch(pending);
      }
    }

    const shortSlugsMap: Record<string, string> = {};
    const extraMetaMap: Record<string, CsvLeadExtraMeta> = {};
    for (const q of summary.all) {
      const pubKey = getPublishKey(q.lead);
      if (publishedSlugs[pubKey] || extraPublished[pubKey]) {
        shortSlugsMap[q.lead.id] = getEffectiveSlug(q.lead);
      }
      extraMetaMap[q.lead.id] = {
        aiScore: q.aiScore,
        segmentLabel: q.segmentLabel,
        businessSize: q.businessSizeLabel,
        recommendedOffer: q.recommendedOffer,
        aiReasons: q.aiReasons.join(' | '),
      };
    }
    const csv = exportLeadsToCsv(
      summary.all.map((q) => q.lead),
      niche,
      origin,
      priceUsd,
      contactedMap,
      includeClosingHook,
      closingHookText,
      shortSlugsMap,
      includePrice,
      extraMetaMap
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prospectos-globales-ia-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const totalCount = Math.max(1, summary.all.length);
  const discoveryPlatforms: Array<{
    id: DiscoveryPlatform;
    label: string;
    cls: string;
  }> = [
    {
      id: 'google-local',
      label: '📍 Google Local',
      cls: 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100 dark:border-sky-500/35 dark:bg-sky-500/12 dark:text-sky-200',
    },
    {
      id: 'ig-wa',
      label: '📸 IG + WA',
      cls: 'border-pink-200 bg-pink-50 text-pink-800 hover:bg-pink-100 dark:border-pink-500/35 dark:bg-pink-500/12 dark:text-pink-200',
    },
    {
      id: 'tiktok',
      label: '🎵 TikTok',
      cls: 'border-cyan-200 bg-cyan-50 text-cyan-900 hover:bg-cyan-100 dark:border-cyan-500/35 dark:bg-cyan-500/12 dark:text-cyan-200',
    },
    {
      id: 'facebook',
      label: '📘 Facebook',
      cls: 'border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100 dark:border-blue-500/35 dark:bg-blue-500/12 dark:text-blue-200',
    },
    {
      id: 'telegram',
      label: '✈️ Telegram',
      cls: 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100 dark:border-sky-500/35 dark:bg-sky-500/12 dark:text-sky-200',
    },
    {
      id: 'linkedin',
      label: '💼 LinkedIn',
      cls: 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:border-indigo-500/35 dark:bg-indigo-500/12 dark:text-indigo-200',
    },
    {
      id: 'email',
      label: '📧 Correos',
      cls: 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/35 dark:bg-amber-500/12 dark:text-amber-200',
    },
    {
      id: 'ig',
      label: '🔎 Perfiles IG',
      cls: 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-500/35 dark:bg-rose-500/12 dark:text-rose-200',
    },
  ];

  const mapsLaunchUrl = `https://www.google.com/maps/search/${encodeURIComponent(
    `${customKeyword.trim() || (scanNiche === 'all' ? 'negocios' : NICHE_TEMPLATES[scanNiche].shortLabel)} ${discoveryZoneLabel}`
  )}`;

  return (
    <div className="space-y-6">
      {/* Balanced 2-Column Global Scanner + Import/AI Radar */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        {/* LEFT COLUMN: Worldwide Location + Multi-Niche + Auto-Scan */}
        <section className="flex min-w-0 flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6 dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-[11px] font-black text-sky-800 dark:bg-sky-500/20 dark:text-sky-300">
                  <Radar className="h-3.5 w-3.5" />
                  <span>BUSCADOR MASIVO MUNDIAL · 100% GRATIS</span>
                </span>
                <h2 className="mt-2 font-display text-lg font-black text-slate-900 sm:text-xl dark:text-white">
                  Escanea cualquier ciudad, país y nicho
                </h2>
              </div>

              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs font-extrabold dark:border-white/15 dark:bg-[#0E1219]">
                <button
                  type="button"
                  onClick={() => setScope('global')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1.5 transition-colors ${
                    scope === 'global'
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                  }`}
                >
                  🌎 Mundial
                </button>
                <button
                  type="button"
                  onClick={() => setScope('venezuela')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1.5 transition-colors ${
                    scope === 'venezuela'
                      ? 'bg-[#EB0A1E] text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                  }`}
                >
                  🇻🇪 Venezuela
                </button>
              </div>
            </div>

            {scope === 'global' ? (
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#0E1219]">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="global-city-input"
                      className="block text-[10px] font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400"
                    >
                      Ciudad o Zona
                    </label>
                    <input
                      id="global-city-input"
                      type="text"
                      value={worldCity}
                      onChange={(e) => {
                        setWorldCity(e.target.value);
                        setWorldCountryCode('');
                      }}
                      placeholder="Ej. Madrid, Miami, Bogotá, CDMX..."
                      className="prospector-input mt-1 w-full rounded-xl px-3 py-2 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="global-country-input"
                      className="block text-[10px] font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400"
                    >
                      País
                    </label>
                    <input
                      id="global-country-input"
                      type="text"
                      value={worldCountry}
                      onChange={(e) => {
                        setWorldCountry(e.target.value);
                        setWorldCountryCode('');
                      }}
                      placeholder="Ej. España, Estados Unidos, Colombia..."
                      className="prospector-input mt-1 w-full rounded-xl px-3 py-2 text-xs font-bold"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {WORLD_PRESETS.map((preset) => {
                    const active =
                      worldCity.toLowerCase() === preset.city.toLowerCase() &&
                      worldCountry.toLowerCase() === preset.country.toLowerCase();
                    return (
                      <button
                        key={`${preset.countryCode}-${preset.city}`}
                        type="button"
                        onClick={() => {
                          setWorldCity(preset.city);
                          setWorldCountry(preset.country);
                          setWorldCountryCode(preset.countryCode);
                        }}
                        className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          active
                            ? 'border-sky-500 bg-sky-600 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 dark:border-white/10 dark:bg-[#141820] dark:text-slate-300'
                        }`}
                      >
                        {preset.flag} {preset.city}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <VenezuelaLocationPicker
                idPrefix="global-ve-loc"
                title="Estado y Ciudad en Venezuela (24 Estados)"
                value={radarZone}
                onChange={onChangeZone}
                nicheSearchTerm={
                  scanNiche === 'all' ? 'negocios' : NICHE_TEMPLATES[scanNiche].shortLabel
                }
                nicheLabel={scanNiche === 'all' ? 'Todos' : NICHE_TEMPLATES[scanNiche].shortLabel}
                defaultMapOpen={false}
              />
            )}

            {/* Multi-Niche Selector */}
            <div>
              <p className="mb-1.5 text-[10px] font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                Nicho a escanear (o barrido masivo de todos)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {NICHE_CHIPS.map((chip) => {
                  const active = scanNiche === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => {
                        setScanNiche(chip.id);
                        if (chip.id !== 'all') onSelectNiche(chip.id);
                      }}
                      className={`cursor-pointer rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-[#0B0D11]'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300'
                      }`}
                    >
                      {chip.emoji} {chip.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5">
                <input
                  type="text"
                  aria-label="Palabra clave libre (opcional)"
                  value={customKeyword}
                  onChange={(e) => setCustomKeyword(e.target.value)}
                  placeholder="O busca cualquier rubro libre: abogados, veterinaria, gimnasio, inmobiliaria, hotel, spa..."
                  className="prospector-input w-full rounded-xl px-3.5 py-2 text-xs font-medium"
                />
              </div>
            </div>

            {/* Business Size Filter (Small & Medium PyME focus) */}
            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                  Tamaño de negocio (evita cadenas gigantes como Multimax / KFC)
                </p>
                {summary.bigCount > 0 && sizeFilter !== 'all' && (
                  <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300">
                    {summary.bigCount} grandes ocultos
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {(
                  [
                    {
                      id: 'pyme' as BusinessSizeFilter,
                      label: `🏪 Pequeños y Medianos (${rawSummary.smallCount + rawSummary.mediumCount})`,
                      activeCls:
                        'border-emerald-500 bg-emerald-600 text-white shadow-xs',
                    },
                    {
                      id: 'pequeno' as BusinessSizeFilter,
                      label: `🧑 Pequeños (${rawSummary.smallCount})`,
                      activeCls:
                        'border-teal-500 bg-teal-600 text-white shadow-xs',
                    },
                    {
                      id: 'mediano' as BusinessSizeFilter,
                      label: `🏢 Medianos (${rawSummary.mediumCount})`,
                      activeCls:
                        'border-violet-500 bg-violet-600 text-white shadow-xs',
                    },
                    {
                      id: 'all' as BusinessSizeFilter,
                      label: `🌎 Todos (${rawSummary.all.length})`,
                      activeCls:
                        'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-[#0B0D11]',
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSizeFilter(opt.id)}
                    className={`cursor-pointer rounded-xl border px-2 py-2 text-[11px] font-extrabold transition-colors ${
                      sizeFilter === opt.id
                        ? opt.activeCls
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isScanning}
                onClick={() => void handleRunGlobalScan()}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#EB0A1E] px-5 py-3.5 font-display text-sm font-black text-white shadow-lg shadow-[#EB0A1E]/20 transition-all hover:bg-[#c80818] disabled:cursor-wait disabled:opacity-70"
              >
                {isScanning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Escaneando {activeCity}...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>🚀 Escanear Internet Ahora ({activeCity})</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setAppendMode((prev) => !prev)}
                title="Sumar nuevos resultados sin borrar los anteriores"
                className={`cursor-pointer rounded-xl border px-3 py-3 text-[11px] font-extrabold transition-colors ${
                  appendMode
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-white/15 dark:bg-[#0E1219] dark:text-slate-300'
                }`}
              >
                {appendMode ? '✓ Acumular' : 'Reemplazar'}
              </button>
            </div>

            {scanError && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 dark:border-red-500/35 dark:bg-red-500/10 dark:text-red-300">
                {scanError}
              </p>
            )}

            {lastScanStats && (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/12 dark:text-emerald-300">
                ✅ {lastScanStats.locationLabel}: {lastScanStats.totalReturned} negocios únicos ({lastScanStats.withContact} con contacto · {lastScanStats.withoutWeb} sin web · {lastScanStats.withWeb} con web
                {lastScanStats.excludedBigChains ? ` · ${lastScanStats.excludedBigChains} cadenas grandes excluidas` : ''}).
              </p>
            )}

            {/* Quick Multi-Network Worldwide Launchers */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[10px] font-extrabold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  O abre búsquedas directas en 8 canales:
                </span>
                <a
                  href={mapsLaunchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-extrabold text-sky-600 hover:underline dark:text-sky-400"
                >
                  Abrir Google Maps ↗
                </a>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {discoveryPlatforms.map((btn) => (
                  <a
                    key={btn.id}
                    href={buildSocialDiscoveryUrl(btn.id, scanNiche, discoveryZoneLabel, {
                      countryCode: activeCountryCode,
                      customKeyword: customKeyword.trim() || undefined,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center justify-center rounded-xl border px-2 py-1.5 text-[11px] font-extrabold transition-colors ${btn.cls}`}
                  >
                    {btn.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Smart Paste + Live AI Qualification Radar */}
        <section className="flex min-w-0 flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6 dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-[11px] font-black text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                  CALIFICADOR IA + IMPORTADOR
                </span>
                <h2 className="mt-2 font-display text-lg font-black text-slate-900 dark:text-white">
                  Pega de Google Maps / Redes y la IA clasifica todo
                </h2>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handlePasteClipboard()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-black text-white hover:bg-slate-700 dark:bg-white dark:text-[#0B0D11]"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" />
                  <span>Pegar</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeRawText(SAMPLE_GOOGLE_MAPS_DUMP)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-[#1C222D] dark:text-slate-200"
                >
                  Ejemplo
                </button>
                {(rawText || scannedLeads.length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      onChangeRawText('');
                      onChangeScannedLeads([]);
                      setLastScanStats(null);
                    }}
                    title="Limpiar resultados pegados y escaneados"
                    className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {pasteNotice && (
              <p className="text-xs font-bold text-sky-700 dark:text-sky-300">{pasteNotice}</p>
            )}

            <textarea
              aria-label="Pegar resultados de Google Maps, Instagram, TikTok, Facebook o Telegram"
              rows={5}
              value={rawText}
              onChange={(e) => onChangeRawText(e.target.value)}
              placeholder="Pega resultados de Google Maps, Instagram, TikTok, Facebook, Telegram o correos de cualquier país. Detectamos teléfonos internacionales (+1, +34, +57, +52, +58...), redes, correos y sitios web automáticamente."
              className="prospector-input w-full resize-y rounded-2xl p-3 font-mono text-xs leading-relaxed"
            />
          </div>

          {/* Live AI Qualification Breakdown Card (eliminates empty right column!) */}
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#0E1219]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#EB0A1E]" />
                <span className="font-display text-sm font-black text-slate-900 dark:text-white">
                  Radar IA de Oportunidades
                </span>
              </div>
              <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-800 dark:bg-white/10 dark:text-slate-200">
                {summary.all.length} analizados · {summary.withAnyContactCount} contactables
              </span>
            </div>

            <div className="mt-3 space-y-2.5 text-xs">
              {(
                [
                  {
                    key: 'recommended' as SegmentTab,
                    label: '⭐ Recomendados IA (Mayor cierre)',
                    count: summary.recommended.length,
                    barCls: 'bg-rose-500',
                    valCls: 'text-rose-700 dark:text-rose-300',
                  },
                  {
                    key: 'sin_web_hot' as SegmentTab,
                    label: '🔥 Sin Web + WhatsApp directo',
                    count: summary.sinWebHot.length,
                    barCls: 'bg-emerald-500',
                    valCls: 'text-emerald-700 dark:text-emerald-300',
                  },
                  {
                    key: 'sin_web_social' as SegmentTab,
                    label: '📱 Sin Web + Redes / Correo',
                    count: summary.sinWebSocial.length,
                    barCls: 'bg-pink-500',
                    valCls: 'text-pink-700 dark:text-pink-300',
                  },
                  {
                    key: 'con_web_upsell' as SegmentTab,
                    label: '🌐 Con Web (Rediseño / Bot / Sistema)',
                    count: summary.conWebUpsell.length,
                    barCls: 'bg-sky-500',
                    valCls: 'text-sky-700 dark:text-sky-300',
                  },
                  {
                    key: 'solo_llamada' as SegmentTab,
                    label: '📞 Solo Llamada / Fijo',
                    count: summary.soloLlamada.length,
                    barCls: 'bg-amber-500',
                    valCls: 'text-amber-700 dark:text-amber-300',
                  },
                ] as const
              ).map((row) => {
                const pct = summary.all.length === 0 ? 0 : Math.round((row.count / totalCount) * 100);
                return (
                  <button
                    key={row.key}
                    type="button"
                    onClick={() => setSegmentTab(row.key)}
                    className="block w-full cursor-pointer rounded-xl p-1 text-left transition-colors hover:bg-white dark:hover:bg-white/5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-700 dark:text-slate-200">{row.label}</span>
                      <span className={`font-display font-black ${row.valCls}`}>{row.count}</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                      <div
                        className={`h-full rounded-full ${row.barCls} transition-all duration-300`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              💡 Los negocios con web también se guardan: pulsa <strong>Auditar Web</strong> en cualquier tarjeta para detectar si no tiene HTTPS, no abre bien en celular o le falta botón de WhatsApp y enviarle un pitch ganador.
            </p>
          </div>
        </section>
      </div>

      {/* Segment Filter Tabs + Toolbar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'recommended', label: `⭐ Recomendados IA (${summary.recommended.length})`, activeCls: 'bg-rose-600 text-white shadow-sm' },
              { id: 'sin_web_hot', label: `🔥 Sin Web + WA (${summary.sinWebHot.length})`, activeCls: 'bg-[#25D366] text-white shadow-sm' },
              { id: 'sin_web_social', label: `📱 Sin Web + Redes (${summary.sinWebSocial.length})`, activeCls: 'bg-pink-600 text-white shadow-sm' },
              { id: 'con_web_upsell', label: `🌐 Con Web / Upsell (${summary.conWebUpsell.length})`, activeCls: 'bg-sky-600 text-white shadow-sm' },
              { id: 'solo_llamada', label: `📞 Solo Llamada (${summary.soloLlamada.length})`, activeCls: 'bg-amber-500 text-[#0B0D11] shadow-sm' },
              { id: 'all', label: `Todo (${summary.all.length})`, activeCls: 'bg-slate-900 text-white dark:bg-white dark:text-[#0B0D11]' },
            ] as Array<{ id: SegmentTab; label: string; activeCls: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSegmentTab(tab.id)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all ${
                segmentTab === tab.id
                  ? tab.activeCls
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filtrar nombre, país, oferta o @red..."
                className="prospector-input rounded-xl py-1.5 pr-3 pl-8 text-xs font-medium"
              />
            </div>

            <button
              type="button"
              onClick={() => setOnlyWithContact((prev) => !prev)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                onlyWithContact
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300'
              }`}
            >
              <Filter className="h-3 w-3" />
              <span>Solo contactables</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlyPending((prev) => !prev)}
              className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold ${
                onlyPending
                  ? 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300'
                  : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-300'
              }`}
            >
              Solo pendientes
            </button>
          </div>

          <button
            type="button"
            disabled={summary.all.length === 0}
            onClick={() => void handleExportAllCsv()}
            className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-extrabold text-slate-800 dark:border-white/15 dark:bg-[#1C222D] dark:text-white ${
              summary.all.length === 0 ? 'cursor-not-allowed opacity-40' : 'cursor-pointer hover:bg-slate-100'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Exportar TODO CSV (Score IA)</span>
          </button>
        </div>
      </section>

      {/* Segmented Qualified Cards Grid */}
      {visibleList.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-white/15 dark:bg-[#141820]/60">
          <p className="font-display text-lg font-black text-slate-900 dark:text-white">
            {summary.all.length === 0
              ? 'Pulsa “Escanear Internet Ahora” para buscar clientes en todo el mundo'
              : 'No hay prospectos en esta pestaña con los filtros actuales'}
          </p>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500 dark:text-slate-400">
            {summary.all.length === 0
              ? 'El motor gratuito busca negocios en OpenStreetMap/Nominatim de cualquier ciudad y país, y los divide automáticamente en Sin Web, Redes Sociales, Con Web (Upsell) y Recomendados por IA.'
              : 'Prueba quitar el filtro “Solo contactables” o cambiar a la pestaña “Todo”.'}
          </p>
        </div>
      ) : (
        <>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleList.slice(0, 90).map((item) => {
            const { lead } = item;
            const isContacted = Boolean(contactedMap[lead.id]);
            const effectiveSlug = getEffectiveSlug(lead);
            const pubKey = getPublishKey(lead, effectiveSlug);
            const isShortPublished = Boolean(publishedSlugs[pubKey]);
            const isPublishingLead = Boolean(publishingIds[lead.id]);
            const demoUrl = getPreviewLink(lead);
            const pitchText = buildQualifiedSalesPitch({
              qualified: item,
              previewUrl: demoUrl,
              priceUsd,
              includePrice,
              channel: item.bestChannel,
            });
            const igHref = lead.instagramHandle
              ? `https://ig.me/m/${lead.instagramHandle}`
              : `https://www.google.com/search?q=${encodeURIComponent(
                  `site:instagram.com "${lead.name}" ${lead.city || ''}`
                )}`;
            const fbHref = lead.facebookHandle
              ? `https://m.me/${lead.facebookHandle}`
              : lead.facebookUrl ||
                `https://www.google.com/search?q=${encodeURIComponent(
                  `site:facebook.com "${lead.name}" ${lead.city || ''}`
                )}`;
            const ttHref = lead.tiktokHandle
              ? `https://www.tiktok.com/@${lead.tiktokHandle}`
              : `https://www.google.com/search?q=${encodeURIComponent(
                  `site:tiktok.com/@ "${lead.name}"`
                )}`;
            const tgHref = lead.telegramHandle
              ? `https://t.me/${lead.telegramHandle}`
              : `https://www.google.com/search?q=${encodeURIComponent(`site:t.me "${lead.name}"`)}`;
            const mailHref = lead.email
              ? `mailto:${lead.email}?subject=${encodeURIComponent(
                  `Propuesta web para ${lead.name}`
                )}&body=${encodeURIComponent(pitchText)}`
              : '';
            const mapsHref =
              lead.mapsUrl ||
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${lead.name} ${lead.address}`
              )}`;

            return (
              <article
                key={lead.id}
                className={`flex flex-col justify-between rounded-3xl border p-4 shadow-xs transition-all ${
                  isContacted
                    ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-500/40 dark:bg-emerald-950/15'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md dark:border-white/10 dark:bg-[#141820]'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-black ${AI_TIER_META[item.aiTier].badgeClass}`}
                      >
                        <Sparkles className="h-2.5 w-2.5" />
                        <span>
                          {item.aiScore}/100 · {AI_TIER_META[item.aiTier].label}
                        </span>
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${SEGMENT_META[item.segment].badgeClass}`}
                      >
                        {SEGMENT_META[item.segment].shortLabel}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${BUSINESS_SIZE_META[item.businessSize].badgeClass}`}
                      >
                        {BUSINESS_SIZE_META[item.businessSize].shortLabel}
                      </span>
                      {lead.country && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-white/10 dark:text-slate-300">
                          {lead.city ? `${lead.city}, ` : ''}
                          {lead.countryCode || lead.country}
                        </span>
                      )}
                      {Number(lead.reviewsCount) > 0 && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
                          <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-500" />
                          <span>
                            {lead.rating} ({lead.reviewsCount})
                          </span>
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onMarkContacted(lead.id, !isContacted)}
                      title={isContacted ? 'Marcar pendiente' : 'Marcar contactado'}
                      className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border ${
                        isContacted
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-slate-300 bg-slate-50 text-slate-400 hover:border-emerald-500 hover:text-emerald-600 dark:border-white/20 dark:bg-[#0E1219]'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Business Name + Category */}
                  <div>
                    <p className="text-[10px] font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                      {lead.categoryLabel || NICHE_TEMPLATES[item.effectiveNiche].shortLabel}
                    </p>
                    <h3 className="mt-0.5 font-display text-base leading-snug font-black text-slate-900 dark:text-white">
                      {lead.name}
                    </h3>
                  </div>

                  {/* Recommended Offer Box */}
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2 dark:border-indigo-500/30 dark:bg-indigo-500/10">
                    <p className="text-[10px] font-extrabold tracking-wide text-indigo-700 uppercase dark:text-indigo-300">
                      Qué venderle (IA)
                    </p>
                    <p className="text-xs font-black text-indigo-950 dark:text-white">
                      {item.recommendedOffer}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-indigo-800/85 dark:text-indigo-200/80">
                      {item.recommendedOfferDetail}
                    </p>
                  </div>

                  {/* AI Reasons */}
                  <div className="flex flex-wrap gap-1">
                    {item.aiReasons.map((reason) => (
                      <span
                        key={reason}
                        className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-white/8 dark:text-slate-300"
                      >
                        • {reason}
                      </span>
                    ))}
                  </div>

                  {/* Contact Details */}
                  <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EB0A1E]" />
                      <span className="line-clamp-2">{lead.address}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {lead.phoneDisplay}
                      </span>
                    </p>
                    {lead.email && (
                      <p className="flex items-center gap-1.5 truncate">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                        <span className="truncate font-semibold">{lead.email}</span>
                      </p>
                    )}
                    {lead.websiteUrl && (
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
                        <a
                          href={lead.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex max-w-[65%] items-center gap-1 truncate text-[11px] font-bold text-sky-700 hover:underline dark:text-sky-300"
                        >
                          <Globe className="h-3 w-3 shrink-0" />
                          <span className="truncate">{lead.websiteUrl.replace(/^https?:\/\//, '')}</span>
                        </a>
                        <button
                          type="button"
                          disabled={Boolean(auditingIds[lead.id])}
                          onClick={() => void handleAuditWebsite(item)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2 py-1 text-[10px] font-extrabold text-sky-800 hover:bg-sky-100 disabled:opacity-60 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-200"
                        >
                          {auditingIds[lead.id] ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : lead.audit ? (
                            lead.audit.issues.length > 0 ? (
                              <ShieldAlert className="h-3 w-3 text-amber-600" />
                            ) : (
                              <ShieldCheck className="h-3 w-3 text-emerald-600" />
                            )
                          ) : (
                            <Radar className="h-3 w-3" />
                          )}
                          <span>{lead.audit ? 'Re-auditar' : 'Auditar Web'}</span>
                        </button>
                      </div>
                    )}

                    {lead.audit && (
                      <div
                        className={`mt-1.5 rounded-xl border p-2 text-[11px] ${
                          lead.audit.issues.length > 0
                            ? 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-200'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-emerald-200'
                        }`}
                      >
                        {lead.audit.issues.length > 0 ? (
                          <p>
                            <strong>Fallos detectados:</strong> {lead.audit.issues.join(' · ')}
                          </p>
                        ) : (
                          <p>✅ Web funcional (ofrecer Bot WA / PWA / Sistema con BD).</p>
                        )}
                      </div>
                    )}
                  </div>

                  {!lead.hasMobileWhatsApp && (
                    <input
                      type="tel"
                      value={getPhoneOverride(lead.id)}
                      onChange={(e) => setPhoneOverride(lead.id, e.target.value)}
                      placeholder="Pegar WhatsApp (+prefijo o 0412...)"
                      className="prospector-input w-full rounded-xl px-2.5 py-1.5 font-mono text-[11px]"
                    />
                  )}

                  {/* Short Indexed Link Preview Pill */}
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[10px] dark:border-white/10 dark:bg-[#0E1219]">
                    <span className="inline-flex min-w-0 items-center gap-1 truncate font-mono font-bold text-sky-700 dark:text-sky-300">
                      <Link2 className="h-3 w-3 shrink-0" />
                      <span className="truncate">/preview/{effectiveSlug}</span>
                    </span>
                    <span
                      className={`shrink-0 font-extrabold ${
                        isShortPublished
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : storageStatus === 'ready'
                            ? 'text-sky-700 dark:text-sky-300'
                            : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {isShortPublished
                        ? '✓ Corto + OG'
                        : isPublishingLead || storageStatus === 'ready'
                          ? 'Publicando...'
                          : 'Largo'}
                    </span>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 dark:border-white/10">
                  <div className="grid grid-cols-3 gap-1.5">
                    <a
                      href={appendOwnerParam(demoUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-sky-50 dark:border-white/15 dark:bg-[#1C222D] dark:text-white"
                    >
                      <ExternalLink className="h-3 w-3 text-sky-600" />
                      <span>Demo</span>
                    </a>
                    <button
                      type="button"
                      disabled={isPublishingLead}
                      onClick={() => void handleCopyPitchWithShortLink(item)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-2 py-1.5 text-[11px] font-bold text-indigo-800 hover:bg-indigo-100 disabled:opacity-60 dark:border-indigo-500/35 dark:bg-indigo-500/15 dark:text-indigo-200"
                    >
                      {isPublishingLead ? (
                        <>
                          <Loader2 className="h-3 w-3 animate-spin" />
                          <span>Corto...</span>
                        </>
                      ) : copiedId === `pitch:${lead.id}` ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Pitch IA</span>
                        </>
                      )}
                    </button>
                    <a
                      href={mapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-red-50 dark:border-white/15 dark:bg-[#1C222D] dark:text-white"
                    >
                      <MapPin className="h-3 w-3 text-[#EB0A1E]" />
                      <span>Maps</span>
                    </a>
                  </div>

                  {/* Quick Social / Email Links */}
                  <div className="grid grid-cols-4 gap-1">
                    <a
                      href={igHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onSaveProspectToCrm(lead, 'instagram', demoUrl)}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-pink-200 bg-pink-50 py-1 text-[10px] font-bold text-pink-800 dark:border-pink-500/30 dark:bg-pink-500/12 dark:text-pink-200"
                    >
                      <InstagramIcon className="h-3 w-3" />
                      <span>IG</span>
                    </a>
                    <a
                      href={fbHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onSaveProspectToCrm(lead, 'facebook', demoUrl)}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-blue-200 bg-blue-50 py-1 text-[10px] font-bold text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/12 dark:text-blue-200"
                    >
                      <MessageCircle className="h-3 w-3" />
                      <span>FB</span>
                    </a>
                    <a
                      href={ttHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onSaveProspectToCrm(lead, 'tiktok', demoUrl)}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-cyan-200 bg-cyan-50 py-1 text-[10px] font-bold text-cyan-900 dark:border-cyan-500/30 dark:bg-cyan-500/12 dark:text-cyan-200"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>TT</span>
                    </a>
                    <a
                      href={tgHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onSaveProspectToCrm(lead, 'telegram', demoUrl)}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-sky-200 bg-sky-50 py-1 text-[10px] font-bold text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/12 dark:text-sky-200"
                    >
                      <Send className="h-3 w-3" />
                      <span>TG</span>
                    </a>
                  </div>

                  {/* Primary Action CTA */}
                  {lead.whatsappNumber ? (
                    <button
                      type="button"
                      disabled={isPublishingLead}
                      onClick={() => void handleWhatsAppWithShortLink(item)}
                      className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-display text-xs font-black text-white shadow-md transition-colors disabled:opacity-60 ${
                        isContacted
                          ? 'bg-emerald-700 hover:bg-emerald-600'
                          : 'bg-[#25D366] hover:bg-[#1ebe5b]'
                      }`}
                    >
                      {isPublishingLead ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <WhatsAppIcon className="h-4 w-4" />
                      )}
                      <span>
                        {isPublishingLead
                          ? 'Generando link corto...'
                          : isContacted
                            ? 'Reenviar WhatsApp (IA) ✅'
                            : 'Enviar WhatsApp con Pitch IA'}
                      </span>
                    </button>
                  ) : mailHref ? (
                    <a
                      href={mailHref}
                      onClick={() => {
                        onMarkContacted(lead.id, true);
                        onSaveProspectToCrm(lead, 'email', demoUrl);
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 font-display text-xs font-black text-[#0B0D11] hover:bg-amber-400"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Enviar Correo ({lead.email})</span>
                    </a>
                  ) : lead.linkedinUrl ? (
                    <a
                      href={lead.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A66C2] px-4 py-2.5 font-display text-xs font-black text-white"
                    >
                      <Globe className="h-4 w-4" />
                      <span>Contactar en LinkedIn</span>
                    </a>
                  ) : lead.instagramHandle ? (
                    <a
                      href={igHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        onMarkContacted(lead.id, true);
                        onSaveProspectToCrm(lead, 'instagram', demoUrl);
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] px-4 py-2.5 font-display text-xs font-black text-white"
                    >
                      <InstagramIcon className="h-4 w-4" />
                      <span>Enviar DM IG (@{lead.instagramHandle})</span>
                    </a>
                  ) : lead.phoneTel ? (
                    <a
                      href={`tel:${lead.phoneTel}`}
                      onClick={() => onSaveProspectToCrm(lead, 'call', demoUrl)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 font-display text-xs font-black text-[#0B0D11]"
                    >
                      <Phone className="h-4 w-4" />
                      <span>Llamar {lead.phoneDisplay}</span>
                    </a>
                  ) : (
                    <a
                      href={igHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-pink-200 bg-pink-50 px-4 py-2.5 text-xs font-extrabold text-pink-800 dark:border-pink-500/35 dark:bg-pink-500/12 dark:text-pink-200"
                    >
                      <InstagramIcon className="h-4 w-4" />
                      <span>Buscar Instagram para escribirle</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        {visibleList.length > 90 && (
          <p className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
            Mostrando los 90 leads con mayor Score IA de {visibleList.length}. Usa <strong>Exportar TODO CSV</strong> para descargar la lista completa.
          </p>
        )}
        </>
      )}
    </div>
  );
}
