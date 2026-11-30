import React from "react";
import { ShieldCheck, RotateCcw } from "lucide-react";

interface AsetInformasiInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AsetInformasiInfoModal({
  isOpen,
  onClose,
}: AsetInformasiInfoModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-emerald-800">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-base">Panduan Modul FR-028</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
        <div className="text-xs text-slate-600 space-y-2 leading-relaxed">
          <p>
            <strong>Formulir FR-028 (Form Aset Informasi)</strong> adalah rekaman resmi SMKI ISO 27001 khusus internal <strong>Bidang Aplikasi Informatika (APTIKA)</strong>.
          </p>
          <ul className="list-disc pl-4 space-y-1">
            <li><strong>Aset Dokumen (Sheet 1)</strong>: Inventarisasi SOP, Source Code, Database, dan berkas penting unit kerja.</li>
            <li><strong>Aset Intangible (Sheet 2)</strong>: Penilaian reputasi &amp; layanan dengan parameter Kerahasiaan (C), Integritas (I), dan Ketersediaan (A) skala 1 - 3.</li>
          </ul>
        </div>
        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
}
