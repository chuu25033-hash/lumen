import type { ParentTask } from '../types';
import { ratio } from '../lib/progress';
import { themeOf } from '../lib/theme';

/**
 * カレンダーのセル内に置く小さな予定表示。
 * 背景は進み具合に関係なく淡いテーマカラーのまま。下端の進捗バーだけが伸びていく。
 */
export default function TaskChip({ task, onClick }: { task: ParentTask; onClick: () => void }) {
  const th = themeOf(task.color);
  const hasSubs = task.subTasks.length > 0;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`relative block w-full overflow-hidden rounded border px-1.5 pb-[4px] pt-[2px] text-left text-[11px] leading-snug transition-shadow hover:shadow-sm ${th.chip}`}
      title={task.title}
    >
      <span className="block truncate">{task.title}</span>
      {hasSubs && (
        <span className="absolute inset-x-0 bottom-0 h-[2px] bg-black/5">
          <span
            className={`block h-full transition-[width] duration-500 ${th.bar}`}
            style={{ width: `${ratio(task) * 100}%` }}
          />
        </span>
      )}
    </button>
  );
}
