import { Sparkles } from 'lucide-react';

interface PreviewBannerProps {
  businessName: string;
}

export function PreviewBanner({ businessName }: PreviewBannerProps) {
  return (
    <div
      role="region"
      aria-label="Aviso de vista previa exclusiva"
      className="relative z-60 border-b border-sky-400/25 bg-linear-to-r from-[#0B111E] via-[#132038] to-[#0B111E] px-4 py-2 text-center text-[11px] font-semibold tracking-wide text-slate-200 sm:text-xs"
    >
      <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <span className="inline-flex items-center gap-1.5 font-extrabold text-amber-300 uppercase">
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>VISTA PREVIA EXCLUSIVA</span>
        </span>
        <span className="hidden text-slate-500 sm:inline">—</span>
        <span>
          Propuesta web diseñada para{' '}
          <strong className="font-extrabold text-white">{businessName}</strong>
        </span>
        <span className="text-slate-500">|</span>
        <span className="font-bold text-sky-300">Desarrollado por Maom IA</span>
      </div>
    </div>
  );
}
