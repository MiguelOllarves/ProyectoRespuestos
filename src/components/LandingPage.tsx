import { useEffect, useState, type CSSProperties } from 'react';
import type { DemoConfig } from '../types/demo';
import { About } from './About';
import { FloatingActions } from './FloatingActions';
import { GalleryShowcase } from './GalleryShowcase';
import { Header } from './Header';
import { Hero } from './Hero';
import { LocationFooter } from './LocationFooter';
import { QuoteFormSection } from './QuoteFormSection';
import { Services } from './Services';
import { Testimonials } from './Testimonials';

interface LandingPageProps {
  demo: DemoConfig;
}

export function LandingPage({ demo }: LandingPageProps) {
  const [selectedItem, setSelectedItem] = useState('');
  const [serviceType, setServiceType] = useState(demo.quote.defaultServiceOption);
  const [details, setDetails] = useState('');

  useEffect(() => {
    document.title = demo.seo.title;
  }, [demo.seo.title]);

  const handleSelectQuotePreset = (preset: {
    item?: string;
    service?: string;
    detail?: string;
  }) => {
    if (preset.item !== undefined) setSelectedItem(preset.item);
    if (preset.service !== undefined) setServiceType(preset.service);
    if (preset.detail !== undefined) setDetails(preset.detail);

    const target = document.getElementById('cotizar');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const themeStyle = {
    '--brand-accent': demo.theme.accent,
    '--brand-accent-hover': demo.theme.accentHover,
    '--brand-bg': demo.theme.bg,
    '--brand-surface': demo.theme.surface,
    '--brand-surface-deep': demo.theme.surfaceDeep,
  } as CSSProperties;

  const isBarberNiche = demo.niche === 'Belleza y Barbería';
  const barberHqHref = `/barber-hq?n=${encodeURIComponent(demo.identity.brandName)}&t=${encodeURIComponent(demo.identity.phoneDisplay)}&d=${encodeURIComponent(demo.identity.shortAddress)}`;

  return (
    <div
      style={themeStyle}
      className="min-h-screen bg-white text-slate-900 transition-colors duration-200 dark:bg-carbon dark:text-white"
    >
      {isBarberNiche && (
        <div className="border-b border-blue-200 bg-linear-to-r from-[#4F7CF7] to-[#3B68E8] px-3 py-2 text-xs text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <span className="font-bold">
              💈 Incluye App de Gestión (Agenda Multi-Barbero + Clientes + Caja POS)
            </span>
            <a
              href={barberHqHref}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-black text-[#3B68E8] shadow-xs hover:bg-blue-50"
            >
              <span>Abrir App BarberHQ →</span>
            </a>
          </div>
        </div>
      )}
      <Header demo={demo} />
      <main>
        <Hero demo={demo} onSelectQuotePreset={handleSelectQuotePreset} />
        <Services demo={demo} onSelectQuotePreset={handleSelectQuotePreset} />
        <GalleryShowcase demo={demo} onSelectQuotePreset={handleSelectQuotePreset} />
        <About demo={demo} />
        <QuoteFormSection
          demo={demo}
          selectedItem={selectedItem}
          onSelectedItemChange={setSelectedItem}
          serviceType={serviceType}
          onServiceTypeChange={setServiceType}
          details={details}
          onDetailsChange={setDetails}
        />
        <Testimonials demo={demo} />
      </main>
      <LocationFooter demo={demo} />
      <FloatingActions demo={demo} />
    </div>
  );
}
