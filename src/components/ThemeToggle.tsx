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

  const currentOption =
    THEME_OPTIONS.find((opt) => opt.id === preference) ?? THEME_OPTIONS[0];
  const nextOption =
    THEME_OPTIONS[
      (THEME_OPTIONS.findIndex((opt) => opt.id === preference) + 1) % THEME_OPTIONS.length
    ];
  const CurrentIcon = currentOption.Icon;

  return (
    <>
      {/* Mobile single-button cycler so 360px headers never overflow */}
      <button
        type="button"
        onClick={() => setTheme(nextOption.id)}
        aria-label={`Tema actual: ${currentOption.label}. Toca para cambiar a ${nextOption.label}`}
        title={`Tema: ${currentOption.label} (toca para cambiar a ${nextOption.label})`}
        className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-100/95 text-slate-700 shadow-xs transition-colors hover:bg-white sm:hidden dark:border-white/15 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/20 ${className}`}
      >
        <CurrentIcon className="h-4 w-4 shrink-0" />
      </button>

      {/* Desktop / Tablet segmented 3-mode selector */}
      <div
        role="group"
        aria-label="Cambiar tema de color"
        className={`hidden shrink-0 items-center rounded-xl border border-slate-200 bg-slate-100/95 p-0.5 shadow-xs sm:inline-flex dark:border-white/15 dark:bg-white/5 ${className}`}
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
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className={compact ? 'sr-only xl:not-sr-only' : 'hidden sm:inline'}>
                {compact ? shortLabel : label}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
