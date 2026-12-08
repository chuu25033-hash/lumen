import type { ParentTask } from '../types';

export type Status = 'todo' | 'doing' | 'done';

export const doneCount = (t: ParentTask) => t.subTasks.filter((s) => s.lapCount > 0).length;

export const maxLap = (t: ParentTask) => t.subTasks.reduce((m, s) => Math.max(m, s.lapCount), 0);

export const ratio = (t: ParentTask) => (t.subTasks.length ? doneCount(t) / t.subTasks.length : 0);

/** 未着手(0%) → 進行中(1〜99%) → 完了(100%) */
export const status = (t: ParentTask): Status => {
  const r = ratio(t);
  return r === 0 ? 'todo' : r < 1 ? 'doing' : 'done';
};

export const isComplete = (t: ParentTask) => status(t) === 'done';
