"use client";

import React from "react";
import { TteSlot, formatDateIndonesian } from "./spdPrintHelpers";

function SpKopSurat() {
  return (
    <div className="kop-surat-inner-sp">
      <div className="kop-surat-sp">
        <img
          src="/logo-jabar.png"
          alt="Logo Jabar"
          className="kop-logo-sp"
          onError={(e) => {
            const t = e.target as HTMLImageElement;
            if (!t.dataset.fallback) {
              t.dataset.fallback = "1";
              t.src = "https://upload.wikimedia.org/wikipedia/commons/0/07/West_Java_coa.png";
            }
          }}
        />
        <div className="kop-teks-sp">
          <div style={{ fontSize: "16px", fontWeight: "normal" }}>
            PEMERINTAH DAERAH PROVINSI JAWA BARAT
          </div>
          <div style={{ fontSize: "20px", fontWeight: "bold" }}>
            DINAS KOMUNIKASI DAN INFORMATIKA
          </div>
          <div style={{ fontSize: "12px" }}>
            Jalan Tamansari No. 55 Telp. (022) 2502898 Faksimili (022) 2511505
          </div>
          <div style={{ fontSize: "12px" }}>
            website : https://diskominfo.jabarprov.go.id email : diskominfo@jabarprov.go.id
          </div>
          <div style={{ fontSize: "12px" }}>Bandung 40132</div>
        </div>
      </div>
    </div>
  );
}

function SpDocumentSheet({
  data,
  pesertaArr,
  nomorSp,
  signerLabel,
  signerTitle,
  signerName,
  signerNip,
}: {
  data: any;
  pesertaArr: any[];
  nomorSp: string;
  signerLabel: string;
  signerTitle: string;
  signerName: string;
  signerNip: string;
}) {
  return (
    <div className="print-container-sp">
      <SpKopSurat />
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <div style={{ fontSize: "16px", fontWeight: "bold", letterSpacing: "1.5px" }}>
          SURAT PERINTAH
        </div>
        <div style={{ fontSize: "13px" }}>Nomor : {nomorSp}</div>
      </div>
      <table className="surat-table">
        <tbody>
          <tr>
            <td className="col-label">Dasar</td>
            <td className="col-colon">:</td>
            <td>
              <ol style={{ margin: 0, paddingLeft: "20px" }}>
                <li style={{ paddingBottom: "4px" }}>
                  Peraturan Daerah Provinsi Jawa Barat Nomor 10 Tahun 2022 tanggal 15 Desember 2022 Tentang Anggaran Pendapatan dan Belanja Daerah Tahun Anggaran 2023
                </li>
                <li>
                  Peraturan Gubernur Jawa Barat Nomor 118 Tahun 2022 tanggal 16 Desember Tahun 2022 tentang Penjabaran Anggaran Pendapatan dan Belanja Daerah Tahun Anggaran 2023.
                </li>
              </ol>
            </td>
          </tr>
          <tr>
            <td
              colSpan={3}
              style={{
                textAlign: "center",
                fontWeight: "bold",
                padding: "15px 0",
                letterSpacing: "2px",
              }}
            >
              MEMERINTAHKAN
            </td>
          </tr>
          <tr>
            <td className="col-label">Kepada</td>
            <td className="col-colon">:</td>
            <td>
              <ol style={{ margin: 0, paddingLeft: "20px", listStyleType: "decimal" }}>
                {pesertaArr.map((p, idx) => (
                  <li key={idx} style={{ paddingBottom: "10px" }}>
                    <table className="person-table">
                      <tbody>
                        <tr>
                          <td style={{ width: "90px" }}>Nama</td>
                          <td>
                            : <strong>{p.nama}</strong>
                          </td>
                        </tr>
                        <tr>
                          <td>NIP</td>
                          <td>: {p.nip || "-"}</td>
                        </tr>
                        <tr>
                          <td>Pangkat</td>
                          <td>: {p.pangkat || "-"}</td>
                        </tr>
                        <tr>
                          <td>Jabatan</td>
                          <td>: {p.jabatan || "-"}</td>
                        </tr>
                      </tbody>
                    </table>
                  </li>
                ))}
              </ol>
            </td>
          </tr>
          <tr>
            <td className="col-label">Untuk</td>
            <td className="col-colon">:</td>
            <td>
              <ol style={{ margin: 0, paddingLeft: "20px", listStyleType: "decimal" }}>
                <li style={{ paddingBottom: "8px" }}>
                  Melaksanakan perjalanan dinas
                  <br />
                  <table className="person-table" style={{ marginTop: "4px" }}>
                    <tbody>
                      <tr>
                        <td style={{ width: "120px" }}>Pada tanggal</td>
                        <td>: {formatDateIndonesian(data?.tglMulai) || "-"}</td>
                      </tr>
                      <tr>
                        <td>Dalam rangka</td>
                        <td>: {data?.maksud || "-"}</td>
                      </tr>
                      <tr>
                        <td></td>
                        <td>&nbsp;&nbsp;ke {data?.tempatTujuan || "-"}</td>
                      </tr>
                    </tbody>
                  </table>
                </li>
                <li style={{ paddingBottom: "8px" }}>
                  Pembiayaan dibebankan pada DPA-SKPD Dinas Komunikasi dan Informatika Provinsi Jawa Barat Tahun Anggaran 2026 pada :
                  <br />
                  <table className="person-table" style={{ marginTop: "4px" }}>
                    <tbody>
                      <tr>
                        <td style={{ width: "120px" }}>Kegiatan</td>
                        <td>: {data?.kegiatan || "-"}</td>
                      </tr>
                      <tr>
                        <td>Sub Kegiatan</td>
                        <td>: {data?.subKegiatan || "-"}</td>
                      </tr>
                      <tr>
                        <td>Kode Rekening</td>
                        <td>: {data?.kodeRekening || "-"}</td>
                      </tr>
                    </tbody>
                  </table>
                </li>
                <li>
                  Melaksanakan tugas ini dengan sebaik-baiknya dengan penuh rasa tanggung jawab serta memberikan laporan kegiatan sesuai dengan ketentuan yang berlaku.
                </li>
              </ol>
            </td>
          </tr>
        </tbody>
      </table>
      <div
        className="signature-section"
        style={{ display: "flex", justifyContent: "flex-end", marginTop: "30px" }}
      >
        <div style={{ width: "350px", textAlign: "left" }}>
          <table style={{ border: "none", width: "100%" }}>
            <tbody>
              <tr>
                <td style={{ width: "110px" }}>Ditetapkan di</td>
                <td>: Bandung</td>
              </tr>
              <tr>
                <td>Pada Tanggal</td>
                <td>
                  : {formatDateIndonesian(data?.tanggalSpd || data?.tglMulai) || "2 Juli 2026"}
                </td>
              </tr>
            </tbody>
          </table>
          <div style={{ marginTop: "15px", textAlign: "center" }}>
            <div>{signerLabel}</div>
            <TteSlot nip={signerNip} nama={signerName} width={260} />
            <div style={{ fontWeight: "bold", textDecoration: "underline" }}>{signerName}</div>
            <div style={{ fontSize: "12px" }}>{signerTitle}</div>
            <div>NIP. {signerNip}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SpDocumentView({
  data,
  allPeserta,
  kabidList,
  staffList,
  hasKabid,
}: {
  data: any;
  allPeserta: any[];
  kabidList: any[];
  staffList: any[];
  hasKabid: boolean;
}) {
  const secretaryName =
    data?.raw?.secretary_name || "AGI AGUNG GALUH PURWA, S.STP., M.Sc., MPA.";
  const secretaryNip = data?.raw?.secretary_nip || "197507221999031004";
  const secretaryLabel =
    "a.n KEPALA DINAS KOMUNIKASI DAN INFORMATIKA\nPROVINSI JAWA BARAT\nSEKRETARIS,";
  const secretaryTitle = "SEKRETARIS DINAS KOMUNIKASI DAN INFORMATIKA\nPROVINSI JAWA BARAT";

  if (hasKabid) {
    const baseNoSp = data?.noSpd || "SP/APTIKA/2026";
    const kabidPerson = kabidList[0];

    return (
      <>
        <SpDocumentSheet
          data={data}
          pesertaArr={kabidList}
          nomorSp={`${baseNoSp}/KBD`}
          signerLabel={secretaryLabel}
          signerTitle={secretaryTitle}
          signerName={secretaryName}
          signerNip={secretaryNip}
        />
        <div className="page-break"></div>
        {staffList.length > 0 && (
          <SpDocumentSheet
            data={data}
            pesertaArr={staffList}
            nomorSp={`${baseNoSp}/STF`}
            signerLabel="KEPALA BIDANG APLIKASI DAN INFORMATIKA,"
            signerTitle=""
            signerName={
              kabidPerson?.nama || data?.raw?.orderer_name || "Dr. Ir. G.P. Ginanjar, M.T."
            }
            signerNip={kabidPerson?.nip || data?.raw?.orderer_nip || "197412081999031002"}
          />
        )}
      </>
    );
  }

  return (
    <SpDocumentSheet
      data={data}
      pesertaArr={allPeserta}
      nomorSp={data?.noSpd || "SP/APTIKA/2026"}
      signerLabel={secretaryLabel}
      signerTitle={secretaryTitle}
      signerName={secretaryName}
      signerNip={secretaryNip}
    />
  );
}
