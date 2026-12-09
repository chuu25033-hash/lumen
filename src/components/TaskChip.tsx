import type { ParentTask } from '../types';
import { ratio } from '../lib/progress';
import { themeOf } from '../lib/theme';

/**
 * カレンダーのセル内に置く小さな予定表示。
 * スマホ幅（sm 未満）では文字を出さない細い帯になり、タップはセル側（日付パネル）に任せる。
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
      className={`pointer-events-none relative block h-2.5 w-full overflow-hidden rounded-sm border text-left text-[11px] leading-snug transition-shadow hover:shadow-sm sm:pointer-events-auto sm:h-auto sm:rounded sm:px-1.5 sm:pb-[4px] sm:pt-[2px] ${th.chip}`}
      title={task.title}
    >
      <span className="hidden truncate sm:block">{task.title}</span>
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
