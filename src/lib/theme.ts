import type { ThemeColor } from '../types';

export const DEFAULT_COLOR: ThemeColor = 'blue';

/**
 * Tailwind はクラス名を静的に検出するため、すべて完全な文字列で書く。
 * chip*: カレンダーのチップ（背景全体をテーマカラーで塗る）
 * line: 未着手の淡い左線 / soft・text: 進行中の背景と文字 / bar: 進捗バー / edge: 完了の左ボーダー
 */
export const THEME: Record<
  ThemeColor,
  {
    label: string;
    dot: string;
    ring: string;
    line: string;
    soft: string;
    text: string;
    bar: string;
    edge: string;
    /** カレンダーのチップ用（背景全体を塗る）: 未着手 → 進行中 → 完了で色が濃くなる */
    chipTodo: string;
    chipDoing: string;
    chipBar: string;
    chipDone: string;
  }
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
    chipTodo: 'border-rose-300 bg-rose-100 text-rose-800',
    chipDoing: 'border-rose-400 bg-rose-200 text-rose-950',
    chipBar: 'bg-rose-600',
    chipDone: 'border-rose-700 bg-rose-600 text-white',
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
    chipTodo: 'border-blue-300 bg-blue-100 text-blue-800',
    chipDoing: 'border-blue-400 bg-blue-200 text-blue-950',
    chipBar: 'bg-blue-600',
    chipDone: 'border-blue-700 bg-blue-600 text-white',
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
    chipTodo: 'border-violet-300 bg-violet-100 text-violet-800',
    chipDoing: 'border-violet-400 bg-violet-200 text-violet-950',
    chipBar: 'bg-violet-600',
    chipDone: 'border-violet-700 bg-violet-600 text-white',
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
    chipTodo: 'border-emerald-300 bg-emerald-100 text-emerald-800',
    chipDoing: 'border-emerald-400 bg-emerald-200 text-emerald-950',
    chipBar: 'bg-emerald-600',
    chipDone: 'border-emerald-800 bg-emerald-700 text-white',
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
    chipTodo: 'border-amber-300 bg-amber-100 text-amber-800',
    chipDoing: 'border-amber-400 bg-amber-200 text-amber-950',
    chipBar: 'bg-amber-600',
    chipDone: 'border-amber-800 bg-amber-700 text-white',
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
    chipTodo: 'border-cyan-300 bg-cyan-100 text-cyan-800',
    chipDoing: 'border-cyan-400 bg-cyan-200 text-cyan-950',
    chipBar: 'bg-cyan-600',
    chipDone: 'border-cyan-800 bg-cyan-700 text-white',
  },
};

export const COLORS = Object.keys(THEME) as ThemeColor[];

export const isThemeColor = (c: unknown): c is ThemeColor => typeof c === 'string' && c in THEME;

export const themeOf = (c: unknown) => THEME[isThemeColor(c) ? c : DEFAULT_COLOR];
