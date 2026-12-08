import { useState } from 'react';
import { addWeeks, format, parseISO } from 'date-fns';
import type { ParentTask, ThemeColor } from '../types';
import { uid } from '../lib/id';
import ColorPicker from './ColorPicker';
import { DEFAULT_COLOR } from '../lib/theme';

interface Props {
  defaultDate: string;
  showDate?: boolean;
  onCreate: (tasks: ParentTask[]) => void;
  onCancel: () => void;
}

export default function NewTaskForm({ defaultDate, showDate = false, onCreate, onCancel }: Props) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [color, setColor] = useState<ThemeColor>(DEFAULT_COLOR);
  const [repeat, setRepeat] = useState(false);
  const [weeks, setWeeks] = useState(15);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = title.trim();
    if (!name || !date) return;
    const now = new Date().toISOString();
    const count = repeat ? Math.max(1, Math.min(52, weeks || 1)) : 1;
    const seriesId = count > 1 ? uid() : undefined;
    const base = parseISO(date);
    onCreate(
      Array.from({ length: count }, (_, i) => ({
        id: uid(),
        seriesId,
        title: name,
        date: format(addWeeks(base, i), 'yyyy-MM-dd'),
        color,
        subTasks: [],
        createdAt: now,
      })),
    );
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            onCancel();
          }
        }}
        placeholder="例: 解析学 / 期末試験"
        className="w-full border-b border-[#c9c9c3] bg-transparent py-1.5 text-sm text-ink outline-none placeholder:text-[#a3a39d] focus:border-ink-soft"
      />
      {showDate && (
        <div>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-transparent text-sm text-ink-soft outline-none"
          />
        </div>
      )}
      <div>
        <ColorPicker value={color} onChange={setColor} />
      </div>
      <label className="flex items-center gap-2 text-xs text-ink-soft">
        <input
          type="checkbox"
          checked={repeat}
          onChange={(e) => setRepeat(e.target.checked)}
          className="accent-ink-soft"
        />
        毎週繰り返す
        {repeat && (
          <>
            <input
              type="number"
              min={2}
              max={52}
              value={weeks}
              onChange={(e) => setWeeks(Number(e.target.value))}
              className="w-12 border-b border-[#c9c9c3] bg-transparent text-center outline-none focus:border-ink-soft"
            />
            週分
          </>
        )}
      </label>
      <div className="flex gap-5 text-xs">
        <button type="submit" className="text-ink hover:underline">
          追加
        </button>
        <button type="button" onClick={onCancel} className="text-ink-mute hover:text-ink">
          やめる
        </button>
      </div>
    </form>
  );
}
