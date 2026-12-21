// Delete confirmation dialog (design modal style).
// Shows the product name, with Cancel (ghost) and Delete (coral) actions.
"use client";

export default function DeleteConfirmDialog({ product, onCancel, onConfirm, deleting }) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[rgba(10,10,22,0.62)] p-[18px] backdrop-blur-[4px]" role="alertdialog" aria-modal="true" aria-label="Delete product">
      <div className="w-[min(440px,100%)] overflow-hidden rounded-[22px] bg-surface shadow-card">
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <strong>Delete product</strong>
          <button type="button" onClick={onCancel} aria-label="Close" className="grid h-[38px] w-[38px] flex-none place-items-center rounded-[11px] border border-border bg-surface text-lg">
            ✕
          </button>
        </div>
        <div className="px-6 py-6">
          <p className="text-muted">
            Are you sure you want to delete <b className="text-foreground">“{product.name}”</b>? This cannot be undone — the
            product will disappear from Explore immediately.
          </p>
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={onCancel} className="flex-1 rounded-xl border border-border bg-surface px-5 py-[11px] text-[15px] font-bold hover:border-primary hover:text-primary">
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={deleting}
              className="flex-1 rounded-xl bg-coral px-5 py-[11px] text-[15px] font-bold text-white hover:brightness-105 disabled:opacity-50"
            >
              {deleting ? "Deleting…" : "Yes, delete"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
