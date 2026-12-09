import { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Plus, X } from 'lucide-react';
import type { ParentTask, SubTask } from '../types';
import { uid } from '../lib/id';
import { doneCount } from '../lib/progress';
import { themeOf } from '../lib/theme';
import { addTemplate, useTemplates } from '../lib/templates';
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
  // テンプレート操作の小さな入力欄（'apply' = テンプレートから追加 / 'save' = 名前を付けて登録）
  const [tplMode, setTplMode] = useState<'apply' | 'save' | null>(null);
  const [tplName, setTplName] = useState('');
  const templates = useTemplates();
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

  const applyTemplate = (titles: string[]) => {
    setSubs([...subs, ...titles.map((title, i) => ({ id: uid(), title, lapCount: 0, order: subs.length + i }))]);
    setTplMode(null);
  };

  const saveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    const name = tplName.trim();
    const titles = subs.map((s) => s.title.trim()).filter(Boolean);
    if (!name || !titles.length) return;
    addTemplate(name, titles);
    setTplMode(null);
  };

  const toggleTpl = (mode: 'apply' | 'save') => {
    if (mode === 'save') setTplName(task.title.trim());
    setTplMode((m) => (m === mode ? null : mode));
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
            {/* 周回の操作は常に文字で見せる（丸のタップと同じ「+1」と、1つ戻す「戻す」） */}
            <div className="flex shrink-0 items-center gap-2.5 text-[11px]">
              {s.lapCount > 0 && (
                <span className="text-xs font-medium tabular-nums text-ink-soft">{s.lapCount}周</span>
              )}
              <button
                type="button"
                onClick={() => patchSub(s.id, { lapCount: s.lapCount + 1 })}
                className="py-1 text-ink-mute underline-offset-4 hover:text-ink hover:underline"
              >
                {s.lapCount === 0 ? '完了' : '+1周'}
              </button>
              {s.lapCount > 0 && (
                <button
                  type="button"
                  onClick={() => patchSub(s.id, { lapCount: s.lapCount - 1 })}
                  className="py-1 text-ink-mute underline-offset-4 hover:text-ink hover:underline"
                >
                  戻す
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={addSub} className="mb-4 flex items-center gap-3">
        <Plus size={14} strokeWidth={1.25} className="ml-0.5 shrink-0 text-ink-mute" />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="小さく分けて書く"
          className="min-w-0 flex-1 bg-transparent py-1 text-sm text-ink outline-none placeholder:text-[#a3a39d]"
        />
        {/* Enter でも追加できる。ボタンを押しても入力欄から外れないよう mousedown の既定動作を止める */}
        <button
          type="submit"
          disabled={!draft.trim()}
          onMouseDown={(e) => e.preventDefault()}
          className="shrink-0 rounded-full bg-quiet px-3 py-1 text-xs text-ink hover:brightness-95 disabled:opacity-40"
        >
          追加
        </button>
      </form>

      <div className={inline ? 'mb-6' : 'mb-16'}>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {templates.length > 0 && (
            <button
              type="button"
              onClick={() => toggleTpl('apply')}
              aria-expanded={tplMode === 'apply'}
              className={`py-1 text-[11px] hover:text-ink ${tplMode === 'apply' ? 'text-ink' : 'text-ink-mute'}`}
            >
              テンプレートから追加
            </button>
          )}
          {subs.some((s) => s.title.trim()) && (
            <button
              type="button"
              onClick={() => toggleTpl('save')}
              aria-expanded={tplMode === 'save'}
              className={`py-1 text-[11px] hover:text-ink ${tplMode === 'save' ? 'text-ink' : 'text-ink-mute'}`}
            >
              子タスクをテンプレートに登録
            </button>
          )}
        </div>

        {tplMode === 'apply' && (
          <ul className="mt-2 space-y-0.5">
            {templates.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => applyTemplate(t.titles)}
                  className="flex w-full items-baseline gap-3 rounded-sm px-2 py-1.5 text-left hover:bg-white/40"
                >
                  <span className="text-sm text-ink">{t.name}</span>
                  <span className="text-[11px] tabular-nums text-ink-mute">{t.titles.length} 件</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {tplMode === 'save' && (
          <form onSubmit={saveTemplate} className="mt-2 flex items-center gap-3">
            <input
              value={tplName}
              onChange={(e) => setTplName(e.target.value)}
              placeholder="テンプレートの名前"
              aria-label="テンプレートの名前"
              autoFocus
              className="min-w-0 flex-1 border-b border-line bg-transparent py-1 text-sm text-ink outline-none placeholder:text-[#a3a39d] focus:border-ink-soft"
            />
            <button type="submit" disabled={!tplName.trim()} className="py-1 text-xs text-ink-soft hover:text-ink disabled:opacity-40">
              登録
            </button>
          </form>
        )}
      </div>

      <button type="button" onClick={remove} className="text-[11px] text-ink-mute hover:text-ink">
        この節目を削除
      </button>
    </div>
  );
}
