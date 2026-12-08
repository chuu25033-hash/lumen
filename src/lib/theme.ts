import type { ThemeColor } from '../types';

export const DEFAULT_COLOR: ThemeColor = 'blue';

/**
 * Tailwind はクラス名を静的に検出するため、すべて完全な文字列で書く。
 * 背景は進み具合によって変えず、進捗バー（bar）だけが伸びる。
 * dot・ring: カラーボタン / line: 一覧カードの左の細線 / bar: 進捗バー / chip: カレンダーのチップ（枠・背景・文字）
 */
export const THEME: Record<
  ThemeColor,
  { label: string; dot: string; ring: string; line: string; bar: string; chip: string }
> = {
  rose: {
    label: '国語・人文',
    dot: 'bg-rose-500',
    ring: 'ring-rose-500',
    line: 'border-rose-300',
    bar: 'bg-rose-500',
    chip: 'border-rose-300 bg-rose-100 text-rose-900',
  },
  blue: {
    label: '数学・数理',
    dot: 'bg-blue-500',
    ring: 'ring-blue-500',
    line: 'border-blue-300',
    bar: 'bg-blue-500',
    chip: 'border-blue-300 bg-blue-100 text-blue-900',
  },
  violet: {
    label: '英語・語学',
    dot: 'bg-violet-500',
    ring: 'ring-violet-500',
    line: 'border-violet-300',
    bar: 'bg-violet-500',
    chip: 'border-violet-300 bg-violet-100 text-violet-900',
  },
  emerald: {
    label: '理科・自然',
    dot: 'bg-emerald-500',
    ring: 'ring-emerald-500',
    line: 'border-emerald-300',
    bar: 'bg-emerald-500',
    chip: 'border-emerald-300 bg-emerald-100 text-emerald-900',
  },
  amber: {
    label: '社会・法経',
    dot: 'bg-amber-500',
    ring: 'ring-amber-500',
    line: 'border-amber-300',
    bar: 'bg-amber-500',
    chip: 'border-amber-300 bg-amber-100 text-amber-900',
  },
  cyan: {
    label: '情報・工学',
    dot: 'bg-cyan-500',
    ring: 'ring-cyan-500',
    line: 'border-cyan-300',
    bar: 'bg-cyan-500',
    chip: 'border-cyan-300 bg-cyan-100 text-cyan-900',
  },
};

export const COLORS = Object.keys(THEME) as ThemeColor[];

export const isThemeColor = (c: unknown): c is ThemeColor => typeof c === 'string' && c in THEME;

export const themeOf = (c: unknown) => THEME[isThemeColor(c) ? c : DEFAULT_COLOR];
