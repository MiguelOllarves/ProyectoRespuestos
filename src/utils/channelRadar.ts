export type ChannelGoalMode = 'ambos' | 'contenido' | 'ventas';

export type ChannelPlatform = 'youtube' | 'tiktok' | 'instagram' | 'telegram' | 'meta-ads';

export type ChannelStatus = 'investigando' | 'modelando' | 'publicando' | 'monetizando';

export interface ChannelNiche {
  id: string;
  label: string;
  shortLabel: string;
  mode: 'contenido' | 'ventas';
  speedLabel: string;
  monetizationSummary: string;
  bestPlatforms: ChannelPlatform[];
  searchQueryEs: string;
  searchQueryEn: string;
  salesAngle: string;
  exampleHooks: string[];
}

export interface ChannelDiscoveryLink {
  id: string;
  platform: ChannelPlatform;
  label: string;
  sublabel: string;
  badge: string;
  url: string;
}

export interface DetectedHookPattern {
  name: string;
  count: number;
  explanation: string;
}

export interface ChannelAnalysis {
  platform: ChannelPlatform;
  channelName: string;
  handle: string;
  subscribersLabel: string;
  viewsHighlights: string[];
  extractedTitles: string[];
  detectedHooks: DetectedHookPattern[];
  monetizationSignals: string[];
  replicabilityScore: number;
  verdict: string;
}

export interface ReplicaBlueprint {
  differentiatorAngle: string;
  suggestedNames: string[];
  optimizedBio: string;
  readyHooks: string[];
  scriptTemplate: {
    hook: string;
    tension: string;
    value: string;
    cta: string;
  };
  monetizationRoadmap: {
    fastCash: string;
    mediumTerm: string;
    scale: string;
  };
  sevenDayPlan: string[];
  aiMasterPrompt: string;
}

export interface SavedChannelRecord {
  id: string;
  createdAt: string;
  channelName: string;
  handle: string;
  channelUrl: string;
  platform: ChannelPlatform;
  nicheId: string;
  goalMode: ChannelGoalMode;
  subscribersLabel: string;
  replicabilityScore: number;
  status: ChannelStatus;
  notes: string;
  topHooks: string[];
  monetizationSignals: string[];
  completedDays: number[];
  rawSnippet: string;
}

export const TARGET_MARKETS = [
  'Venezuela',
  'Latinoamérica',
  'Colombia / México',
  'España',
  'USA en Español',
  'Global Inglés (RPM alto)',
] as const;

export const PROVEN_NICHES: ChannelNiche[] = [
  {
    id: 'ia-tools',
    label: 'IA, Herramientas Gratis y Productividad',
    shortLabel: 'IA & Tools',
    mode: 'contenido',
    speedLabel: 'Escala / Viral Rápido',
    monetizationSummary: 'Afiliados de software (20-40%), plantillas, consultoría y YouTube RPM medio-alto.',
    bestPlatforms: ['tiktok', 'youtube', 'instagram'],
    searchQueryEs: 'herramientas ia gratis productividad automatizar',
    searchQueryEn: 'best free ai tools productivity workflow',
    salesAngle: 'Muestra herramientas concretas en 30s con "comenta IA y te paso el link".',
    exampleHooks: [
      '3 herramientas de IA gratis que hacen el trabajo de 5 horas en 2 minutos',
      'Deja de pagar suscripciones: esta IA gratis lo hace mejor en 2026',
      'Cómo automatizé mi negocio sin saber programar (paso a paso)',
    ],
  },
  {
    id: 'finanzas-usd',
    label: 'Finanzas, Ingresos en USD y Negocios Digitales',
    shortLabel: 'Finanzas USD',
    mode: 'contenido',
    speedLabel: 'Alto RPM / Infoproductos',
    monetizationSummary: 'Uno de los RPM más altos en YouTube + guías pagas + afiliados y mentorías.',
    bestPlatforms: ['youtube', 'tiktok', 'telegram'],
    searchQueryEs: 'como ganar dolares internet negocios digitales sin invertir',
    searchQueryEn: 'make money online side hustle blueprint',
    salesAngle: 'Desglosa casos reales con números transparentes y herramientas verificables.',
    exampleHooks: [
      'Cómo pasar de $0 a $500 mensuales vendiendo servicios locales con IA',
      'El error #1 por el que la gente no gana dinero en internet (y cómo corregirlo hoy)',
      'Probé este método 7 días para facturar en USD desde Venezuela',
    ],
  },
  {
    id: 'faceless-viral',
    label: 'Curiosidades, Datos y Misterios (Faceless)',
    shortLabel: 'Faceless Viral',
    mode: 'contenido',
    speedLabel: 'Alto Volumen / Shorts',
    monetizationSummary: 'No requiere mostrar rostro; monetiza por volumen (YouTube Shorts, TikTok, canales en inglés).',
    bestPlatforms: ['youtube', 'tiktok'],
    searchQueryEs: 'datos curiosos historia tecnologia top misterios faceless',
    searchQueryEn: 'crazy facts history shorts documentary faceless',
    salesAngle: 'Gancho visual en 1.5 segundos + subtítulos dinámicos + ritmo sin pausas.',
    exampleHooks: [
      'Nadie te dijo por qué este objeto cotidiano cuesta $10,000 hoy',
      '3 inventos que cambiaron el mundo por un accidente absurdo',
      'Así se veía hace 100 años... lo que pasó después te sorprenderá',
    ],
  },
  {
    id: 'autos-viral',
    label: 'Autos, Repuestos y Mecánica Viral',
    shortLabel: 'Autos & Mecánica',
    mode: 'contenido',
    speedLabel: 'Sinergia Demos + Ads',
    monetizationSummary: 'Combina vistas masivas con venta directa de webs/embudos a talleres y repuesteras.',
    bestPlatforms: ['tiktok', 'instagram', 'youtube'],
    searchQueryEs: 'fallas carro mecanica repuestos toyota chery consejos',
    searchQueryEn: 'car mechanic hacks maintenance mistakes shorts',
    salesAngle: 'Tips de fallas reales que atraen conductores y dueños de talleres listos para comprar.',
    exampleHooks: [
      'Si tu carro hace este ruido al frenar, no cambies el repuesto todavía',
      '3 errores al comprar repuestos en Caracas que te hacen perder dinero',
      'Cómo saber si un repuesto es original o imitación en 10 segundos',
    ],
  },
  {
    id: 'salud-estetica',
    label: 'Salud Dental, Belleza y Barbería',
    shortLabel: 'Salud & Belleza',
    mode: 'contenido',
    speedLabel: 'Sinergia Clínicas / Salones',
    monetizationSummary: 'Transformaciones antes/después virales + venta directa de demos web a clínicas, salones y barberías.',
    bestPlatforms: ['instagram', 'tiktok', 'youtube'],
    searchQueryEs: 'diseno sonrisa odontologia barberia fade salon belleza consejos',
    searchQueryEn: 'dentist transformation barber fade beauty salon tips',
    salesAngle: 'Demuestra autoridad visual con cambios reales y agenda directa por WhatsApp.',
    exampleHooks: [
      'Lo que nunca debes hacer después de un blanqueamiento dental',
      'Así cambia tu rostro en 20 minutos con el corte correcto según tu cara',
      '3 señales de alerta que tu cabello necesita keratina urgente',
    ],
  },
  {
    id: 'agencias-web',
    label: 'Agencias Web y Diseño de Landings (Modelar Ventas)',
    shortLabel: 'Agencias Web',
    mode: 'ventas',
    speedLabel: 'Dinero Rápido ($150-$500)',
    monetizationSummary: 'Espía qué promesas, demos y anuncios usan quienes ya venden páginas web todos los días.',
    bestPlatforms: ['instagram', 'tiktok', 'meta-ads'],
    searchQueryEs: 'paginas web negocios locales clientes whatsapp landing page',
    searchQueryEn: 'web design agency local business landing page',
    salesAngle: 'Muestra el antes/después de un negocio sin web a una demo lista en vivo.',
    exampleHooks: [
      'Tu negocio tiene 4.9★ en Google Maps pero estás regalando clientes por no tener web',
      'Así convertimos un perfil sin web en una máquina de citas por WhatsApp en 24h',
      'Deja de perder ventas cuando cierras: mira esta demo hecha para un negocio real',
    ],
  },
  {
    id: 'negocios-locales',
    label: 'Negocios Locales que Venden por WhatsApp',
    shortLabel: 'Ventas WhatsApp',
    mode: 'ventas',
    speedLabel: 'Dinero Rápido (Cierre Directo)',
    monetizationSummary: 'Replica cómo estructuran historias, catálogos y cierres por WhatsApp/DM negocios con alta rotación.',
    bestPlatforms: ['instagram', 'meta-ads', 'tiktok'],
    searchQueryEs: 'ventas por whatsapp envios caracas pedidos al mayor detal',
    searchQueryEn: 'whatsapp sales funnel local business offer',
    salesAngle: 'Oferta irresistible + prueba social de clientes + botón de pedido en 1 clic.',
    exampleHooks: [
      '3 frases en WhatsApp que duplican los pedidos sin bajar tus precios',
      'Así vendemos todos los días sin depender de seguidores (solo embudo)',
      'Lo que primero mira el cliente antes de enviarte un mensaje',
    ],
  },
  {
    id: 'telegram-ofertas',
    label: 'Canales de Telegram de Ofertas, Tech y Remates',
    shortLabel: 'Telegram Ofertas',
    mode: 'ventas',
    speedLabel: 'Dinero Rápido / Comisiones',
    monetizationSummary: 'Comisiones por dropshipping/referidos, enlaces de afiliado y menciones pagas en canales curados.',
    bestPlatforms: ['telegram', 'tiktok'],
    searchQueryEs: 'ofertas chollos tecnologia importado venezuela catalogo',
    searchQueryEn: 'tech deals telegram channel finds',
    salesAngle: 'Curaduría diaria de gangas reales con formato corto: foto + precio + urgencia + link.',
    exampleHooks: [
      'REMATES DE HOY: 3 laptops / accesorios por debajo de precio de tienda',
      'Cupón activo solo por 4 horas — ahorro real comprobado',
      'Lo más pedido de la semana (quedan pocas unidades)',
    ],
  },
  {
    id: 'afiliados-digitales',
    label: 'Afiliados, Cursos y Productos Digitales',
    shortLabel: 'Afiliados / Hotmart',
    mode: 'ventas',
    speedLabel: 'Sin Inventario ($10-$97)',
    monetizationSummary: 'Videos cortos resolviendo un problema + embudo hacia producto digital o plantilla propia.',
    bestPlatforms: ['tiktok', 'instagram', 'meta-ads'],
    searchQueryEs: 'curso plantilla guia pdf digital aprende desde casa',
    searchQueryEn: 'digital product funnel template guide link in bio',
    salesAngle: 'Regala un recurso mini gratis y vende la solución completa automatizada.',
    exampleHooks: [
      'Si quieres dominar esto sin perder meses, hice esta guía paso a paso',
      'Comenta GUÍA y te envío el checklist completo que usamos todos los días',
      'Probé 5 estrategias y esta es la única que funciona en 2026',
    ],
  },
  {
    id: 'freelance-ia',
    label: 'Servicios Freelance y Automatización con IA',
    shortLabel: 'Freelance & IA',
    mode: 'ventas',
    speedLabel: 'Dinero Rápido (Tickets $100+)',
    monetizationSummary: 'Vende resultados concretos (webs, automatizaciones, edición, chatbots) usando IA como palanca.',
    bestPlatforms: ['youtube', 'instagram', 'meta-ads'],
    searchQueryEs: 'como vender servicios ia clientes automatizacion agencia',
    searchQueryEn: 'sell ai services local businesses outreach',
    salesAngle: 'Demuestra en pantalla el trabajo ya hecho para el cliente (como haces con /preview).',
    exampleHooks: [
      'Cómo consigo mis primeros 5 clientes enviando muestras ya hechas',
      'Esto me toma 15 minutos con IA y los negocios locales pagan $150 felizmente',
      'Deja de mandar portafolios aburridos: haz esto en su lugar',
    ],
  },
];

export const PLATFORM_META: Record<
  ChannelPlatform,
  { label: string; badgeCls: string; lightHint: string }
> = {
  youtube: {
    label: 'YouTube',
    badgeCls:
      'border-red-200 bg-red-50 text-red-700 dark:border-red-500/35 dark:bg-red-500/15 dark:text-red-300',
    lightHint: 'Ideal para RPM + autoridad',
  },
  tiktok: {
    label: 'TikTok',
    badgeCls:
      'border-cyan-200 bg-cyan-50 text-cyan-800 dark:border-cyan-500/35 dark:bg-cyan-500/15 dark:text-cyan-300',
    lightHint: 'Ideal para alcance rápido desde 0',
  },
  instagram: {
    label: 'Instagram',
    badgeCls:
      'border-pink-200 bg-pink-50 text-pink-700 dark:border-pink-500/35 dark:bg-pink-500/15 dark:text-pink-300',
    lightHint: 'Ideal para cierre por DM / WhatsApp',
  },
  telegram: {
    label: 'Telegram',
    badgeCls:
      'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-500/35 dark:bg-sky-500/15 dark:text-sky-300',
    lightHint: 'Ideal para comunidad, ofertas y VIP',
  },
  'meta-ads': {
    label: 'Meta Ads Library',
    badgeCls:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300',
    lightHint: 'Anuncios activos = ya les funciona',
  },
};

export const SAMPLE_YOUTUBE_CHANNEL_DUMP = `IA Práctica Latam
@iapracticalatam · 148 K suscriptores · 64 videos
Compartimos 3 herramientas de IA gratis cada semana para ahorrar tiempo, crear negocios y vender más por WhatsApp. Link de recursos: https://linktr.ee/iapracticalatam
Inicio
Videos
Shorts
En vivo
5 herramientas de IA GRATIS que reemplazan suscripciones caras en 2026
412 K vistas · hace 2 semanas
El error #1 al intentar hacer dinero con IA desde cero (nadie te dice esto)
289 K vistas · hace 3 semanas
Cómo creé una página web para un negocio local en 10 minutos paso a paso
530 K vistas · hace 1 mes
Deja de perder clientes: automatiza tus respuestas de WhatsApp gratis hoy
195 K vistas · hace 1 mes
Probé este truco 7 días para conseguir mis primeros $300 como freelancer
340 K vistas · hace 2 meses`;

export const SAMPLE_SALES_CHANNEL_DUMP = `Impulso Web Caracas
@impulsoweb.ccs · 24.8K seguidores
Creamos tu Landing Page lista para vender por WhatsApp en 48 horas 🚀
Más de 120 negocios locales en Caracas facturando todos los días.
📲 Cotiza directo aquí 👇 wa.me/584129998877
Publicaciones
Reels
Así pierde clientes un taller sin página web vs con demo en WhatsApp (Caso real)
48.2 K reproducciones · hace 4 días
3 razones por las que tus anuncios no venden aunque tengas buenos precios
31.5 K reproducciones · hace 1 semana
Antes y después: remodelamos la web de esta clínica odontológica en Caracas
62.9 K reproducciones · hace 2 semanas
Comenta "DEMO" y te muestro cómo se vería tu negocio hoy mismo 🔥
19.4 K reproducciones · hace 3 semanas`;

export function getNicheById(nicheId: string): ChannelNiche {
  return PROVEN_NICHES.find((n) => n.id === nicheId) ?? PROVEN_NICHES[0];
}

export function buildChannelDiscoveryLinks(
  nicheId: string,
  customTopic: string,
  market: string
): ChannelDiscoveryLink[] {
  const niche = getNicheById(nicheId);
  const isEnglishMarket = market.toLowerCase().includes('inglés');
  const trimmedTopic = customTopic.trim();
  const baseQuery =
    trimmedTopic.length > 0
      ? trimmedTopic
      : isEnglishMarket
        ? niche.searchQueryEn
        : niche.searchQueryEs;

  const marketSuffix =
    trimmedTopic.length > 0 || isEnglishMarket || market === 'Latinoamérica'
      ? ''
      : market === 'Colombia / México'
        ? ' colombia mexico'
        : ` ${market.toLowerCase()}`;

  const qFull = `${baseQuery}${marketSuffix}`.trim();
  const encBase = encodeURIComponent(baseQuery);

  return [
    {
      id: 'yt-viral-month',
      platform: 'youtube',
      label: 'YouTube Virales del Mes 🔥',
      sublabel: 'Videos recientes con más vistas',
      badge: 'Rompiendo ahora',
      url: `https://www.youtube.com/results?search_query=${encBase}&sp=CAMSAhAE`,
    },
    {
      id: 'yt-channels',
      platform: 'youtube',
      label: 'YouTube Canales Puros',
      sublabel: 'Filtro directo por canal',
      badge: 'Canales',
      url: `https://www.youtube.com/results?search_query=${encBase}&sp=EgIQAg%253D%253D`,
    },
    {
      id: 'yt-shorts',
      platform: 'youtube',
      label: 'YouTube Shorts Top',
      sublabel: 'Formatos cortos fáciles de imitar',
      badge: 'Shorts',
      url: `https://www.youtube.com/results?search_query=${encBase}+%23shorts&sp=CAMSAhAD`,
    },
    {
      id: 'tiktok-top',
      platform: 'tiktok',
      label: 'TikTok Tendencias',
      sublabel: 'Cuentas creciendo rápido hoy',
      badge: 'Viral',
      url: `https://www.tiktok.com/search?q=${encBase}`,
    },
    {
      id: 'ig-sales',
      platform: 'instagram',
      label: 'IG Cuentas que Venden 💰',
      sublabel: 'Con wa.me, linktree o precios',
      badge: 'Embudo activo',
      url: `https://www.google.com/search?q=${encodeURIComponent(
        `site:instagram.com ("wa.me" OR "linktr.ee" OR "cotiza" OR "dm") ${qFull}`
      )}`,
    },
    {
      id: 'tg-channels',
      platform: 'telegram',
      label: 'Telegram Canales Públicos',
      sublabel: 'Canales t.me/s con vistas visibles',
      badge: 't.me/s',
      url: `https://www.google.com/search?q=${encodeURIComponent(`site:t.me/s/ ${qFull}`)}`,
    },
    {
      id: 'meta-ads',
      platform: 'meta-ads',
      label: 'Meta Ads Library 💰',
      sublabel: 'Quienes pagan publicidad = ya venden',
      badge: 'Anuncios activos',
      url: `https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=ALL&q=${encBase}`,
    },
  ];
}

function detectPlatform(
  rawText: string,
  channelUrl: string,
  fallback: ChannelPlatform
): ChannelPlatform {
  const urlLower = channelUrl.toLowerCase();
  if (urlLower.includes('facebook.com/ads/library')) return 'meta-ads';
  if (urlLower.includes('youtube.com') || urlLower.includes('youtu.be')) return 'youtube';
  if (urlLower.includes('tiktok.com')) return 'tiktok';
  if (urlLower.includes('t.me/')) return 'telegram';
  if (urlLower.includes('instagram.com')) return 'instagram';

  const textLower = rawText.toLowerCase();
  if (textLower.includes('meta ads') || textLower.includes('facebook.com/ads/library')) {
    return 'meta-ads';
  }
  if (textLower.includes('suscriptores') || textLower.includes('subscribers')) {
    return 'youtube';
  }
  if (
    textLower.includes('reels') ||
    textLower.includes('seguidores') ||
    textLower.includes('publicaciones')
  ) {
    return 'instagram';
  }
  if (textLower.includes('miembros') || textLower.includes('t.me/')) {
    return 'telegram';
  }
  if (textLower.includes('me gusta') || textLower.includes('reproducciones')) {
    return 'tiktok';
  }
  return fallback;
}

const UI_NOISE_PATTERNS = [
  /^inicio$/i,
  /^videos?$/i,
  /^shorts$/i,
  /^en vivo$/i,
  /^listas?$/i,
  /^comunidad$/i,
  /^publicaciones$/i,
  /^reels$/i,
  /^etiquetadas$/i,
  /^suscribir(se|me)$/i,
  /^seguir$/i,
  /^siguiendo$/i,
  /^compartir$/i,
  /^me gusta$/i,
  /^acerca de$/i,
  /^más información$/i,
  /^reproducir todo$/i,
  /^ordenar por$/i,
  /^recientes?$/i,
  /^populares?$/i,
  /^antiguos?$/i,
  /^\d+:\d+$/,
  /^(?:hace|ago)\s+\d+/i,
  /^[\d.,]+\s*[kKmM]?\s*(?:vistas|views|reproducciones|suscriptores|subscribers|seguidores|followers|miembros|videos?)\b/i,
];

function isUiNoiseLine(line: string): boolean {
  if (line.length < 14 || line.length > 180) return true;
  if (/^https?:\/\/\S+$/i.test(line)) return true;
  if (/^@[a-z0-9._-]+$/i.test(line)) return true;
  for (const pattern of UI_NOISE_PATTERNS) {
    if (pattern.test(line)) return true;
  }
  return false;
}

interface HookRule {
  name: string;
  regex: RegExp;
  explanation: string;
}

const HOOK_RULES: HookRule[] = [
  {
    name: 'Números / Listas',
    regex: /\b(?:\d+|top|pasos|trucos|razones|herramientas|señales)\b/i,
    explanation: 'Promete estructura rápida y concreta (aumenta clics y retención).',
  },
  {
    name: 'Dolor / Error',
    regex: /\b(?:error|nunca|no hagas|deja de|pierdes|pierde|cuidado|mal|falsa|imitación)\b/i,
    explanation: 'Ataca un miedo o pérdida inmediata para frenar el scroll en 2 segundos.',
  },
  {
    name: 'Curiosidad / Secreto',
    regex: /\b(?:secreto|nadie te dice|verdad|oculto|sorprenderá|después|así)\b/i,
    explanation: 'Abre una brecha de curiosidad que obliga a ver hasta el final.',
  },
  {
    name: 'Velocidad / Gratis / Sin Barreras',
    regex: /\b(?:gratis|sin saber|sin invertir|desde cero|en \d+\s*(?:min|minutos|horas|seg|segundos|días)|rápido|fácil|hoy)\b/i,
    explanation: 'Elimina fricción: promete resultado rápido con poco esfuerzo.',
  },
  {
    name: 'Dinero / Oferta / Ventas',
    regex: /(?:\$\s*\d|\busd\b|\b(?:dinero|ganar|facturar|precio|clientes|ventas|vender|remates|cupón|cotiza)\b)/i,
    explanation: 'Conecta directo con beneficio económico o acción comercial inmediata.',
  },
  {
    name: 'Prueba / Caso Real',
    regex: /\b(?:probé|antes y después|caso real|en vivo|ejemplo|comenta|paso a paso)\b/i,
    explanation: 'Demuestra evidencia tangible y dispara comentarios para el algoritmo.',
  },
];

export function analyzePastedChannel(input: {
  rawText: string;
  channelUrl: string;
  platformHint: ChannelPlatform;
  nicheId: string;
}): ChannelAnalysis {
  const { rawText, channelUrl, platformHint, nicheId } = input;
  const niche = getNicheById(nicheId);
  const platform = detectPlatform(rawText, channelUrl, platformHint);

  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Extract handle
  let handle = '';
  const handleMatch = rawText.match(/@([a-zA-Z0-9._-]{2,40})/);
  if (handleMatch) {
    handle = `@${handleMatch[1]}`;
  } else if (channelUrl.trim()) {
    const urlHandle = channelUrl.match(/(?:youtube\.com\/@|tiktok\.com\/@|instagram\.com\/|t\.me\/s?\/?)([a-zA-Z0-9._-]+)/i);
    if (urlHandle?.[1]) {
      handle = `@${urlHandle[1].replace(/^@/, '')}`;
    }
  }

  // Extract channel name
  let channelName = '';
  for (const line of lines) {
    if (/^https?:\/\//i.test(line)) continue;
    if (/^@[a-z0-9._-]+$/i.test(line)) continue;
    if (/^\d+$/.test(line)) continue;
    if (line.length >= 3 && line.length <= 65) {
      channelName = line.replace(/\s*·\s*Vínculo.*$/i, '').trim();
      break;
    }
  }
  if (!channelName) {
    channelName = handle ? handle.replace(/^@/, '') : `Canal Modelo (${niche.shortLabel})`;
  }

  // Subscribers / followers
  const subMatch = rawText.match(
    /([\d.,]+\s*[kKmM]?\s*(?:suscriptores|subscribers|seguidores|followers|miembros))/i
  );
  const subscribersLabel = subMatch ? subMatch[1].trim() : 'Métrica por confirmar en ficha';

  // Views highlights
  const viewsMatches = rawText.match(
    /[\d.,]+\s*[kKmM]?\s*(?:vistas|views|reproducciones)/gi
  );
  const viewsHighlights = viewsMatches
    ? Array.from(new Set(viewsMatches.map((m) => m.trim()))).slice(0, 4)
    : [];

  // Extract titles/posts (skip channel name line + noise)
  const extractedTitles: string[] = [];
  for (const line of lines) {
    if (line === channelName) continue;
    if (isUiNoiseLine(line)) continue;
    if (line.includes('wa.me/') && line.length < 45) continue;
    if (!extractedTitles.includes(line)) {
      extractedTitles.push(line);
    }
    if (extractedTitles.length >= 8) break;
  }

  // Fallback to niche examples if user only pasted a URL/short bio
  const corpusForHooks =
    extractedTitles.length > 0 ? extractedTitles : lines.length > 0 ? lines : niche.exampleHooks;

  const detectedHooks: DetectedHookPattern[] = HOOK_RULES.map((rule) => {
    let count = 0;
    for (const item of corpusForHooks) {
      if (rule.regex.test(item)) count += 1;
    }
    return {
      name: rule.name,
      count,
      explanation: rule.explanation,
    };
  })
    .filter((h) => h.count > 0)
    .sort((a, b) => b.count - a.count);

  // Detect monetization signals
  const monetizationSignals: string[] = [];
  const lowerAll = `${channelUrl}\n${rawText}`.toLowerCase();

  if (/(?:wa\.me|whatsapp|0412|0414|0416|0424|0426|cotiza|escribenos|escríbenos)/i.test(lowerAll)) {
    monetizationSignals.push('Cierre directo por WhatsApp / DM');
  }
  if (/(?:linktr\.ee|beacons\.ai|stan\.store|bio|enlace|link)/i.test(lowerAll)) {
    monetizationSignals.push('Embudo Link-in-Bio (tráfico → oferta)');
  }
  if (/(?:comenta\s+["'“]?[a-z0-9]+|palabra clave|te envío|te paso)/i.test(lowerAll)) {
    monetizationSignals.push('Automatización por comentarios ("Comenta X")');
  }
  if (/(?:hotmart|curso|gu[íi]a|ebook|plantilla|afiliado|gratis.*suscripci)/i.test(lowerAll)) {
    monetizationSignals.push('Infoproducto / Afiliados / Plantillas digitales');
  }
  if (viewsHighlights.length > 0 || platform === 'youtube') {
    monetizationSignals.push('Potencial de ingresos por vistas / RPM / patrocinios');
  }
  if (platform === 'telegram' || /(?:vip|canal|grupo|remates|ofertas)/i.test(lowerAll)) {
    monetizationSignals.push('Comunidad curada / Ofertas y referidos');
  }
  if (monetizationSignals.length === 0) {
    monetizationSignals.push(niche.monetizationSummary);
  }

  // Score calculation (48 - 98)
  let score = 52;
  score += Math.min(20, detectedHooks.length * 6);
  score += Math.min(14, monetizationSignals.length * 5);
  if (extractedTitles.length >= 3) score += 6;
  if (viewsHighlights.length >= 2) score += 6;
  const replicabilityScore = Math.min(98, Math.max(48, score));

  const verdict =
    replicabilityScore >= 82
      ? 'Canal Altamente Replicable: combina ganchos probados + embudo claro de dinero.'
      : replicabilityScore >= 68
        ? 'Buena Base para Modelar: refuerza el llamado a la acción (WhatsApp/DM/Guía).'
        : 'Faltan títulos o posts pegados: agrega 4-5 títulos virales del canal para afinar la fórmula.';

  return {
    platform,
    channelName,
    handle: handle || `@modelo.${niche.shortLabel.toLowerCase().replace(/[^a-z0-9]+/g, '')}`,
    subscribersLabel,
    viewsHighlights,
    extractedTitles,
    detectedHooks,
    monetizationSignals,
    replicabilityScore,
    verdict,
  };
}

export function buildReplicaBlueprint(
  analysis: ChannelAnalysis,
  nicheId: string,
  goalMode: ChannelGoalMode
): ReplicaBlueprint {
  const niche = getNicheById(nicheId);
  const topHookNames = analysis.detectedHooks.slice(0, 2).map((h) => h.name);
  const hookFocusText =
    topHookNames.length > 0 ? topHookNames.join(' + ') : 'Números + Dolor + Velocidad';

  const differentiatorAngle =
    goalMode === 'ventas' || niche.mode === 'ventas'
      ? `No copies el texto exacto de ${analysis.channelName}: imita su estructura de gancho (${hookFocusText}), pero agrega prueba visual real en pantalla (como tus demos /preview) y un cierre directo a WhatsApp o DM en menos de 24h.`
      : `Modela la fórmula ganadora de ${analysis.channelName} (${hookFocusText}), pero supera al original con edición más rápida en los primeros 3 segundos, subtítulos grandes y una promesa práctica conectada a tu nicho (${niche.shortLabel}).`;

  const cleanTopic = niche.shortLabel.replace(/&/g, 'y');
  const suggestedNames =
    goalMode === 'ventas' || niche.mode === 'ventas'
      ? [
          `${cleanTopic} Express`,
          `Maom ${cleanTopic}`,
          `Impulso ${cleanTopic} Pro`,
        ]
      : [
          `Radar ${cleanTopic}`,
          `${cleanTopic} en 60 Segundos`,
          `Fórmula ${cleanTopic}`,
        ];

  const optimizedBio =
    goalMode === 'ventas' || niche.mode === 'ventas'
      ? `🚀 Ayudo en ${niche.shortLabel} a vender más sin complicarse\n⚡ Demos reales y entrega rápida en 24-48h\n👇 Pide tu muestra o cotiza directo por WhatsApp`
      : `🎯 ${niche.shortLabel} explicado simple y sin relleno\n🔥 Nuevas ideas y herramientas todos los días\n👇 Descarga tu guía / escríbenos aquí`;

  const sampleSeed = analysis.extractedTitles[0] ?? niche.exampleHooks[0];
  const readyHooks = [
    ...niche.exampleHooks,
    `3 cosas que aprendí analizando lo que funciona hoy en ${niche.shortLabel}`,
    `Deja de cometer este error en ${niche.shortLabel} (mira esta demostración rápida)`,
    `Cómo empezar hoy en ${niche.shortLabel} paso a paso y sin gastar de más`,
  ].slice(0, 6);

  const scriptTemplate = {
    hook: `(0-3 seg) "${niche.exampleHooks[0]}" — Texto grande en pantalla + corte de movimiento inmediato.`,
    tension: `(3-15 seg) Muestra el problema exacto que todos sufren hoy en ${niche.shortLabel} (lo que está haciendo perder tiempo o dinero, inspirado en "${sampleSeed.slice(0, 70)}...").`,
    value: `(15-45 seg) Entrega 3 pasos claros o muestra la herramienta / demo real funcionando en pantalla, sin teoría larga.`,
    cta:
      goalMode === 'ventas' || niche.mode === 'ventas'
        ? `(45-60 seg) "Si quieres verlo funcionando para tu caso hoy mismo, comenta INFO o toca el link directo de WhatsApp en mi perfil."`
        : `(45-60 seg) "Guarda este video para que no se te pierda, sígueme para la parte 2 y comenta GUÍA si quieres el recurso gratis."`,
  };

  const monetizationRoadmap = {
    fastCash:
      'Días 1-7 (Efectivo rápido): Aunque tengas 0 seguidores, publica 1 video/post diario + responde comentarios por DM o envía prospectos directo con /prospector.',
    mediumTerm: `Días 8-30 (Consolidación): Fija el formato que tuvo más retención, coloca un enlace único en la bio (WhatsApp o catálogo) y ${niche.monetizationSummary}`,
    scale:
      'Mes 2+ (Escala): Reinvierte las primeras ganancias en Meta Ads ($1-$3/día al video ganador), abre segundo canal en inglés para RPM alto o automatiza guiones.',
  };

  const sevenDayPlan = [
    `Día 1: Define tu nombre (${suggestedNames[0]}), foto limpia, bio optimizada y enlace directo a WhatsApp o recurso.`,
    `Día 2: Guarda 5 canales ganadores de "${niche.shortLabel}" en tu Banco y anota sus 3 videos más vistos del último mes.`,
    `Día 3: Graba o arma 3 piezas cortas (30-45s) usando los ganchos de la pestaña "Ganchos y Guion" (1 cámara/pantalla o estilo faceless).`,
    `Día 4: Publica tu pieza #1 en TikTok + Reels + YouTube Shorts (mismo video sin marca de agua para multiplicar alcance x3).`,
    `Día 5: Publica pieza #2 + interactúa en los comentarios de los canales que estás modelando aportando valor real.`,
    `Día 6: Analiza cuál de las primeras piezas tuvo mejor retención en los primeros 3 segundos y prepara 2 variaciones de ese mismo tema.`,
    `Día 7: Haz tu primera oferta activa (DM a quienes comentaron, link en bio o cierre directo por WhatsApp).`,
  ];

  const aiMasterPrompt = [
    `Actúa como estratega viral y copywriter de respuesta directa para ${PLATFORM_META[analysis.platform].label}.`,
    ``,
    `Analicé el canal de referencia "${analysis.channelName}" (${analysis.handle}, ${analysis.subscribersLabel}) en el nicho "${niche.label}".`,
    `Patrones detectados: ${hookFocusText}.`,
    `Señales de monetización: ${analysis.monetizationSignals.join(' | ')}.`,
    `Ejemplos de sus títulos/posts:`,
    ...corpusLinesForPrompt(analysis.extractedTitles, niche.exampleHooks).map((t, i) => `${i + 1}. ${t}`),
    ``,
    `Necesito que crees para MI propio canal (${suggestedNames[0]}) lo siguiente:`,
    `1. 10 ideas de títulos/ganchos 100% originales con la misma psicología pero sin copiar ni plagiar.`,
    `2. 3 guiones completos de 45 segundos (Hook 0-3s, Problema, Demostración en pantalla, CTA a ${goalMode === 'ventas' ? 'WhatsApp/DM para vender' : 'seguir, guardar y enlace en bio'}).`,
    `3. Un plan concreto para conseguir mis primeros ingresos esta misma semana con este contenido.`,
  ].join('\n');

  return {
    differentiatorAngle,
    suggestedNames,
    optimizedBio,
    readyHooks,
    scriptTemplate,
    monetizationRoadmap,
    sevenDayPlan,
    aiMasterPrompt,
  };
}

function corpusLinesForPrompt(extracted: string[], fallback: string[]): string[] {
  if (extracted.length > 0) return extracted.slice(0, 5);
  return fallback.slice(0, 3);
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function exportSavedChannelsCsv(items: SavedChannelRecord[]): string {
  const headers = [
    'Canal',
    'Handle',
    'URL',
    'Plataforma',
    'Nicho',
    'Enfoque',
    'Suscriptores / Seguidores',
    'Score Réplica',
    'Estado',
    'Días Plan 7D',
    'Ganchos Detectados',
    'Señales Monetización',
    'Notas',
    'Fecha Guardado',
  ];

  const rows = items.map((item) => [
    item.channelName,
    item.handle,
    item.channelUrl,
    PLATFORM_META[item.platform].label,
    getNicheById(item.nicheId).shortLabel,
    item.goalMode,
    item.subscribersLabel,
    String(item.replicabilityScore),
    item.status,
    `${item.completedDays.length}/7`,
    item.topHooks.join(' | '),
    item.monetizationSignals.join(' | '),
    item.notes,
    item.createdAt,
  ]);

  return `\uFEFF${[headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n')}`;
}

export type VeoVisualStyle =
  | 'cinematic-realista'
  | '3d-moderno'
  | 'ugc-celular'
  | 'faceless-oscuro'
  | 'corporativo-limpio';

export type VeoLanguage = 'es' | 'en';

export const DEFAULT_PRESENTER_PROFILE_ES =
  'joven emprendedor latino de piel morena, cabello negro corto con corte degradado limpio, sin barba, franela casual limpia';

export const DEFAULT_PRESENTER_PROFILE_EN =
  'young brown-skinned Latino entrepreneur, short faded black hair, clean-shaven, neat casual t-shirt';

export interface VideoSceneClip {
  clipNumber: 1 | 2 | 3 | 4;
  timeRange: string;
  label: string;
  maxSeconds: 8;
  spokenLine: string;
  wordCount: number;
  prompt: string;
  screenRecordTip?: string;
}

export interface WeeklyVideoPackItem {
  dayNumber: number;
  dayLabel: string;
  formatTag: string;
  viralTitle: string;
  veoPrompt: string;
  scenes: VideoSceneClip[];
  voiceoverScript: string;
  captionSeo: string;
  hashtags: string;
  pinnedComment: string;
}

export const VEO_STYLE_OPTIONS: {
  id: VeoVisualStyle;
  label: string;
  promptDirectiveEs: string;
  promptDirectiveEn: string;
}[] = [
  {
    id: 'cinematic-realista',
    label: 'Cinematográfico Realista (4K)',
    promptDirectiveEs:
      'estilo cinematográfico realista 4K, iluminación dramática cálida, cámara con movimiento dinámico suave, poca profundidad de campo',
    promptDirectiveEn:
      '4K photorealistic cinema style, moody key lighting, smooth dynamic camera dolly, shallow depth of field',
  },
  {
    id: '3d-moderno',
    label: 'Animación 3D Moderna (Pixar / Blender)',
    promptDirectiveEs:
      'animación 3D estilizada ultra nítida estilo Pixar/Blender, colores vibrantes con contraste alto, transiciones fluidas entre escenas',
    promptDirectiveEn:
      'crisp stylized 3D motion graphics, high-contrast vibrant palette, smooth fluid transitions between beats',
  },
  {
    id: 'ugc-celular',
    label: 'UGC Natural / Cámara en Mano',
    promptDirectiveEs:
      'toma natural tipo teléfono profesional (UGC auténtico), luz de día realista, ritmo rápido con cortes dinámicos',
    promptDirectiveEn:
      'authentic handheld smartphone UGC realism, bright natural daylight, snappy quick-cut pacing',
  },
  {
    id: 'faceless-oscuro',
    label: 'Faceless Oscuro (Viral / Documental)',
    promptDirectiveEs:
      'estética editorial oscura de alto misterio, acentos neón dorados y cian, zoom lento cinematográfico y B-roll atmosférico',
    promptDirectiveEn:
      'dark luxury documentary aesthetic, subtle gold and cyan rim lights, atmospheric slow zoom B-roll',
  },
  {
    id: 'corporativo-limpio',
    label: 'Comercial Limpio / Alta Conversión',
    promptDirectiveEs:
      'estética comercial moderna luminosa, fondo limpio arquitectónico, producto o pantalla protagonista perfectamente enfocada',
    promptDirectiveEn:
      'bright modern commercial aesthetic, clean minimalist studio framing, sharp hero focus',
  },
];

export const STUDIO_SHORTCUTS = [
  {
    id: 'aistudio',
    label: 'Google AI Studio (Omni)',
    sublabel: 'Elige modelo de video · 8s',
    url: 'https://aistudio.google.com/prompts/new_chat',
    cls: 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:border-indigo-500/35 dark:bg-indigo-500/15 dark:text-indigo-200',
  },
  {
    id: 'flow',
    label: 'Google Flow (Veo)',
    sublabel: 'Créditos Pro mensuales',
    url: 'https://labs.google/fx/tools/flow',
    cls: 'border-purple-200 bg-purple-50 text-purple-800 hover:bg-purple-100 dark:border-purple-500/35 dark:bg-purple-500/15 dark:text-purple-200',
  },
  {
    id: 'kling',
    label: 'Kling AI (Gratis diario)',
    sublabel: 'Lip-Sync + Física pro',
    url: 'https://klingai.com/',
    cls: 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200',
  },
  {
    id: 'heygen',
    label: 'HeyGen (Avatar 30s)',
    sublabel: 'Tu rostro hablando 30s',
    url: 'https://app.heygen.com/',
    cls: 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200',
  },
  {
    id: 'hedra',
    label: 'Hedra (Foto hablada)',
    sublabel: 'Anima tu selfie con voz',
    url: 'https://www.hedra.com/',
    cls: 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100 dark:border-sky-500/35 dark:bg-sky-500/15 dark:text-sky-200',
  },
  {
    id: 'yt-studio',
    label: 'YouTube Studio',
    sublabel: 'Programar Shorts 7 días',
    url: 'https://studio.youtube.com/',
    cls: 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-500/35 dark:bg-red-500/15 dark:text-red-300',
  },
  {
    id: 'tiktok-studio',
    label: 'TikTok Studio Web',
    sublabel: 'Programar TikTok gratis',
    url: 'https://www.tiktok.com/tiktokstudio/upload',
    cls: 'border-cyan-200 bg-cyan-50 text-cyan-800 hover:bg-cyan-100 dark:border-cyan-500/35 dark:bg-cyan-500/15 dark:text-cyan-200',
  },
] as const;

interface NicheVisualConfig {
  sceneEs: string;
  sceneEn: string;
  hashtagsEs: string;
  hashtagsEn: string;
  enTitles: string[];
}

const NICHE_VISUAL_SCENES: Record<string, NicheVisualConfig> = {
  'ia-tools': {
    sceneEs:
      'escritorio minimalista con laptop futurista mostrando flujos automatizados y hologramas limpios de productividad, manos tecleando rápido',
    sceneEn:
      'sleek minimalist desk setup, glowing clean AI workflow dashboard on screen, fast energetic camera movement',
    hashtagsEs: '#InteligenciaArtificial #HerramientasIA #Productividad #NegociosDigitales #IA',
    hashtagsEn: '#AITools #ProductivityHacks #ArtificialIntelligence #TechShorts #WorkSmarter',
    enTitles: [
      '3 Free AI Tools That Save 5 Hours Every Day',
      'Stop Paying Monthly Subscriptions — Use This Free AI Instead',
      'How I Automated Boring Client Work With Zero Code',
      'The #1 AI Mistake Beginners Keep Making',
      '60-Second Workflow That Doubles Daily Output',
      'I Tested 5 Viral AI Tools — Only This One Actually Pays Off',
      'Want My Free AI Toolkit? Watch Until The End',
    ],
  },
  'finanzas-usd': {
    sceneEs:
      'persona trabajando desde cafetería moderna con laptop mostrando gráficas limpias en ascenso, café humeante, ambiente próspero y sobrio',
    sceneEn:
      'clean modern workspace, laptop showing ascending growth chart, coffee cup beside keyboard, crisp natural lighting',
    hashtagsEs: '#FinanzasPersonales #IngresosOnline #NegociosDigitales #Emprender #DineroInteligente',
    hashtagsEn: '#SideHustle #OnlineIncome #DigitalBusiness #FinanceTips #MoneyHabits',
    enTitles: [
      'How Small Local Skills Turn Into Steady Weekly Income',
      'Why Most Side Hustles Fail In Week One',
      '3 Repeatable Ways To Get Your First Online Client Fast',
      'Stop Trading Every Hour — Build Reusable Assets',
      'Simple Daily Routine That Changed My Cashflow',
      'Beginner Trap vs Smart Operator Mindset',
      'The Exact Checklist To Start With $0 Budget',
    ],
  },
  'faceless-viral': {
    sceneEs:
      'secuencia visual magnética de objetos históricos, engranajes en cámara lenta, mapas antiguos iluminados y detalles macro impresionantes',
    sceneEn:
      'macro cinematic close-ups of historical artifacts, glowing futuristic clockwork, moody museum spotlight, dramatic reveal',
    hashtagsEs: '#DatosCuriosos #SabiasQue #HistoriasReales #Misterios #ShortsVirales',
    hashtagsEn: '#DidYouKnow #CrazyFacts #HistoryShorts #MindBlown #ViralFacts',
    enTitles: [
      '3 Everyday Objects Invented By Complete Accident',
      'Why Nobody Talks About What Happened Behind This Photo',
      'The Strange Story Behind A Billion-Dollar Discovery',
      'What Looks Ordinary Here Actually Changed History',
      'You Have Been Looking At This Invention Wrong Your Whole Life',
      '100 Years Ago vs Today: The Shocking Shift',
      'Wait Until You Hear The Real Ending Of This Case',
    ],
  },
  'autos-viral': {
    sceneEs:
      'taller mecánico moderno iluminado en rojo y acero, toma macro de motor Toyota impecable, mecánico inspeccionando freno de disco nuevo en caja sellada',
    sceneEn:
      'modern precision auto workshop, dramatic rim lighting on clean engine bay, mechanic holding brand-new OEM brake rotor',
    hashtagsEs: '#RepuestosOriginales #MecanicaAutomotriz #ToyotaVenezuela #Caracas #TipsDeAutos',
    hashtagsEn: '#CarMaintenance #MechanicTips #AutoParts #ToyotaCare #CarHacks',
    enTitles: [
      'Hear This Brake Noise? Do Not Buy Parts Before Checking This',
      '3 Mistakes Drivers Make Buying Car Parts That Ruin Engines',
      'OEM vs Cheap Copy: Spot The Difference In 10 Seconds',
      'Why This Tiny $10 Part Saves A $1,500 Repair',
      'Check These 3 Things Under Your Hood Before A Trip',
      'Mechanic Reveals What Actually Causes Morning Knocking',
      'Need Genuine Parts And Installation? Check Description',
    ],
  },
  'salud-estetica': {
    sceneEs:
      'clínica estética o barbería de lujo ultra iluminada en tonos blancos y azul cielo, sonrisa radiante o corte fade impecable en cámara lenta',
    sceneEn:
      'luxury bright aesthetic studio or barber suite, soft diffused studio lighting, crisp transformation reveal in slow motion',
    hashtagsEs: '#CuidadoPersonal #SonrisaPerfecta #BarberiaVIP #BellezaCaracas #Transformacion',
    hashtagsEn: '#GlowUpTips #BarberCraft #SmileCare #BeautyHacks #Transformation',
    enTitles: [
      'Never Do This Right After Whitening Or Skincare',
      'How Choosing The Right Style Changes Your Face In 20 Minutes',
      '3 Warning Signs Your Routine Is Quietly Damaging Results',
      'Cheap Fix vs Pro Care: Look At This Side-By-Side',
      'Simple Daily Habit Professionals Swear By',
      'Stop Believing This Myth About Hair And Dental Care',
      'Book Your Evaluation Directly — Link In Bio',
    ],
  },
  'agencias-web': {
    sceneEs:
      'pantalla de smartphone de última generación mostrando una landing page profesional ultra rápida pasando a WhatsApp con mensajes entrando en tiempo real',
    sceneEn:
      'sleek smartphone mockup showing a high-converting mobile landing page opening WhatsApp lead notifications in real time',
    hashtagsEs: '#PaginasWeb #NegociosLocales #MarketingDigital #VentasWhatsApp #Caracas',
    hashtagsEn: '#WebDesign #LocalBusiness #LandingPage #ConversionRate #SmallBusinessMarketing',
    enTitles: [
      '4.9 Stars On Google Maps Still Losing Customers? Look Why',
      'How A 1-Page Mobile Site Doubles WhatsApp Inquiries',
      '3 Things Every Local Business Website Must Show In 3 Seconds',
      'No Website vs Custom Demo: Side-By-Side Reality',
      'We Built A Custom Preview Before Even Pitching The Client',
      'Why Ugly Link Lists Kill Local Sales Every Day',
      'Want To See Your Business Demo Live Today?',
    ],
  },
  'negocios-locales': {
    sceneEs:
      'comercio local activo preparando pedidos organizados, manos empacando producto con etiqueta limpia mientras llegan notificaciones de compra al móvil',
    sceneEn:
      'busy local storefront packing orders neatly, smartphone pinging with customer inquiries, warm welcoming commercial lighting',
    hashtagsEs: '#VentasPorWhatsApp #EmprendedoresVenezuela #NegocioLocal #CierreDeVentas #MarketingLocal',
    hashtagsEn: '#LocalBusinessTips #WhatsAppSales #SmallBizGrowth #CustomerService #SalesFunnel',
    enTitles: [
      '3 WhatsApp Replies That Close Orders Without Lowering Prices',
      'Why Leads Ghost You After Asking The Price (And How To Fix It)',
      'Turn Every Profile Visitor Into A Ready Buyer In 2 Clicks',
      'Before vs After Organizing Your Catalog And Location Link',
      'Do This Right Before Answering Any Customer DM',
      'No Big Following Needed When Your Funnel Works Daily',
      'Message Us Now To See How This Works For Your Shop',
    ],
  },
  'telegram-ofertas': {
    sceneEs:
      'unboxing rápido y atractivo sobre mesa limpia de gadgets tecnológicos modernos, iluminación neón suave, precios y etiquetas llamativas sin ruido visual',
    sceneEn:
      'clean overhead desk unboxing of sleek tech gadgets, crisp studio lighting, satisfying tactile reveal shot',
    hashtagsEs: '#OfertasTech #ComprasInteligentes #Gadgets #TelegramOfertas #Tecnologia',
    hashtagsEn: '#TechFinds #BestDeals #GadgetReview #SmartShopping #DeskSetup',
    enTitles: [
      '3 Under-$30 Tech Finds That Feel Way More Expensive',
      'Stop Overpaying Locally When This Option Exists',
      'Best Budget Gadget Setup You Can Build This Week',
      'Unboxing Today Top-Rated Deal Before It Sells Out',
      '3 Things To Check Before Buying Any Refurbished Tech',
      'Side-By-Side Test: Viral Gadget vs Standard Brand',
      'Join The Channel In Bio For Daily Verified Drops',
    ],
  },
  'afiliados-digitales': {
    sceneEs:
      'tablet moderna y libreta limpia sobre escritorio iluminado mostrando una guía digital interactiva y checklists ordenados',
    sceneEn:
      'clean illuminated desk with modern tablet displaying sleek digital guide and interactive checklist, smooth overhead pan',
    hashtagsEs: '#ProductosDigitales #MarketingDeAfiliados #IngresosPasivos #GuiasDigitales #Emprender',
    hashtagsEn: '#DigitalProducts #AffiliateMarketing #CreatorEconomy #PassiveIncome #OnlineGuide',
    enTitles: [
      'Stop Selling Without A Free Mini-Resource First',
      '3 Digital Templates People Happily Buy Every Day',
      'Why Simple Checklists Outsell 10-Hour Courses',
      'How 1 Short Video Sends Targeted Buyers All Month',
      'The 3-Step Funnel Behind Every Winning Bio Link',
      'I Simplified My Entire Offer Into One Clear Page',
      'Comment GUIDE And Get The Starter Checklist',
    ],
  },
  'freelance-ia': {
    sceneEs:
      'creador freelance trabajando enfocado con doble monitor limpio mostrando automatizaciones e interfaces web entregables para clientes',
    sceneEn:
      'focused solo creator at modern dual-monitor desk building sleek client deliverables with AI tools, warm ambient lamp light',
    hashtagsEs: '#Freelancer #AgenciaIA #ClientesOnline #TrabajarDesdeCasa #ServiciosDigitales',
    hashtagsEn: '#FreelanceLife #AIAgency #ClientOutreach #RemoteWork #ServiceBusiness',
    enTitles: [
      'Send Finished Previews Instead Of Boring Portfolios',
      '15-Minute AI Deliverable Local Businesses Happily Pay For',
      '3 Mistakes Keeping New Freelancers Stuck At $0',
      'How To Land Your First 3 Clients Without Cold Calling',
      'Watch Me Turn Raw Google Maps Data Into A Ready Pitch',
      'Stop Competing On Cheap Price — Compete On Speed And Proof',
      'DM Or Tap Bio Link To Launch Your First Client System',
    ],
  },
};

const DAY_TEMPLATES = [
  { dayNumber: 1, dayLabel: 'Día 1 · Lunes', formatTag: 'Gancho de Dolor' },
  { dayNumber: 2, dayLabel: 'Día 2 · Martes', formatTag: 'Top 3 / Lista' },
  { dayNumber: 3, dayLabel: 'Día 3 · Miércoles', formatTag: 'Antes vs Después' },
  { dayNumber: 4, dayLabel: 'Día 4 · Jueves', formatTag: 'Mito vs Realidad' },
  { dayNumber: 5, dayLabel: 'Día 5 · Viernes', formatTag: 'Tutorial Express' },
  { dayNumber: 6, dayLabel: 'Día 6 · Sábado', formatTag: 'Prueba / Comparativa' },
  { dayNumber: 7, dayLabel: 'Día 7 · Domingo', formatTag: 'Oferta / Cierre Directo' },
] as const;

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function clampSpokenWords(text: string, maxWords = 18): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(' ');
  return `${words.slice(0, maxWords).join(' ')}.`;
}

export function sanitizeForVideoPrompt(text: string): string {
  return text
    .replace(/\bwhatsapp\b/gi, 'mensajería directa')
    .replace(/\binstagram\b/gi, 'redes sociales')
    .replace(/\btiktok\b/gi, 'videos cortos')
    .replace(/\bgoogle maps\b/gi, 'mapas en línea')
    .replace(/\bgoogle\b/gi, 'internet')
    .replace(/\byoutube\b/gi, 'plataforma de video')
    .replace(/\bfacebook\b/gi, 'red social')
    .replace(/\btelegram\b/gi, 'canal de chat')
    .replace(/\btoyota\b/gi, 'auto moderno')
    .replace(/\bhotmart\b/gi, 'tienda digital')
    .replace(/\bmeta ads\b/gi, 'anuncios en línea')
    .replace(/\$\s*\d+(?:[.,]\d+)?/g, 'un pago accesible')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildFourClipScriptBeats(input: {
  niche: ChannelNiche;
  viralTitle: string;
  isSales: boolean;
  language: VeoLanguage;
}): [string, string, string, string] {
  const { niche, viralTitle, isSales, language } = input;
  const shortTopic = niche.shortLabel;

  if (language === 'en') {
    const hook = clampSpokenWords(
      niche.id === 'agencias-web' || niche.id === 'negocios-locales'
        ? 'Hey, if you only use social media with no website, you are losing buyers daily.'
        : viralTitle,
      17
    );
    const problem = clampSpokenWords(
      isSales
        ? 'When buyers search online and find no official page, they lose trust and leave.'
        : `Most people waste hours in ${shortTopic} because they skip the real proven system.`,
      16
    );
    const solution = clampSpokenWords(
      isSales
        ? 'With a fast mobile website, clients trust your reviews and tap once to message.'
        : `This simple ${shortTopic} step-by-step method works in minutes and gives clear daily proof.`,
      16
    );
    const cta = clampSpokenWords(
      isSales
        ? 'Want a custom preview built for your business today? Message us on the bio link.'
        : 'Save this clip right now and tap the link in bio for the full guide.',
      16
    );
    return [hook, problem, solution, cta];
  }

  const hook = clampSpokenWords(
    niche.id === 'agencias-web' || niche.id === 'negocios-locales' || niche.id === 'freelance-ia'
      ? 'Oye, si solo tienes redes sociales sin página web, estás perdiendo clientes todos los días.'
      : viralTitle,
    18
  );

  const problem = clampSpokenWords(
    isSales
      ? 'Cuando alguien te busca en internet y no ve tu web oficial, duda y se va.'
      : `La mayoría pierde tiempo en ${shortTopic} por seguir métodos largos que ya no dan resultados.`,
    17
  );

  const solution = clampSpokenWords(
    isSales
      ? 'Con tu página web rápida, ven tus reseñas y con un toque te escriben directo.'
      : `Aplicando esta fórmula directa en ${shortTopic} ahorras horas y consigues resultados mucho más rápido.`,
    17
  );

  const cta = clampSpokenWords(
    isSales
      ? 'Te hago una muestra en vivo para tu negocio hoy. Escríbeme al enlace del perfil.'
      : 'Guarda este video ahora y entra al enlace del perfil para ver más recursos gratis.',
    16
  );

  return [hook, problem, solution, cta];
}

export function buildWeeklyVeoPack(input: {
  analysis: ChannelAnalysis;
  nicheId: string;
  goalMode: ChannelGoalMode;
  visualStyle: VeoVisualStyle;
  language: VeoLanguage;
  ctaTarget: string;
  presenterProfile?: string;
}): WeeklyVideoPackItem[] {
  const {
    analysis,
    nicheId,
    goalMode,
    visualStyle,
    language,
    ctaTarget,
    presenterProfile,
  } = input;
  const niche = getNicheById(nicheId);
  const styleObj =
    VEO_STYLE_OPTIONS.find((s) => s.id === visualStyle) ?? VEO_STYLE_OPTIONS[0];
  const sceneCfg = NICHE_VISUAL_SCENES[niche.id] ?? NICHE_VISUAL_SCENES['ia-tools'];
  const isSales = goalMode === 'ventas' || niche.mode === 'ventas';
  const cleanCta =
    ctaTarget.trim() ||
    (isSales
      ? 'Escríbenos directo al WhatsApp o entra en el link del perfil'
      : 'Link directo en la bio / perfil');

  const safePresenter = sanitizeForVideoPrompt(
    presenterProfile?.trim() ||
      (language === 'en' ? DEFAULT_PRESENTER_PROFILE_EN : DEFAULT_PRESENTER_PROFILE_ES)
  );

  const spanishTitles = [
    niche.exampleHooks[1] ?? `El error #1 en ${niche.shortLabel} que te hace perder clientes hoy`,
    niche.exampleHooks[0] ?? `3 claves rápidas en ${niche.shortLabel} que casi nadie aplica`,
    `Antes y después real aplicando la fórmula correcta en ${niche.shortLabel}`,
    `Deja de creer este mito sobre ${niche.shortLabel} (lo que sí funciona)`,
    `Cómo empezar hoy en ${niche.shortLabel} en menos de 60 segundos paso a paso`,
    `Comparativa real: hacerlo a ciegas vs usar un método probado en ${niche.shortLabel}`,
    niche.exampleHooks[2] ?? `¿Quieres resultados reales en ${niche.shortLabel} esta semana? Mira esto`,
  ];

  const titles = language === 'en' ? sceneCfg.enTitles : spanishTitles;
  const safeSceneVisual = sanitizeForVideoPrompt(
    language === 'en' ? sceneCfg.sceneEn : sceneCfg.sceneEs
  );
  const safeStyleDirective = sanitizeForVideoPrompt(
    language === 'en' ? styleObj.promptDirectiveEn : styleObj.promptDirectiveEs
  );

  return DAY_TEMPLATES.map((tpl, idx) => {
    const viralTitle = titles[idx] ?? titles[0];
    const [line1, line2, line3, line4] = buildFourClipScriptBeats({
      niche,
      viralTitle,
      isSales,
      language,
    });

    const safeSpeech1 = sanitizeForVideoPrompt(line1);
    const safeSpeech2 = sanitizeForVideoPrompt(line2);
    const safeSpeech3 = sanitizeForVideoPrompt(line3);
    const safeSpeech4 = sanitizeForVideoPrompt(line4);

    const scenes: VideoSceneClip[] =
      language === 'en'
        ? [
            {
              clipNumber: 1,
              timeRange: '0–8 seg',
              label: 'Hook on camera',
              maxSeconds: 8,
              spokenLine: safeSpeech1,
              wordCount: countWords(safeSpeech1),
              prompt: `Duration MAX: 8 seconds. Vertical 9:16 video. ONE single continuous medium close-up shot (no scene cuts). Subject: ${safePresenter}, seated at a clean modern desk with a softly blurred monitor behind. Looking straight into the camera with natural hand gestures, speaking clearly in energetic English: "${safeSpeech1}". Visual style: ${safeStyleDirective}. Clean voice audio, subtle background beat, NO on-screen text overlays.`,
            },
            {
              clipNumber: 2,
              timeRange: '8–16 seg',
              label: 'The problem (B-Roll)',
              maxSeconds: 8,
              spokenLine: safeSpeech2,
              wordCount: countWords(safeSpeech2),
              prompt: `Duration MAX: 8 seconds. Vertical 9:16 video. ONE single continuous close-up shot (no scene cuts). Over-the-shoulder view of hands holding a smartphone browsing an empty or confusing profile with frustrated hesitation, then putting the phone down. Visual style: ${safeStyleDirective}. Clear young male Latino voiceover speaking in English: "${safeSpeech2}". Clean motion, NO garbled or unreadable text on screen.`,
            },
            {
              clipNumber: 3,
              timeRange: '16–24 seg',
              label: 'Visual solution / Demo',
              maxSeconds: 8,
              spokenLine: safeSpeech3,
              wordCount: countWords(safeSpeech3),
              screenRecordTip:
                'Ahorra tokens: puedes omitir este clip en IA y grabar 8s de tu pantalla abriendo una demo real en demos-para-ti.vercel.app.',
              prompt: `Duration MAX: 8 seconds. Vertical 9:16 video. ONE single continuous smooth dolly shot (no abrupt cuts). Visual scene: ${safeSceneVisual}. Visual style: ${safeStyleDirective}. Clear young male Latino voiceover speaking confidently in English: "${safeSpeech3}". Crisp lighting, NO distorted text.`,
            },
            {
              clipNumber: 4,
              timeRange: '24–32 seg',
              label: 'CTA closer on camera',
              maxSeconds: 8,
              spokenLine: safeSpeech4,
              wordCount: countWords(safeSpeech4),
              prompt: `Duration MAX: 8 seconds. Vertical 9:16 video. ONE single continuous medium shot (no cuts). Same ${safePresenter}, smiling confidently at the modern desk, gesturing once toward the bottom of the frame while looking at the camera and saying clearly in English: "${safeSpeech4}". Visual style: ${safeStyleDirective}. Clean voice audio, upbeat outro, NO screen text.`,
            },
          ]
        : [
            {
              clipNumber: 1,
              timeRange: '0–8 seg',
              label: 'Gancho a cámara',
              maxSeconds: 8,
              spokenLine: safeSpeech1,
              wordCount: countWords(safeSpeech1),
              prompt: `Duración MÁXIMA: 8 segundos. Video vertical 9:16. UNA sola toma continua en plano medio cercano (sin cortes bruscos). Protagonista: ${safePresenter}, sentado frente a un escritorio moderno con un monitor ligeramente desenfocado detrás. Mira directo a cámara con naturalidad y dice en español latino claro y con energía: "${safeSpeech1}". Estilo visual: ${safeStyleDirective}. Voz nítida, música sutil de fondo, SIN textos escritos en pantalla.`,
            },
            {
              clipNumber: 2,
              timeRange: '8–16 seg',
              label: 'El problema visual',
              maxSeconds: 8,
              spokenLine: safeSpeech2,
              wordCount: countWords(safeSpeech2),
              prompt: `Duración MÁXIMA: 8 segundos. Video vertical 9:16. UNA sola toma continua (sin cortes de escena). Plano cercano por encima del hombro de un cliente sosteniendo un teléfono mirando una pantalla confusa y sin botones claros, hace gesto de duda y bloquea la pantalla. Estilo visual: ${safeStyleDirective}. Voz en off masculina latina joven diciendo en español claro: "${safeSpeech2}". SIN textos largos ni letras deformadas en pantalla.`,
            },
            {
              clipNumber: 3,
              timeRange: '16–24 seg',
              label: 'Solución / Demostración',
              maxSeconds: 8,
              spokenLine: safeSpeech3,
              wordCount: countWords(safeSpeech3),
              screenRecordTip:
                'Ahorra tokens: puedes saltarte este clip en IA y grabar 8s de tu pantalla abriendo una demo real en demos-para-ti.vercel.app (¡vende 10x más!).',
              prompt: `Duración MÁXIMA: 8 segundos. Video vertical 9:16. UNA sola toma continua suave (sin saltos rápidos). Escena visual limpia: ${safeSceneVisual}. Estilo visual: ${safeStyleDirective}. Voz en off masculina latina joven diciendo en español claro: "${safeSpeech3}". Iluminación nítida, SIN textos ilegibles.`,
            },
            {
              clipNumber: 4,
              timeRange: '24–32 seg',
              label: 'Cierre CTA a cámara',
              maxSeconds: 8,
              spokenLine: safeSpeech4,
              wordCount: countWords(safeSpeech4),
              prompt: `Duración MÁXIMA: 8 segundos. Video vertical 9:16. UNA sola toma continua en plano medio (sin cortes). Mismo ${safePresenter}, sonriendo con seguridad frente a su escritorio moderno, señala suavemente hacia abajo mientras mira directo a cámara y dice en español latino cercano: "${safeSpeech4}". Estilo visual: ${safeStyleDirective}. Voz clara, cierre con energía, SIN letras sobrepuestas.`,
            },
          ];

    const voiceoverScript = scenes
      .map((s) => `[${s.timeRange} · ${s.label}] ${s.spokenLine}`)
      .join('\n');

    const captionSeo =
      language === 'en'
        ? `${viralTitle}\n\nPractical breakdown inspired by ${analysis.channelName} (${niche.shortLabel}).\n👉 Action: ${cleanCta}\n\n${sceneCfg.hashtagsEn}`
        : `${viralTitle}\n\n${niche.salesAngle}\n👉 Más info aquí: ${cleanCta}\n\n${sceneCfg.hashtagsEs}`;

    const pinnedComment =
      language === 'en'
        ? isSales
          ? `Want this built for your business today? Check 👉 ${cleanCta}`
          : `Which tip surprised you most? Full resource here 👉 ${cleanCta}`
        : isSales
          ? `🔥 ¿Quieres ver cómo se aplica directo a tu negocio? Escribe aquí 👉 ${cleanCta}`
          : `👇 Guarda este video y entra aquí para ver más recursos 👉 ${cleanCta}`;

    return {
      dayNumber: tpl.dayNumber,
      dayLabel: tpl.dayLabel,
      formatTag: tpl.formatTag,
      viralTitle,
      veoPrompt: scenes[0].prompt,
      scenes,
      voiceoverScript,
      captionSeo,
      hashtags: language === 'en' ? sceneCfg.hashtagsEn : sceneCfg.hashtagsEs,
      pinnedComment,
    };
  });
}

export function exportWeeklyPackText(
  pack: WeeklyVideoPackItem[],
  channelName: string,
  nicheLabel: string
): string {
  const header = [
    `==========================================================`,
    `PAQUETE SEMANAL: 7 VIDEOS DE 32s (4 CLIPS x 8s MÁXIMO C/U)`,
    `Nicho: ${nicheLabel} | Modelo de referencia: ${channelName}`,
    `Generado: ${new Date().toISOString().slice(0, 10)} · Maom IA`,
    `Regla de oro: Usa 8s en Duration + 9:16 + chat NUEVO por clip.`,
    `==========================================================`,
  ].join('\n');

  const body = pack
    .map((item) =>
      [
        `\n--- ${item.dayLabel.toUpperCase()} (${item.formatTag}) ---`,
        `TÍTULO VIRAL: ${item.viralTitle}`,
        ...item.scenes.map(
          (sc) =>
            `\n[CLIP ${sc.clipNumber} · ${sc.timeRange} · ${sc.label} · ${sc.wordCount} palabras]\nDIÁLOGO: "${sc.spokenLine}"\nPROMPT 8s:\n${sc.prompt}`
        ),
        `\nDESCRIPCIÓN + HASHTAGS:\n${item.captionSeo}`,
        `\nPRIMER COMENTARIO FIJADO:\n${item.pinnedComment}`,
      ].join('\n')
    )
    .join('\n\n');

  return `${header}\n${body}\n`;
}
