export type View = 'calendar' | 'list' | 'settings';

const ITEMS: { id: View; label: string }[] = [
  { id: 'calendar', label: 'カレンダー' },
  { id: 'list', label: 'タスク' },
  { id: 'settings', label: '設定' },
];

/** 画面上部に置く、文字だけの静かな画面切り替え */
export default function Dock({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  return (
    <nav className="mb-8 flex justify-end gap-6 text-xs sm:mb-10">
      {ITEMS.map(({ id, label }) => {
        const active = view === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-current={active ? 'page' : undefined}
            className={`py-2 transition-colors sm:py-0 sm:pb-0.5 ${
              active ? 'border-b border-ink text-ink' : 'text-ink-mute hover:text-ink'
            }`}
          >
            {label}
          </button>
        );
      })}
    </nav>
  );
}
