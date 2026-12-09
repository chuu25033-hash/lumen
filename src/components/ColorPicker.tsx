import { useState } from 'react';
import type { ThemeColor } from '../types';
import { COLORS, THEME } from '../lib/theme';

/** 6色の丸ボタン。ホバー中または選択中の色のラベルだけを小さく添える */
export default function ColorPicker({ value, onChange }: { value: ThemeColor; onChange: (c: ThemeColor) => void }) {
  const [hover, setHover] = useState<ThemeColor | null>(null);
  const shown = hover ?? value;

  return (
    <div className="flex items-center gap-4" onMouseLeave={() => setHover(null)}>
      <div className="flex items-center gap-2.5" role="radiogroup" aria-label="テーマカラー">
        {COLORS.map((c) => {
          const selected = c === value;
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={THEME[c].label}
              onClick={() => onChange(c)}
              onMouseEnter={() => setHover(c)}
              onFocus={() => setHover(c)}
              onBlur={() => setHover(null)}
              className={`relative h-4 w-4 rounded-full outline-none transition-transform after:absolute after:-inset-1.5 after:content-[''] hover:scale-110 pointer-coarse:h-5 pointer-coarse:w-5 ${THEME[c].dot} ${
                selected ? `ring-2 ring-offset-2 ring-offset-paper ${THEME[c].ring}` : ''
              }`}
            />
          );
        })}
      </div>
      <span className={`text-[11px] ${hover && hover !== value ? 'text-ink-mute' : 'text-ink-soft'}`}>
        {THEME[shown].label}
      </span>
    </div>
  );
}
