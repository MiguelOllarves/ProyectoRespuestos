import { useEffect, useState } from 'react';
import { Clock, MapPin, Menu, Phone, X } from 'lucide-react';
import { buildDemoWhatsAppUrl, type DemoConfig } from '../types/demo';
import { BrandMark, WhatsAppIcon } from './Icons';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  demo: DemoConfig;
}

export function Header({ demo }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Inicio', href: '#inicio' },
    { label: demo.nav.servicesLabel, href: '#servicios' },
    { label: demo.nav.aboutLabel, href: '#nosotros' },
    { label: 'Opiniones', href: '#opiniones' },
    { label: 'Ubicación', href: '#ubicacion' },
  ];

  const quickWhatsAppUrl = buildDemoWhatsAppUrl(
    demo.identity.whatsappNumber,
    demo.nav.quickWhatsAppMessage
  );

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top Bar */}
      <div className="border-b border-slate-200 bg-slate-100 text-xs text-slate-600 dark:border-white/10 dark:bg-obsidian dark:text-neutral-300">
        <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href="#ubicacion"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-slate-900 dark:hover:text-white"
            >
              <MapPin className="h-3.5 w-3.5 text-brand" />
              <span>{demo.identity.shortAddress}</span>
            </a>
            <span className="hidden text-slate-300 sm:inline dark:text-white/20">|</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-white">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <Clock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{demo.identity.hoursBadge}</span>
            </span>
          </div>

          <a
            href={`tel:${demo.identity.phoneTel}`}
            className="inline-flex items-center gap-1.5 font-semibold text-slate-900 transition-colors hover:text-brand dark:text-white"
          >
            <Phone className="h-3.5 w-3.5 text-brand" />
            <span>{demo.identity.phoneDisplay}</span>
          </a>
        </div>
      </div>

      {/* Main Navigation */}
      <nav
        aria-label="Navegación principal"
        className={`transition-all duration-300 ${
          scrolled
            ? 'border-b border-slate-200 bg-white/95 shadow-md shadow-slate-900/5 backdrop-blur-md dark:border-white/10 dark:bg-carbon/95 dark:shadow-2xl dark:shadow-black/40'
            : 'border-b border-slate-200/80 bg-white/90 backdrop-blur-sm dark:border-white/5 dark:bg-carbon/90'
        }`}
      >
        <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8 xl:gap-8">
          {/* Brand Logo */}
          <a href="#inicio" className="group flex min-w-0 shrink items-center gap-3">
            <BrandMark
              monogram={demo.identity.monogram}
              accent={demo.theme.accent}
              niche={demo.niche}
              category={demo.identity.category}
              className="h-10 w-10 shrink-0 transition-transform duration-300 group-hover:scale-105"
            />
            <div className="min-w-0 leading-tight">
              <span className="block truncate whitespace-nowrap font-display text-sm font-extrabold tracking-tight text-slate-900 sm:text-base dark:text-white">
                {demo.identity.shortName}
                {demo.identity.shortNameAccentSuffix && (
                  <span className="text-brand">{demo.identity.shortNameAccentSuffix}</span>
                )}
              </span>
              <span className="block truncate text-[11px] font-medium tracking-wider text-slate-500 uppercase dark:text-neutral-400">
                {demo.identity.category}
                <span className="hidden 2xl:inline">
                  {' '}
                  ·{' '}
                  <span className="text-slate-700 dark:text-neutral-200">
                    {demo.identity.slogan}
                  </span>
                </span>
              </span>
            </div>
          </a>

          {/* Desktop Links */}
          <div className="hidden shrink-0 items-center lg:flex lg:gap-4 xl:gap-7">
            {navLinks.slice(0, 4).map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="whitespace-nowrap text-sm font-medium text-slate-600 transition-colors hover:text-slate-950 dark:text-neutral-300 dark:hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <ThemeToggle compact />
            <a
              href={quickWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-brand py-2.5 text-sm font-bold text-white shadow-lg shadow-brand/25 transition-all hover:-translate-y-0.5 hover:bg-brand-hover active:translate-y-0 lg:px-4 xl:px-5"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>{demo.nav.ctaLabel}</span>
            </a>
          </div>

          {/* Mobile Controls */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <ThemeToggle compact />
            <a
              href={quickWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white shadow-md shadow-brand/25 sm:px-4 sm:text-sm"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-900 transition-colors hover:border-slate-300 dark:border-white/15 dark:bg-metallic dark:text-white dark:hover:border-white/30"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 pt-3 pb-5 lg:hidden dark:border-white/10 dark:bg-carbon">
            <div className="flex flex-col space-y-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:text-neutral-200 dark:hover:bg-white/5 dark:hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-200 pt-4 dark:border-white/10">
              <a
                href={`tel:${demo.identity.phoneTel}`}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-900 dark:border-white/15 dark:bg-metallic dark:text-white"
              >
                <Phone className="h-4 w-4 text-brand" />
                <span>Llamar Ahora</span>
              </a>
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-3 py-2.5 text-xs font-bold text-white"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
