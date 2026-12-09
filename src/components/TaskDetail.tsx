import { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Minus, Plus, X } from 'lucide-react';
import type { ParentTask, SubTask } from '../types';
import { uid } from '../lib/id';
import { doneCount } from '../lib/progress';
import { themeOf } from '../lib/theme';
import ColorPicker from './ColorPicker';
import IconButton from './IconButton';
import { useDialog } from './Dialog';

interface Props {
  task: ParentTask;
  seriesCount: number;
  /** ドロワー表示時のみ。省略するとカード内に埋め込む表示（戻るボタンなし・見出し控えめ） */
  onBack?: () => void;
  onChange: (task: ParentTask) => void;
  onDelete: (scope: 'one' | 'series') => void;
}

export default function TaskDetail({ task, seriesCount, onBack, onChange, onDelete }: Props) {
  const [draft, setDraft] = useState('');
  const ask = useDialog();
  const subs = [...task.subTasks].sort((a, b) => a.order - b.order);

  const setSubs = (next: SubTask[]) => onChange({ ...task, subTasks: next.map((s, i) => ({ ...s, order: i })) });

  const patchSub = (id: string, patch: Partial<SubTask>) =>
    setSubs(subs.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= subs.length) return;
    const next = [...subs];
    [next[i], next[j]] = [next[j], next[i]];
    setSubs(next);
  };

  const addSub = (e: React.FormEvent) => {
    e.preventDefault();
    const title = draft.trim();
    if (!title) return;
    setSubs([...subs, { id: uid(), title, lapCount: 0, order: subs.length }]);
    setDraft('');
  };

  const remove = async () => {
    const name = task.title.trim() || '無題の予定';
    const scope = await ask<'one' | 'series'>(
      seriesCount > 1
        ? {
            title: `「${name}」を削除しますか？`,
            message: `毎週の繰り返し（${seriesCount} 件）の一部です。`,
            actions: [
              { label: 'この日だけ削除', value: 'one', danger: true },
              { label: `${seriesCount} 件すべて削除`, value: 'series', danger: true },
            ],
          }
        : {
            title: `「${name}」を削除しますか？`,
            message: `${task.date} の予定と子タスクがすべて消えます。`,
            actions: [{ label: '削除する', value: 'one', danger: true }],
          },
    );
    if (scope) onDelete(scope);
  };

  const done = doneCount(task);
  const th = themeOf(task.color);
  const inline = !onBack;

  return (
    <div>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-6 flex items-center gap-1.5 text-xs text-ink-mute hover:text-ink"
        >
          <ArrowLeft size={13} strokeWidth={1.25} />
          日付へ戻る
        </button>
      )}

      {/* カード埋め込み時はタイトル・メモをカードの見出し側で編集する */}
      {!inline && (
        <input
          value={task.title}
          onChange={(e) => onChange({ ...task, title: e.target.value })}
          aria-label="タイトル"
          className={`mb-3 w-full border-b border-transparent bg-transparent pb-1 text-ink outline-none hover:border-line focus:border-ink-soft text-xl font-light`}
        />
      )}

      <div className={`${inline ? 'mb-5' : 'mb-4'} flex flex-wrap items-center gap-x-6 gap-y-2`}>
        <input
          type="date"
          value={task.date}
          onChange={(e) => e.target.value && onChange({ ...task, date: e.target.value })}
          className="bg-transparent text-xs text-ink-soft outline-none"
        />
        <ColorPicker value={task.color} onChange={(color) => onChange({ ...task, color })} />
      </div>

      {!inline && (
        <input
          value={task.memo ?? ''}
          onChange={(e) => onChange({ ...task, memo: e.target.value || undefined })}
          placeholder="メモ（任意）"
          className={`mb-10 w-full border-b border-transparent bg-transparent py-1 text-sm text-ink-soft outline-none placeholder:text-[#a3a39d] hover:border-line focus:border-ink-soft`}
        />
      )}

      {!inline && subs.length > 0 && (
        <div className="mb-4 flex items-center gap-3">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-black/10">
            <div
              className={`h-full rounded-full transition-[width] duration-500 ${th.bar}`}
              style={{ width: `${(done / subs.length) * 100}%` }}
            />
          </div>
          <span className="text-xs tabular-nums text-ink-soft">
            {done} / {subs.length}
          </span>
        </div>
      )}

      <ul className="mb-4">
        {subs.map((s, i) => (
          <li key={s.id} className="group flex items-center gap-3 py-1.5">
            <button
              type="button"
              onClick={() => patchSub(s.id, { lapCount: s.lapCount + 1 })}
              title={s.lapCount === 0 ? '完了にする' : 'もう一周'}
              aria-label="周回を進める"
              className={`relative h-5 w-5 shrink-0 rounded-full border transition-colors after:absolute after:-inset-2.5 after:content-[''] ${
                s.lapCount > 0 ? `border-transparent ${th.bar}` : 'border-[#b5b5af] hover:border-ink-soft'
              }`}
            />
            <input
              value={s.title}
              onChange={(e) => patchSub(s.id, { title: e.target.value })}
              className={`min-w-0 flex-1 bg-transparent text-sm outline-none ${
                s.lapCount > 0 ? 'text-ink-mute' : 'text-ink'
              }`}
            />
            <div className="flex transition-opacity pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100">
              {s.lapCount > 0 && (
                <IconButton
                  label="周回を戻す"
                  onClick={() => patchSub(s.id, { lapCount: s.lapCount - 1 })}
                  className="p-0.5 pointer-coarse:p-1.5"
                >
                  <Minus size={12} strokeWidth={1.25} />
                </IconButton>
              )}
              <IconButton label="上へ" onClick={() => move(i, -1)} className="p-0.5 pointer-coarse:p-1.5">
                <ChevronUp size={12} strokeWidth={1.25} />
              </IconButton>
              <IconButton label="下へ" onClick={() => move(i, 1)} className="p-0.5 pointer-coarse:p-1.5">
                <ChevronDown size={12} strokeWidth={1.25} />
              </IconButton>
              <IconButton label="削除" onClick={() => setSubs(subs.filter((x) => x.id !== s.id))} className="p-0.5 pointer-coarse:p-1.5">
                <X size={12} strokeWidth={1.25} />
              </IconButton>
            </div>
            {s.lapCount > 0 && (
              <span
                className="w-8 shrink-0 text-right text-xs font-medium tabular-nums text-ink-soft"
                aria-label={`${s.lapCount}周`}
              >
                {s.lapCount}周
              </span>
            )}
          </li>
        ))}
      </ul>

      <form onSubmit={addSub} className={`${inline ? 'mb-6' : 'mb-16'} flex items-center gap-3`}>
        <Plus size={14} strokeWidth={1.25} className="ml-0.5 shrink-0 text-ink-mute" />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="小さく分けて書く（Enter で追加）"
          className="flex-1 bg-transparent py-1 text-sm text-ink outline-none placeholder:text-[#a3a39d]"
        />
      </form>

      <button type="button" onClick={remove} className="text-[11px] text-ink-mute hover:text-ink">
        この節目を削除
      </button>
    </div>
  );
}
