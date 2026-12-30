import { CHAPTER_THEMES, type ChapterBackground } from '../../types/wrapped';

interface ThemeSelectorProps {
  value: ChapterBackground;
  onChange: (theme: ChapterBackground) => void;
  compact?: boolean;
}

const THEME_KEYS: ChapterBackground[] = ['cobalt', 'deep-blue', 'cream', 'charcoal', 'white'];

export function ThemeSelector({ value, onChange, compact = false }: ThemeSelectorProps) {
  return (
    <div className={`flex flex-wrap items-center ${compact ? 'gap-2' : 'gap-2.5'}`}>
      {THEME_KEYS.map((key) => {
        const theme = CHAPTER_THEMES[key];
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            title={theme.label}
            aria-pressed={active}
            className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-all cursor-pointer whitespace-nowrap ${
              active
                ? 'border-[#253FE0] bg-[#253FE0]/8 text-[#171717] font-medium'
                : 'border-[#171717]/14 bg-white text-[#171717]/75 hover:border-[#171717]/30'
            }`}
          >
            <span
              className="h-3.5 w-3.5 rounded-full border border-[#171717]/20 shrink-0"
              style={{ backgroundColor: theme.swatch }}
              aria-hidden="true"
            />
            {!compact && <span>{theme.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
