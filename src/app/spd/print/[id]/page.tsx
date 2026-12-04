"use client";

import React, { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import {
  getSpdById,
  fromApiSpdItem,
  getDetailPerjalananById,
  fromApiDetailPerjalanan,
} from "@/services/api";
import {
  extractSpdParticipants,
  isKabidParticipant,
} from "@/components/spd/print/spdPrintHelpers";
import {
  SpdPrintStyles,
  SpdPrintControlBar,
} from "@/components/spd/print/SpdPrintControlsAndStyles";
import { SpDocumentView } from "@/components/spd/print/SpDocumentView";
import { SpdDocumentView } from "@/components/spd/print/SpdDocumentView";

type PrintPageProps = {
  params: Promise<{ id: string }>;
};

async function loadSpdPrintData(id: string): Promise<any> {
  try {
    const res = await getDetailPerjalananById(Number(id));
    return fromApiDetailPerjalanan(res);
  } catch {
    try {
      const res = await getSpdById(Number(id));
      return fromApiSpdItem(res);
    } catch {
      return null;
    }
  }
}

export default function SpdPrintPage({ params }: PrintPageProps) {
  const router = useRouter();
  const { id } = use(params);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [docType, setDocType] = useState<"sp" | "spd">("sp");
  const [spdOrientation, setSpdOrientation] = useState<"landscape" | "portrait">("landscape");

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    loadSpdPrintData(id)
      .then((res) => {
        if (mounted) setData(res);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  useEffect(() => {
    const handleBeforePrint = () => {
      const prefix = docType === "sp" ? "SP" : "SPD";
      if (data?.noSpd) {
        document.title = `${prefix}_${data.noSpd.replace(/\//g, "_")}`;
      } else if (data?.nama) {
        document.title = `${prefix}_${data.nama.replace(/\s+/g, "_")}`;
      }
    };

    const handleAfterPrint = () => {
      document.title = "Aptika Tools";
    };

    window.addEventListener("beforeprint", handleBeforePrint);
    window.addEventListener("afterprint", handleAfterPrint);

    return () => {
      window.removeEventListener("beforeprint", handleBeforePrint);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [data, docType]);

  if (loading) {
    return <div style={{ padding: "40px", textAlign: "center" }}>Loading dokumen...</div>;
  }

  const allPeserta = extractSpdParticipants(data);
  const kabidList = allPeserta.filter(isKabidParticipant);
  const staffList = allPeserta.filter((p) => !isKabidParticipant(p));
  const hasKabid = kabidList.length > 0;

  return (
    <>
      <SpdPrintStyles docType={docType} spdOrientation={spdOrientation} />

      <SpdPrintControlBar
        id={id}
        docType={docType}
        spdOrientation={spdOrientation}
        onDocTypeChange={setDocType}
        onOrientationChange={setSpdOrientation}
        onBack={() => router.push("/spd")}
        onPrint={() => window.print()}
      />

      {docType === "sp" ? (
        <SpDocumentView
          data={data}
          allPeserta={allPeserta}
          kabidList={kabidList}
          staffList={staffList}
          hasKabid={hasKabid}
        />
      ) : (
        <SpdDocumentView
          data={data}
          spdOrientation={spdOrientation}
          allPeserta={allPeserta}
          kabidList={kabidList}
          staffList={staffList}
          hasKabid={hasKabid}
        />
      )}
    </>
  );
}
