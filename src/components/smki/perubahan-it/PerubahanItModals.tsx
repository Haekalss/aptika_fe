"use client";

import React from "react";
import PerubahanItDeleteModal from "./PerubahanItDeleteModal";
import PerubahanItDetailModal from "./PerubahanItDetailModal";
import PerubahanItAksiModal from "./PerubahanItAksiModal";
import PerubahanItExportModal, { type PerubahanItExportMode } from "./PerubahanItExportModal";
import type { AksiPayload, AksiPerubahan, PerubahanIt } from "@/services/smki/perubahanIt";

interface Props {
  detailItem: PerubahanIt | null;
  aksiTarget: { item: PerubahanIt; aksi: AksiPerubahan } | null;
  deleteTarget: PerubahanIt | null;
  aksiBusy: boolean;
  aksiErrors: Record<string, string>;
  aksiMessage: string | null;
  exportOpen: boolean;
  exporting: boolean;
  filterAktif: string[];
  deleting: boolean;
  onCloseDetail: () => void;
  onEdit: (item: PerubahanIt) => void;
  onSetDeleteTarget: (item: PerubahanIt | null) => void;
  onOpenAksi: (item: PerubahanIt, aksi: AksiPerubahan) => void;
  onCancelAksi: () => void;
  onSubmitAksi: (payload: AksiPayload) => void;
  onCloseExport: () => void;
  onExport: (mode: PerubahanItExportMode) => void;
  onConfirmDelete: () => void;
}

export function PerubahanItModals({
  detailItem,
  aksiTarget,
  deleteTarget,
  aksiBusy,
  aksiErrors,
  aksiMessage,
  exportOpen,
  exporting,
  filterAktif,
  deleting,
  onCloseDetail,
  onEdit,
  onSetDeleteTarget,
  onOpenAksi,
  onCancelAksi,
  onSubmitAksi,
  onCloseExport,
  onExport,
  onConfirmDelete,
}: Props) {
  return (
    <>
      <PerubahanItDetailModal
        open={!!detailItem}
        item={detailItem}
        locked={!!aksiTarget || !!deleteTarget}
        onClose={onCloseDetail}
        onEdit={onEdit}
        onDelete={(it) => onSetDeleteTarget(it)}
        onAksi={onOpenAksi}
      />
      <PerubahanItAksiModal
        open={!!aksiTarget}
        aksi={aksiTarget?.aksi ?? null}
        noRfc={aksiTarget?.item.no_rfc ?? ""}
        submitting={aksiBusy}
        serverErrors={aksiErrors}
        serverMessage={aksiMessage}
        onCancel={onCancelAksi}
        onSubmit={onSubmitAksi}
      />
      <PerubahanItExportModal
        open={exportOpen}
        loading={exporting}
        filterAktif={filterAktif}
        onClose={onCloseExport}
        onExport={onExport}
      />
      <PerubahanItDeleteModal
        open={!!deleteTarget}
        noRfc={deleteTarget?.no_rfc ?? ""}
        deleting={deleting}
        onCancel={() => onSetDeleteTarget(null)}
        onConfirm={onConfirmDelete}
      />
    </>
  );
}
