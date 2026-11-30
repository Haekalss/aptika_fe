"use client";

import React from "react";

export function SpdPrintStyles({
  docType,
  spdOrientation,
}: {
  docType: "sp" | "spd";
  spdOrientation: "landscape" | "portrait";
}) {
  return (
    <style>{`
      @media print {
        @page {
          margin: 10mm !important; 
          size: ${docType === "spd" ? spdOrientation : "portrait"} !important;
        }
        * {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        body {
          background-color: white !important;
          color: black !important;
          margin: 0 !important;
          padding: 0 !important;
        }
        .no-print,
        .sidebar-layout-wrapper,
        nav,
        aside {
          display: none !important;
        }
        .layout-root {
          display: block !important;
        }
        .main-layout-wrapper {
          margin: 0 !important;
          padding: 0 !important;
          overflow: visible !important;
          background: white !important;
          width: 100% !important;
        }
        .print-container-sp {
          width: 100% !important;
          max-width: 100% !important;
          margin: 0 !important;
          box-shadow: none !important;
          border: none !important;
          padding: 0 !important; 
          min-height: 0 !important;
          height: auto !important;
          font-size: 12px !important; 
          line-height: 1.5 !important;
        }
        .signature-section {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
        }
        .visum-section {
          page-break-before: ${spdOrientation === "portrait" ? "always" : "auto"} !important;
          break-before: ${spdOrientation === "portrait" ? "page" : "auto"} !important;
        }
        .print-container-spd {
          width: 100% !important;
          max-width: 100% !important;
          margin: 0 !important;
          box-shadow: none !important;
          border: none !important;
          padding: 0 !important; 
          min-height: 0 !important;
          height: auto !important;
          font-size: 10px !important;
          gap: 15px !important;
          flex-direction: ${spdOrientation === "landscape" ? "row" : "column"} !important;
        }
        .print-container-spd .kop-surat-spd {
          padding-bottom: 3px !important;
          margin-bottom: 5px !important;
        }
        .print-container-spd img {
          width: 50px !important;
          height: auto !important;
        }
        .print-container-spd .table-spd td {
          padding: 3px 5px !important;
        }
        .print-container-spd .table-visum td {
          padding: 4px 6px !important;
          height: auto !important;
        }
        .page-break {
          page-break-before: always !important;
          break-before: page !important;
          height: 0;
          margin: 0;
          border: none;
        }
      }

      .print-container-sp {
        background-color: white;
        width: 100%;
        max-width: 800px;
        min-height: auto;
        margin: 30px auto;
        padding: 40px 50px;
        box-shadow: 0 4px 10px rgba(0,0,0,0.15);
        border: 1px solid #cbd5e1;
        color: black;
        font-family: Arial, sans-serif;
        line-height: 1.5;
        box-sizing: border-box;
        font-size: 13px;
      }
      .print-container-spd {
        background-color: white;
        width: 100%;
        max-width: ${spdOrientation === "landscape" ? "1100px" : "800px"};
        min-height: auto;
        margin: 30px auto;
        padding: 40px;
        box-shadow: 0 4px 10px rgba(0,0,0,0.15);
        border: 1px solid #cbd5e1;
        color: black;
        font-family: "Times New Roman", Times, serif;
        line-height: 1.4;
        box-sizing: border-box;
      }
      .kop-surat-sp {
        display: flex;
        align-items: center;
        border-bottom: 3px solid black;
        padding-bottom: 8px;
        margin-bottom: 2px;
      }
      .kop-surat-inner-sp {
        border-bottom: 1px solid black;
        margin-bottom: 15px;
      }
      .kop-logo-sp {
        width: 80px;
        height: auto;
        margin-right: 15px;
      }
      .kop-teks-sp {
        text-align: center;
        flex-grow: 1;
      }
      .kop-surat-spd {
        display: flex;
        align-items: center;
        border-bottom: 3px double black;
        padding-bottom: 8px;
        margin-bottom: 20px;
      }
      .kop-logo-spd {
        width: 75px;
        height: 75px;
        margin-right: 15px;
      }
      .kop-teks-spd {
        text-align: center;
        flex-grow: 1;
      }
      .surat-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 15px;
      }
      .surat-table td {
        padding: 6px 4px;
        vertical-align: top;
      }
      .col-label {
        width: 120px;
      }
      .col-colon {
        width: 15px;
        text-align: center;
      }
      .person-table {
        width: 100%;
      }
      .person-table td {
        padding: 3px 4px;
        border: none;
      }
      .signature-section {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .table-spd {
        width: 100%;
        border-collapse: collapse;
        margin-top: 15px;
        font-size: 13px;
      }
      .table-spd td {
        border: 1px solid black;
        padding: 6px 10px;
        vertical-align: top;
      }
      .table-visum {
        width: 100%;
        border-collapse: collapse;
        margin-top: 20px;
        font-size: 12px;
      }
      .table-visum td {
        border: 1px solid black;
        padding: 12px;
        width: 50%;
        height: 110px;
        vertical-align: top;
      }
    `}</style>
  );
}

export function SpdPrintControlBar({
  id,
  docType,
  spdOrientation,
  onDocTypeChange,
  onOrientationChange,
  onBack,
  onPrint,
}: {
  id: string;
  docType: "sp" | "spd";
  spdOrientation: "landscape" | "portrait";
  onDocTypeChange: (type: "sp" | "spd") => void;
  onOrientationChange: (ori: "landscape" | "portrait") => void;
  onBack: () => void;
  onPrint: () => void;
}) {
  return (
    <div
      className="no-print"
      style={{
        backgroundColor: "#0f2540",
        padding: "12px 24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        color: "white",
        position: "sticky",
        top: 0,
        zIndex: 100,
        fontFamily: "Inter, sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <span style={{ fontWeight: "700" }}>Pratinjau Dokumen Cetak</span>
        <span
          style={{
            fontSize: "12px",
            opacity: 0.8,
            backgroundColor: "rgba(255,255,255,0.15)",
            padding: "2px 8px",
            borderRadius: "4px",
          }}
        >
          ID: #{id}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div
          style={{
            display: "flex",
            backgroundColor: "rgba(255,255,255,0.1)",
            borderRadius: "8px",
            padding: "4px",
          }}
        >
          <button
            onClick={() => onDocTypeChange("sp")}
            style={{
              backgroundColor: docType === "sp" ? "#38bdf8" : "transparent",
              color: docType === "sp" ? "#0f2540" : "white",
              border: "none",
              padding: "6px 16px",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "700",
              transition: "all 0.2s",
            }}
          >
            Surat Perintah (SP)
          </button>
          <button
            onClick={() => onDocTypeChange("spd")}
            style={{
              backgroundColor: docType === "spd" ? "#38bdf8" : "transparent",
              color: docType === "spd" ? "#0f2540" : "white",
              border: "none",
              padding: "6px 16px",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "700",
              transition: "all 0.2s",
            }}
          >
            Surat Perjalanan Dinas (SPD)
          </button>
        </div>

        {docType === "spd" && (
          <select
            value={spdOrientation}
            onChange={(e) => onOrientationChange(e.target.value as "landscape" | "portrait")}
            style={{
              padding: "6px 12px",
              borderRadius: "6px",
              border: "none",
              fontSize: "13px",
              fontWeight: "700",
              cursor: "pointer",
              background: "#fbbf24",
              color: "#0f2540",
            }}
          >
            <option value="landscape">Landscape (Sejajar)</option>
            <option value="portrait">Portrait (Bertingkat)</option>
          </select>
        )}
      </div>

      <div style={{ display: "flex", gap: "12px" }}>
        <button
          onClick={onBack}
          style={{
            backgroundColor: "transparent",
            border: "1px solid rgba(255,255,255,0.3)",
            color: "white",
            padding: "6px 14px",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: "600",
          }}
        >
          Kembali
        </button>
        <button
          onClick={onPrint}
          style={{
            backgroundColor: "#38bdf8",
            color: "#0f2540",
            border: "none",
            padding: "6px 18px",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: "800",
            boxShadow: "0 4px 6px -1px rgba(56, 189, 248, 0.2)",
          }}
        >
          Cetak Dokumen (Print / PDF)
        </button>
      </div>
    </div>
  );
}
