import { useEffect, useRef } from 'react';

/** Uses the native <dialog>, which handles Escape and keeps focus inside. */
export default function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      aria-labelledby="dialog-title"
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl border border-line bg-panel p-6 text-ink backdrop:bg-black/60"
    >
      <h2 id="dialog-title" className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 leading-relaxed break-words text-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" autoFocus className="rounded-lg px-4 py-2 transition-colors hover:bg-raised" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="rounded-lg bg-danger-bg px-4 py-2 font-semibold text-danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
