import { LaporanKerusakanItem } from "@/services/api";

interface DetailInfoGridProps {
  report: LaporanKerusakanItem;
}

export function DetailInfoGrid({ report }: DetailInfoGridProps) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-emerald-50/60 border border-emerald-100 text-xs">
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">No. Dokumen</span>
          <p className="font-semibold text-slate-800">{report.no_dokumen || "F24-SMKI"}</p>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">No. Revisi</span>
          <p className="font-semibold text-slate-800">{report.no_revisi || "1.0"}</p>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Tanggal Berlaku</span>
          <p className="font-semibold text-slate-800">{report.tanggal_berlaku || "2022-01-20"}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">
            Waktu Kejadian
          </span>
          <p className="font-semibold text-slate-800">
            {report.tanggal}, {report.jam}
          </p>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">
            Lokasi Rak
          </span>
          <p className="font-semibold text-slate-800">{report.lokasi_rak || "-"}</p>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">
            Penanggung Jawab
          </span>
          <p className="font-semibold text-slate-800">
            {report.penanggung_jawab_nama || "Belum ditugaskan"}
          </p>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">
            Pelapor Kerusakan
          </span>
          <p className="font-semibold text-slate-800">{report.pelapor_nama || "-"}</p>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">
            Target Selesai
          </span>
          <p className="font-semibold text-slate-800">{report.target_selesai || "-"}</p>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">
            Penyelesaian Aktual
          </span>
          <p className="font-semibold text-slate-800">
            {report.tanggal_selesai_aktual
              ? new Date(report.tanggal_selesai_aktual).toLocaleString("id-ID")
              : "-"}
          </p>
        </div>
      </div>
    </>
  );
}
