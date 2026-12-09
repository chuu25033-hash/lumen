import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { useRef } from 'react';
import { ja } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ParentTask } from '../types';
import IconButton from './IconButton';
import TaskChip from './TaskChip';

const WEEK = ['月', '火', '水', '木', '金', '土', '日'];

interface Props {
  month: Date;
  onMonthChange: (m: Date) => void;
  byDate: Map<string, ParentTask[]>;
  onSelectDate: (date: string) => void;
  onOpenTask: (task: ParentTask) => void;
}

export default function CalendarView({ month, onMonthChange, byDate, onSelectDate, onOpenTask }: Props) {
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  });

  // 横スワイプで前後の月へ。縦方向の動きが大きいときは無視する
  const touch = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
    swiped.current = false;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    swiped.current = true;
    onMonthChange(dx < 0 ? addMonths(month, 1) : subMonths(month, 1));
  };

  // 月が変わった向きを覚えておき、グリッドを少しだけその方向から滑り込ませる
  const last = useRef({ month, dir: 0 });
  if (!isSameMonth(last.current.month, month)) {
    last.current = { month, dir: month > last.current.month ? 1 : -1 };
  }
  const dir = last.current.dir;

  return (
    <section className="overflow-x-clip max-sm:flex max-sm:min-h-0 max-sm:flex-1 max-sm:flex-col">
      <header className="mb-6 flex sm:mb-8 items-center justify-between">
        <h1 className="text-2xl font-light text-ink">{format(month, 'yyyy年 M月', { locale: ja })}</h1>
        <div className="flex items-center gap-1">
          <IconButton label="前の月" onClick={() => onMonthChange(subMonths(month, 1))}>
            <ChevronLeft size={18} strokeWidth={1.25} />
          </IconButton>
          <button
            type="button"
            onClick={() => onMonthChange(new Date())}
            className="rounded-full px-3 py-1 text-xs text-ink-soft hover:bg-quiet"
          >
            今日
          </button>
          <IconButton label="次の月" onClick={() => onMonthChange(addMonths(month, 1))}>
            <ChevronRight size={18} strokeWidth={1.25} />
          </IconButton>
        </div>
      </header>

      <div className="mb-2 grid grid-cols-7 text-center text-[11px] tracking-widest text-ink-soft">
        {WEEK.map((w) => (
          <div key={w}>{w}</div>
        ))}
      </div>
      <div
        key={format(month, 'yyyy-MM')}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onClickCapture={(e) => {
          // スワイプ直後のタップ扱いで日付パネルが開かないようにする
          if (swiped.current) {
            swiped.current = false;
            e.stopPropagation();
          }
        }}
        className={`grid grid-cols-7 border-t border-line max-sm:min-h-0 max-sm:flex-1 max-sm:auto-rows-fr ${
          dir > 0 ? 'animate-month-next' : dir < 0 ? 'animate-month-prev' : ''
        }`}
      >
        {days.map((day) => {
          const key = format(day, 'yyyy-MM-dd');
          const list = byDate.get(key) ?? [];
          const inMonth = isSameMonth(day, month);
          return (
            <div
              key={key}
              role="button"
              tabIndex={0}
              onClick={() => onSelectDate(key)}
              onKeyDown={(e) => e.key === 'Enter' && onSelectDate(key)}
              className={`min-h-16 min-w-0 cursor-pointer max-sm:min-h-0 max-sm:overflow-hidden border-b border-line px-0.5 pb-2 sm:px-1 pt-1.5 sm:min-h-24 outline-none transition-colors hover:bg-white/40 focus-visible:bg-white/40 md:min-h-28 md:px-1.5`}
            >
              <div className={inMonth ? '' : 'opacity-45'}>
              <div className="mb-1.5 flex justify-center">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs tabular-nums ${
                    isToday(day) ? 'bg-ink text-white' : 'text-ink-soft'
                  }`}
                >
                  {format(day, 'd')}
                </span>
              </div>
              <div className="space-y-1">
                {list.map((t) => (
                  <TaskChip key={t.id} task={t} onClick={() => onOpenTask(t)} />
                ))}
              </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
