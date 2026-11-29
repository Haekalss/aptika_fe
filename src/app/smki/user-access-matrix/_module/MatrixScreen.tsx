"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { type MatrixInput, type MatrixRecord } from "./model";
import { useMatrices } from "./useMatrices";
import { useMasters } from "./useMasters";
import { downloadMatricesDocx } from "./docx";
import { Confirmation, secondary } from "./ui";
import MatrixForm from "./MatrixForm";
import MatrixDetail from "./MatrixDetail";
import MatrixListView from "./MatrixListView";

export default function MatrixScreen({
  bidangName,
}: {
  bidangName: string;
}) {
  const { matrices, ready, error, save, remove, retry } = useMatrices();
  const masters = useMasters();
  const [view, setView] = useState<"list" | "form" | "detail">("list");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [month, setMonth] = useState("");
  const [unit, setUnit] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [deleting, setDeleting] = useState<MatrixRecord | null>(null);
  const [exporting, setExporting] = useState<MatrixRecord[] | null>(null);
  const [busy, setBusy] = useState(false);

  const selected = matrices.find((item) => item.id === selectedId) ?? null;
  const open = (record: MatrixRecord | null, target: typeof view) => {
    setSelectedId(record?.id ?? null);
    setView(target);
    window.scrollTo(0, 0);
  };

  const filtered = matrices.filter((record) => {
    const matchStatus = !status || record.status === status;
    const matchMonth = !month || record.documentDate.startsWith(month);
    const matchUnit = !unit || record.unit === unit;
    const haystack = [
      record.number,
      record.documentNumber,
      record.unit,
      ...record.roles.flatMap((row) => [row.role, row.access]),
    ].join(" ").toLocaleLowerCase("id");
    return matchStatus && matchMonth && matchUnit && haystack.includes(search.trim().toLocaleLowerCase("id"));
  });
  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const onSave = async (input: MatrixInput, complete: boolean) => {
    const record = await save(input, complete, selected ?? undefined);
    open(record, "detail");
    toast.success(complete ? "Formulir berhasil disimpan." : "Draf formulir berhasil disimpan.");
  };

  const resetFilter = () => {
    setSearch("");
    setStatus("");
    setMonth("");
    setUnit("");
    setPage(1);
  };

  if (!ready) {
    return <p role="status" className="text-sm text-slate-500 p-6">Memuat formulir FR-033...</p>;
  }

  return (
    <>
      <p className="mb-5 text-xs text-slate-500" role="status">
        Pengelola unit kerja dapat mencatat role, ruang lingkup akses, dan penanda tangan pada formulir daftar role.
      </p>
      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
          <p>{error}</p>
          <button className={`${secondary} mt-3`} onClick={retry}>Coba Lagi</button>
        </div>
      )}

      {view === "form" ? (
        <MatrixForm
          key={selectedId ?? "new"}
          matrix={selected}
          bidangName={bidangName}
          masters={masters.data}
          masterLoading={masters.loading}
          masterError={masters.error}
          masterRetry={masters.retry}
          onBack={() => setView(selected ? "detail" : "list")}
          onSave={onSave}
        />
      ) : view === "detail" && selected ? (
        <MatrixDetail
          matrix={selected}
          onBack={() => setView("list")}
          onEdit={() => open(selected, "form")}
          onDelete={() => setDeleting(selected)}
          onExport={() => setExporting([selected])}
        />
      ) : (
        <MatrixListView
          matrices={matrices}
          filtered={filtered}
          visible={visible}
          masters={masters.data}
          error={error}
          search={search}
          status={status}
          month={month}
          unit={unit}
          currentPage={currentPage}
          pages={pages}
          perPage={perPage}
          onSearchChange={(val) => { setSearch(val); setPage(1); }}
          onStatusChange={(val) => { setStatus(val); setPage(1); }}
          onMonthChange={(val) => { setMonth(val); setPage(1); }}
          onUnitChange={(val) => { setUnit(val); setPage(1); }}
          onPageChange={setPage}
          onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
          onResetFilter={resetFilter}
          onOpen={open}
          onDelete={setDeleting}
          onExport={setExporting}
        />
      )}

      {deleting && (
        <Confirmation
          title="Yakin hapus formulir?"
          confirm="Ya, Hapus"
          danger
          busy={busy}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            if (busy) return;
            setBusy(true);
            try {
              await remove(deleting.id);
              if (selectedId === deleting.id) open(null, "list");
              setDeleting(null);
              toast.success("Formulir berhasil dihapus.");
            } catch {
              toast.error("Formulir gagal dihapus. Silakan coba lagi.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <p className="font-bold mb-2">{deleting.number} · {deleting.unit}</p>
          <p>Formulir beserta daftar role di dalamnya akan dihapus. Pastikan dokumen ini tidak lagi diperlukan.</p>
        </Confirmation>
      )}

      {exporting && (
        <Confirmation
          title="Ekspor Formulir FR-033"
          confirm="Unduh DOCX"
          busy={busy}
          onClose={() => setExporting(null)}
          onConfirm={async () => {
            if (busy) return;
            setBusy(true);
            try {
              await downloadMatricesDocx(exporting);
              setExporting(null);
              toast.success("Dokumen FR-033 berhasil diunduh.");
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Ekspor dokumen gagal. Silakan coba kembali.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <p>Ekspor {exporting.length} formulir ke dokumen Word sesuai kop formulir FR-033. Tanda tangan dicetak sebagai spesimen nama dan diisi di luar aplikasi.</p>
        </Confirmation>
      )}
    </>
  );
}
