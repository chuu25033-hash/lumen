import type { ParentTask } from '../types';
import { ACCENT, ratio, status } from '../lib/progress';

/** カレンダーのセル内に置く小さな予定表示 */
export default function TaskChip({ task, onClick }: { task: ParentTask; onClick: () => void }) {
  const s = status(task);
  const accent = ACCENT[task.category];
  const base = 'relative block w-full overflow-hidden rounded px-1.5 py-[3px] text-left text-[11px] leading-snug transition-shadow';
  const cls =
    s === 'done'
      ? `${base} border-l-2 bg-white font-medium text-ink shadow-[0_1px_3px_rgba(17,24,39,0.10),0_1px_2px_rgba(17,24,39,0.06)]`
      : s === 'doing'
        ? `${base} bg-quiet font-medium hover:shadow-sm`
        : `${base} bg-quiet text-ink-mute hover:shadow-sm`;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cls}
      style={s === 'done' ? { borderLeftColor: accent } : s === 'doing' ? { color: accent } : undefined}
      title={task.title}
    >
      <span className="block truncate">{task.title}</span>
      {s === 'doing' && (
        <span className="absolute inset-x-0 bottom-0 h-[2px] bg-black/10">
          <span className="block h-full" style={{ width: `${ratio(task) * 100}%`, backgroundColor: accent }} />
        </span>
      )}
    </button>
  );
}
