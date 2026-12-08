import type { ParentTask } from '../types';

const KEY = 'lumen.tasks.v1';

export function loadTasks(): ParentTask[] {
  try {
    const raw = localStorage.getItem(KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveTasks(tasks: ParentTask[]) {
  localStorage.setItem(KEY, JSON.stringify(tasks));
}

export function exportJson(tasks: ParentTask[]) {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lumen-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function isTask(t: unknown): t is ParentTask {
  if (!t || typeof t !== 'object') return false;
  const o = t as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    typeof o.title === 'string' &&
    typeof o.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(o.date) &&
    (o.category === 'exam' || o.category === 'assignment') &&
    Array.isArray(o.subTasks)
  );
}

export async function importJson(file: File): Promise<ParentTask[]> {
  const data = JSON.parse(await file.text());
  if (!Array.isArray(data) || !data.every(isTask)) {
    throw new Error('形式が正しくありません');
  }
  return data;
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
