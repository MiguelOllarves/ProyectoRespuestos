import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme, type ThemePreference } from '../hooks/useTheme';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

const THEME_OPTIONS: {
  id: ThemePreference;
  label: string;
  shortLabel: string;
  title: string;
  Icon: typeof Sun;
}[] = [
  {
    id: 'light',
    label: 'Claro',
    shortLabel: 'Claro',
    title: 'Tema claro (predeterminado)',
    Icon: Sun,
  },
  {
    id: 'dark',
    label: 'Oscuro',
    shortLabel: 'Oscuro',
    title: 'Tema oscuro',
    Icon: Moon,
  },
  {
    id: 'system',
    label: 'Auto',
    shortLabel: 'PC',
    title: 'Automático según el tema de tu computadora o celular',
    Icon: Monitor,
  },
];

export function ThemeToggle({ compact = false, className = '' }: ThemeToggleProps) {
  const { preference, resolvedTheme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Cambiar tema de color"
      className={`inline-flex shrink-0 items-center rounded-xl border border-slate-200 bg-slate-100/95 p-0.5 shadow-xs dark:border-white/15 dark:bg-white/5 ${className}`}
    >
      {THEME_OPTIONS.map(({ id, label, shortLabel, title, Icon }) => {
        const active = preference === id;
        const resolvedNote =
          id === 'system' && active
            ? ` (${resolvedTheme === 'dark' ? 'Oscuro' : 'Claro'})`
            : '';

        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            aria-pressed={active}
            title={`${title}${resolvedNote}`}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg font-bold transition-all ${
              compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs'
            } ${
              active
                ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/80 dark:bg-white/15 dark:text-white dark:ring-white/15'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Icon className={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-3.5 w-3.5 shrink-0'} />
            <span className={compact ? 'sr-only xl:not-sr-only' : 'hidden sm:inline'}>
              {compact ? shortLabel : label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
