import { useEffect } from 'react';
import { X } from 'lucide-react';
import IconButton from './IconButton';

export default function Drawer({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40">
      <div className="animate-fade absolute inset-0 bg-[#1f1f1c]/15" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        className="animate-drawer absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper shadow-[-8px_0_32px_rgba(17,24,39,0.08)]"
      >
        <div className="flex justify-end px-4 pt-4">
          <IconButton label="閉じる" onClick={onClose}>
            <X size={16} strokeWidth={1.25} />
          </IconButton>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(3rem,env(safe-area-inset-bottom))] sm:px-8">{children}</div>
      </aside>
    </div>
  );
}
