import type { ParentTask } from '../types';
import { ratio, status } from '../lib/progress';
import { themeOf } from '../lib/theme';

/** カレンダーのセル内に置く小さな予定表示 */
export default function TaskChip({ task, onClick }: { task: ParentTask; onClick: () => void }) {
  const s = status(task);
  const th = themeOf(task.color);
  const base =
    'relative block w-full overflow-hidden rounded px-1.5 py-[3px] text-left text-[11px] leading-snug transition-shadow';
  const cls =
    s === 'done'
      ? `${base} border-l-4 ${th.edge} bg-white font-medium text-ink shadow-sm`
      : s === 'doing'
        ? `${base} ${th.soft} ${th.text} font-medium hover:shadow-sm`
        : `${base} border-l-2 ${th.line} bg-quiet text-ink-mute hover:shadow-sm`;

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
        <span className="absolute inset-x-0 bottom-0 h-[2px] bg-black/5">
          <span className={`block h-full ${th.bar}`} style={{ width: `${ratio(task) * 100}%` }} />
        </span>
      )}
    </button>
  );
}
