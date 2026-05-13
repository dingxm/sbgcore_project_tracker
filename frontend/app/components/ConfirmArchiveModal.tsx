"use client";

type Props = {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export default function ConfirmArchiveModal({
  isOpen,
  title,
  description,
  confirmLabel = "Archive",
  onClose,
  onConfirm
}: Props) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-lg p-6 shadow-glow">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-300">Confirm Archive</p>
        <h2 className="mt-3 text-2xl font-semibold text-white">{title}</h2>
        <p className="mt-3 text-sm leading-6 text-slate-300">{description}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="secondary-button px-4 py-2">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              void onConfirm();
            }}
            className="rounded-2xl bg-amber-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-200"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
