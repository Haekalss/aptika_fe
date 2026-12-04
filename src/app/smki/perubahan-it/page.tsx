"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { type PerubahanItExportMode } from "@/components/smki/perubahan-it/PerubahanItExportModal";
import { PerubahanItModals } from "@/components/smki/perubahan-it/PerubahanItModals";
import { PerubahanItStatsCards } from "@/components/smki/perubahan-it/PerubahanItStatsCards";
import { PerubahanItFilterBar } from "@/components/smki/perubahan-it/PerubahanItFilterBar";
import { PerubahanItTable } from "@/components/smki/perubahan-it/PerubahanItTable";
import { usePerubahanItList } from "@/components/smki/perubahan-it/usePerubahanItList";
import { useAuthStore } from "@/store/useAuthStore";
import {
  aksiPerubahanIt,
  deletePerubahanIt,
  extractFieldErrors,
  extractMessage,
  getPerubahanIt,
  getPerubahanItList,
  risikoLabel,
  statusLabel,
  type AksiPayload,
  type AksiPerubahan,
  type PerubahanIt,
} from "@/services/smki/perubahanIt";
import { exportPerubahanItDocx } from "@/services/smki/exportPerubahanItDocx";

const CREATE_PATH = "/smki/perubahan-it/create";
const editPath = (id: number) => `/smki/perubahan-it/edit/${id}`;

export default function PerubahanItPage() {
  const router = useRouter();
  const { bidang } = useAuthStore();
  const list = usePerubahanItList();

  const [expanded, setExpanded] = useState<number | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [printingId, setPrintingId] = useState<number | null>(null);

  const [detailItem, setDetailItem] = useState<PerubahanIt | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PerubahanIt | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [aksiTarget, setAksiTarget] = useState<{ item: PerubahanIt; aksi: AksiPerubahan } | null>(null);
  const [aksiBusy, setAksiBusy] = useState(false);
  const [aksiErrors, setAksiErrors] = useState<Record<string, string>>({});
  const [aksiMessage, setAksiMessage] = useState<string | null>(null);

  const syncDetail = (updated: PerubahanIt) => {
    setDetailItem((cur) => (cur && cur.id === updated.id ? updated : cur));
  };

  const openDetail = async (item: PerubahanIt) => {
    setDetailItem(item);
    try {
      syncDetail(await getPerubahanIt(item.id));
    } catch (err: any) {
      if (err?.response?.status === 404) {
        setDetailItem(null);
        toast.error("Data perubahan TI tidak ditemukan.");
        list.load();
      }
    }
  };

  const cetakDocx = async (item: PerubahanIt) => {
    setPrintingId(item.id);
    try {
      await exportPerubahanItDocx([item]);
    } catch (err: any) {
      toast.error(extractMessage(err, "Gagal membuat DOCX formulir."));
    } finally {
      setPrintingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const message = await deletePerubahanIt(deleteTarget.id);
      toast.success(message || "Data perubahan TI berhasil dihapus.");
      if (detailItem?.id === deleteTarget.id) setDetailItem(null);
      if (expanded === deleteTarget.id) setExpanded(null);
      setDeleteTarget(null);
      list.load();
      list.loadUnits();
    } catch (err: any) {
      toast.error(extractMessage(err, "Gagal menghapus data perubahan TI."));
    } finally {
      setDeleting(false);
    }
  };

  const openAksi = (item: PerubahanIt, aksi: AksiPerubahan) => {
    setAksiErrors({});
    setAksiMessage(null);
    setAksiTarget({ item, aksi });
  };

  const submitAksi = async (payload: AksiPayload) => {
    if (!aksiTarget) return;
    setAksiBusy(true);
    setAksiErrors({});
    setAksiMessage(null);
    try {
      const { message, data } = await aksiPerubahanIt(aksiTarget.item.id, aksiTarget.aksi, payload);
      toast.success(message || "Aksi berhasil diproses.");
      setAksiTarget(null);
      syncDetail(data);
      list.load();
    } catch (err: any) {
      const mapped = extractFieldErrors(err);
      if (err?.response?.status === 422 && Object.keys(mapped).length > 0) {
        setAksiErrors(mapped);
        if (aksiTarget.aksi === "ajukan") {
          setAksiMessage("Isian formulir belum lengkap. Buka Ubah untuk melengkapi: " + Object.values(mapped).join(" "));
        }
      } else {
        setAksiMessage(extractMessage(err, "Aksi gagal diproses."));
      }
    } finally {
      setAksiBusy(false);
    }
  };

  const filterAktif = [
    list.debouncedSearch && `Kata kunci: "${list.debouncedSearch}"`,
    list.status && `Status: ${statusLabel(list.status)}`,
    list.risiko && `Risiko: ${risikoLabel(list.risiko)}`,
    list.unit && `Unit: ${list.unitOptions.find((u) => String(u.id) === list.unit)?.nama ?? list.unit}`,
  ].filter(Boolean) as string[];

  const doExport = async (mode: PerubahanItExportMode) => {
    setExporting(true);
    try {
      const filtered = mode === "filtered";
      const res = await getPerubahanItList({
        search: filtered ? list.debouncedSearch : undefined,
        status: filtered ? list.status : undefined,
        tingkat_risiko: filtered ? list.risiko : undefined,
        unit_kerja_id: filtered ? list.unit : undefined,
        per_page: -1,
      });
      const total = await exportPerubahanItDocx(res.data);
      toast.success(`${total} formulir berhasil diekspor.`);
      setExportOpen(false);
    } catch (err: any) {
      toast.error(extractMessage(err, "Gagal mengekspor data."));
    } finally {
      setExporting(false);
    }
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-6 pb-8">
        <PerubahanItStatsCards
          bidangName={bidang?.name}
          stats={list.stats}
          loadingInitial={list.loading && list.items.length === 0}
        />

        <PerubahanItFilterBar
          search={list.search}
          onSearchChange={list.setSearch}
          status={list.status}
          onStatusChange={(v) => { list.setStatus(v); list.setPage(1); }}
          risiko={list.risiko}
          onRisikoChange={(v) => { list.setRisiko(v); list.setPage(1); }}
          unit={list.unit}
          onUnitChange={(v) => { list.setUnit(v); list.setPage(1); }}
          unitOptions={list.unitOptions}
          onCreate={() => router.push(CREATE_PATH)}
        />

        <PerubahanItTable
          items={list.items}
          meta={list.meta}
          loading={list.loading}
          error={list.error}
          hasFilter={list.hasFilter}
          expanded={expanded}
          printingId={printingId}
          perPage={list.perPage}
          onToggleExpand={(id) => setExpanded(expanded === id ? null : id)}
          onResetFilter={list.resetFilter}
          onRetry={list.load}
          onCreate={() => router.push(CREATE_PATH)}
          onDetail={openDetail}
          onCetakDocx={cetakDocx}
          onEdit={(it) => router.push(editPath(it.id))}
          onDelete={setDeleteTarget}
          onPageChange={list.setPage}
          onPerPageChange={(n) => { list.setPerPage(n); list.setPage(1); }}
        />
      </div>

      <PerubahanItModals
        detailItem={detailItem}
        aksiTarget={aksiTarget}
        deleteTarget={deleteTarget}
        aksiBusy={aksiBusy}
        aksiErrors={aksiErrors}
        aksiMessage={aksiMessage}
        exportOpen={exportOpen}
        exporting={exporting}
        filterAktif={filterAktif}
        deleting={deleting}
        onCloseDetail={() => setDetailItem(null)}
        onEdit={(it) => router.push(editPath(it.id))}
        onSetDeleteTarget={setDeleteTarget}
        onOpenAksi={openAksi}
        onCancelAksi={() => setAksiTarget(null)}
        onSubmitAksi={submitAksi}
        onCloseExport={() => setExportOpen(false)}
        onExport={doExport}
        onConfirmDelete={confirmDelete}
      />
    </ServiceRouteGuard>
  );
}
