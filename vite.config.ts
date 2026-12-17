import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';
import { DEMOS } from './src/data/demos/index.ts';

const SITE_ORIGIN = 'https://demos-para-ti.vercel.app';

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function renderCustomMetaHtml(
  baseHtml: string,
  meta: {
    url: string;
    title: string;
    description: string;
    keywords: string;
    siteName: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    themeColor: string;
    robots?: string;
    jsonLd: Record<string, unknown>;
  }
): string {
  const absoluteOgImage = meta.ogImage.startsWith('http')
    ? meta.ogImage
    : `${SITE_ORIGIN}${meta.ogImage.startsWith('/') ? '' : '/'}${meta.ogImage}`;

  const seoBlock = `<title>${escapeAttr(meta.title)}</title>
    <meta name="description" content="${escapeAttr(meta.description)}" />
    <meta name="keywords" content="${escapeAttr(meta.keywords)}" />
    <meta name="robots" content="${escapeAttr(meta.robots ?? 'index, follow, max-image-preview:large')}" />
    <meta name="author" content="${escapeAttr(meta.siteName)}" />
    <link rel="canonical" href="${escapeAttr(meta.url)}" />
    <meta name="theme-color" content="${escapeAttr(meta.themeColor)}" />

    <!-- Open Graph / WhatsApp / Facebook -->
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="es_VE" />
    <meta property="og:site_name" content="${escapeAttr(meta.siteName)}" />
    <meta property="og:url" content="${escapeAttr(meta.url)}" />
    <meta property="og:title" content="${escapeAttr(meta.ogTitle)}" />
    <meta property="og:description" content="${escapeAttr(meta.ogDescription)}" />
    <meta property="og:image" content="${escapeAttr(absoluteOgImage)}" />
    <meta property="og:image:secure_url" content="${escapeAttr(absoluteOgImage)}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapeAttr(meta.ogTitle)}" />

    <!-- Twitter / X / Telegram Large Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${escapeAttr(meta.url)}" />
    <meta name="twitter:title" content="${escapeAttr(meta.ogTitle)}" />
    <meta name="twitter:description" content="${escapeAttr(meta.ogDescription)}" />
    <meta name="twitter:image" content="${escapeAttr(absoluteOgImage)}" />
    <meta name="twitter:image:alt" content="${escapeAttr(meta.ogTitle)}" />`;

  let out = baseHtml.replace(
    /<title>[\s\S]*?<meta\s+name="twitter:image:alt"[^>]*\/>/,
    seoBlock
  );

  out = out.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">\n${JSON.stringify(meta.jsonLd, null, 2)}\n    </script>`
  );

  return out;
}

function multiDemoStaticPagesPlugin(): Plugin {
  return {
    name: 'multi-demo-static-pages',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;

      const baseHtml = fs.readFileSync(indexPath, 'utf-8');
      const demoOutDir = path.join(distDir, 'demo');
      fs.mkdirSync(demoOutDir, { recursive: true });

      const sitemapUrls: string[] = [
        `${SITE_ORIGIN}/`,
        `${SITE_ORIGIN}/catalogo`,
        `${SITE_ORIGIN}/barber-hq`,
        `${SITE_ORIGIN}/barber-office-pro`,
      ];

      // Generate dedicated static HTML per demo for instant per-client WhatsApp OG previews
      for (const demo of DEMOS) {
        const pageUrl = `${SITE_ORIGIN}/demo/${demo.slug}`;
        sitemapUrls.push(pageUrl);

        const html = renderCustomMetaHtml(baseHtml, {
          url: pageUrl,
          title: demo.seo.title,
          description: demo.seo.description,
          keywords: demo.seo.keywords,
          siteName: demo.identity.brandName,
          ogTitle: demo.seo.ogTitle,
          ogDescription: demo.seo.ogDescription,
          ogImage: demo.seo.ogImage,
          themeColor: demo.theme.bg,
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': demo.seo.schemaType,
            name: demo.identity.brandName,
            url: pageUrl,
            image: `${SITE_ORIGIN}${demo.seo.ogImage}`,
            slogan: demo.identity.slogan,
            description: demo.seo.description,
            telephone: demo.identity.phoneTel,
            openingHours: demo.seo.openingHoursSchema,
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: demo.identity.googleRating,
              bestRating: '5',
              reviewCount: String(demo.testimonials.reviews.length),
            },
          },
        });

        fs.writeFileSync(path.join(demoOutDir, `${demo.slug}.html`), html, 'utf-8');
      }

      // Generate static HTML for /catalogo (Agency Hub alias)
      const catalogHtml = renderCustomMetaHtml(baseHtml, {
        url: `${SITE_ORIGIN}/catalogo`,
        title: 'DEMOS PARA TI | Landing Pages para Negocios Locales — $150 Pago Único',
        description:
          'Páginas web listas en 24h para negocios locales en Venezuela y Latinoamérica: Odontología, Repuestos Automotrices, Barberías, Salones de Belleza, Repostería, Refrigeración y Gastronomía.',
        keywords:
          'demos para ti, paginas web caracas, pagina web negocios locales venezuela, paginas web whatsapp, crear web negocio',
        siteName: 'DEMOS PARA TI · Miguel Ollarves',
        ogTitle: 'DEMOS PARA TI | Landing Pages para Negocios Locales — $150 Pago Único',
        ogDescription:
          'Páginas web listas en 24h para recibir clientes directo por WhatsApp. Pago único sin mensualidades.',
        ogImage: '/og/catalogo.jpg',
        themeColor: '#F8FAFC',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'DEMOS PARA TI — Landing Pages para Negocios Locales ($150 Pago Único)',
          url: `${SITE_ORIGIN}/catalogo`,
          image: `${SITE_ORIGIN}/og/catalogo.jpg`,
        },
      });
      fs.writeFileSync(path.join(distDir, 'catalogo.html'), catalogHtml, 'utf-8');

      // Generate static HTML for /preview & /demo-express (WhatsApp OG tags for dynamic previews)
      const previewHtml = renderCustomMetaHtml(baseHtml, {
        url: `${SITE_ORIGIN}/preview`,
        title: 'Vista Previa Exclusiva — Propuesta Web Personalizada | Maom IA',
        description:
          'Propuesta web de alta conversión diseñada a medida para tu negocio: botón directo a WhatsApp, reseñas verificadas de Google, catálogo de servicios y ubicación.',
        keywords:
          'propuesta web, vista previa exclusiva, landing page alta conversion, maom ia, pagina web whatsapp',
        siteName: 'Maom IA · Demos Para Ti',
        ogTitle: 'Vista Previa Exclusiva — Propuesta Web Personalizada | Maom IA',
        ogDescription:
          'Propuesta web funcional lista para recibir clientes y citas directo en tu WhatsApp.',
        ogImage: '/og/preview-exclusiva.jpg',
        themeColor: '#F8FAFC',
        robots: 'noindex, nofollow',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Vista Previa Exclusiva — Maom IA',
          url: `${SITE_ORIGIN}/preview`,
          image: `${SITE_ORIGIN}/og/preview-exclusiva.jpg`,
        },
      });
      fs.writeFileSync(path.join(distDir, 'preview.html'), previewHtml, 'utf-8');
      fs.writeFileSync(path.join(distDir, 'demo-express.html'), previewHtml, 'utf-8');

      // Generate static HTML for /prospector (internal mass outreach dashboard, noindex)
      const prospectorHtml = renderCustomMetaHtml(baseHtml, {
        url: `${SITE_ORIGIN}/prospector`,
        title: 'Prospector Masivo Google Maps | Maom IA',
        description:
          'Herramienta interna de prospección masiva para generar vistas previas personalizadas y contactar negocios locales por WhatsApp en 1 clic.',
        keywords: 'prospector google maps, maom ia, demos para ti',
        siteName: 'Maom IA · Prospector',
        ogTitle: 'Prospector Masivo Google Maps | Maom IA',
        ogDescription:
          'Motor de limpieza de Google Maps y generación instantánea de demos personalizadas.',
        ogImage: '/og/catalogo.jpg',
        themeColor: '#F8FAFC',
        robots: 'noindex, nofollow',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Prospector Masivo Google Maps — Maom IA',
          url: `${SITE_ORIGIN}/prospector`,
        },
      });
      fs.writeFileSync(path.join(distDir, 'prospector.html'), prospectorHtml, 'utf-8');

      // Generate static HTML for /canales & /radar-canales (internal channel spy lab, noindex)
      const canalesHtml = renderCustomMetaHtml(baseHtml, {
        url: `${SITE_ORIGIN}/canales`,
        title: 'Radar de Canales Exitosos | Maom IA · Demos Para Ti',
        description:
          'Encuentra canales rentables en YouTube, TikTok, Instagram, Telegram y Meta Ads Library gratis y genera su fórmula de réplica con IA.',
        keywords: 'canales exitosos, youtube faceless, espia meta ads, maom ia',
        siteName: 'Maom IA · Canales Exitosos',
        ogTitle: 'Radar de Canales Exitosos | Maom IA',
        ogDescription:
          'Buscador gratuito de canales ganadores y generador de plan de réplica en 7 días.',
        ogImage: '/og/catalogo.jpg',
        themeColor: '#F8FAFC',
        robots: 'noindex, nofollow',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Radar de Canales Exitosos — Maom IA',
          url: `${SITE_ORIGIN}/canales`,
        },
      });
      fs.writeFileSync(path.join(distDir, 'canales.html'), canalesHtml, 'utf-8');
      fs.writeFileSync(path.join(distDir, 'radar-canales.html'), canalesHtml, 'utf-8');

      // Generate static HTML for BARBER OFFICE PRO routes (/barber-hq, /barber-office-pro, /demo/barber-hq, /app/barberia)
      const barberHqHtml = renderCustomMetaHtml(baseHtml, {
        url: `${SITE_ORIGIN}/barber-hq`,
        title: 'BARBER OFFICE PRO — El software administrativo profesional para barberías',
        description:
          'Sistema profesional para barberías con 4 roles (Administrador, Caja, Barbero y Cliente): agenda diaria/semanal/mensual, turnos en cola en vivo, inventario retail, caja con Pago Móvil/Efectivo/Cortesías, notas de servicio imprimibles, recordatorios WhatsApp y multi-sucursal.',
        keywords:
          'barber office pro, software administrativo barberias, app barberia venezuela, agenda barberos, caja pos barberia, tickets cortesia barberia, multi sucursal barberia',
        siteName: 'BARBER OFFICE PRO',
        ogTitle: 'BARBER OFFICE PRO — El software administrativo profesional para barberías',
        ogDescription:
          'Control multi-sucursal, inventario retail, turnos en cola, Caja POS con notas imprimibles, tickets de cortesía (50% barbero) y recordatorios WhatsApp.',
        ogImage: '/og/barberia-imperial.jpg',
        themeColor: '#F8FAFC',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'BARBER OFFICE PRO — El software administrativo profesional para barberías',
          url: `${SITE_ORIGIN}/barber-hq`,
          image: `${SITE_ORIGIN}/og/barberia-imperial.jpg`,
        },
      });
      fs.writeFileSync(path.join(distDir, 'barber-hq.html'), barberHqHtml, 'utf-8');
      fs.writeFileSync(path.join(distDir, 'barber-office-pro.html'), barberHqHtml, 'utf-8');
      fs.writeFileSync(path.join(demoOutDir, 'barber-hq.html'), barberHqHtml, 'utf-8');
      const appOutDir = path.join(distDir, 'app');
      fs.mkdirSync(appOutDir, { recursive: true });
      fs.writeFileSync(path.join(appOutDir, 'barberia.html'), barberHqHtml, 'utf-8');

      // Generate updated sitemap.xml with all demos
      const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls
        .map(
          (loc) =>
            `  <url>\n    <loc>${loc}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${loc === `${SITE_ORIGIN}/` ? '1.0' : '0.8'}</priority>\n  </url>`
        )
        .join('\n')}\n</urlset>\n`;
      fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss(), multiDemoStaticPagesPlugin()],
});
