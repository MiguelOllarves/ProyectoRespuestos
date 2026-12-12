import { useState } from 'react';
import { About } from './components/About';
import { FloatingActions } from './components/FloatingActions';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { LocationFooter } from './components/LocationFooter';
import { QuoteFormSection } from './components/QuoteFormSection';
import { Services } from './components/Services';
import { Testimonials } from './components/Testimonials';
import type { ServiceOption } from './data/business';

export function App() {
  const [vehicleModel, setVehicleModel] = useState('');
  const [serviceType, setServiceType] = useState<ServiceOption>('Repuesto + Instalación en Taller');
  const [details, setDetails] = useState('');

  const handleSelectQuotePreset = (preset: {
    model?: string;
    service?: ServiceOption;
    detail?: string;
  }) => {
    if (preset.model !== undefined) setVehicleModel(preset.model);
    if (preset.service !== undefined) setServiceType(preset.service);
    if (preset.detail !== undefined) setDetails(preset.detail);

    const target = document.getElementById('cotizar');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#111111] text-white">
      <Header />
      <main>
        <Hero onSelectQuotePreset={handleSelectQuotePreset} />
        <Services onSelectQuotePreset={handleSelectQuotePreset} />
        <About />
        <QuoteFormSection
          vehicleModel={vehicleModel}
          onVehicleModelChange={setVehicleModel}
          serviceType={serviceType}
          onServiceTypeChange={setServiceType}
          details={details}
          onDetailsChange={setDetails}
        />
        <Testimonials />
      </main>
      <LocationFooter />
      <FloatingActions />
    </div>
  );
}

export default App;
