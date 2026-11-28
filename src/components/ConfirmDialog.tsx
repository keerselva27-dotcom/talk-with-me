import { useEffect } from 'react';
import Button from './Button';

interface Props { title: string; message: string; confirmLabel: string; cancelLabel: string; onConfirm: () => void; onCancel: () => void }

export default function ConfirmDialog({ title, message, confirmLabel, cancelLabel, onConfirm, onCancel }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink-900/40 p-4 sm:items-center">
      <div role="alertdialog" aria-modal="true" aria-labelledby="dlg-title" aria-describedby="dlg-msg"
        className="animate-rise w-full max-w-sm rounded-3xl bg-cream-50 p-6 shadow-xl">
        <h2 id="dlg-title" className="font-display text-xl">{title}</h2>
        <p id="dlg-msg" className="mt-2 text-ink-700">{message}</p>
        <div className="mt-6 flex flex-col gap-2">
          <Button autoFocus onClick={onCancel}>{cancelLabel}</Button>
          <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}
