import { Layers, Radar, Smartphone, TrendingUp } from 'lucide-react';
import { openAppSystemModal } from '../utils/pwaManager';

interface AgencyMobileBottomNavProps {
  active: 'catalog' | 'prospector' | 'canales';
  onNavigate: (path: string) => void;
}

export function AgencyMobileBottomNav({ active, onNavigate }: AgencyMobileBottomNavProps) {
  return (
    <nav
      aria-label="Navegación móvil de la app"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/90 bg-white/95 backdrop-blur-lg pb-safe-nav md:hidden dark:border-white/10 dark:bg-[#0B0D11]/95"
    >
      <div className="grid grid-cols-4 gap-1 px-2 pt-1.5">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          aria-current={active === 'catalog' ? 'page' : undefined}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-extrabold transition-colors ${
            active === 'catalog'
              ? 'bg-[#EB0A1E]/10 text-[#EB0A1E] dark:bg-[#EB0A1E]/15 dark:text-red-400'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Demos</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/prospector')}
          aria-current={active === 'prospector' ? 'page' : undefined}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-extrabold transition-colors ${
            active === 'prospector'
              ? 'bg-[#EB0A1E]/10 text-[#EB0A1E] dark:bg-[#EB0A1E]/15 dark:text-red-400'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <Radar className="h-4 w-4" />
          <span>Vender</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/canales')}
          aria-current={active === 'canales' ? 'page' : undefined}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-extrabold transition-colors ${
            active === 'canales'
              ? 'bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <TrendingUp className="h-4 w-4" />
          <span>Canales</span>
        </button>

        <button
          type="button"
          onClick={() => openAppSystemModal('pwa')}
          className="flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-extrabold text-sky-700 transition-colors hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-white/5"
        >
          <Smartphone className="h-4 w-4" />
          <span>App</span>
        </button>
      </div>
    </nav>
  );
}
