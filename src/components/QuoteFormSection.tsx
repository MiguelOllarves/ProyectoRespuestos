import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Phone,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  BUSINESS,
  TOYOTA_MODELS,
  buildWhatsAppUrl,
  type ServiceOption,
} from '../data/business';
import { WhatsAppIcon } from './Icons';

interface QuoteFormSectionProps {
  vehicleModel: string;
  onVehicleModelChange: (value: string) => void;
  serviceType: ServiceOption;
  onServiceTypeChange: (value: ServiceOption) => void;
  details: string;
  onDetailsChange: (value: string) => void;
}

const SERVICE_OPTIONS: {
  value: ServiceOption;
  title: string;
  subtitle: string;
}[] = [
  {
    value: 'Solo Repuesto',
    title: 'Solo Repuesto',
    subtitle: 'Cotizar precio y stock',
  },
  {
    value: 'Repuesto + Instalación en Taller',
    title: 'Repuesto + Taller',
    subtitle: 'Compra e instalación 2 en 1',
  },
  {
    value: 'Revisión Mecánica',
    title: 'Revisión Mecánica',
    subtitle: 'Diagnóstico en Av. Roosevelt',
  },
];

export function QuoteFormSection({
  vehicleModel,
  onVehicleModelChange,
  serviceType,
  onServiceTypeChange,
  details,
  onDetailsChange,
}: QuoteFormSectionProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [formattedMessage, setFormattedMessage] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const composeMessage = () => {
    const lines = [
      `Hola *${BUSINESS.shortName}* 👋`,
      `Solicito cotización / reserva desde su página web:`,
      ``,
      `👤 *Nombre:* ${fullName.trim()}`,
      `📱 *Teléfono / WhatsApp:* ${phone.trim()}`,
      `🚘 *Vehículo Toyota:* ${vehicleModel.trim()}`,
      `🔧 *Servicio solicitado:* ${serviceType}`,
      `📝 *Detalle del repuesto o falla:* ${details.trim() || 'Por confirmar con el asesor técnico'}`,
      ``,
      `📍 Sede: Av. Roosevelt, Caracas.`,
    ];
    return lines.join('\n');
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !phone.trim() || !vehicleModel.trim()) {
      setError('Por favor completa tu nombre, teléfono y el modelo/año de tu Toyota.');
      return;
    }

    const message = composeMessage();
    const url = buildWhatsAppUrl(message);
    setFormattedMessage(message);
    setSubmittedUrl(url);
    setCopied(false);

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyMessage = async () => {
    if (!formattedMessage) return;
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="cotizar"
      className="relative bg-[#F4F6F9] py-20 text-carbon sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Benefits of Booking & Quoting Online */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-toyota-red/10 px-4 py-1.5 text-xs font-extrabold tracking-widest text-toyota-red uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Cotización Rápida y Reserva</span>
            </span>

            <h2 className="mt-4 font-display text-3xl leading-tight font-black tracking-tight text-carbon sm:text-4xl">
              Verifica disponibilidad o reserva tu cupo en taller{' '}
              <span className="text-toyota-red">sin hacer filas</span>
            </h2>

            <p className="mt-4 text-base leading-relaxed text-neutral-600">
              Envíanos los datos de tu Toyota y nuestro equipo de asesores verifica el repuesto
              original exacto, te da precio competitivo y aparta tu puesto en el taller de la Av.
              Roosevelt.
            </p>

            {/* 3-Step Frictionless Process */}
            <ol className="mt-8 space-y-5">
              {[
                {
                  step: '01',
                  title: 'Indícanos tu modelo Toyota y lo que necesitas',
                  desc: 'Completa el formulario en menos de 45 segundos (repuesto, instalación o revisión).',
                },
                {
                  step: '02',
                  title: 'Validamos pieza original y precio por WhatsApp',
                  desc: 'Confirmamos compatibilidad exacta según año y versión para cero compras equivocadas.',
                },
                {
                  step: '03',
                  title: 'Retiras en tienda o instalamos al momento',
                  desc: 'Pasa por la Av. Roosevelt y sal con tu repuesto instalado y garantizado.',
                },
              ].map((item) => (
                <li key={item.step} className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-carbon font-display text-sm font-black text-white">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-extrabold text-carbon">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-600">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ol>

            {/* Emergency Late-Night Advantage Box */}
            <div className="mt-8 rounded-2xl border border-neutral-200 bg-carbon p-5 text-white shadow-xl">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-emerald-400 uppercase">
                <Clock className="h-4 w-4" />
                <span>Horario Extendido en Caracas</span>
              </div>
              <p className="mt-2 font-display text-base font-bold text-white">
                ¿Urgencia nocturna o prefieres llamar ahora?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-300">
                Estamos abiertos hasta las <strong className="text-white">4:00 a.m.</strong> para
                ayudarte cuando más lo necesitas.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <a
                  href={`tel:${BUSINESS.phoneTel}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-toyota-red px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#cc081a]"
                >
                  <Phone className="h-4 w-4" />
                  <span>Llamar {BUSINESS.phoneDisplay}</span>
                </a>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300">
                  <ShieldCheck className="h-4 w-4 text-toyota-red" />
                  <span>Atención directa sin intermediarios</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: High-Conversion Interactive WhatsApp Form */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-neutral-200/90 bg-white shadow-2xl shadow-black/8">
              <div className="border-b border-neutral-100 bg-metallic px-6 py-5 text-white sm:px-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-extrabold sm:text-xl">
                      Solicitud de Cotización y Cita
                    </h3>
                    <p className="mt-0.5 text-xs text-neutral-300 sm:text-sm">
                      Te conecta directo con nuestro WhatsApp{' '}
                      <strong className="text-white">{BUSINESS.phoneDisplay}</strong> con todo listo.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366]/15 px-3 py-1 text-xs font-bold text-[#25D366] ring-1 ring-[#25D366]/30">
                    <WhatsAppIcon className="h-3.5 w-3.5" />
                    <span>Respuesta Rápida</span>
                  </span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8" noValidate>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="quote-name"
                      className="block text-xs font-bold tracking-wide text-neutral-700 uppercase"
                    >
                      Nombre completo <span className="text-toyota-red">*</span>
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ej. Carlos Mendoza"
                      className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm font-medium text-carbon placeholder:text-neutral-400 transition-all focus:border-toyota-red focus:bg-white focus:ring-4 focus:ring-toyota-red/10 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="quote-phone"
                      className="block text-xs font-bold tracking-wide text-neutral-700 uppercase"
                    >
                      Teléfono / WhatsApp <span className="text-toyota-red">*</span>
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ej. 0412-1234567"
                      className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm font-medium text-carbon placeholder:text-neutral-400 transition-all focus:border-toyota-red focus:bg-white focus:ring-4 focus:ring-toyota-red/10 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Toyota Model & Year Input + Quick Chips */}
                <div>
                  <label
                    htmlFor="quote-model"
                    className="block text-xs font-bold tracking-wide text-neutral-700 uppercase"
                  >
                    Modelo y año del Toyota <span className="text-toyota-red">*</span>
                  </label>
                  <input
                    id="quote-model"
                    type="text"
                    required
                    value={vehicleModel}
                    onChange={(e) => onVehicleModelChange(e.target.value)}
                    placeholder="Ej. Corolla 2015, Hilux Kavak, Fortuner 2018, Yaris, Merú..."
                    className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm font-medium text-carbon placeholder:text-neutral-400 transition-all focus:border-toyota-red focus:bg-white focus:ring-4 focus:ring-toyota-red/10 focus:outline-none"
                  />
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-neutral-500">Populares:</span>
                    {TOYOTA_MODELS.slice(0, 6).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => onVehicleModelChange(`Toyota ${m} `)}
                        className="cursor-pointer rounded-md border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold text-neutral-700 transition-colors hover:border-toyota-red hover:bg-toyota-red/10 hover:text-toyota-red"
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Service Type Selector */}
                <div>
                  <label
                    htmlFor="quote-service"
                    className="block text-xs font-bold tracking-wide text-neutral-700 uppercase"
                  >
                    ¿Qué necesitas? <span className="text-toyota-red">*</span>
                  </label>
                  {/* Visual Cards */}
                  <div
                    role="radiogroup"
                    aria-label="¿Qué necesitas?"
                    className="mt-2 grid gap-2.5 sm:grid-cols-3"
                  >
                    {SERVICE_OPTIONS.map((option) => {
                      const selected = serviceType === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => onServiceTypeChange(option.value)}
                          className={`flex cursor-pointer flex-col rounded-xl border p-3.5 text-left transition-all ${
                            selected
                              ? 'border-toyota-red bg-toyota-red/5 ring-2 ring-toyota-red/20'
                              : 'border-neutral-200 bg-neutral-50 hover:border-neutral-300 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-display text-xs font-extrabold ${
                                selected ? 'text-toyota-red' : 'text-carbon'
                              }`}
                            >
                              {option.title}
                            </span>
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                selected
                                  ? 'border-toyota-red bg-toyota-red'
                                  : 'border-neutral-300 bg-white'
                              }`}
                            >
                              {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                            </span>
                          </div>
                          <span className="mt-1 text-[11px] text-neutral-500">
                            {option.subtitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {/* Accessible native select fallback */}
                  <select
                    id="quote-service"
                    value={serviceType}
                    onChange={(e) => onServiceTypeChange(e.target.value as ServiceOption)}
                    className="sr-only"
                  >
                    {SERVICE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.value}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Details Textarea */}
                <div>
                  <label
                    htmlFor="quote-details"
                    className="block text-xs font-bold tracking-wide text-neutral-700 uppercase"
                  >
                    Detalle del repuesto o falla
                  </label>
                  <textarea
                    id="quote-details"
                    rows={3}
                    value={details}
                    onChange={(e) => onDetailsChange(e.target.value)}
                    placeholder="Ej. Juego de pastillas de freno delanteras originales y amortiguadores, o describe el ruido/falla que presenta tu vehículo..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm font-medium text-carbon placeholder:text-neutral-400 transition-all focus:border-toyota-red focus:bg-white focus:ring-4 focus:ring-toyota-red/10 focus:outline-none"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-toyota-red/30 bg-toyota-red/10 px-4 py-3 text-xs font-semibold text-[#b80716]"
                  >
                    {error}
                  </div>
                )}

                {/* Primary Submit CTA */}
                <button
                  type="submit"
                  className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-toyota-red px-6 py-4 font-display text-base font-extrabold text-white shadow-xl shadow-toyota-red/25 transition-all hover:-translate-y-0.5 hover:bg-[#cc081a] active:translate-y-0"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  <span>Enviar Solicitud y Cotizar Ahora</span>
                </button>

                <p className="flex items-center justify-center gap-2 text-center text-xs text-neutral-500">
                  <Wrench className="h-3.5 w-3.5 text-toyota-red" />
                  <span>
                    Al enviar se abrirá WhatsApp ({BUSINESS.phoneDisplay}) con tu mensaje listo para
                    cotizar al instante.
                  </span>
                </p>

                {/* Confirmation / Fallback Card */}
                {submittedUrl && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      <div className="flex-1">
                        <p className="font-display text-sm font-extrabold">
                          ¡Solicitud lista para enviar por WhatsApp!
                        </p>
                        <p className="mt-1 text-xs text-emerald-800">
                          Si la ventana no se abrió automáticamente, haz clic abajo para continuar
                          directo al chat de {BUSINESS.shortName}.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <a
                            href={submittedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#1ebe5b]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Abrir WhatsApp Ahora</span>
                          </a>
                          <button
                            type="button"
                            onClick={handleCopyMessage}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            <span>{copied ? '¡Mensaje copiado!' : 'Copiar resumen'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
