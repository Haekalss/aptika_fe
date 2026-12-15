import {
  createSmkiSoftwareStandar,
  getSmkiSoftwareStandarLookup,
} from "@/services/modules/taskManagementItems";
import type { ShortFormConfig } from "./form-handlers";

interface SoftwareLookupItem {
  id: number;
  nama_kategori?: string;
  nama_tipe_software?: string;
}

interface SoftwareLookupResponse {
  data?: {
    kategoris?: SoftwareLookupItem[];
    tipe_softwares?: SoftwareLookupItem[];
  };
  kategoris?: SoftwareLookupItem[];
  tipe_softwares?: SoftwareLookupItem[];
}

function lookupLists(response: SoftwareLookupResponse): {
  kategoris: SoftwareLookupItem[];
  tipeSoftwares: SoftwareLookupItem[];
} {
  const data = response.data ?? response;
  return {
    kategoris: data.kategoris ?? [],
    tipeSoftwares: data.tipe_softwares ?? [],
  };
}

/**
 * Mini form Software Standar SMKI.
 * Mengikuti validasi BE SmkiSoftwareStandarController: nama_software,
 * versi, dan kategori wajib; tipe software wajib dipilih dari master
 * atau diinput baru. Penyedia & keterangan bersifat opsional dan tidak
 * ditanyakan di chat.
 */
export const softwareStandarForm: ShortFormConfig = {
  key: "software-standar",
  title: "Tambah Software Standar",
  redirectPath: "/smki/software-standar",
  fields: [
    {
      name: "nama_software",
      label: "Nama Software",
      type: "text",
      placeholder: "Contoh: Microsoft Windows 11",
      required: true,
    },
    {
      name: "versi",
      label: "Versi",
      type: "text",
      placeholder: "Contoh: 23H2",
      required: true,
    },
    {
      name: "kategori",
      label: "Kategori",
      type: "select",
      options: [],
      required: true,
    },
    {
      name: "tipe_software",
      label: "Tipe Software",
      type: "text",
      placeholder: "Contoh: Operating System (atau tipe baru)",
      required: true,
    },
  ],
  loadOptions: async () => {
    const response = (await getSmkiSoftwareStandarLookup()) as SoftwareLookupResponse;
    const { kategoris } = lookupLists(response);
    return {
      kategori: kategoris.map((k) => k.nama_kategori ?? "").filter(Boolean),
    };
  },
  submit: async (values: Record<string, string>) => {
    const nama_software = (values.nama_software ?? "").trim();
    const versi = (values.versi ?? "").trim();
    const kategoriName = (values.kategori ?? "").trim();
    const tipeInput = (values.tipe_software ?? "").trim();

    if (!nama_software || !versi || !kategoriName || !tipeInput) {
      throw new Error("Semua field wajib diisi.");
    }

    const response = (await getSmkiSoftwareStandarLookup()) as SoftwareLookupResponse;
    const { kategoris, tipeSoftwares } = lookupLists(response);

    const kategoriMatch = kategoris.find(
      (k) => (k.nama_kategori ?? "").toLowerCase() === kategoriName.toLowerCase()
    );
    if (!kategoriMatch) {
      throw new Error("Kategori tidak dikenal. Batalkan lalu buka kembali form ini.");
    }
    const tipeMatch = tipeSoftwares.find(
      (t) => (t.nama_tipe_software ?? "").toLowerCase() === tipeInput.toLowerCase()
    );

    await createSmkiSoftwareStandar({
      nama_software,
      versi,
      kategori_id: kategoriMatch.id,
      ...(tipeMatch
        ? { tipe_software_id: tipeMatch.id }
        : { tipe_software_baru: tipeInput }),
    });
  },
};
