import type { ParentTask } from '../types';
import { ratio, status } from '../lib/progress';
import { themeOf } from '../lib/theme';

/**
 * カレンダーのセル内に置く小さな予定表示。背景全体をテーマカラーで塗り、
 * 未着手（ごく淡い）→ 進行中（少し濃い＋進捗バー）→ 完了（濃い色・白文字・影）と進むほど鮮やかになる。
 */
export default function TaskChip({ task, onClick }: { task: ParentTask; onClick: () => void }) {
  const s = status(task);
  const th = themeOf(task.color);
  const base =
    'relative block w-full overflow-hidden rounded border px-1.5 py-[2px] text-left text-[11px] leading-snug transition-shadow';
  const cls =
    s === 'done'
      ? `${base} ${th.chipDone} font-medium shadow-sm`
      : s === 'doing'
        ? `${base} ${th.chipDoing} font-medium hover:shadow-sm`
        : `${base} ${th.chipTodo} hover:shadow-sm`;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cls}
      title={task.title}
    >
      <span className="block truncate">{task.title}</span>
      {s === 'doing' && (
        <span className="absolute inset-x-0 bottom-0 h-[2px] bg-black/10">
          <span className={`block h-full ${th.chipBar}`} style={{ width: `${ratio(task) * 100}%` }} />
        </span>
      )}
    </button>
  );
}
