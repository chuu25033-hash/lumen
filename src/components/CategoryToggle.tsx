import type { TaskCategory } from '../types';

const LABEL: Record<TaskCategory, string> = { exam: '試験・節目', assignment: '課題' };

export default function CategoryToggle({
  value,
  onChange,
}: {
  value: TaskCategory;
  onChange: (c: TaskCategory) => void;
}) {
  return (
    <div className="inline-flex gap-4 text-xs">
      {(Object.keys(LABEL) as TaskCategory[]).map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onChange(c)}
          className={`pb-0.5 transition-colors ${
            value === c ? 'border-b border-ink text-ink' : 'text-ink-mute hover:text-ink'
          }`}
        >
          {LABEL[c]}
        </button>
      ))}
    </div>
  );
}
