import { format, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Repeat } from 'lucide-react';
import type { ParentTask } from '../types';
import { doneCount, maxLap, ratio, status } from '../lib/progress';
import { themeOf } from '../lib/theme';

/** タスク一覧・日付パネルで使うカード */
export default function TaskCard({
  task,
  onClick,
  showDate = true,
}: {
  task: ParentTask;
  onClick: () => void;
  showDate?: boolean;
}) {
  const s = status(task);
  const th = themeOf(task.color);
  const total = task.subTasks.length;
  const laps = maxLap(task);

  const surface =
    s === 'done'
      ? `border-l-4 ${th.edge} bg-white shadow-sm`
      : s === 'doing'
        ? `${th.soft} hover:shadow-sm`
        : `border-l-2 ${th.line} bg-quiet hover:shadow-sm`;
  const titleCls = s === 'done' ? 'font-medium text-ink' : s === 'doing' ? `font-medium ${th.text}` : 'text-ink-mute';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-4 rounded-lg px-4 py-3 text-left transition-shadow ${surface}`}
    >
      {showDate && (
        <div className="w-11 shrink-0 text-center leading-tight text-ink-soft">
          <div className="text-base tabular-nums">{format(parseISO(task.date), 'M/d')}</div>
          <div className="text-[10px]">{format(parseISO(task.date), 'EEE', { locale: ja })}</div>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="mb-0.5 flex items-center gap-2 text-[10px] tracking-wider text-ink-mute">
          {th.label}
          {task.seriesId && <Repeat size={10} strokeWidth={1.5} aria-label="毎週" />}
        </div>
        <div className={`truncate text-sm ${titleCls}`}>{task.title}</div>
        {task.memo && <div className="mt-0.5 truncate text-xs text-ink-mute">{task.memo}</div>}
        {total > 0 && (
          <div className="mt-2 flex items-center gap-3">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-black/10">
              <div className={`h-full rounded-full ${th.bar}`} style={{ width: `${ratio(task) * 100}%` }} />
            </div>
            <span className="text-[11px] tabular-nums text-ink-soft">
              {doneCount(task)} / {total}
              {laps > 1 && <span className="ml-1.5 text-ink-mute">· 最大 {laps}周</span>}
            </span>
          </div>
        )}
      </div>
    </button>
  );
}
