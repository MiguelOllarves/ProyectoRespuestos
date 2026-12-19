import type { SVGProps } from 'react';
import type { NicheCategory } from '../types/demo';
import { resolveBrandEmblemKind, type BrandEmblemKind } from '../utils/brandEmblem';

export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.5 0 .16 5.33.16 11.9c0 2.1.55 4.14 1.59 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.76.98 1-3.66-.24-.38a9.84 9.84 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.45-4.44 9.89-9.89 9.89Zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.48-1.75-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.01-1.04 2.47s1.07 2.87 1.22 3.07c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

export function GoogleGIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29A11.96 11.96 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function renderEmblemArtwork(kind: BrandEmblemKind, accent: string, monogram: string) {
  switch (kind) {
    case 'chef':
      return (
        <>
          <rect width="48" height="48" rx="12" fill="#161A22" />
          <rect x="1.5" y="1.5" width="45" height="45" rx="10.5" stroke={accent} strokeWidth="2" />
          {/* Puffed Chef Toque Hat */}
          <path
            d="M16 25C12.8 25 10.5 22.6 10.5 19.6C10.5 16.9 12.6 14.8 15.2 14.5C16.2 11.3 19.8 9 24 9C28.2 9 31.8 11.3 32.8 14.5C35.4 14.8 37.5 16.9 37.5 19.6C37.5 22.6 35.2 25 32 25H16Z"
            fill="#FFFFFF"
          />
          <path
            d="M20 15.5V22M24 14V22M28 15.5V22"
            stroke="#161A22"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Accent Chef Headband */}
          <rect x="15" y="25.2" width="18" height="4.4" rx="1.4" fill={accent} />
          {/* Crossed Cutlery Accent Below Hat */}
          <path
            d="M17.5 34L30.5 39.8M30.5 34L17.5 39.8"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="24" cy="36.9" r="2.2" fill={accent} />
        </>
      );

    case 'automotive':
      return (
        <>
          <rect width="48" height="48" rx="12" fill="#161A22" />
          <rect x="1.5" y="1.5" width="45" height="45" rx="10.5" stroke={accent} strokeWidth="2" />
          {/* Precision 8-tooth Gear Ring */}
          <g stroke={accent} strokeWidth="3.2" strokeLinecap="round">
            <line x1="24" y1="8.5" x2="24" y2="12" />
            <line x1="24" y1="36" x2="24" y2="39.5" />
            <line x1="8.5" y1="24" x2="12" y2="24" />
            <line x1="36" y1="24" x2="39.5" y2="24" />
            <line x1="13" y1="13" x2="15.6" y2="15.6" />
            <line x1="32.4" y1="32.4" x2="35" y2="35" />
            <line x1="35" y1="13" x2="32.4" y2="15.6" />
            <line x1="15.6" y1="32.4" x2="13" y2="35" />
          </g>
          <circle cx="24" cy="24" r="11.5" stroke={accent} strokeWidth="3" fill="#1E242E" />
          {/* Mechanic Wrench Head & Hub */}
          <path
            d="M19 29L27.5 20.5M26.8 18.2A3.6 3.6 0 0 1 30.8 22.2L29.1 20.5L27.5 22.1L29.2 23.8A3.6 3.6 0 0 1 25.2 19.8"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18.2" cy="29.8" r="2.2" fill="#FFFFFF" />
        </>
      );

    case 'dental':
      return (
        <>
          <rect width="48" height="48" rx="12" fill="#0284C7" />
          <rect x="1.5" y="1.5" width="45" height="45" rx="10.5" stroke="#BAE6FD" strokeWidth="2" />
          {/* Smooth Tooth Silhouette */}
          <path
            d="M16.5 14C13.6 14 11.5 16.5 11.5 20C11.5 25 13.8 29.5 15 35.5C15.5 38 18 38.6 19.3 36.2L22 30.8C22.8 29.3 25.2 29.3 26 30.8L28.7 36.2C30 38.6 32.5 38 33 35.5C34.2 29.5 36.5 25 36.5 20C36.5 16.5 34.4 14 31.5 14C28.8 14 26.8 15.6 24 15.6C21.2 15.6 19.2 14 16.5 14Z"
            fill="#FFFFFF"
          />
          {/* Cleanliness Sparkle */}
          <path
            d="M36.5 8.5L37.5 11.5L40.5 12.5L37.5 13.5L36.5 16.5L35.5 13.5L32.5 12.5L35.5 11.5L36.5 8.5Z"
            fill="#FDE047"
          />
        </>
      );

    case 'barber':
      return (
        <>
          <rect width="48" height="48" rx="12" fill="#161A22" />
          <rect x="1.5" y="1.5" width="45" height="45" rx="10.5" stroke={accent} strokeWidth="2" />
          {/* Small Gold Crown Accent */}
          <path d="M18.5 13.5L20.5 9.5L24 12L27.5 9.5L29.5 13.5H18.5Z" fill={accent} />
          {/* Crossed Barber Scissors */}
          <line
            x1="17.5"
            y1="32.5"
            x2="32.5"
            y2="16.5"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <line
            x1="30.5"
            y1="32.5"
            x2="15.5"
            y2="16.5"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="24" cy="25.5" r="1.8" fill={accent} />
          <circle cx="15.5" cy="35.5" r="3.6" stroke="#FFFFFF" strokeWidth="2.2" fill="#161A22" />
          <circle cx="32.5" cy="35.5" r="3.6" stroke="#FFFFFF" strokeWidth="2.2" fill="#161A22" />
        </>
      );

    case 'beauty':
      return (
        <>
          <rect width="48" height="48" rx="12" fill="#BE185D" />
          <rect x="1.5" y="1.5" width="45" height="45" rx="10.5" stroke="#FBCFE8" strokeWidth="2" />
          {/* Blooming Lotus Petals */}
          <path
            d="M24 15.5C21.2 19.5 20.5 25.5 24 31C27.5 25.5 26.8 19.5 24 15.5Z"
            fill="#FFFFFF"
          />
          <path
            d="M14 21C14.5 26.5 17.8 31 23 32.5C21 27.2 18.2 22.8 14 21Z"
            fill="#FCE7F3"
          />
          <path
            d="M34 21C33.5 26.5 30.2 31 25 32.5C27 27.2 29.8 22.8 34 21Z"
            fill="#FCE7F3"
          />
          <path
            d="M13 33.5C17 36.2 31 36.2 35 33.5"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Glam Sparkle */}
          <path
            d="M24 8L25 10.6L27.6 11.6L25 12.6L24 15.2L23 12.6L20.4 11.6L23 10.6L24 8Z"
            fill="#FDE047"
          />
        </>
      );

    case 'technical':
      return (
        <>
          <rect width="48" height="48" rx="12" fill="#161A22" />
          <rect x="1.5" y="1.5" width="45" height="45" rx="10.5" stroke={accent} strokeWidth="2" />
          {/* 6-Axis HVAC Snowflake */}
          <g stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round">
            <line x1="24" y1="10" x2="24" y2="38" />
            <line x1="11.9" y1="17" x2="36.1" y2="31" />
            <line x1="36.1" y1="17" x2="11.9" y2="31" />
            <path d="M21 13.5L24 16.5L27 13.5" fill="none" />
            <path d="M21 34.5L24 31.5L27 34.5" fill="none" />
          </g>
          {/* Cooling Core */}
          <circle cx="24" cy="24" r="4.5" fill={accent} stroke="#161A22" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="1.6" fill="#FFFFFF" />
        </>
      );

    case 'bakery':
      return (
        <>
          <rect width="48" height="48" rx="12" fill="#6D28D9" />
          <rect x="1.5" y="1.5" width="45" height="45" rx="10.5" stroke="#DDD6FE" strokeWidth="2" />
          {/* Gourmet Cookie */}
          <circle cx="24" cy="25" r="12.5" fill="#FDE68A" stroke="#F59E0B" strokeWidth="1.6" />
          <circle cx="19" cy="20" r="2.1" fill="#451A03" />
          <circle cx="27.5" cy="19.5" r="1.7" fill="#451A03" />
          <circle cx="24" cy="26" r="2.3" fill="#451A03" />
          <circle cx="18" cy="29.5" r="1.8" fill="#451A03" />
          <circle cx="29.5" cy="29.5" r="2" fill="#451A03" />
          {/* Sugar Sparkle */}
          <path
            d="M36 8.5L36.9 11L39.4 11.9L36.9 12.8L36 15.3L35.1 12.8L32.6 11.9L35.1 11L36 8.5Z"
            fill="#FFFFFF"
          />
        </>
      );

    case 'football':
      return (
        <>
          <rect width="48" height="48" rx="12" fill="#061711" />
          <rect x="1.5" y="1.5" width="45" height="45" rx="10.5" stroke={accent} strokeWidth="2" />
          <path
            d="M24 10.5V6.5M37.5 24H41.5M24 37.5V41.5M10.5 24H6.5"
            stroke={accent}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="24" cy="24" r="13.2" fill="#FFFFFF" stroke="#0B2A20" strokeWidth="1.5" />
          <path d="M24 15.2L32 20.8L29 30.2H19L16 20.8L24 15.2Z" fill="#061711" />
          <path
            d="M24 15.2V19.4M32 20.8L28.1 23.6M29 30.2L25.8 26.5M19 30.2L22.2 26.5M16 20.8L19.9 23.6"
            stroke={accent}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      );

    case 'foundation':
      return (
        <>
          <rect width="48" height="48" rx="12" fill="#0A3622" />
          <rect x="1.5" y="1.5" width="45" height="45" rx="10.5" stroke="#C9F27B" strokeWidth="2" />
          {/* Sheltering hands / leaves */}
          <path
            d="M11 29C11 35 16.5 39 24 39C21 35 18.5 31 18.5 26C15.5 26.5 13 27.5 11 29Z"
            fill="#02A95C"
          />
          <path
            d="M37 29C37 35 31.5 39 24 39C27 35 29.5 31 29.5 26C32.5 26.5 35 27.5 37 29Z"
            fill="#02A95C"
          />
          {/* Radiant Heart of Hope */}
          <path
            d="M24 29.5C24 29.5 15.5 24 15.5 17.8C15.5 14.5 18.1 12 21.1 12C22.7 12 23.6 12.9 24 13.9C24.4 12.9 25.3 12 26.9 12C29.9 12 32.5 14.5 32.5 17.8C32.5 24 24 29.5 24 29.5Z"
            fill="#C9F27B"
          />
          {/* Hope Droplet / Spark */}
          <circle cx="24" cy="18.2" r="2.2" fill="#0A3622" />
        </>
      );

    case 'pastry':
      return (
        <>
          <rect width="48" height="48" rx="12" fill="#FFF0F6" />
          <rect x="1.5" y="1.5" width="45" height="45" rx="10.5" stroke="#EC4899" strokeWidth="2" />
          {/* Cupcake Wrapper Base */}
          <path d="M16 28H32L29.5 39H18.5L16 28Z" fill="#EC4899" />
          <path
            d="M20.5 29.5L21.3 37.5M24 29.5V37.5M27.5 29.5L26.7 37.5"
            stroke="#FBCFE8"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Pink & White Frosting Cloud */}
          <path
            d="M14.5 27.5C13 27.5 12 26 12.6 24.5C13.2 22.8 14.8 22 16 22C16.2 18.6 19.6 16.5 24 16.5C28.4 16.5 31.8 18.6 32 22C33.2 22 34.8 22.8 35.4 24.5C36 26 35 27.5 33.5 27.5H14.5Z"
            fill="#F472B6"
          />
          <path
            d="M17.5 24.5C18 21.5 20.8 19.5 24 19.5C27.2 19.5 30 21.5 30.5 24.5"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Sweet Heart Topper */}
          <path
            d="M24 15.8C24 15.8 19.5 12.9 19.5 10C19.5 8.4 20.7 7.3 22.1 7.3C23 7.3 23.7 7.8 24 8.5C24.3 7.8 25 7.3 25.9 7.3C27.3 7.3 28.5 8.4 28.5 10C28.5 12.9 24 15.8 24 15.8Z"
            fill="#DB2777"
          />
        </>
      );

    case 'monogram':
    default:
      return (
        <>
          <rect width="48" height="48" rx="11" fill="#181B21" />
          <rect x="1.5" y="1.5" width="45" height="45" rx="9.5" stroke={accent} strokeWidth="2" />
          <path d="M10 11H38V14H10V11Z" fill={accent} />
          <text
            x="24"
            y="33"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Montserrat, system-ui, sans-serif"
            fontWeight="900"
            fontSize="17"
            letterSpacing="-0.5"
          >
            {monogram.slice(0, 2).toUpperCase()}
          </text>
          <circle cx="38" cy="36" r="3" fill={accent} />
        </>
      );
  }
}

export function BrandMark({
  monogram = 'TR',
  accent = '#EB0A1E',
  niche,
  category,
  className = 'h-10 w-10',
}: {
  monogram?: string;
  accent?: string;
  niche?: NicheCategory;
  category?: string;
  className?: string;
}) {
  const emblemKind = resolveBrandEmblemKind(niche, category);

  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {renderEmblemArtwork(emblemKind, accent, monogram)}
    </svg>
  );
}

export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
