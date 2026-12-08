export type TaskCategory = 'exam' | 'assignment';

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
  category: TaskCategory;
  memo?: string;
  subTasks: SubTask[];
  createdAt: string;
}
