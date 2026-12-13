import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg, initWasm } from '@resvg/resvg-wasm';

export type OgNicheKey = 'salud' | 'automotriz' | 'barberia' | 'tecnico' | 'gastronomia';

export interface OgCardInput {
  n: string;
  r: string;
  c: string;
  d: string;
  t: string;
  nicho: OgNicheKey;
}

interface NicheVisualTheme {
  bgStart: string;
  bgMid: string;
  bgEnd: string;
  glowColor: string;
  glowOpacity: string;
  topBarColor: string;
  accent: string;
  accentSoft: string;
  ink: string;
  muted: string;
  cardBg: string;
  cardBorder: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  ctaTextColor: string;
  tagline: string;
  subcopy: string;
  cta: string;
  featureOne: string;
}

const NICHE_THEMES: Record<OgNicheKey, NicheVisualTheme> = {
  salud: {
    bgStart: '#FFFFFF',
    bgMid: '#F0F9FF',
    bgEnd: '#E0F2FE',
    glowColor: '#38BDF8',
    glowOpacity: '0.14',
    topBarColor: '#0284C7',
    accent: '#0284C7',
    accentSoft: '#0369A1',
    ink: '#0F2942',
    muted: '#475569',
    cardBg: '#FFFFFF',
    cardBorder: '#BAE6FD',
    badgeBg: '#E0F2FE',
    badgeText: '#0369A1',
    badgeBorder: '#7DD3FC',
    ctaTextColor: '#FFFFFF',
    tagline: 'Odontología Moderna y Atención Sin Miedo',
    subcopy: 'Citas y atención directa por WhatsApp · 100% Mobile-First',
    cta: 'Agendar Cita por WhatsApp',
    featureOne: 'Citas por WhatsApp',
  },
  automotriz: {
    bgStart: '#0B0F17',
    bgMid: '#111827',
    bgEnd: '#172033',
    glowColor: '#F59E0B',
    glowOpacity: '0.12',
    topBarColor: '#F59E0B',
    accent: '#F59E0B',
    accentSoft: '#FCD34D',
    ink: '#FFFFFF',
    muted: '#CBD5E1',
    cardBg: '#111827',
    cardBorder: '#334155',
    badgeBg: '#1E293B',
    badgeText: '#FCD34D',
    badgeBorder: '#475569',
    ctaTextColor: '#0B0F17',
    tagline: 'Repuestos, Asesoría y Atención Rápida',
    subcopy: 'Catálogo y cotización directa por WhatsApp · 100% Mobile-First',
    cta: 'Cotizar por WhatsApp',
    featureOne: 'Cotización WhatsApp',
  },
  barberia: {
    bgStart: '#0E0E10',
    bgMid: '#151413',
    bgEnd: '#1E1A16',
    glowColor: '#D4AF37',
    glowOpacity: '0.13',
    topBarColor: '#D4AF37',
    accent: '#D4AF37',
    accentSoft: '#FDE68A',
    ink: '#FFFFFF',
    muted: '#D6D3D1',
    cardBg: '#18181B',
    cardBorder: '#3F3F46',
    badgeBg: '#27272A',
    badgeText: '#FDE68A',
    badgeBorder: '#52525B',
    ctaTextColor: '#0E0E10',
    tagline: 'Estilo Premium y Reserva de Turnos',
    subcopy: 'Cortes, barba y agenda directa por WhatsApp · 100% Mobile-First',
    cta: 'Reservar Cita VIP',
    featureOne: 'Reserva WhatsApp',
  },
  tecnico: {
    bgStart: '#0B1220',
    bgMid: '#0D1B33',
    bgEnd: '#112545',
    glowColor: '#0EA5E9',
    glowOpacity: '0.14',
    topBarColor: '#0EA5E9',
    accent: '#0EA5E9',
    accentSoft: '#7DD3FC',
    ink: '#FFFFFF',
    muted: '#CBD5E1',
    cardBg: '#111C33',
    cardBorder: '#1E3A5F',
    badgeBg: '#0C4A6E',
    badgeText: '#BAE6FD',
    badgeBorder: '#0284C7',
    ctaTextColor: '#FFFFFF',
    tagline: 'Diagnóstico Técnico y Atención Inmediata',
    subcopy: 'Presupuestos y emergencias directo a tu WhatsApp · Mobile-First',
    cta: 'Solicitar Técnico Hoy',
    featureOne: 'Atención WhatsApp',
  },
  gastronomia: {
    bgStart: '#140C08',
    bgMid: '#1D100A',
    bgEnd: '#2A150B',
    glowColor: '#EA580C',
    glowOpacity: '0.14',
    topBarColor: '#EA580C',
    accent: '#EA580C',
    accentSoft: '#FDBA74',
    ink: '#FFFFFF',
    muted: '#E7E5E4',
    cardBg: '#1F120C',
    cardBorder: '#572814',
    badgeBg: '#431407',
    badgeText: '#FED7AA',
    badgeBorder: '#9A3412',
    ctaTextColor: '#FFFFFF',
    tagline: 'Menú Digital y Pedidos Directo a WhatsApp',
    subcopy: 'Cero comisiones, carta móvil y delivery rápido · Mobile-First',
    cta: 'Pedir por WhatsApp',
    featureOne: 'Pedidos WhatsApp',
  },
};

const MONOGRAM_IGNORE = new Set([
  'clinica',
  'consultorio',
  'centro',
  'instituto',
  'unidad',
  'odontologica',
  'odontologico',
  'odontologia',
  'dental',
  'auto',
  'repuestos',
  'autorepuestos',
  'taller',
  'mecanico',
  'barberia',
  'restaurante',
  'servicios',
  'tecnicos',
  'de',
  'del',
  'la',
  'las',
  'el',
  'los',
  'y',
  'ca',
  'sa',
  'srl',
  'c',
  'a',
  's',
]);

let cachedFontBuffers: Uint8Array[] | null = null;
let wasmInitPromise: Promise<void> | null = null;

function ensureWasmInitialized(): Promise<void> {
  if (!wasmInitPromise) {
    const req = createRequire(import.meta.url);
    const wasmPath = req.resolve('@resvg/resvg-wasm/index_bg.wasm');
    const wasmBytes = fs.readFileSync(wasmPath);
    wasmInitPromise = initWasm(new Uint8Array(wasmBytes));
  }
  return wasmInitPromise;
}

function resolveFontBuffers(): Uint8Array[] {
  if (cachedFontBuffers) return cachedFontBuffers;

  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.join(currentDir, '_fonts', 'Geist-Regular.ttf'),
    path.join(process.cwd(), 'api', '_fonts', 'Geist-Regular.ttf'),
  ];

  const foundPath = candidates.find((p) => fs.existsSync(p));
  cachedFontBuffers = foundPath ? [new Uint8Array(fs.readFileSync(foundPath))] : [];
  return cachedFontBuffers;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function truncateText(value: string, maxLen: number): string {
  const trimmed = value.trim();
  if (trimmed.length <= maxLen) return trimmed;
  return `${trimmed.slice(0, maxLen - 1).trim()}…`;
}

function wrapText(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return ['Propuesta Web'];

  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxCharsPerLine) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word.length > maxCharsPerLine ? truncateText(word, maxCharsPerLine) : word;
      if (lines.length === maxLines - 1 && words.indexOf(word) < words.length - 1) {
        // Fill remaining words into last line cleanly before truncating
        const rest = words.slice(words.indexOf(word)).join(' ');
        lines.push(truncateText(rest, maxCharsPerLine));
        return lines;
      }
    }
  }

  if (current) {
    lines.push(current);
  }

  if (lines.length > maxLines) {
    const head = lines.slice(0, maxLines - 1);
    const tail = truncateText(lines.slice(maxLines - 1).join(' '), maxCharsPerLine);
    return [...head, tail];
  }

  return lines;
}

function computeMonogram(name: string): string {
  const words = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return 'WP';

  const brandWords = words.filter((w) => !MONOGRAM_IGNORE.has(w.toLowerCase()));
  const pool = brandWords.length > 0 ? brandWords : words;

  if (pool.length === 1) {
    return pool[0].slice(0, 2);
  }
  return `${pool[0][0] ?? ''}${pool[1][0] ?? ''}`;
}

export function buildPreviewOgSvg(input: OgCardInput): string {
  const theme = NICHE_THEMES[input.nicho] ?? NICHE_THEMES.salud;
  const businessName = (input.n || 'Propuesta Web Exclusiva').trim();
  const monogram = escapeXml(computeMonogram(businessName));
  const shortAddress = escapeXml(truncateText(input.d || 'Caracas, Venezuela', 34));
  const phoneDisplay = escapeXml(truncateText(input.t || '0412-0000000', 18));
  const rating = escapeXml(truncateText(input.r || '5.0', 6));
  const reviews = escapeXml(truncateText(input.c || '45', 8));

  const isSingleShortLine = businessName.length <= 21;
  const headlineFontSize = isSingleShortLine ? 50 : 40;
  const headlineLines = isSingleShortLine
    ? [businessName]
    : wrapText(businessName, 26, 2);

  const badgeText = `${rating} en Google (${reviews} opiniones) · Propuesta Web`;
  const badgeWidth = Math.min(620, Math.max(340, Math.round(badgeText.length * 9.2 + 56)));

  const headlineY = headlineLines.length === 1 ? 215 : 196;
  const lineStep = headlineLines.length === 1 ? 0 : 49;
  const taglineY = headlineY + (headlineLines.length - 1) * lineStep + 48;
  const subcopyY = taglineY + 38;
  const ctaY = subcopyY + 46;

  const ctaWidth = Math.max(270, theme.cta.length * 11.4 + 78);
  const infoX = 56 + ctaWidth + 22;

  const headlineTspans = headlineLines
    .map(
      (line, index) =>
        `<tspan x="56" dy="${index === 0 ? 0 : lineStep}">${escapeXml(line)}</tspan>`
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.bgStart}" />
      <stop offset="55%" stop-color="${theme.bgMid}" />
      <stop offset="100%" stop-color="${theme.bgEnd}" />
    </linearGradient>
    <filter id="cardShadow" x="-10%" y="-10%" width="120%" height="125%">
      <feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#0F172A" flood-opacity="0.14" />
    </filter>
  </defs>

  <rect width="1200" height="630" fill="url(#bgGrad)" />
  <circle cx="1050" cy="110" r="240" fill="${theme.glowColor}" fill-opacity="${theme.glowOpacity}" />
  <circle cx="140" cy="540" r="190" fill="${theme.glowColor}" fill-opacity="${theme.glowOpacity}" />

  <!-- Top & Bottom Brand Bars -->
  <rect x="0" y="0" width="1200" height="10" fill="${theme.topBarColor}" />
  <rect x="0" y="622" width="1200" height="8" fill="${theme.topBarColor}" />

  <!-- Left Column: Google Rating Pill -->
  <rect x="56" y="76" width="${badgeWidth}" height="44" rx="22" fill="${theme.badgeBg}" stroke="${theme.badgeBorder}" stroke-width="1.5" />
  <path d="M84 89 L86.6 94.8 L93 95.5 L88.2 99.6 L89.6 105.8 L84 102.6 L78.4 105.8 L79.8 99.6 L75 95.5 L81.4 94.8 Z" fill="#F59E0B" />
  <text x="104" y="104" font-family="Geist, sans-serif" font-size="18" fill="${theme.badgeText}" stroke="${theme.badgeText}" stroke-width="0.4" paint-order="stroke">${escapeXml(badgeText)}</text>

  <!-- Prospect Business Headline -->
  <text x="56" y="${headlineY}" font-family="Geist, sans-serif" font-size="${headlineFontSize}" fill="${theme.ink}" stroke="${theme.ink}" stroke-width="1.4" paint-order="stroke" letter-spacing="-0.6">${headlineTspans}</text>

  <!-- Niche Tagline & Subcopy -->
  <text x="56" y="${taglineY}" font-family="Geist, sans-serif" font-size="25" fill="${theme.accentSoft}" stroke="${theme.accentSoft}" stroke-width="0.7" paint-order="stroke">${escapeXml(theme.tagline)}</text>
  <text x="56" y="${subcopyY}" font-family="Geist, sans-serif" font-size="19" fill="${theme.muted}">${escapeXml(theme.subcopy)}</text>

  <!-- Bottom CTA Pill + Address & Phone -->
  <rect x="56" y="${ctaY}" width="${ctaWidth}" height="56" rx="14" fill="${theme.accent}" />
  <text x="78" y="${ctaY + 35}" font-family="Geist, sans-serif" font-size="19" fill="${theme.ctaTextColor}" stroke="${theme.ctaTextColor}" stroke-width="0.65" paint-order="stroke">${escapeXml(theme.cta)}</text>
  <path d="M${56 + ctaWidth - 36} ${ctaY + 28} H${56 + ctaWidth - 22} M${56 + ctaWidth - 27} ${ctaY + 22} L${56 + ctaWidth - 21} ${ctaY + 28} L${56 + ctaWidth - 27} ${ctaY + 34}" fill="none" stroke="${theme.ctaTextColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />

  <text x="${infoX}" y="${ctaY + 23}" font-family="Geist, sans-serif" font-size="16" fill="${theme.ink}" stroke="${theme.ink}" stroke-width="0.4" paint-order="stroke">${shortAddress}</text>
  <text x="${infoX}" y="${ctaY + 46}" font-family="Geist, sans-serif" font-size="16" fill="${theme.muted}">Tel: ${phoneDisplay}</text>

  <!-- Right Column: Branded Preview Card -->
  <rect x="790" y="76" width="354" height="478" rx="26" fill="${theme.cardBg}" stroke="${theme.cardBorder}" stroke-width="2" filter="url(#cardShadow)" />
  <rect x="814" y="96" width="306" height="6" rx="3" fill="${theme.accent}" />

  <!-- Monogram Badge -->
  <rect x="915" y="132" width="104" height="104" rx="24" fill="${theme.accent}" />
  <text x="967" y="199" text-anchor="middle" font-family="Geist, sans-serif" font-size="42" fill="${theme.ctaTextColor}" stroke="${theme.ctaTextColor}" stroke-width="1.5" paint-order="stroke" letter-spacing="1">${monogram}</text>

  <text x="967" y="268" text-anchor="middle" font-family="Geist, sans-serif" font-size="14" fill="${theme.accentSoft}" stroke="${theme.accentSoft}" stroke-width="0.45" paint-order="stroke" letter-spacing="2">PROPUESTA EXCLUSIVA</text>
  <line x1="824" y1="292" x2="1110" y2="292" stroke="${theme.cardBorder}" stroke-width="1.5" />

  <!-- Feature Checklist -->
  <path d="M828 334 L834 340 L845 327" fill="none" stroke="#10B981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  <text x="858" y="339" font-family="Geist, sans-serif" font-size="17" fill="${theme.ink}" stroke="${theme.ink}" stroke-width="0.35" paint-order="stroke">${escapeXml(theme.featureOne)}</text>

  <path d="M828 378 L834 384 L845 371" fill="none" stroke="#10B981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  <text x="858" y="383" font-family="Geist, sans-serif" font-size="17" fill="${theme.ink}" stroke="${theme.ink}" stroke-width="0.35" paint-order="stroke">100% Mobile-First</text>

  <path d="M828 422 L834 428 L845 415" fill="none" stroke="#10B981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  <text x="858" y="427" font-family="Geist, sans-serif" font-size="17" fill="${theme.ink}" stroke="${theme.ink}" stroke-width="0.35" paint-order="stroke">Lista para Tu Dominio</text>

  <line x1="824" y1="466" x2="1110" y2="466" stroke="${theme.cardBorder}" stroke-width="1" />
  <text x="967" y="506" text-anchor="middle" font-family="Geist, sans-serif" font-size="14" fill="${theme.muted}">Maom IA · demos-para-ti.vercel.app</text>
</svg>`;
}

export async function renderPreviewOgImage(input: OgCardInput): Promise<Response> {
  await ensureWasmInitialized();
  const fontBuffers = resolveFontBuffers();
  const svg = buildPreviewOgSvg(input);
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
    font: {
      fontBuffers,
      defaultFontFamily: 'Geist',
      sansSerifFamily: 'Geist',
    },
  });

  const pngData = resvg.render().asPng();

  return new Response(new Uint8Array(pngData), {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
