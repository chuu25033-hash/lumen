import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

/**
 * ブラウザ標準の confirm / alert の代わりに使う、アプリの見た目に合わせた静かなダイアログ。
 * `const ask = useDialog(); const v = await ask({...})` で選ばれた action の value（閉じたら null）を返す。
 */

export interface DialogAction<T extends string = string> {
  label: string;
  value: T;
  /** 取り消せない操作（削除など）。文字を少し濃く・太くするだけで色は増やさない */
  danger?: boolean;
}

export interface DialogOptions<T extends string = string> {
  title: string;
  message?: string;
  /** 右端が主要な操作。省略時は「閉じる」のみ */
  actions?: DialogAction<T>[];
  /** 「キャンセル」ボタンの文言。null で非表示 */
  cancelLabel?: string | null;
}

type Ask = <T extends string>(opts: DialogOptions<T>) => Promise<T | null>;

const DialogContext = createContext<Ask | null>(null);

export function useDialog(): Ask {
  const ask = useContext(DialogContext);
  if (!ask) throw new Error('useDialog must be used inside <DialogProvider>');
  return ask;
}

interface Pending {
  opts: DialogOptions;
  resolve: (v: string | null) => void;
}

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);

  const ask = useCallback<Ask>(
    (opts) =>
      new Promise((resolve) => {
        setPending({ opts, resolve: resolve as (v: string | null) => void });
      }),
    [],
  );

  const close = useCallback(
    (v: string | null) => {
      pending?.resolve(v);
      setPending(null);
    },
    [pending],
  );

  return (
    <DialogContext.Provider value={ask}>
      {children}
      {pending && <DialogView opts={pending.opts} onClose={close} />}
    </DialogContext.Provider>
  );
}

function DialogView({ opts, onClose }: { opts: DialogOptions; onClose: (v: string | null) => void }) {
  // 誤って Enter で削除しないよう、初期フォーカスはキャンセル側に置く
  const primaryRef = useRef<HTMLButtonElement>(null);
  const actions = opts.actions ?? [];
  const cancelLabel = opts.cancelLabel === undefined ? (actions.length ? 'キャンセル' : '閉じる') : opts.cancelLabel;

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    primaryRef.current?.focus();
    // capture で先に受け取り、背後のドロワーの Esc 処理まで届かないようにする
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      prev?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
      <div className="animate-fade absolute inset-0 bg-[#1f1f1c]/20" onClick={() => onClose(null)} />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="animate-dialog relative w-full max-w-sm rounded-sm bg-paper px-7 pb-5 pt-7 shadow-[0_12px_40px_rgba(17,24,39,0.12)]"
      >
        <h2 id="dialog-title" className="text-sm font-medium text-ink">
          {opts.title}
        </h2>
        {opts.message && (
          <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-ink-soft">{opts.message}</p>
        )}
        <div className="mt-7 flex flex-wrap items-center justify-end gap-x-5 gap-y-2">
          {cancelLabel && (
            <button
              type="button"
              onClick={() => onClose(null)}
              ref={primaryRef}
              className="py-1 pointer-coarse:py-2 text-xs text-ink-mute outline-none hover:text-ink focus-visible:underline"
            >
              {cancelLabel}
            </button>
          )}
          {actions.map((a, i) => (
            <button
              key={a.value}
              type="button"
              onClick={() => onClose(a.value)}
              ref={!cancelLabel && i === actions.length - 1 ? primaryRef : undefined}
              className={`py-1 pointer-coarse:py-2 text-xs outline-none underline-offset-4 hover:underline focus-visible:underline ${
                a.danger ? 'font-medium text-ink' : 'text-ink-soft hover:text-ink'
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
