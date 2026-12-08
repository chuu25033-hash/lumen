import { useState } from 'react';
import { format } from 'date-fns';
import { ChevronDown, Plus } from 'lucide-react';
import type { ParentTask } from '../types';
import TaskCard from './TaskCard';

interface Props {
  tasks: ParentTask[];
  onOpen: (task: ParentTask) => void;
  onAdd: () => void;
}

const byDateAsc = (a: ParentTask, b: ParentTask) =>
  a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt);

export default function ListView({ tasks, onOpen, onAdd }: Props) {
  const [showPast, setShowPast] = useState(false);
  const today = format(new Date(), 'yyyy-MM-dd');
  const sorted = [...tasks].sort(byDateAsc);
  const upcoming = sorted.filter((t) => t.date >= today);
  const past = sorted.filter((t) => t.date < today);

  return (
    <section className="mx-auto max-w-2xl">
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-light text-ink">これからの予定</h1>
        <button
          type="button"
          onClick={onAdd}
          className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs text-white transition-opacity hover:opacity-85"
        >
          <Plus size={14} strokeWidth={1.5} />
          新しい予定を追加
        </button>
      </header>

      {upcoming.length === 0 ? (
        <p className="py-10 text-sm text-ink-mute">今日以降の予定はありません。</p>
      ) : (
        <ul className="space-y-2.5">
          {upcoming.map((t) => (
            <li key={t.id}>
              <TaskCard task={t} onClick={() => onOpen(t)} />
            </li>
          ))}
        </ul>
      )}

      {past.length > 0 && (
        <div className="mt-12">
          <button
            type="button"
            onClick={() => setShowPast((v) => !v)}
            className="mb-4 flex items-center gap-1.5 text-xs text-ink-mute hover:text-ink"
          >
            <ChevronDown
              size={14}
              strokeWidth={1.25}
              className={`transition-transform ${showPast ? '' : '-rotate-90'}`}
            />
            過ぎた予定（{past.length}）
          </button>
          {showPast && (
            <ul className="space-y-2.5">
              {past.map((t) => (
                <li key={t.id}>
                  <TaskCard task={t} onClick={() => onOpen(t)} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
