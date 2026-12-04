import React from "react";
import { Database, Loader2 } from "lucide-react";

interface AddAsetSistemModalProps {
  isOpen: boolean;
  isSubmitting: boolean;
  formData: {
    kode_aset_ti: string;
    kode_virtualisasi: string;
    kode_sistem_info: string;
    nama_sistem: string;
    ip_address: string;
    deskripsi: string;
    spesifikasi: string;
    kategori_sistem: string;
    pemilik: string;
    klasifikasi: string;
  };
  onClose: () => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function AddAsetSistemModal({
  isOpen,
  isSubmitting,
  formData,
  onClose,
  onChange,
  onSubmit,
}: AddAsetSistemModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 font-sans">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-[#059669] px-6 py-5 flex items-start justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-full flex items-center justify-center">
              <Database className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold leading-tight text-white">
                Tambah Aset Sistem Informasi (FR-036)
              </h2>
              <p className="text-white text-sm font-medium mt-0.5">
                Pendataan Aplikasi, Server, Domain, dan Infrastruktur TI.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-slate-200 transition-colors bg-white/10 p-1.5 rounded-lg hover:bg-white/20"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[75vh] bg-slate-50/50">
          <form id="formAset" onSubmit={onSubmit} className="space-y-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                <div className="w-1.5 h-4 bg-[#059669] rounded-full" /> Identitas Kode Aset
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">Kode Aset TI</label>
                  <input
                    type="text"
                    name="kode_aset_ti"
                    value={formData.kode_aset_ti}
                    onChange={onChange}
                    placeholder="Contoh: 001/TI/APTIKA"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#059669] focus:ring-1 focus:ring-[#059669]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">Kode Virtualisasi</label>
                  <input
                    type="text"
                    name="kode_virtualisasi"
                    value={formData.kode_virtualisasi}
                    onChange={onChange}
                    placeholder="Contoh: 001/VIRT/APTIKA"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#059669] focus:ring-1 focus:ring-[#059669]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">Kode Sistem Informasi</label>
                  <input
                    type="text"
                    name="kode_sistem_info"
                    value={formData.kode_sistem_info}
                    onChange={onChange}
                    placeholder="Contoh: 001/SE/APTIKA"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#059669] focus:ring-1 focus:ring-[#059669]"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                <div className="w-1.5 h-4 bg-[#059669] rounded-full" /> Detail Sistem &amp; Jaringan
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Nama Sistem Informasi / Domain <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="nama_sistem"
                    value={formData.nama_sistem}
                    onChange={onChange}
                    required
                    placeholder="Contoh: aptika.jabarprov.go.id"
                    className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#059669] focus:ring-1 focus:ring-[#059669]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">IP Publik / IP Private</label>
                  <input
                    type="text"
                    name="ip_address"
                    value={formData.ip_address}
                    onChange={onChange}
                    placeholder="Contoh: 103.123.xx.xx / 10.10.xx.xx"
                    className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#059669] focus:ring-1 focus:ring-[#059669]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Deskripsi Sistem</label>
                <textarea
                  rows={2}
                  name="deskripsi"
                  value={formData.deskripsi}
                  onChange={onChange}
                  placeholder="Penjelasan fungsi dan kegunaan aplikasi/server..."
                  className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#059669] focus:ring-1 focus:ring-[#059669] resize-none"
                />
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                <div className="w-1.5 h-4 bg-[#059669] rounded-full" /> Spesifikasi &amp; Klasifikasi
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Spesifikasi (Bahasa, Framework, DB) <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    name="spesifikasi"
                    value={formData.spesifikasi}
                    onChange={onChange}
                    required
                    placeholder="Contoh: Next.js, Node.js, Tailwind CSS, PostgreSQL"
                    className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#059669] focus:ring-1 focus:ring-[#059669] resize-none"
                  />
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">
                      Kategori Sistem Elektronik
                    </label>
                    <select
                      name="kategori_sistem"
                      value={formData.kategori_sistem}
                      onChange={onChange}
                      className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#059669] focus:ring-1 focus:ring-[#059669] bg-white"
                    >
                      <option value="">Pilih Kategori...</option>
                      <option value="Sistem Informasi">Sistem Informasi (Aplikasi)</option>
                      <option value="Virtualisasi">Virtualisasi (Server/VM)</option>
                      <option value="Aset TI">Aset TI (Infrastruktur)</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">Pemilik Aset</label>
                      <input
                        type="text"
                        name="pemilik"
                        value={formData.pemilik}
                        onChange={onChange}
                        placeholder="Nama Bidang"
                        className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#059669] focus:ring-1 focus:ring-[#059669]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">Klasifikasi</label>
                      <select
                        name="klasifikasi"
                        value={formData.klasifikasi}
                        onChange={onChange}
                        className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#059669] focus:ring-1 focus:ring-[#059669] bg-white"
                      >
                        <option value="">Pilih...</option>
                        <option value="Rahasia">Rahasia</option>
                        <option value="Internal">Internal</option>
                        <option value="Publik">Publik</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>

        <div className="bg-white border-t border-slate-200 px-6 py-4 flex justify-end gap-3 rounded-b-xl">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-colors border border-transparent hover:border-slate-200"
          >
            Batal
          </button>
          <button
            type="submit"
            form="formAset"
            disabled={isSubmitting}
            className="px-6 py-2.5 text-sm font-bold text-white bg-[#059669] hover:bg-[#047857] disabled:opacity-70 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center gap-2"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            {isSubmitting ? "Menyimpan..." : "Simpan Data"}
          </button>
        </div>
      </div>
    </div>
  );
}
