"use client";

import { usePathname } from "next/navigation";
import MainLayout from "@/components/layout/MainLayout";
import SmkiSidebar, {
  getActiveSmkiItem,
} from "@/components/smki/layout/SmkiSidebar";
import SmkiHeroBanner from "@/components/smki/layout/SmkiHeroBanner";
import {
  ShieldCheck,
  ShieldAlert,
  Laptop,
  Lock,
  FileText,
  Building2,
  Box,
  CalendarCheck,
  FileCheck,
  ChevronUp,
  ChevronDown,
  ClipboardCheck,
  ScrollText,
  MonitorSmartphone,
  Cctv,
  DatabaseBackup,
  Database,
  CalendarRange,
  Server,
  ServerCog,
  Users,
  Video,
  GitPullRequest,
  MessageSquare,
  Usb,
  KeyRound,
  Layers,
} from "lucide-react";

const smkiNavItems = [
  {
    label: "Ringkasan SMKI",
    title: "SMKI Diskominfo Jawa Barat",
    desc: "Pusat tata kelola, inventarisasi software resmi, kepatuhan lisensi, hardening aset, dan penerbitan dokumen standardisasi keamanan informasi di lingkungan Pemerintah Provinsi Jawa Barat.",
    path: "/smki",
    icon: ShieldCheck,
    exact: true,
  },
  {
    label: "Software Standar",
    title: "Manajemen Daftar Software Standar (FR-017)",
    desc: "Inventarisasi dan verifikasi perangkat lunak resmi organisasi untuk menjamin keamanan informasi, kepatuhan lisensi, dan standarisasi operasional di lingkungan Diskominfo Jawa Barat.",
    path: "/smki/software-standar",
    icon: Laptop,
  },
  {
    label: "Formulir Hardening",
    title: "Formulir Hardening Pengecekan Aset (FR-047)",
    desc: "Pemeriksaan kepatuhan hardening keamanan perangkat teknologi informasi (Laptop/PC/Server) verifikasi auditor, dan ekspor dokumen resmi FR-047.",
    path: "/smki/formulir-hardening",
    icon: ShieldAlert,
  },
  {
    label: "Form Hak Akses Fisik",
    title: "Formulir Hak Akses Fisik (FR-019)",
    desc: "Kelola data pengajuan dan izin hak akses fisik ruangan terbatas sesuai formulir FR-019 SMKI dengan mudah dan terstruktur.",
    path: "/smki/hak-akses-fisik",
    icon: KeyRound,
  },
  {
    label: "Hak Akses TI",
    title: "Formulir Hak Akses TI (FR-018)",
    desc: "Pencatatan, pengajuan, dan verifikasi permohonan hak akses sistem informasi, penetapan level serta jenis akses pengguna sesuai standar keamanan informasi SMKI.",
    path: "/smki/hak-akses-ti",
    icon: Lock,
  },
  {
    label: "Daftar Rekaman",
    title: "Formulir Daftar Rekaman Dokumen SMKI",
    desc: "Kelola pencatatan dan inventarisasi daftar rekaman dokumen SMKI, klasifikasi tingkat keamanan, masa retensi, dan penetapan pemilik arsip secara terpadu.",
    path: "/smki/daftar-rekaman",
    icon: FileText,
  },
  {
    label: "Daftar Penyedia",
    title: "Formulir Daftar Penyedia Barang/Jasa (FR-020)",
    desc: "Inventarisasi dan verifikasi rekanan penyedia barang/jasa TI, ruang lingkup pekerjaan, kontak vendor, serta status berita acara sesuai standar FR-020.",
    path: "/smki/daftar-penyedia",
    icon: Building2,
  },
  {
    label: "Evaluasi Penyedia",
    title: "Formulir Evaluasi Kinerja Penyedia Barang/Jasa (FR-021)",
    desc: "Penilaian kinerja penyedia barang/jasa, perhitungan nilai otomatis, rekomendasi, dan pengesahan digital (TTE) oleh Evaluator dan Atasan.",
    path: "/smki/evaluasi-penyedia",
    icon: ClipboardCheck,
  },
  {
    label: "Daftar Aset TI",
    title: "Daftar Aset Teknologi Informasi",
    desc: "Sistem inventarisasi dan manajemen aset perangkat keras TI, monitoring masa pakai, pemantauan kondisi perangkat, serta ekspor laporan resmi Bidang APTIKA.",
    path: "/daftar-aset-ti",
    icon: Box,
  },
  {
    label: "Daftar Aset Virtualisasi",
    title: "Daftar Aset Virtualisasi (FR-035)",
    desc: "Inventarisasi server fisik dan instance virtualisasi, alamat IP/hostname, spesifikasi, pemilik, klasifikasi keamanan, serta ekspor dokumen FR-035.",
    path: "/smki/formulir-daftar-aset-virtualisasi",
    icon: Server,
  },
  {
    label: "Penghancuran Media",
    title: "Berita Acara Penghancuran Media (FR-014)",
    desc: "Kelola data berita acara penghancuran media penyimpanan sesuai formulir FR014-SMKI, rincian perangkat, metode pemusnahan, serta ekspor dokumen resmi Word (.docx).",
    path: "/smki/berita-acara",
    icon: FileText,
  },
  {
    label: "Rencana Audit",
    title: "Formulir Rencana Audit Internal SMKI (F05-SMKI)",
    desc: "Jadwalkan dan kelola rencana audit internal SMKI, kontrol kepatuhan keamanan informasi, penetapan auditee dan auditor, serta ekspor dokumen resmi PDF.",
    path: "/smki/rencana-audit",
    icon: CalendarCheck,
  },
  {
    label: "Laporan Audit",
    title: "Laporan Audit Internal SMKI (FR-006)",
    desc: "Catat temuan audit internal SMKI, klasifikasi kategori temuan (Major/Minor/OFI), analisis akar penyebab, rekomendasi perbaikan, serta ekspor dokumen resmi Word.",
    path: "/smki/laporan-audit",
    icon: FileCheck,
  },
  {
    label: "Program Audit Tahunan",
    title: "Program Audit Tahunan SMKI",
    desc: "Kelola perencanaan program tahunan, cakupan objek audit, dan jadwal pelaksanaan kegiatan audit internal Sistem Manajemen Keamanan Informasi.",
    path: "/smki/laporan-audit-tahunan",
    icon: CalendarRange,
  },
  {
    label: "Log Perubahan",
    title: "Formulir Log Perubahan TI (FR-032)",
    desc: "Pencatatan pelaksanaan perubahan teknologi informasi, kondisi sebelum dan sesudah perubahan, hasil pengujian sistem, serta tindak lanjut operasional.",
    path: "/smki/log-perubahan",
    icon: FileText,
  },
  {
    label: "Review Hak Akses",
    title: "Formulir Review Hak Akses (FR-034)",
    desc: "Review pengguna yang terdaftar dalam sistem, tingkat hak akses, status akun, dan tindak lanjut hasil pemeriksaan sesuai formulir FR-034.",
    path: "/smki/review-hak-akses",
    icon: ClipboardCheck,
  },
  {
    label: "Evaluasi Kepatuhan",
    title: "Formulir Evaluasi Kepatuhan Regulasi (FR-044)",
    desc: "Catat dan evaluasi tingkat kepatuhan terhadap regulasi, kebijakan keamanan informasi, dan standar teknis yang mendukung layanan utama organisasi.",
    path: "/smki/evaluasi-kepatuhan",
    icon: ClipboardCheck,
  },
  {
    label: "Review Log",
    title: "Daftar Review Log Aktivitas Sistem (FR-040)",
    desc: "Formulir reviu berkala log akses dan aktivitas sistem informasi, analisis anomali keamanan, serta pencatatan tindak lanjut di lingkungan Diskominfo Jawa Barat.",
    path: "/smki/review-log",
    icon: ScrollText,
  },
  {
    label: "Perangkat Pribadi",
    title: "Formulir Penggunaan Perangkat Pribadi / BYOD (FR-045)",
    desc: "Kelola surat pernyataan dan registrasi kepatuhan keamanan penggunaan perangkat pribadi (Bring Your Own Device) di lingkungan Diskominfo Jawa Barat.",
    path: "/smki/perangkat-pribadi",
    icon: MonitorSmartphone,
  },
  {
    label: "Review CCTV",
    title: "Daftar Review Monitoring CCTV (FR-038)",
    desc: "Formulir reviu berkala monitoring dan pemeliharaan perangkat keamanan fisik CCTV, pemeriksaan rekaman, serta tindak lanjut operasional.",
    path: "/smki/reviu-cctv",
    icon: Cctv,
  },
  {
    label: "Evaluasi DRP",
    title: "Evaluasi Pengujian Disaster Recovery Plan (FR-039)",
    desc: "Laporan evaluasi dan pengujian Disaster Recovery Plan (DRP), pencapaian target waktu pemulihan (RTO), kesiapan tim, dan checklist kelangsungan layanan TI.",
    path: "/smki/evaluasi-drp",
    icon: DatabaseBackup,
  },
  {
    label: "Aset Sistem Informasi",
    title: "Daftar Aset Sistem Informasi (FR-036)",
    desc: "Modul pendataan katalog aplikasi, spesifikasi teknis, arsitektur infrastruktur, dan inventarisasi Sistem Elektronik (Aplikasi/Server) sesuai standar FR-036.",
    path: "/smki/aset-sistem-informasi",
    icon: Database,
  },
  {
    label: "Laporan Kerusakan",
    title: "Laporan Kerusakan Fasilitas Data Center (FR-024)",
    desc: "Pantau, tangani, dan validasi rekaman insiden kerusakan perangkat keras serta fasilitas pendukung infrastruktur Data Center Diskominfo Jawa Barat.",
    path: "/smki/laporan-kerusakan",
    icon: ServerCog,
  },
  {
    label: "Pelaporan Insiden",
    title: "Formulir Pelaporan Insiden Keamanan (FR-016)",
    desc: "Kelola pencatatan insiden keamanan informasi, kronologi kejadian, analisis dampak, dan status penanganan insiden secara terstruktur.",
    path: "/smki/pelaporan-insiden",
    icon: ShieldAlert,
  },
  {
    label: "Screening Karyawan",
    title: "Screening Karyawan Outsourcing (FR-012)",
    desc: "Kelola berita acara verifikasi administrasi keamanan tenaga alih daya, checklist kepatuhan NDA & latar belakang, serta cetak dokumen resmi FR-012.",
    path: "/smki/screening-karyawan",
    icon: Users,
  },
  {
    label: "Pemeriksaan CCTV",
    title: "Formulir Pemeriksaan CCTV (FR-037)",
    desc: "Pemeriksaan berkala perangkat & rekaman CCTV ruang server, checklist kondisi fisik, dan ekspor formulir FR-037.",
    path: "/smki/pemeriksaan-cctv",
    icon: Video,
  },
  {
    label: "Daftar Aset SDM",
    title: "Daftar Aset Sumber Daya Manusia",
    desc: "Inventarisasi aset SDM SMKI, klasifikasi peran & tanggung jawab, riwayat pelatihan, serta ekspor dokumen resmi.",
    path: "/smki/daftar-aset-sdm",
    icon: Users,
  },
  {
    label: "Perubahan IT",
    title: "Formulir Perubahan IT SMKI (FR-031)",
    desc: "Pengajuan Request for Change (RFC), analisis dampak risiko, persetujuan CAB, dan dokumentasi perubahan IT sesuai SMKI.",
    path: "/smki/perubahan-it",
    icon: GitPullRequest,
  },
  {
    label: "Komunikasi SMKI",
    title: "Formulir Komunikasi SMKI (FR-010)",
    desc: "Pencatatan dan pemantauan agenda komunikasi internal dan eksternal SMKI: pesan kunci, media rilis, target audiens, dan evaluasi hasil.",
    path: "/smki/komunikasi",
    icon: MessageSquare,
  },
  {
    label: "Tindakan Perbaikan",
    title: "Tindakan Perbaikan & Pencegahan (FR-009)",
    desc: "Pencatatan temuan ketidaksesuaian, analisis akar masalah (root cause), serta monitoring rencana tindakan korektif & preventif format FR-009.",
    path: "/smki/tindakan-perbaikan",
    icon: ClipboardCheck,
  },
  {
    label: "Removable Media",
    title: "Daftar Removable Media (FR-025)",
    desc: "Inventarisasi media penyimpanan lepas pasang (Flashdisk, HDD Eksternal), hak akses otorisasi, penanggung jawab, dan formulir FR-025.",
    path: "/smki/removable-media",
    icon: Usb,
  },
  {
    label: "Capacity Planning",
    title: "Pemantauan Kapasitas Infrastruktur (FR-026)",
    desc: "Pantau kapasitas Server dan Network, catat log bulanan Current/Projection, serta ekspor laporan tahunan dalam format PDF atau Excel.",
    path: "/smki/capacity-planning",
    icon: ServerCog,
  },
  {
    label: "Notulen Management Review",
    title: "Notulen Management Review (FR-011)",
    desc: "Dokumentasi rapat tinjauan manajemen SMKI, pembahasan klausul ISO 27001 Clause 9.3, keputusan tindak lanjut, dan cetak berita acara.",
    path: "/smki/notulen",
    icon: FileCheck,
  },
  {
    label: "Aset Informasi",
    title: "Formulir Aset Informasi (FR-028)",
    desc: "Pendataan formulir resmi FR-028 aset informasi unit kerja, aset intangible, dan evaluasi matriks risiko CIA (Kerahasiaan, Integritas, Ketersediaan).",
    path: "/smki/aset-informasi",
    icon: Layers,
  },
  {
    label: "Matriks Kompetensi",
    title: "Matriks Kompetensi SMKI (FR-031)",
    desc: "Kelola standar kompetensi peran (Kordinator/Team Teknis), kompetensi pegawai dari Aset SDM, gap analisis otomatis, dan rencana training.",
    path: "/smki/matrix-competency",
    icon: ClipboardCheck,
  },
];

export default function SmkiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "";
  const activeItem = getActiveSmkiItem(pathname);
  const isMainOverview = pathname === "/smki";
  const isPrintPage = pathname.includes("/print/");

  return (
    <MainLayout
      title={activeItem.title}
      subtitle={activeItem.desc}
      hideSidebar={true}
    >
      {/* Scoped style agar semua sub-fitur SMKI menggunakan Hero Banner Violet yang seragam */}
      <style>{`
        .smki-subpage-content div.rounded-2xl[class*="from-[#064e3b]"]:not(.fixed *),
        .smki-subpage-content div.rounded-2xl[class*="from-[#065f46]"]:not(.fixed *),
        .smki-subpage-content div.rounded-2xl.p-6[class*="bg-[#059669]"]:not(.fixed *),
        .smki-subpage-content header.rounded-2xl[class*="from-emerald-"]:not(.fixed *),
        .smki-subpage-content div.rounded-2xl[class*="from-emerald-"]:not(.fixed *) {
          display: none !important;
        }
        .smki-subpage-content > div[class*="bg-[#f8fafc]"] {
          padding: 0 !important;
          background: transparent !important;
          min-height: auto !important;
        }
        .smki-subpage-content > div.max-w-7xl,
        .smki-subpage-content > div > div.max-w-7xl {
          max-width: none !important;
          padding-left: 0 !important;
          padding-right: 0 !important;
        }
      `}</style>

      <div className="flex flex-col lg:flex-row gap-5 items-start font-sans">
        <SmkiSidebar pathname={pathname} />

        <div className="flex-1 min-w-0 w-full flex flex-col gap-5">
          {!isMainOverview && !isPrintPage && (
            <SmkiHeroBanner
              title={activeItem.title}
              desc={activeItem.desc}
              icon={activeItem.icon}
            />
          )}

          <div className={isMainOverview ? "" : "smki-subpage-content"}>
            {children}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
