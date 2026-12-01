"use client";

import React from "react";
import { ShieldAlert, X } from "lucide-react";
import { CheckboxStatus, KerentananWebLookupPayload } from "@/services/api";
import { KerentananWebFormData } from "./kerentananWebUtils";
import { KerentananWebFormMetadataSection } from "./KerentananWebFormMetadataSection";
import { KerentananWebFormChecklistSection } from "./KerentananWebFormChecklistSection";
import { KerentananWebFormSignerSection } from "./KerentananWebFormSignerSection";

interface Props {
  isOpen: boolean;
  isEditMode: boolean;
  isSubmitting: boolean;
  lookupData: KerentananWebLookupPayload;
  formData: KerentananWebFormData;
  setFormData: React.Dispatch<React.SetStateAction<KerentananWebFormData>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function KerentananWebFormModal({
  isOpen,
  isEditMode,
  isSubmitting,
  lookupData,
  formData,
  setFormData,
  onClose,
  onSubmit,
}: Props) {
  if (!isOpen) return null;

  const handleStatusChange = (index: number, status: CheckboxStatus) => {
    setFormData((prev) => {
      const updated = [...prev.items];
      updated[index] = { ...updated[index], status_checkbox: status };
      return { ...prev, items: updated };
    });
  };

  const handleNoteChange = (index: number, note: string) => {
    setFormData((prev) => {
      const updated = [...prev.items];
      updated[index] = { ...updated[index], keterangan: note };
      return { ...prev, items: updated };
    });
  };

  const handleBulkStatus = (status: CheckboxStatus) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item) => ({ ...item, status_checkbox: status })),
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <form
        onSubmit={onSubmit}
        className="relative w-full max-w-5xl my-6 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[94vh] flex flex-col"
      >
        <div className="px-6 py-3.5 bg-gradient-to-r from-violet-950 via-purple-900 to-indigo-900 border-b border-purple-700/50 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <ShieldAlert size={18} />
            </div>
            <div>
              <h4 className="text-[12px] font-black tracking-tight text-white uppercase leading-none">
                DISKOMINFO JAWA BARAT
              </h4>
              <p className="text-[9px] font-semibold text-purple-200 uppercase tracking-widest mt-0.5">
                SMKI · CHECKLIST PENILAIAN KERENTANAN APLIKASI WEB
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-[10px] font-bold text-purple-100 uppercase">
              {isEditMode ? `EDIT: ${formData.no_dokumen}` : "PENILAIAN BARU"}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-purple-200 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-5 bg-slate-50/70 dark:bg-slate-950/50">
          <KerentananWebFormMetadataSection
            isEditMode={isEditMode}
            suggestedNoDokumen={lookupData.suggested_no_dokumen}
            lookupData={lookupData}
            formData={formData}
            setFormData={setFormData}
          />
          <KerentananWebFormChecklistSection
            items={formData.items}
            onStatusChange={handleStatusChange}
            onNoteChange={handleNoteChange}
            onBulkStatus={handleBulkStatus}
          />
          <KerentananWebFormSignerSection
            lookupData={lookupData}
            formData={formData}
            setFormData={setFormData}
          />
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-end gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-md shadow-violet-500/20 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? "Menyimpan..." : isEditMode ? "Simpan Perubahan" : "Simpan Penilaian"}
          </button>
        </div>
      </form>
    </div>
  );
}
