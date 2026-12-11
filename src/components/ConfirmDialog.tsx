"use client";

import { useEffect, useId, useRef } from "react";
import { Trash2 } from "lucide-react";

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  // showModal() traps focus, closes on Esc and dims the background.
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      onClick={(e) => {
        // Clicking the backdrop (outside the content) closes the dialog.
        if (e.target === e.currentTarget) onCancel();
      }}
      className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-2xl border border-line bg-panel p-0 text-ink shadow-xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <div className="animate-fade-up p-6 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-warn/10 text-warn">
          <Trash2 size={20} />
        </div>
        <h3 id={titleId} className="mt-4 font-display text-lg font-semibold">
          {title}
        </h3>
        <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-mist">
          {description}
        </p>
        <div className="mt-6 flex gap-2">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className="flex-1 rounded-full border border-line px-4 py-2.5 text-sm font-medium transition-colors hover:bg-panel-hi"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 rounded-full border border-warn bg-warn/10 px-4 py-2.5 text-sm font-medium text-warn transition-colors hover:bg-warn/20"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}