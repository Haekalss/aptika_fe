"use client";

import React from "react";

interface KomunikasiItem {
  id: number;
  judul: string;
  klasifikasi: string;
  pengirim: string;
  penerima: string;
  frekuensi: string;
  metode: string;
}

interface KomunikasiPreviewTableProps {
  title: string;
  items: KomunikasiItem[];
  emptyKeyPrefix: string;
}

export function KomunikasiPreviewTable({ title, items, emptyKeyPrefix }: KomunikasiPreviewTableProps) {
  const emptyCount = Math.max(0, 5 - items.length);

  return (
    <div className="mb-8">
      <h3 className="text-[12px] font-bold uppercase tracking-wider text-slate-900 mb-2">{title}</h3>
      <div className="border border-slate-900">
        <table className="w-full text-[11px] border-collapse">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-900 text-slate-900">
              <th className="py-2 px-2.5 text-center font-bold border-r border-slate-900 w-10">No</th>
              <th className="py-2 px-3 text-left font-bold border-r border-slate-900">Judul Informasi</th>
              <th className="py-2 px-3 text-left font-bold border-r border-slate-900 w-28">Klasifikasi</th>
              <th className="py-2 px-3 text-left font-bold border-r border-slate-900">Pengirim</th>
              <th className="py-2 px-3 text-left font-bold border-r border-slate-900">Penerima</th>
              <th className="py-2 px-3 text-left font-bold border-r border-slate-900 w-24">Frekuensi</th>
              <th className="py-2 px-3 text-left font-bold">Metode</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={item.id} className="border-b border-slate-900">
                <td className="py-2 px-2.5 text-center font-medium border-r border-slate-900">{idx + 1}</td>
                <td className="py-2 px-3 font-semibold border-r border-slate-900">{item.judul}</td>
                <td className="py-2 px-3 border-r border-slate-900">{item.klasifikasi}</td>
                <td className="py-2 px-3 border-r border-slate-900">{item.pengirim}</td>
                <td className="py-2 px-3 border-r border-slate-900">{item.penerima}</td>
                <td className="py-2 px-3 border-r border-slate-900">{item.frekuensi}</td>
                <td className="py-2 px-3">{item.metode}</td>
              </tr>
            ))}
            {Array.from({ length: emptyCount }).map((_, i) => (
              <tr key={`${emptyKeyPrefix}-${i}`} className="border-b border-slate-900 h-7">
                <td className="py-1 px-2.5 text-center font-medium border-r border-slate-900 text-slate-400">
                  {items.length + i + 1}
                </td>
                <td className="border-r border-slate-900"></td>
                <td className="border-r border-slate-900"></td>
                <td className="border-r border-slate-900"></td>
                <td className="border-r border-slate-900"></td>
                <td className="border-r border-slate-900"></td>
                <td></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
