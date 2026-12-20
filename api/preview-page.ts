import { metric } from '@vercel/functions';
import {
  PREVIEW_OG_IMAGES,
  getPreviewRecord,
  sanitizePreviewSlug,
  type StoredPreviewRecord,
} from './_storage.js';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeInlineJson(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function replaceMetaContent(
  html: string,
  attr: 'name' | 'property',
  key: string,
  content: string
): string {
  const escaped = escapeHtmlAttr(content);
  const re = new RegExp(
    `(<meta\\s+[^>]*${attr}="${key}"[^>]*content=")[^"]*("[^>]*>)`,
    'i'
  );
  if (re.test(html)) {
    return html.replace(re, `$1${escaped}$2`);
  }
  const reverseRe = new RegExp(
    `(<meta\\s+[^>]*content=")[^"]*("[^>]*${attr}="${key}"[^>]*>)`,
    'i'
  );
  return html.replace(reverseRe, `$1${escaped}$2`);
}

function injectRecordIntoHtml(
  baseHtml: string,
  origin: string,
  record: StoredPreviewRecord
): string {
  const canonicalUrl = `${origin}/preview/${encodeURIComponent(record.slug)}`;
  const ogImageUrl = `${origin}${PREVIEW_OG_IMAGES[record.nicho]}?v=5`;
  const title = `${record.n} | Propuesta Web Personalizada`;
  const ogTitle = `${record.n} — Vista Previa Exclusiva`;
  const hasReviews = record.c !== '0' && record.c.trim() !== '' && Number(record.c.replace(/\D/g, '')) > 0;
  const ratingSnippet = hasReviews ? `${record.r}★ en Google · ` : '';
  const description = `Propuesta web funcional para ${record.n} (${ratingSnippet}${record.d}). Lista para cotizar y agendar citas directo por WhatsApp.`;

  let html = baseHtml.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(title)}</title>`);
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`
  );

  html = replaceMetaContent(html, 'name', 'robots', 'index, follow, max-image-preview:large');
  html = replaceMetaContent(html, 'name', 'description', description);
  html = replaceMetaContent(html, 'property', 'og:site_name', `${record.n} · Propuesta Web`);
  html = replaceMetaContent(html, 'property', 'og:url', canonicalUrl);
  html = replaceMetaContent(html, 'property', 'og:title', ogTitle);
  html = replaceMetaContent(html, 'property', 'og:description', description);
  html = replaceMetaContent(html, 'property', 'og:image', ogImageUrl);
  html = replaceMetaContent(html, 'property', 'og:image:secure_url', ogImageUrl);
  html = replaceMetaContent(html, 'property', 'og:image:type', 'image/jpeg');
  html = replaceMetaContent(html, 'property', 'og:image:alt', ogTitle);
  html = replaceMetaContent(html, 'name', 'twitter:url', canonicalUrl);
  html = replaceMetaContent(html, 'name', 'twitter:title', ogTitle);
  html = replaceMetaContent(html, 'name', 'twitter:description', description);
  html = replaceMetaContent(html, 'name', 'twitter:image', ogImageUrl);
  html = replaceMetaContent(html, 'name', 'twitter:image:alt', ogTitle);

  const jsonLdPayload = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: record.n,
    url: canonicalUrl,
    image: ogImageUrl,
    description,
    address: record.d,
    telephone: record.t,
  };
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">${escapeInlineJson(jsonLdPayload)}</script>`
  );

  const bootstrapScript = `<script id="__maom_preview_data__">window.__MAOM_PREVIEW__=${escapeInlineJson(
    record
  )};</script>`;

  if (html.includes('</head>')) {
    html = html.replace('</head>', `  ${bootstrapScript}\n  </head>`);
  }

  return html;
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const querySlug = url.searchParams.get('slug') ?? '';
  const pathSlugMatch = url.pathname.match(/^\/(?:preview|demo-express)\/([^/]+)$/);
  const slug = sanitizePreviewSlug(querySlug || (pathSlugMatch ? decodeURIComponent(pathSlugMatch[1]) : ''));

  let htmlRes = await fetch(`${url.origin}/preview.html`, {
    headers: { Accept: 'text/html' },
  });
  if (!htmlRes.ok) {
    htmlRes = await fetch(`${url.origin}/index.html`, {
      headers: { Accept: 'text/html' },
    });
  }

  let html = await htmlRes.text();
  let record: StoredPreviewRecord | null = null;
  let provider = 'none';

  if (slug) {
    try {
      const lookup = await getPreviewRecord(slug);
      record = lookup.record;
      provider = lookup.provider;
    } catch (error) {
      console.error('Error loading preview page metadata:', error);
    }
  }

  if (record) {
    html = injectRecordIntoHtml(html, url.origin, record);
  }

  metric('preview.page_served', 1, {
    outcome: record ? 'hit' : 'miss',
    provider,
  });

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': record
        ? 'public, max-age=0, s-maxage=60, stale-while-revalidate=300'
        : 'no-store, max-age=0, must-revalidate',
    },
  });
}
