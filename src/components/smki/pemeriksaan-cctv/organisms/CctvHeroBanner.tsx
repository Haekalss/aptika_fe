import { Video, Building2, FileDown } from "lucide-react";

interface CctvHeroBannerProps {
  bidangName?: string;
}

export function CctvHeroBanner({ bidangName }: CctvHeroBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] p-6 sm:p-7 text-white shadow-lg">
      <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none" />
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Video size={22} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
              Checklist Monitoring CCTV
            </h1>
            <p className="text-sm text-emerald-100 leading-relaxed">
              Pencatatan monitoring dan pemeliharaan CCTV di Data Center dan gedung, sesuai standar formulir SMKI FR-037.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2.5 flex-shrink-0">
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold">
            <Building2 size={16} className="text-emerald-200" />
            <span>Unit Kerja: <strong className="text-white">{bidangName || "Semua Bidang"}</strong></span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold">
            <FileDown size={16} className="text-emerald-200" />
            <span>Format Ekspor: <strong className="text-white">Microsoft Word (.docx)</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}
