export default function RencanaAuditDeleteModal({
  submitting,
  onCancel,
  onConfirm,
}: {
  submitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-2xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-[340px] bg-white rounded-2xl shadow-xl border border-slate-100 p-7 text-center">
        <h3 className="text-sm font-semibold text-slate-800 mb-6 leading-relaxed">
          Apakah Anda yakin ingin menghapus data ini?
        </h3>
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="w-24 py-2 text-xs font-bold rounded-lg bg-[#e2e8f0] hover:bg-[#cbd5e1] text-slate-700 transition-colors uppercase tracking-wider"
          >
            BATAL
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={submitting}
            className="w-24 py-2 text-xs font-bold rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white shadow-2xs transition-colors uppercase tracking-wider disabled:opacity-50"
          >
            {submitting ? "..." : "YA"}
          </button>
        </div>
      </div>
    </div>
  );
}
