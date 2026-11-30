"use client";

import React from "react";
import { TteSlot, formatDateIndonesian, calculateDurasi } from "./spdPrintHelpers";

function SpdFrontSection({
  data,
  mainPerson,
  followers,
  nomorSpd,
  ppkLabel,
  ppkName,
  ppkNip,
  isLandscape,
}: {
  data: any;
  mainPerson: any;
  followers: any[];
  nomorSpd: string;
  ppkLabel: string;
  ppkName: string;
  ppkNip: string;
  isLandscape: boolean;
}) {
  return (
    <div
      style={{
        flex: isLandscape ? "1 1 50%" : "1 1 100%",
        borderRight: isLandscape ? "1px dashed #cbd5e1" : "none",
        paddingRight: isLandscape ? "15px" : "0",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div className="kop-surat-spd">
        <img
          src="/logo-jabar.png"
          alt="Logo Jabar"
          style={{ width: "60px", height: "auto", marginRight: "10px" }}
          onError={(e) => {
            const t = e.target as HTMLImageElement;
            if (!t.dataset.fallback) {
              t.dataset.fallback = "1";
              t.src = "https://upload.wikimedia.org/wikipedia/commons/0/07/West_Java_coa.png";
            }
          }}
        />
        <div className="kop-teks-spd">
          <div style={{ fontSize: "14px", fontWeight: "bold" }}>
            PEMERINTAH PROVINSI JAWA BARAT
          </div>
          <div style={{ fontSize: "16px", fontWeight: "bold", letterSpacing: "0.5px" }}>
            DINAS KOMUNIKASI DAN INFORMATIKA
          </div>
          <div style={{ fontSize: "10px", fontStyle: "italic" }}>
            Jalan Taman Sari No. 55 Telepon (022) 2502898 Fax (022) 2511605
          </div>
          <div style={{ fontSize: "10px", fontWeight: "bold" }}>BANDUNG - 40132</div>
        </div>
      </div>

      <div style={{ textAlign: "center", marginBottom: "10px" }}>
        <div style={{ fontSize: "13px", fontWeight: "bold", textDecoration: "underline" }}>
          SURAT PERJALANAN DINAS (SPD)
        </div>
        <div style={{ fontSize: "11px" }}>Nomor: {nomorSpd}</div>
      </div>

      <table className="table-spd" style={{ fontSize: "11px", marginTop: "10px" }}>
        <tbody>
          <tr>
            <td style={{ width: "4%", textAlign: "center" }}>1.</td>
            <td style={{ width: "41%" }}>Pejabat Pembuat Komitmen</td>
            <td style={{ width: "55%" }}>{ppkLabel}</td>
          </tr>
          <tr>
            <td style={{ textAlign: "center" }}>2.</td>
            <td>Nama / NIP Pegawai yang diperintah</td>
            <td>
              <strong>{mainPerson?.nama}</strong>
              <br />
              NIP. {mainPerson?.nip}
            </td>
          </tr>
          <tr>
            <td style={{ textAlign: "center" }}>3.</td>
            <td>
              a. Pangkat dan Golongan
              <br />
              b. Jabatan / Instansi
              <br />
              c. Tingkat Biaya Perjalanan Dinas
            </td>
            <td>
              a. {mainPerson?.pangkat || "-"}
              <br />
              b. {mainPerson?.jabatan || "-"}
              <br />
              c. {data?.tingkatBiaya || "Tingkat C"}
            </td>
          </tr>
          <tr>
            <td style={{ textAlign: "center" }}>4.</td>
            <td>Maksud Perjalanan Dinas</td>
            <td>{data?.maksud}</td>
          </tr>
          <tr>
            <td style={{ textAlign: "center" }}>5.</td>
            <td>Alat angkutan yang dipergunakan</td>
            <td>{data?.angkutan || "Kendaraan Dinas"}</td>
          </tr>
          <tr>
            <td style={{ textAlign: "center" }}>6.</td>
            <td>
              a. Tempat berangkat
              <br />
              b. Tempat tujuan
            </td>
            <td>
              a. {data?.tempatBerangkat || "Bandung"}
              <br />
              b. {data?.tempatTujuan}
            </td>
          </tr>
          <tr>
            <td style={{ textAlign: "center" }}>7.</td>
            <td>
              a. Lamanya perjalanan dinas
              <br />
              b. Tanggal berangkat
              <br />
              c. Tanggal harus kembali/tiba
            </td>
            <td>
              a. {calculateDurasi(data?.tglMulai, data?.tglSelesai)} Hari
              <br />
              b. {formatDateIndonesian(data?.tglMulai)}
              <br />
              c. {formatDateIndonesian(data?.tglSelesai)}
            </td>
          </tr>
          <tr>
            <td style={{ textAlign: "center" }}>8.</td>
            <td>Pengikut: Nama / Tanggal Lahir / Keterangan</td>
            <td>
              {followers && followers.length > 0 ? (
                <ol style={{ margin: 0, paddingLeft: "15px" }}>
                  {followers.map((p: any, i: number) => (
                    <li key={i}>
                      {p.nama} (Lahir: {p.tglLahir || "-"}) - {p.keterangan || "-"}
                    </li>
                  ))}
                </ol>
              ) : (
                "-"
              )}
            </td>
          </tr>
          <tr>
            <td style={{ textAlign: "center" }}>9.</td>
            <td>
              Pembebanan Anggaran
              <br />
              a. Instansi
              <br />
              b. Mata Anggaran / Akun
            </td>
            <td>
              <br />
              a. Dinas Komunikasi dan Informatika Jabar
              <br />
              b. APBD Provinsi Jawa Barat TA 2026
            </td>
          </tr>
          <tr>
            <td style={{ textAlign: "center" }}>10.</td>
            <td>Keterangan lain-lain</td>
            <td>Surat tugas terlampir</td>
          </tr>
        </tbody>
      </table>

      <div
        className="signature-section"
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: "8px",
          fontSize: "11px",
        }}
      >
        <div></div>
        <div style={{ width: "200px" }}>
          <div>Dikeluarkan di: Bandung</div>
          <div>
            Pada tanggal:{" "}
            {formatDateIndonesian(data?.tanggalSpd || data?.tglMulai) || "2 Juli 2026"}
          </div>
          <div style={{ borderBottom: "1px solid black", margin: "4px 0" }}></div>
          <div style={{ fontWeight: "bold" }}>
            {ppkLabel.includes("Sekretaris") ? "Sekretaris," : "Kepala Bidang APTIKA,"}
          </div>
          <TteSlot nip={ppkNip} nama={ppkName} width={180} />
          <div style={{ fontWeight: "bold", textDecoration: "underline" }}>{ppkName}</div>
          <div>NIP. {ppkNip}</div>
        </div>
      </div>
    </div>
  );
}

function SpdVisumSection({
  data,
  ppkName,
  ppkNip,
  isLandscape,
}: {
  data: any;
  ppkName: string;
  ppkNip: string;
  isLandscape: boolean;
}) {
  return (
    <div
      className="visum-section"
      style={{
        flex: isLandscape ? "1 1 50%" : "1 1 100%",
        paddingLeft: isLandscape ? "5px" : "0",
        marginTop: !isLandscape ? "30px" : "0",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <table
        className="table-visum"
        style={{ marginTop: "0", fontSize: "11px", borderCollapse: "collapse", width: "100%" }}
      >
        <tbody>
          <tr>
            <td style={{ padding: "5px", height: "50px", width: "50%", border: "1px solid black" }}>
              <strong>I.</strong>
            </td>
            <td style={{ padding: "5px", height: "50px", width: "50%", border: "1px solid black" }}>
              Berangkat dari : (Tempat Kedudukan) Bandung
              <br />
              Ke : {data?.tempatTujuan}
              <br />
              Pada Tanggal : {formatDateIndonesian(data?.tglMulai)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: "5px", height: "55px", border: "1px solid black", verticalAlign: "top" }}>
              <strong>II. Tiba di:</strong> {data?.tempatTujuan}
              <br />
              <strong>Pada tanggal:</strong> {formatDateIndonesian(data?.tglMulai)}
              <br />
              <strong>Kepala:</strong>
              <div style={{ height: "15px" }}></div>
              <div style={{ borderTop: "1px solid black", width: "70%" }}></div>
            </td>
            <td style={{ padding: "5px", height: "55px", border: "1px solid black", verticalAlign: "top" }}>
              <strong>Berangkat dari:</strong> {data?.tempatTujuan}
              <br />
              <strong>Ke:</strong> Bandung
              <br />
              <strong>Pada tanggal:</strong> {formatDateIndonesian(data?.tglSelesai)}
              <br />
              <strong>Kepala:</strong>
              <div style={{ height: "8px" }}></div>
              <div style={{ borderTop: "1px solid black", width: "70%" }}></div>
            </td>
          </tr>
          {["III", "IV"].map((roman) => (
            <tr key={roman}>
              <td style={{ padding: "5px", height: "55px", border: "1px solid black", verticalAlign: "top" }}>
                <strong>{roman}. Tiba di:</strong>
                <br />
                <strong>Pada tanggal:</strong>
                <br />
                <strong>Kepala:</strong>
                <div style={{ height: "15px" }}></div>
                <div style={{ borderTop: "1px solid black", width: "70%" }}></div>
              </td>
              <td style={{ padding: "5px", height: "55px", border: "1px solid black", verticalAlign: "top" }}>
                <strong>Berangkat dari:</strong>
                <br />
                <strong>Ke:</strong>
                <br />
                <strong>Pada tanggal:</strong>
                <br />
                <strong>Kepala:</strong>
                <div style={{ height: "8px" }}></div>
                <div style={{ borderTop: "1px solid black", width: "70%" }}></div>
              </td>
            </tr>
          ))}
          <tr>
            <td colSpan={2} style={{ padding: "8px", border: "1px solid black", verticalAlign: "top" }}>
              <strong>V. Tiba Kembali:</strong> Bandung
              <br />
              <strong>Pada Tanggal:</strong> {formatDateIndonesian(data?.tglSelesai)}
              <br />
              <div style={{ marginTop: "5px", textAlign: "justify" }}>
                Telah diperiksa dengan keterangan bahwa perjalanan tersebut atas perintahnya dan semata-mata untuk kepentingan jabatan dalam waktu yang sesingkat-singkatnya.
              </div>
              <div
                className="signature-section"
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  marginTop: "15px",
                  textAlign: "center",
                }}
              >
                <div style={{ width: "200px" }}>
                  <div style={{ fontWeight: "bold" }}>Pejabat Pembuat Komitmen</div>
                  <TteSlot nip={ppkNip} nama={ppkName} width={180} />
                  <div style={{ fontWeight: "bold", textDecoration: "underline" }}>{ppkName}</div>
                  <div>NIP. {ppkNip}</div>
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div className="signature-section" style={{ marginTop: "10px", fontSize: "10px" }}>
        <strong>VI. PERHATIAN:</strong>
        <div style={{ marginTop: "3px", textAlign: "justify" }}>
          PPK yang menerbitkan SPD, pegawai yang melakukan perjalanan dinas, para pejabat yang mengesahkan tanggal berangkat/tiba serta bendahara pengeluaran bertanggungjawab berdasarkan peraturan-peraturan Keuangan/Negara, apabila negara menderita rugi akibat kesalahan, kelalaian dan kealpaannya.
        </div>
      </div>
    </div>
  );
}

export function SpdDocumentView({
  data,
  spdOrientation,
  allPeserta,
  kabidList,
  staffList,
  hasKabid,
}: {
  data: any;
  spdOrientation: "landscape" | "portrait";
  allPeserta: any[];
  kabidList: any[];
  staffList: any[];
  hasKabid: boolean;
}) {
  const isLandscape = spdOrientation === "landscape";
  const signerKabid = hasKabid ? kabidList[0] : null;
  const staffSignerName =
    signerKabid?.nama || data?.raw?.orderer_name || "Dr. Ir. G.P. Ginanjar, M.T.";
  const staffSignerNip = signerKabid?.nip || data?.raw?.orderer_nip || "197412081999031002";

  const renderSpdSheet = (
    mainPerson: any,
    followers: any[],
    nomorSpd: string,
    ppkLabel: string,
    ppkName: string,
    ppkNip: string
  ) => (
    <div
      className="print-container-spd"
      style={{
        display: "flex",
        flexDirection: isLandscape ? "row" : "column",
        gap: "20px",
        maxWidth: isLandscape ? "1100px" : "800px",
      }}
    >
      <SpdFrontSection
        data={data}
        mainPerson={mainPerson}
        followers={followers}
        nomorSpd={nomorSpd}
        ppkLabel={ppkLabel}
        ppkName={ppkName}
        ppkNip={ppkNip}
        isLandscape={isLandscape}
      />
      <SpdVisumSection
        data={data}
        ppkName={ppkName}
        ppkNip={ppkNip}
        isLandscape={isLandscape}
      />
    </div>
  );

  return (
    <>
      {hasKabid &&
        renderSpdSheet(
          kabidList[0],
          [],
          kabidList[0]?.nomorSpd || data?.noSpd || "",
          "Sekretaris Dinas Komunikasi dan Informatika Provinsi Jawa Barat",
          data?.raw?.secretary_name || "AGI AGUNG GALUH PURWA, S.STP., M.Sc., MPA.",
          data?.raw?.secretary_nip || "197507221999031004"
        )}

      {staffList.map((staff: any, idx: number) => (
        <React.Fragment key={idx}>
          {(hasKabid || idx > 0) && <div className="page-break"></div>}
          {renderSpdSheet(
            staff,
            [],
            staff?.nomorSpd || data?.noSpd || "",
            hasKabid
              ? "Kepala Bidang Aplikasi dan Informatika"
              : data?.pejabatPemberi || "Kepala Bidang APTIKA Diskominfo Jabar",
            staffSignerName,
            staffSignerNip
          )}
        </React.Fragment>
      ))}

      {!hasKabid &&
        staffList.length === 0 &&
        renderSpdSheet(
          allPeserta[0],
          allPeserta.slice(1),
          data?.noSpd || "",
          data?.pejabatPemberi || "Kepala Bidang APTIKA Diskominfo Jabar",
          data?.raw?.orderer_name || "Dr. Ir. G.P. Ginanjar, M.T.",
          data?.raw?.orderer_nip || "197412081999031002"
        )}
    </>
  );
}
