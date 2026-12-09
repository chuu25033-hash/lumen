import type { ParentTask } from '../types';
import { DEFAULT_COLOR, isThemeColor } from './theme';
import { normalizeTemplates, type SubTaskTemplate } from './templates';

const KEY = 'lumen.tasks.v1';

/**
 * 古い形式（category を持ち color を持たない）や欠けたデータを現在の形に揃える。
 * color がなければ 'blue'。不要になった category は取り除く。
 */
function normalize(raw: unknown): ParentTask | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.id !== 'string' || typeof o.title !== 'string') return null;
  if (typeof o.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.date)) return null;
  const subTasks = Array.isArray(o.subTasks)
    ? o.subTasks
        .filter((s): s is Record<string, unknown> => !!s && typeof s === 'object' && typeof (s as { id?: unknown }).id === 'string')
        .map((s, i) => ({
          id: s.id as string,
          title: typeof s.title === 'string' ? s.title : '',
          lapCount: typeof s.lapCount === 'number' && s.lapCount >= 0 ? Math.floor(s.lapCount) : 0,
          order: typeof s.order === 'number' ? s.order : i,
        }))
    : [];
  return {
    id: o.id,
    seriesId: typeof o.seriesId === 'string' ? o.seriesId : undefined,
    title: o.title,
    date: o.date,
    color: isThemeColor(o.color) ? o.color : DEFAULT_COLOR,
    memo: typeof o.memo === 'string' && o.memo ? o.memo : undefined,
    subTasks,
    createdAt: typeof o.createdAt === 'string' ? o.createdAt : new Date().toISOString(),
  };
}

const normalizeAll = (data: unknown): ParentTask[] =>
  Array.isArray(data) ? data.map(normalize).filter((t): t is ParentTask => t !== null) : [];

export function loadTasks(): ParentTask[] {
  try {
    return normalizeAll(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
  } catch {
    return [];
  }
}

export function saveTasks(tasks: ParentTask[]) {
  localStorage.setItem(KEY, JSON.stringify(tasks));
}

/** 書き出し形式は { tasks, templates }。古い形式（予定の配列だけ）も読み込める */
export interface Backup {
  tasks: ParentTask[];
  /** 古い形式のファイルには含まれない。その場合は今のテンプレートを残す */
  templates?: SubTaskTemplate[];
}

export function exportJson(tasks: ParentTask[], templates: SubTaskTemplate[]) {
  const blob = new Blob([JSON.stringify({ tasks, templates }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lumen-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importJson(file: File): Promise<Backup> {
  const data: unknown = JSON.parse(await file.text());
  const isNew = !!data && typeof data === 'object' && !Array.isArray(data);
  const rawTasks = isNew ? (data as { tasks?: unknown }).tasks : data;
  const tasks = normalizeAll(rawTasks);
  if (!Array.isArray(rawTasks) || tasks.length !== rawTasks.length) {
    throw new Error('形式が正しくありません');
  }
  const rawTemplates = isNew ? (data as { templates?: unknown }).templates : undefined;
  return { tasks, templates: Array.isArray(rawTemplates) ? normalizeTemplates(rawTemplates) : undefined };
}

export interface Settings {
  showCompleted: boolean;
}

const SETTINGS_KEY = 'lumen.settings.v1';
const DEFAULT_SETTINGS: Settings = { showCompleted: true };

export function loadSettings(): Settings {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}
