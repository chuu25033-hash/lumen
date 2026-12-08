export type ThemeColor = 'rose' | 'blue' | 'violet' | 'emerald' | 'amber' | 'cyan';

export interface SubTask {
  id: string;
  title: string;
  lapCount: number;
  order: number;
}

export interface ParentTask {
  id: string;
  seriesId?: string;
  title: string;
  date: string;
  color: ThemeColor;
  memo?: string;
  subTasks: SubTask[];
  createdAt: string;
}
