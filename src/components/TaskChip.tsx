import type { ParentTask } from '../types';
import { ratio } from '../lib/progress';
import { themeOf } from '../lib/theme';

/**
 * カレンダーのセル内に置く小さな予定表示。
 * スマホ幅（sm 未満）は小さな文字で名前を出し（はみ出た分は切る）、タップはセル側（日付パネル）に任せる。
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
      className={`pointer-events-none relative block w-full overflow-hidden rounded-sm border px-0.5 pb-[3px] pt-px text-left text-[10px] leading-tight transition-shadow hover:shadow-sm sm:pointer-events-auto sm:rounded sm:px-1.5 sm:pb-[4px] sm:pt-[2px] sm:text-[11px] sm:leading-snug ${th.chip}`}
      title={task.title}
    >
      <span className="block overflow-hidden whitespace-nowrap sm:truncate">{task.title}</span>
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
