import { useRef } from 'react';
import { Download, Upload, X } from 'lucide-react';
import type { Settings } from '../lib/storage';
import { BG_THEMES, type BgTheme } from '../lib/bgTheme';
import { removeTemplate, useTemplates } from '../lib/templates';
import { useDialog } from './Dialog';
import IconButton from './IconButton';

interface Props {
  settings: Settings;
  onSettingsChange: (s: Settings) => void;
  bgTheme: BgTheme;
  onBgThemeChange: (t: BgTheme) => void;
  onExport: () => void;
  onImport: (file: File) => void;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-8">
      <h2 className="mb-5 text-xs tracking-widest text-ink-mute">{title}</h2>
      {children}
    </section>
  );
}

export default function SettingsView({ settings, onSettingsChange, bgTheme, onBgThemeChange, onExport, onImport }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const templates = useTemplates();
  const ask = useDialog();

  const deleteTemplate = async (id: string, name: string) => {
    const ok = await ask({
      title: `テンプレート「${name}」を削除しますか？`,
      message: 'すでに予定に追加した子タスクはそのまま残ります。',
      actions: [{ label: '削除する', value: 'ok', danger: true }],
    });
    if (ok) removeTemplate(id);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-8 text-2xl font-light text-ink">設定</h1>

      <Section title="背景テーマ（目の疲れ軽減）">
        <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="背景テーマ">
          {BG_THEMES.map((t) => {
            const selected = t.id === bgTheme;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onBgThemeChange(t.id)}
                className={`flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-xs transition-colors ${
                  selected ? 'bg-white text-ink shadow-sm' : 'text-ink-soft hover:bg-white/40'
                }`}
              >
                <span
                  aria-hidden
                  className={`h-6 w-6 rounded-full border ${selected ? 'ring-2 ring-ink ring-offset-2 ring-offset-white' : ''}`}
                  style={{
                    background: `linear-gradient(135deg, ${t.paper} 50%, ${t.quiet} 50%)`,
                    borderColor: t.line,
                  }}
                />
                {t.label}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="表示">
        <label className="flex cursor-pointer items-center justify-between gap-6">
          <span>
            <span className="block text-sm text-ink">完了した予定を表示する</span>
            <span className="block text-xs text-ink-mute">オフにすると、カレンダーと一覧から完了済みの予定を隠します。</span>
          </span>
          <span className="relative inline-flex shrink-0">
            <input
              type="checkbox"
              role="switch"
              checked={settings.showCompleted}
              onChange={(e) => onSettingsChange({ ...settings, showCompleted: e.target.checked })}
              className="peer sr-only"
            />
            <span className="h-6 w-10 rounded-full bg-black/15 transition-colors peer-checked:bg-ink peer-focus-visible:ring-2 peer-focus-visible:ring-ink/30" />
            <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
          </span>
        </label>
      </Section>

      <Section title="子タスクのテンプレート">
        {templates.length === 0 ? (
          <p className="text-xs leading-relaxed text-ink-mute">
            予定を開き、子タスクの下にある「子タスクをテンプレートに登録」から作れます。
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {templates.map((t) => (
              <li key={t.id} className="flex items-center gap-4 py-2.5">
                <div className="min-w-0 flex-1">
                  <span className="block text-sm text-ink">{t.name}</span>
                  <span className="block truncate text-xs text-ink-mute">{t.titles.join(' / ')}</span>
                </div>
                <IconButton label={`${t.name} を削除`} onClick={() => deleteTemplate(t.id, t.name)}>
                  <X size={14} strokeWidth={1.25} />
                </IconButton>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="バックアップ">
        <p className="mb-5 text-xs leading-relaxed text-ink-mute">
          データはこのブラウザの中にだけ保存されています。ときどき書き出しておくと安心です。予定とテンプレートの両方が書き出され、読み込むと現在のデータは置き換えられます。
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onExport}
            className="flex items-center gap-2 rounded-full bg-quiet px-4 py-2 text-xs text-ink hover:brightness-95"
          >
            <Download size={14} strokeWidth={1.5} />
            JSON に書き出す
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 rounded-full bg-quiet px-4 py-2 text-xs text-ink hover:brightness-95"
          >
            <Upload size={14} strokeWidth={1.5} />
            JSON から読み込む
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) onImport(f);
            }}
          />
        </div>
      </Section>

      <Section title="使い方">
        <dl className="space-y-4 text-sm">
          {[
            ['予定を置く', 'カレンダーの日付をタップ（クリック）するか、「タスク」の「新しい予定を追加」から。毎週ある課題は「毎週繰り返す」でまとめて作れます。'],
            ['小さく分ける', '予定を開き、下の入力欄に子タスクを書いて「追加」（パソコンでは Enter でも可）。入力欄はそのまま残るので、続けて次々に書けます。'],
            ['テンプレート', '同じ子タスクを何度も使うときは、予定を開いて「子タスクをテンプレートに登録」で名前を付けて保存。別の予定では「テンプレートから追加」でまとめて入ります。'],
            ['周回を数える', '子タスク右の「完了」を押すと完了（左の丸を押しても同じ）。そのあとは「+1周」で周回数が増え、「2周」のように表示されます。押しすぎたときは「戻す」で1つ減らせます。'],
            ['色を選ぶ', '予定ごとに6色から選べます（国語・人文／数学／英語／理科／社会／情報）。作成時と、予定を開いた画面のどちらでも変えられます。'],
            ['進み具合を見る', '背景の色は変わらず、下端の進捗バーだけが伸びていきます。スマホのカレンダーでは予定名が短く切れて表示されるので、日付をタップして一覧で確認できます。'],
            ['閉じる', 'ドロワーは右上の × か、Esc キー・背景のクリックで閉じます。'],
          ].map(([term, desc]) => (
            <div key={term}>
              <dt className="mb-0.5 text-ink">{term}</dt>
              <dd className="text-xs leading-relaxed text-ink-mute">{desc}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </div>
  );
}
