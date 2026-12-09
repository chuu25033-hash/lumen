import { useSyncExternalStore } from 'react';
import { uid } from './id';

/** 子タスクの並びに名前を付けて保存したもの。別の予定に同じ子タスクをまとめて追加できる */
export interface SubTaskTemplate {
  id: string;
  name: string;
  titles: string[];
}

const KEY = 'lumen.templates.v1';

function load(): SubTaskTemplate[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(data)) return [];
    return data.flatMap((o) =>
      o && typeof o.id === 'string' && typeof o.name === 'string' && Array.isArray(o.titles)
        ? [{ id: o.id, name: o.name, titles: o.titles.filter((t: unknown): t is string => typeof t === 'string') }]
        : [],
    );
  } catch {
    return [];
  }
}

let templates = load();
const listeners = new Set<() => void>();

function set(next: SubTaskTemplate[]) {
  templates = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

export function useTemplates(): SubTaskTemplate[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => templates,
  );
}

export function addTemplate(name: string, titles: string[]) {
  set([...templates, { id: uid(), name, titles }]);
}

export function removeTemplate(id: string) {
  set(templates.filter((t) => t.id !== id));
}
