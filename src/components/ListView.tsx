import { useState } from 'react';
import { format } from 'date-fns';
import { ChevronDown, Plus } from 'lucide-react';
import type { ParentTask } from '../types';
import TaskCard from './TaskCard';
import TaskDetail from './TaskDetail';
import NewTaskForm from './NewTaskForm';

interface Props {
  tasks: ParentTask[];
  /** 繰り返しシリーズの件数を数えるための全予定（表示フィルタ前） */
  allTasks: ParentTask[];
  onCreate: (tasks: ParentTask[]) => void;
  onChange: (task: ParentTask) => void;
  onDelete: (ids: string[]) => void;
}

const byDateAsc = (a: ParentTask, b: ParentTask) =>
  a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt);

export default function ListView({ tasks, allTasks, onCreate, onChange, onDelete }: Props) {
  const [showPast, setShowPast] = useState(false);
  const [adding, setAdding] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const today = format(new Date(), 'yyyy-MM-dd');
  const sorted = [...tasks].sort(byDateAsc);
  const upcoming = sorted.filter((t) => t.date >= today);
  const past = sorted.filter((t) => t.date < today);

  const renderItem = (t: ParentTask) => {
    const series = t.seriesId ? allTasks.filter((x) => x.seriesId === t.seriesId) : [];
    const expanded = expandedId === t.id;
    return (
      <li key={t.id}>
        <TaskCard task={t} expanded={expanded} onChange={onChange} onClick={() => setExpandedId(expanded ? null : t.id)}>
          <TaskDetail
            task={t}
            seriesCount={series.length}
            onChange={onChange}
            onDelete={(scope) => onDelete(scope === 'series' ? series.map((x) => x.id) : [t.id])}
          />
        </TaskCard>
      </li>
    );
  };

  return (
    <section className="mx-auto max-w-2xl">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-light text-ink">これからの予定</h1>
        {!adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs text-white transition-opacity hover:opacity-85"
          >
            <Plus size={14} strokeWidth={1.5} />
            新しい予定を追加
          </button>
        )}
      </header>

      {adding && (
        <div className="mb-6 rounded-lg bg-white/50 px-5 py-5">
          <NewTaskForm
            defaultDate={today}
            showDate
            onCancel={() => setAdding(false)}
            onCreate={(created) => {
              onCreate(created);
              setAdding(false);
              setExpandedId(created[0].id);
              if (created[0].date < today) setShowPast(true);
            }}
          />
        </div>
      )}

      {upcoming.length === 0 ? (
        <p className="py-10 text-sm text-ink-mute">今日以降の予定はありません。</p>
      ) : (
        <ul className="space-y-2.5">{upcoming.map(renderItem)}</ul>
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
          {showPast && <ul className="space-y-2.5">{past.map(renderItem)}</ul>}
        </div>
      )}
    </section>
  );
}
