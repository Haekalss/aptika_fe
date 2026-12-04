import {
  DEFAULT_NOMOR_DOKUMEN,
  JENIS_OPTIONS,
  RISIKO_OPTIONS,
  formatRentangJam,
  formatRupiah,
  formatTanggal,
  muatSpesimen,
  type PerubahanIt,
} from "@/services/smki/perubahanIt";
import {
  COLS,
  SYMBOL_FONT,
  TOTAL,
  box,
  createDocxBuilders,
  loadLogoBytes,
  today,
  val,
} from "./perubahanItDocxHelpers";

export interface PerubahanItDocxOptions {
  /** Nama berkas tanpa ekstensi. */
  filename?: string;
}

/**
 * Membuat dokumen Word (.docx) Formulir Permintaan Perubahan TI (FR-015).
 * Tata letak mengikuti template resmi: kop (logo + nomor dokumen), bilah biru tua,
 * tabel 3 kolom, dan blok tanda tangan 2x2. Satu formulir per bagian (halaman).
 */
export async function buildPerubahanItDocx(items: PerubahanIt[]) {
  const docx = await import("docx");
  const { BorderStyle, Document, Paragraph, Table, TableCell, TableLayoutType, TableRow, WidthType, HeightRule } = docx;

  const logoBytes = await loadLogoBytes();
  const spesimen = await muatSpesimen(
    items.flatMap((i) => [i.created_by, i.diterima_oleh_id, i.disetujui_oleh_id, i.dilaksanakan_oleh_id])
  );
  const ttdDari = (id?: number | null) => (id ? spesimen.get(id) ?? null : null);
  const { none, run, paras, row, bar, sigCell, sigRow, buildHeader } = createDocxBuilders(docx, logoBytes);

  const sections = items.map((item) => {
    const jenisLine = new Paragraph({
      spacing: { after: 0, line: 240 },
      children: JENIS_OPTIONS.flatMap((o, i) => [
        run(box(item.jenis_perubahan === o.value), { font: SYMBOL_FONT }),
        run(` ${o.label}${i < JENIS_OPTIONS.length - 1 ? "  " : ""}`),
      ]),
    });

    const rk = (v: string) => RISIKO_OPTIONS.find((o) => o.value === v)!;
    const rkRun = (v: string, gap = "") => [
      run(box(item.tingkat_risiko === v), { font: SYMBOL_FONT }),
      run(` ${rk(v).label}${gap}`),
    ];
    const risikoCell = [
      new Paragraph({ spacing: { after: 240, line: 240 }, children: [run("Kriteria:", { bold: true })] }),
      new Paragraph({
        spacing: { after: 0, line: 240 },
        children: [...rkRun("malapetaka", "      "), ...rkRun("sangat_berat", "   "), ...rkRun("berat")],
      }),
      new Paragraph({
        spacing: { after: 0, line: 240 },
        children: [...rkRun("agak_berat", "      "), ...rkRun("tidak_berat")],
      }),
      new Paragraph({ spacing: { after: 0, line: 240 }, children: [] }),
      new Paragraph({ spacing: { after: 120, line: 240 }, children: [run("Keterangan:", { bold: true })] }),
      ...paras(val(item.keterangan_risiko)),
      new Paragraph({ spacing: { after: 0, line: 240 }, children: [] }),
    ];

    const lampiran = item.lampiran.length ? item.lampiran.map((l, i) => `${i + 1}. ${l.nama_asli}`).join("\n") : "";
    const jam = formatRentangJam(item.jam_mulai, item.jam_selesai);
    const waktu = item.tanggal_perubahan ? `${formatTanggal(item.tanggal_perubahan)}${jam ? `, ${jam}` : ""}` : "";
    const biaya = item.estimasi_biaya != null ? formatRupiah(item.estimasi_biaya) : "";

    const table = new Table({
      width: { size: TOTAL, type: WidthType.DXA },
      indent: { size: 5, type: WidthType.DXA },
      columnWidths: COLS,
      layout: TableLayoutType.FIXED,
      rows: [
        new TableRow({
          cantSplit: true,
          height: { value: 445, rule: HeightRule.ATLEAST },
          children: [
            new TableCell({
              width: { size: TOTAL, type: WidthType.DXA },
              columnSpan: 3,
              borders: { top: none, left: none, right: none, bottom: { style: BorderStyle.SINGLE, size: 4, space: 0, color: "auto" } },
              children: [
                new Paragraph({ spacing: { after: 0, line: 240 }, children: [] }),
                new Paragraph({
                  spacing: { after: 0, line: 240 },
                  children: [run("No. RFC ", { bold: true }), run(item.no_rfc ? `: ${item.no_rfc}` : "")],
                }),
              ],
            }),
          ],
        }),
        bar("Informasi Pemohon"),
        row("Pemohon", val(item.pemohon)),
        row("Unit Kerja", val(item.unit_kerja)),
        row("Perangkat Daerah", val(item.perangkat_daerah)),
        row(
          [
            new Paragraph({
              spacing: { after: 0, line: 240 },
              children: [run("Nomor Surat/", { bold: true }), run("Contact Person", { bold: true, italics: true })],
            }),
          ],
          val(item.nomor_surat_kontak)
        ),
        bar("Informasi Data"),
        row("Jenis Perubahan", [jenisLine]),
        row("Perubahan yang diharapkan", val(item.perubahan_diharapkan)),
        row("Latar belakang perubahan", val(item.latar_belakang)),
        row("Rincian atas perubahan yang diajukan", val(item.rincian_perubahan)),
        row("Risiko terkait bila perubahan tidak dilakukan", risikoCell, 2500),
        row("Solusi yang diharapkan", val(item.solusi_diharapkan)),
        row("Risiko Perubahan", val(item.risiko_perubahan), 900),
        row("Alternatif Perubahan", val(item.alternatif_perubahan), 900),
        row("Biaya Perubahan", biaya, 900),
        row("Waktu Perubahan", waktu, 900),
        row("Lampiran", lampiran, 900),
        sigRow(
          sigCell(COLS[0] + COLS[1], 2, item.tanggal_diajukan, "Dibuat Oleh:", "Pemohon,", item.pemohon, ttdDari(item.created_by)),
          sigCell(COLS[2], undefined, item.diterima_pada, "Diterima Oleh:", "Koordinator Agen,", item.diterima_oleh_nama, ttdDari(item.diterima_oleh_id))
        ),
        sigRow(
          sigCell(COLS[0] + COLS[1], 2, item.disetujui_pada, "Disetujui Oleh:", "Penanggung Jawab Perangkat,", item.disetujui_oleh_nama, ttdDari(item.disetujui_oleh_id)),
          sigCell(
            COLS[2],
            undefined,
            item.tanggal_pelaksanaan ?? item.dilaksanakan_pada,
            "Dilaksanakan Oleh:",
            "Agen,",
            item.dilaksanakan_oleh_nama,
            ttdDari(item.dilaksanakan_oleh_id)
          )
        ),
      ],
    });

    return {
      headers: { default: buildHeader(val(item.nomor_dokumen) || DEFAULT_NOMOR_DOKUMEN) },
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1134, right: 1440, bottom: 284, left: 709, header: 708, footer: 708 },
        },
      },
      children: [table, new Paragraph({ children: [] })],
    };
  });

  return new Document({
    creator: "Aptika Tools",
    title: "Formulir Permintaan Perubahan TI (FR-015)",
    styles: {
      default: {
        document: {
          run: { font: "Arial", size: 24 },
          paragraph: { spacing: { after: 160, line: 259 } },
        },
      },
    },
    sections,
  });
}

/** Mengunduh formulir sebagai .docx. Mengembalikan jumlah formulir yang diekspor. */
export async function exportPerubahanItDocx(items: PerubahanIt[], options: PerubahanItDocxOptions = {}): Promise<number> {
  if (items.length === 0) throw new Error("Tidak ada data perubahan TI yang cocok untuk diekspor.");

  const { Packer } = await import("docx");
  const blob = await Packer.toBlob(await buildPerubahanItDocx(items));

  const name =
    options.filename ?? (items.length === 1 ? items[0].no_rfc.replace(/[^\w-]+/g, "_") : `Perubahan_IT_${today()}`);

  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);

  return items.length;
}
