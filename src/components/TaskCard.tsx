import { format, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';
import { ChevronDown, Repeat } from 'lucide-react';
import type { ParentTask } from '../types';
import { doneCount, ratio, status } from '../lib/progress';
import { themeOf } from '../lib/theme';

/** タスク一覧・日付パネルで使うカード */
export default function TaskCard({
  task,
  onClick,
  showDate = true,
  expanded,
  onChange,
  children,
}: {
  task: ParentTask;
  onClick: () => void;
  showDate?: boolean;
  /** 指定すると開閉式のカードになり、開いたときに children を縦に展開して表示する */
  expanded?: boolean;
  /** 開いている間、見出しのタイトル・メモをその場で編集するために使う */
  onChange?: (task: ParentTask) => void;
  children?: React.ReactNode;
}) {
  const s = status(task);
  const th = themeOf(task.color);
  const total = task.subTasks.length;

  // 背景は進み具合に関係なく一定。進捗は下のバーだけで表す
  const surface = `border-l-2 ${th.line} bg-quiet hover:shadow-sm`;
  const titleCls = s === 'todo' ? 'text-ink-mute' : 'font-medium text-ink';

  const expandable = expanded !== undefined;
  const editing = !!expanded && !!onChange;

  const dateBlock = showDate && (
    <div className="w-11 shrink-0 text-center leading-tight text-ink-soft">
      <div className="text-base tabular-nums">{format(parseISO(task.date), 'M/d')}</div>
      <div className="text-[10px]">{format(parseISO(task.date), 'EEE', { locale: ja })}</div>
    </div>
  );

  const fieldCls =
    'block w-full border-b border-transparent bg-transparent outline-none hover:border-black/10 focus:border-ink-soft';

  const body = (
    <div className="min-w-0 flex-1">
      <div className="mb-0.5 flex items-center gap-2 text-[10px] tracking-wider text-ink-mute">
        {th.label}
        {task.seriesId && <Repeat size={10} strokeWidth={1.5} aria-label="毎週" />}
      </div>
      {editing ? (
        <>
          <input
            value={task.title}
            onChange={(e) => onChange({ ...task, title: e.target.value })}
            aria-label="タイトル"
            className={`${fieldCls} text-sm ${titleCls}`}
          />
          <input
            value={task.memo ?? ''}
            onChange={(e) => onChange({ ...task, memo: e.target.value || undefined })}
            placeholder="メモ（任意）"
            aria-label="メモ"
            className={`${fieldCls} mt-0.5 text-xs text-ink-mute placeholder:text-[#a3a39d]`}
          />
        </>
      ) : (
        <>
          <div className={`truncate text-sm ${titleCls}`}>{task.title}</div>
          {task.memo && <div className="mt-0.5 truncate text-xs text-ink-mute">{task.memo}</div>}
        </>
      )}
      {total > 0 && (
        <div className="mt-2 flex items-center gap-3">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-black/10">
            <div
              className={`h-full rounded-full transition-[width] duration-500 ${th.bar}`}
              style={{ width: `${ratio(task) * 100}%` }}
            />
          </div>
          <span className="text-[11px] tabular-nums text-ink-soft">
            {doneCount(task)} / {total}
          </span>
        </div>
      )}
    </div>
  );

  const chevron = (
    <ChevronDown
      size={16}
      strokeWidth={1.25}
      aria-hidden
      className={`shrink-0 text-ink-mute transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
    />
  );

  return (
    <div className={`overflow-hidden rounded-lg transition-shadow ${surface} ${expanded ? 'shadow-sm' : ''}`}>
      {editing ? (
        // 開いている間: 見出しのタイトル・メモは入力欄。入力欄以外をクリックすると閉じる
        <div
          className="flex w-full cursor-pointer items-center gap-3 px-3.5 py-3 sm:gap-4 sm:px-4"
          onClick={(e) => {
            if (!(e.target as HTMLElement).closest('input')) onClick();
          }}
        >
          {dateBlock}
          {body}
          <button
            type="button"
            aria-expanded
            aria-label="閉じる"
            className="-m-2 p-2"
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
          >
            {chevron}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onClick}
          aria-expanded={expandable ? expanded : undefined}
          className="flex w-full items-center gap-3 px-3.5 py-3 text-left sm:gap-4 sm:px-4"
        >
          {dateBlock}
          {body}
          {expandable && chevron}
        </button>
      )}
      {expandable && (
        // grid-template-rows を 0fr ↔ 1fr で動かし、中身の高さに合わせて縦に開閉する
        <div
          className="grid transition-[grid-template-rows] duration-300 ease-out"
          style={{ gridTemplateRows: expanded ? '1fr' : '0fr' }}
        >
          <div className="min-h-0 overflow-hidden" inert={!expanded}>
            <div className="mx-3.5 border-t sm:mx-4 border-black/10 pb-4 pt-4">{children}</div>
          </div>
        </div>
      )}
    </div>
  );
}
