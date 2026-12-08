import type { ThemeColor } from '../types';

export const DEFAULT_COLOR: ThemeColor = 'blue';

/**
 * Tailwind はクラス名を静的に検出するため、すべて完全な文字列で書く。
 * line: 未着手の淡い左線 / soft・text: 進行中の背景と文字 / bar: 進捗バー / edge: 完了の左ボーダー
 */
export const THEME: Record<
  ThemeColor,
  { label: string; dot: string; ring: string; line: string; soft: string; text: string; bar: string; edge: string }
> = {
  rose: {
    label: '国語・人文',
    dot: 'bg-rose-500',
    ring: 'ring-rose-500',
    line: 'border-rose-300',
    soft: 'bg-rose-50',
    text: 'text-rose-900',
    bar: 'bg-rose-500',
    edge: 'border-rose-600',
  },
  blue: {
    label: '数学・数理',
    dot: 'bg-blue-500',
    ring: 'ring-blue-500',
    line: 'border-blue-300',
    soft: 'bg-blue-50',
    text: 'text-blue-900',
    bar: 'bg-blue-500',
    edge: 'border-blue-600',
  },
  violet: {
    label: '英語・語学',
    dot: 'bg-violet-500',
    ring: 'ring-violet-500',
    line: 'border-violet-300',
    soft: 'bg-violet-50',
    text: 'text-violet-900',
    bar: 'bg-violet-500',
    edge: 'border-violet-600',
  },
  emerald: {
    label: '理科・自然',
    dot: 'bg-emerald-500',
    ring: 'ring-emerald-500',
    line: 'border-emerald-300',
    soft: 'bg-emerald-50',
    text: 'text-emerald-900',
    bar: 'bg-emerald-500',
    edge: 'border-emerald-600',
  },
  amber: {
    label: '社会・法経',
    dot: 'bg-amber-500',
    ring: 'ring-amber-500',
    line: 'border-amber-300',
    soft: 'bg-amber-50',
    text: 'text-amber-900',
    bar: 'bg-amber-500',
    edge: 'border-amber-600',
  },
  cyan: {
    label: '情報・工学',
    dot: 'bg-cyan-500',
    ring: 'ring-cyan-500',
    line: 'border-cyan-300',
    soft: 'bg-cyan-50',
    text: 'text-cyan-900',
    bar: 'bg-cyan-500',
    edge: 'border-cyan-600',
  },
};

export const COLORS = Object.keys(THEME) as ThemeColor[];

export const isThemeColor = (c: unknown): c is ThemeColor => typeof c === 'string' && c in THEME;

export const themeOf = (c: unknown) => THEME[isThemeColor(c) ? c : DEFAULT_COLOR];
