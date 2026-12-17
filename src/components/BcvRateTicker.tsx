import { useState } from 'react';
import { Calculator, ChevronDown, Landmark, RefreshCw, X } from 'lucide-react';
import { useBcvRate } from '../hooks/useBcvRate';
import { formatBcvRate, formatBs } from '../utils/bcvRate';

function formatShortBcvDate(iso: string): string {
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return 'Hoy';
    return dt.toLocaleDateString('es-VE', {
      day: '2-digit',
      month: 'short',
    });
  } catch {
    return 'Hoy';
  }
}

export function BcvRateTicker() {
  const { rate, updatedAt, live, isRefreshing, refresh } = useBcvRate();
  const [calcOpen, setCalcOpen] = useState(false);
  const [usdAmount, setUsdAmount] = useState('5');

  const parsedUsd = Math.max(0, Number(usdAmount.replace(',', '.')) || 0);

  return (
    <div className="relative z-50 border-b border-slate-200/80 bg-white/95 text-slate-800 backdrop-blur-sm dark:border-white/10 dark:bg-[#0D1117]/95 dark:text-slate-100">
      <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-[11px] sm:px-6 lg:px-8">
        {/* Left: Official BCV Rate Readout */}
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <Landmark className="h-3 w-3" />
          </span>

          <p className="truncate font-semibold text-slate-700 dark:text-slate-200">
            <span className="hidden sm:inline">Tasa Oficial BCV (Venezuela): </span>
            <span className="sm:hidden">BCV: </span>
            <strong className="font-mono font-black text-slate-950 dark:text-white">
              {formatBcvRate(rate)}
            </strong>
            <span className="text-slate-400"> / $</span>
          </p>

          <span
            className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold sm:inline-flex ${
              live
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-emerald-500' : 'bg-slate-400'}`}
            />
            <span>{live ? `En vivo · ${formatShortBcvDate(updatedAt)}` : 'Ref. BCV'}</span>
          </span>
        </div>

        {/* Right: Quick Calculator + Refresh */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCalcOpen((prev) => !prev)}
            aria-expanded={calcOpen}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Calculator className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
            <span>Calculadora $ ↔ Bs</span>
            <ChevronDown className={`h-3 w-3 transition-transform ${calcOpen ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => void refresh()}
            disabled={isRefreshing}
            title="Actualizar tasa oficial del Banco Central de Venezuela"
            aria-label="Actualizar tasa BCV"
            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
          >
            <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Quick Converter Dropdown */}
      {calcOpen && (
        <div className="border-t border-slate-200 bg-slate-50 px-3 py-3 sm:px-6 lg:px-8 dark:border-white/10 dark:bg-[#11161F]">
          <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label htmlFor="bcv-calc-usd" className="font-extrabold text-slate-700 dark:text-slate-200">
                Monto en USD ($):
              </label>
              <input
                id="bcv-calc-usd"
                type="number"
                min={0}
                step={0.5}
                value={usdAmount}
                onChange={(e) => setUsdAmount(e.target.value)}
                className="prospector-input w-24 rounded-lg px-2.5 py-1 font-mono text-xs font-black"
              />
              <span className="font-extrabold text-slate-400">=</span>
              <span className="rounded-lg bg-emerald-100 px-3 py-1 font-mono text-xs font-black text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200">
                {formatBs(parsedUsd, rate)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[5, 10, 20, 50, 100].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setUsdAmount(String(preset))}
                  className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold transition-colors ${
                    Number(usdAmount) === preset
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-[#18202C] dark:text-slate-200'
                  }`}
                >
                  ${preset}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCalcOpen(false)}
                aria-label="Cerrar calculadora BCV"
                className="ml-1 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
