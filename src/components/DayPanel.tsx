import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Plus } from 'lucide-react';
import type { ParentTask } from '../types';
import TaskCard from './TaskCard';
import NewTaskForm from './NewTaskForm';

interface Props {
  date: string;
  tasks: ParentTask[];
  onCreate: (tasks: ParentTask[]) => void;
  onOpen: (task: ParentTask) => void;
}

export default function DayPanel({ date, tasks, onCreate, onOpen }: Props) {
  const [adding, setAdding] = useState(tasks.length === 0);

  return (
    <div>
      <p className="text-xs tracking-widest text-ink-mute">{format(parseISO(date), 'EEEE', { locale: ja })}</p>
      <h2 className="mb-8 text-2xl font-light text-ink">{format(parseISO(date), 'M月d日', { locale: ja })}</h2>

      {tasks.length > 0 && (
        <ul className="mb-8 space-y-2.5">
          {tasks.map((t) => (
            <li key={t.id}>
              <TaskCard task={t} showDate={false} onClick={() => onOpen(t)} />
            </li>
          ))}
        </ul>
      )}

      {adding ? (
        <NewTaskForm defaultDate={date} onCreate={onCreate} onCancel={() => setAdding(false)} />
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="flex items-center gap-2 text-xs text-ink-mute hover:text-ink"
        >
          <Plus size={14} strokeWidth={1.25} />
          この日に予定を置く
        </button>
      )}
    </div>
  );
}
