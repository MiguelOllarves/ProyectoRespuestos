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
import { buildDemoWhatsAppUrl, type DemoConfig } from '../types/demo';
import { WhatsAppIcon } from './Icons';

interface QuoteFormSectionProps {
  demo: DemoConfig;
  selectedItem: string;
  onSelectedItemChange: (value: string) => void;
  serviceType: string;
  onServiceTypeChange: (value: string) => void;
  details: string;
  onDetailsChange: (value: string) => void;
}

export function QuoteFormSection({
  demo,
  selectedItem,
  onSelectedItemChange,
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
    const brandDisplay = `${demo.identity.shortName}${demo.identity.shortNameAccentSuffix ?? ''}`;
    const lines = [
      `Hola *${brandDisplay}* 👋`,
      `Solicito cotización / reserva desde su página web:`,
      ``,
      `👤 *Nombre:* ${fullName.trim()}`,
      `📱 *Teléfono / WhatsApp:* ${phone.trim()}`,
      `${demo.quote.itemMessageLabel} ${selectedItem.trim()}`,
      `✅ *Servicio solicitado:* ${serviceType}`,
      `${demo.quote.detailsMessageLabel} ${details.trim() || 'Por confirmar con un asesor'}`,
      ``,
      `📍 Sede: ${demo.identity.shortAddress}.`,
    ];
    return lines.join('\n');
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !phone.trim() || !selectedItem.trim()) {
      setError(demo.quote.validationError);
      return;
    }

    const message = composeMessage();
    const url = buildDemoWhatsAppUrl(demo.identity.whatsappNumber, message);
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
      className="relative bg-[#F4F6F9] py-20 text-slate-900 sm:py-24 dark:bg-obsidian dark:text-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Benefits of Booking & Quoting Online */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-4 py-1.5 text-xs font-extrabold tracking-widest text-brand uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{demo.quote.eyebrow}</span>
            </span>

            <h2 className="mt-4 font-display text-3xl leading-tight font-black tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              {demo.quote.titlePrefix}{' '}
              <span className="text-brand">{demo.quote.titleAccent}</span>
            </h2>

            <p className="mt-4 text-base leading-relaxed text-neutral-600 dark:text-neutral-300">
              {demo.quote.subtitle}
            </p>

            {/* 3-Step Frictionless Process */}
            <ol className="mt-8 space-y-5">
              {demo.quote.steps.map((item) => (
                <li key={item.step} className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 font-display text-sm font-black text-white dark:bg-metallic dark:ring-1 dark:ring-white/15">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {/* Emergency / Extended Hours Box */}
            <div className="mt-8 rounded-2xl border border-neutral-200 bg-slate-900 p-5 text-white shadow-xl dark:border-white/10 dark:bg-metallic">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-emerald-400 uppercase">
                <Clock className="h-4 w-4" />
                <span>{demo.quote.emergencyBox.badge}</span>
              </div>
              <p className="mt-2 font-display text-base font-bold text-white">
                {demo.quote.emergencyBox.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-300">
                {demo.quote.emergencyBox.descriptionPrefix}{' '}
                <strong className="text-white">
                  {demo.quote.emergencyBox.descriptionHighlight}
                </strong>{' '}
                {demo.quote.emergencyBox.descriptionSuffix}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <a
                  href={`tel:${demo.identity.phoneTel}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
                >
                  <Phone className="h-4 w-4" />
                  <span>Llamar {demo.identity.phoneDisplay}</span>
                </a>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300">
                  <ShieldCheck className="h-4 w-4 text-brand" />
                  <span>{demo.quote.emergencyBox.trustNote}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: High-Conversion Interactive WhatsApp Form */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-neutral-200/90 bg-white shadow-2xl shadow-black/8 dark:border-white/10 dark:bg-metallic dark:shadow-black/50">
              <div className="border-b border-neutral-100 bg-slate-900 px-6 py-5 text-white sm:px-8 dark:border-white/10 dark:bg-carbon">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-extrabold sm:text-xl">
                      {demo.quote.formTitle}
                    </h3>
                    <p className="mt-0.5 text-xs text-neutral-300 sm:text-sm">
                      Te conecta directo con nuestro WhatsApp{' '}
                      <strong className="text-white">{demo.identity.phoneDisplay}</strong> con todo
                      listo.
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
                      className="block text-xs font-bold tracking-wide text-neutral-700 uppercase dark:text-neutral-300"
                    >
                      Nombre completo <span className="text-brand">*</span>
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ej. Carlos Mendoza"
                      className="landing-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-medium"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="quote-phone"
                      className="block text-xs font-bold tracking-wide text-neutral-700 uppercase dark:text-neutral-300"
                    >
                      Teléfono / WhatsApp <span className="text-brand">*</span>
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ej. 0412-1234567"
                      className="landing-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-medium"
                    />
                  </div>
                </div>

                {/* Primary Item / Model / Service Input + Quick Chips */}
                <div>
                  <label
                    htmlFor="quote-item"
                    className="block text-xs font-bold tracking-wide text-neutral-700 uppercase dark:text-neutral-300"
                  >
                    {demo.quote.itemFieldLabel} <span className="text-brand">*</span>
                  </label>
                  <input
                    id="quote-item"
                    type="text"
                    required
                    value={selectedItem}
                    onChange={(e) => onSelectedItemChange(e.target.value)}
                    placeholder={demo.quote.itemFieldPlaceholder}
                    className="landing-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-medium"
                  />
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                      Populares:
                    </span>
                    {demo.hero.quickChips.items.slice(0, 6).map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() =>
                          onSelectedItemChange(`${demo.hero.quickChips.prefix ?? ''}${chip} `)
                        }
                        className="cursor-pointer rounded-md border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold text-neutral-700 transition-colors hover:border-brand hover:bg-brand/10 hover:text-brand dark:border-white/10 dark:bg-carbon dark:text-neutral-200"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Service Type Selector */}
                <div>
                  <label
                    htmlFor="quote-service"
                    className="block text-xs font-bold tracking-wide text-neutral-700 uppercase dark:text-neutral-300"
                  >
                    {demo.quote.serviceFieldLabel} <span className="text-brand">*</span>
                  </label>
                  <div
                    role="radiogroup"
                    aria-label={demo.quote.serviceFieldLabel}
                    className="mt-2 grid gap-2.5 sm:grid-cols-3"
                  >
                    {demo.quote.serviceOptions.map((option) => {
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
                              ? 'border-brand bg-brand/5 ring-2 ring-brand/20 dark:bg-brand/15'
                              : 'border-neutral-200 bg-neutral-50 hover:border-neutral-300 hover:bg-white dark:border-white/10 dark:bg-carbon/70 dark:hover:border-white/25 dark:hover:bg-carbon'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-display text-xs font-extrabold ${
                                selected ? 'text-brand' : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {option.title}
                            </span>
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                selected
                                  ? 'border-brand bg-brand'
                                  : 'border-neutral-300 bg-white dark:border-white/25 dark:bg-metallic'
                              }`}
                            >
                              {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                            </span>
                          </div>
                          <span className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                            {option.subtitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <select
                    id="quote-service"
                    value={serviceType}
                    onChange={(e) => onServiceTypeChange(e.target.value)}
                    className="sr-only"
                  >
                    {demo.quote.serviceOptions.map((opt) => (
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
                    className="block text-xs font-bold tracking-wide text-neutral-700 uppercase dark:text-neutral-300"
                  >
                    {demo.quote.detailsFieldLabel}
                  </label>
                  <textarea
                    id="quote-details"
                    rows={3}
                    value={details}
                    onChange={(e) => onDetailsChange(e.target.value)}
                    placeholder={demo.quote.detailsFieldPlaceholder}
                    className="landing-input mt-1.5 w-full resize-none rounded-xl px-4 py-3 text-sm font-medium"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-brand/30 bg-brand/10 px-4 py-3 text-xs font-semibold text-brand"
                  >
                    {error}
                  </div>
                )}

                {/* Primary Submit CTA */}
                <button
                  type="submit"
                  className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-brand px-6 py-4 font-display text-base font-extrabold text-white shadow-xl shadow-brand/25 transition-all hover:-translate-y-0.5 hover:bg-brand-hover active:translate-y-0"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  <span>{demo.quote.submitLabel}</span>
                </button>

                <p className="flex items-center justify-center gap-2 text-center text-xs text-neutral-500 dark:text-neutral-400">
                  <Wrench className="h-3.5 w-3.5 text-brand" />
                  <span>
                    Al enviar se abrirá WhatsApp ({demo.identity.phoneDisplay}) con tu mensaje listo
                    para atenderte al instante.
                  </span>
                </p>

                {/* Confirmation / Fallback Card */}
                {submittedUrl && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-100">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <div className="flex-1">
                        <p className="font-display text-sm font-extrabold">
                          ¡Solicitud lista para enviar por WhatsApp!
                        </p>
                        <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-200">
                          Si la ventana no se abrió automáticamente, haz clic abajo para continuar
                          directo al chat de {demo.identity.shortName}.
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
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-carbon dark:text-emerald-200"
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
