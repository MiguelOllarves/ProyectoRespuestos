import { metric } from '@vercel/functions';
import { renderPreviewOgImage, type OgCardInput } from './_ogCard.js';
import {
  getPreviewRecord,
  normalizeNicheKey,
  sanitizePreviewSlug,
} from './_storage.js';

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const rawSlug = url.searchParams.get('slug') ?? '';
  const slug = sanitizePreviewSlug(rawSlug);

  let cardData: OgCardInput | null = null;

  if (slug) {
    try {
      const lookup = await getPreviewRecord(slug);
      if (lookup.record) {
        cardData = {
          n: lookup.record.n,
          r: lookup.record.r,
          c: lookup.record.c,
          d: lookup.record.d,
          t: lookup.record.t,
          nicho: lookup.record.nicho,
        };
      }
    } catch (error) {
      console.error('Error loading OG preview record from storage:', error);
    }
  }

  if (!cardData) {
    const nicho = normalizeNicheKey(url.searchParams.get('nicho'));
    cardData = {
      n: (url.searchParams.get('n') ?? '').trim() || 'Vista Previa Exclusiva',
      r: (url.searchParams.get('r') ?? '').trim() || '5.0',
      c: (url.searchParams.get('c') ?? '').trim() || '45',
      d: (url.searchParams.get('d') ?? '').trim() || 'Caracas, Venezuela',
      t: (url.searchParams.get('t') ?? '').trim() || '0412-0000000',
      nicho,
    };
  }

  try {
    const response = await renderPreviewOgImage(cardData);
    metric('preview.og_generated', 1, {
      outcome: 'success',
      nicho: cardData.nicho,
    });
    return response;
  } catch (error) {
    console.error('Error rendering dynamic OG image:', error);
    metric('preview.og_generated', 1, {
      outcome: 'error',
      nicho: cardData.nicho,
    });
    return Response.redirect(`${url.origin}/og/catalogo.jpg`, 302);
  }
}
