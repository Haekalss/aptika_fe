"use client";

import { useCallback, useEffect, useState } from "react";
import { isAxiosError } from "axios";
import {
  createDaftarRole,
  deleteDaftarRole,
  fetchDaftarRole,
  updateDaftarRole,
} from "@/services/smki/daftarRoleService";
import {
  parseMatrices,
  validateMatrix,
  type MatrixInput,
  type MatrixRecord,
} from "./model";

export class MatrixSaveError extends Error {
  constructor(message: string, public fields: Record<string, string> = {}) {
    super(message);
  }
}

function extractValidationFields(errors: unknown): Record<string, string> {
  const fields: Record<string, string> = {};
  if (!errors || typeof errors !== "object") return fields;
  for (const [key, messages] of Object.entries(errors)) {
    const first = Array.isArray(messages) ? messages[0] : null;
    if (typeof first === "string") fields[key] = first;
  }
  return fields;
}

function serverError(error: unknown): MatrixSaveError {
  if (!isAxiosError(error)) {
    return error instanceof MatrixSaveError
      ? error
      : new MatrixSaveError("Penyimpanan formulir gagal. Silakan coba kembali.");
  }
  const fields = extractValidationFields(error.response?.data?.errors);
  const fallbackMsg = Object.keys(fields).length
    ? "Periksa isian yang ditandai."
    : "Data formulir belum dapat disimpan. Periksa koneksi lalu coba lagi.";
  const message = error.response?.data?.message ?? fallbackMsg;
  return new MatrixSaveError(message, fields);
}

/** Data FR-033 diambil dari REST API Laravel, mengikuti pola modul SMKI lainnya. */
export function useMatrices() {
  const [matrices, setMatrices] = useState<MatrixRecord[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const data = await fetchDaftarRole();
        if (controller.signal.aborted) return;
        setMatrices(parseMatrices(JSON.stringify(data)));
        setError("");
        setReady(true);
      } catch {
        if (controller.signal.aborted) return;
        setError("Daftar formulir FR-033 gagal dimuat dari server. Periksa koneksi lalu pilih Coba Lagi.");
        setReady(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  const save = async (
    input: MatrixInput,
    complete: boolean,
    previous?: MatrixRecord,
  ): Promise<MatrixRecord> => {
    const fields = validateMatrix(input, complete);
    if (Object.keys(fields).length) {
      throw new MatrixSaveError("Lengkapi atau perbaiki isian yang ditandai.", fields);
    }
    try {
      const payload = { ...input, status: complete ? "Tersimpan" : "Draf" };
      const response = previous
        ? await updateDaftarRole(previous.id, payload)
        : await createDaftarRole(payload);
      if (!response.success) throw new Error("Penyimpanan gagal.");
      const [record] = parseMatrices(JSON.stringify([response.data]));
      setMatrices((current) => [record, ...current.filter((item) => item.id !== record.id)]);
      return record;
    } catch (err) {
      throw serverError(err);
    }
  };

  const remove = async (id: string) => {
    await deleteDaftarRole(id);
    setMatrices((current) => current.filter((item) => item.id !== id));
  };

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  return { matrices, ready, error, save, remove, retry };
}
