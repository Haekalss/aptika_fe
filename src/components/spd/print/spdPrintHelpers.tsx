"use client";

import React from "react";
import TteSpecimen from "@/components/smki/TteSpecimen";

export function TteSlot({
  nip,
  nama,
  width = 260,
}: {
  nip?: string | null;
  nama?: string | null;
  width?: number;
}) {
  return (
    <div
      style={{
        height: Math.round((width * 348) / 861),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <TteSpecimen nip={nip} nama={nama} width={width} />
    </div>
  );
}

export const formatDateIndonesian = (dateStr: string) => {
  if (!dateStr) return "";
  try {
    const months = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];
    const cleanDateStr = dateStr.includes("T") ? dateStr.split("T")[0] : dateStr;
    const date = new Date(cleanDateStr);
    if (isNaN(date.getTime())) return dateStr;
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  } catch {
    return dateStr;
  }
};

export const calculateDurasi = (tglMulai: string, tglSelesai: string): number => {
  if (!tglMulai || !tglSelesai) return 1;
  try {
    const start = new Date(tglMulai.includes("T") ? tglMulai.split("T")[0] : tglMulai);
    const end = new Date(tglSelesai.includes("T") ? tglSelesai.split("T")[0] : tglSelesai);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 1;
    const diffDays = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return diffDays > 0 ? diffDays : 1;
  } catch {
    return 1;
  }
};

export function isKabidParticipant(p: any): boolean {
  return (
    p.role === "kabid" ||
    /kepala\s+bidang/i.test(p.jabatan || "") ||
    /kabid/i.test(p.jabatan || "")
  );
}

export function extractSpdParticipants(data: any): any[] {
  const rawPesertaList: any[] = Array.isArray(data?.raw?.peserta) ? data.raw.peserta : [];
  if (rawPesertaList.length > 0) {
    return rawPesertaList.map((p: any) => ({
      nama: p?.pegawai?.nama || "",
      nip: p?.pegawai?.nip || "",
      pangkat: p?.pegawai?.pangkat || "",
      jabatan: p?.pegawai?.jabatan || "",
      role: p?.pegawai?.role || "staff",
      nomorSpd: p?.nomor_spd || "",
      tglLahir: p?.pegawai?.tanggal_lahir || "",
      keterangan: p?.pegawai?.nip || "",
    }));
  }
  if (data?.participants && data.participants.length > 0) {
    return data.participants;
  }
  return [
    {
      nama: data?.nama,
      nip: data?.nip,
      pangkat: data?.pangkat,
      jabatan: data?.jabatan,
      role: data?.role || "staff",
      nomorSpd: data?.noSpd || "",
    },
    ...(data?.pengikut || []).map((p: any) => ({
      ...p,
      role: p.role || "staff",
      nomorSpd: p.nomorSpd || "",
    })),
  ];
}
