const INDONESIAN_DAYS = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

const INDONESIAN_MONTHS = [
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

function numberToWords(n: number): string {
  const units = [
    "",
    "Satu",
    "Dua",
    "Tiga",
    "Empat",
    "Lima",
    "Enam",
    "Tujuh",
    "Delapan",
    "Sembilan",
    "Sepuluh",
    "Sebelas",
  ];
  if (n < 12) return units[n];
  if (n < 20) return `${numberToWords(n - 10)} Belas`;
  if (n < 100) {
    return `${numberToWords(Math.floor(n / 10))} Puluh${
      n % 10 !== 0 ? ` ${numberToWords(n % 10)}` : ""
    }`;
  }
  if (n < 200) {
    return `Seratus${n % 100 !== 0 ? ` ${numberToWords(n % 100)}` : ""}`;
  }
  if (n < 1000) {
    return `${numberToWords(Math.floor(n / 100))} Ratus${
      n % 100 !== 0 ? ` ${numberToWords(n % 100)}` : ""
    }`;
  }
  if (n < 2000) {
    return `Seribu${n % 1000 !== 0 ? ` ${numberToWords(n % 1000)}` : ""}`;
  }
  if (n < 10000) {
    return `${numberToWords(Math.floor(n / 1000))} Ribu${
      n % 1000 !== 0 ? ` ${numberToWords(n % 1000)}` : ""
    }`;
  }
  return String(n);
}

function parseDateInput(dateInput?: string | Date | null): Date {
  if (!dateInput) return new Date();
  if (dateInput instanceof Date) {
    return isNaN(dateInput.getTime()) ? new Date() : dateInput;
  }
  const trimmed = dateInput.trim();
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? `${trimmed}T00:00:00`
    : trimmed;
  const parsed = new Date(normalized);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatIndonesianFullDateText(
  dateInput?: string | Date | null
): string {
  if (dateInput === "") return "-";
  const date = parseDateInput(dateInput);
  if (isNaN(date.getTime())) return "-";

  const dayName = INDONESIAN_DAYS[date.getDay()];
  const dayNum = date.getDate();
  const monthName = INDONESIAN_MONTHS[date.getMonth()];
  const yearNum = date.getFullYear();

  const dayWords = numberToWords(dayNum);
  const yearWords = numberToWords(yearNum);

  return `${dayName} tanggal ${dayWords} Bulan ${monthName} tahun ${yearWords} (${dayNum} ${monthName} ${yearNum})`;
}

export function formatIndonesianTimestamp(
  dateInput?: string | Date | null
): string {
  const date = parseDateInput(dateInput);
  const dayNum = date.getDate();
  const monthName = INDONESIAN_MONTHS[date.getMonth()];
  const yearNum = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${dayNum} ${monthName} ${yearNum}, ${hh}.${mm} WIB`;
}

export interface PrintMagangNdaParams {
  nama: string;
  namaKampus: string;
  /** Date/ISO timestamp or YYYY-MM-DD. Defaults to current timestamp. */
  dateInput?: string | Date | null;
  /** Sequence number used in NO: XX/NDA/APTIKA/YYYY */
  sequenceNumber?: number;
}

export interface PrintMagangNdaResult {
  ok: boolean;
  nomorSurat: string;
  error?: string;
}

export function printMagangNda({
  nama,
  namaKampus,
  dateInput,
  sequenceNumber,
}: PrintMagangNdaParams): PrintMagangNdaResult {
  const dateObj = parseDateInput(dateInput);
  const fullDateText = formatIndonesianFullDateText(dateObj);
  const yearNum = dateObj.getFullYear();
  const seqNum =
    typeof sequenceNumber === "number" && Number.isFinite(sequenceNumber) && sequenceNumber > 0
      ? sequenceNumber
      : 7;
  const seqStr = String(seqNum).padStart(2, "0");
  const generatedNomorSurat = `NO: ${seqStr}/NDA/APTIKA/${yearNum}`;
  const logoUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/logo-jabar.png`
      : "/logo-jabar.png";

  const printWindow =
    typeof window !== "undefined" ? window.open("", "_blank") : null;
  if (!printWindow) {
    return {
      ok: false,
      nomorSurat: generatedNomorSurat,
      error:
        "Gagal membuka jendela cetak. Mohon izinkan pop-up di browser Anda lalu coba lagi.",
    };
  }

  const safeNama = escapeHtml(nama.trim());
  const safeKampus = escapeHtml(namaKampus.trim());
  const safeKampusUpper = escapeHtml(namaKampus.trim().toUpperCase());

  const htmlContent = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <title>Surat NDA - ${safeNama}</title>
        <style>
          @page {
            size: A4;
            margin: 2cm 20mm 15mm 20mm;
          }
          *, *:before, *:after {
            box-sizing: border-box;
          }
          body {
            font-family: Arial, Helvetica, sans-serif;
            font-size: 10pt;
            line-height: 1.45;
            color: #000;
            margin: 0;
            padding: 0;
            background-color: #fff;
          }
          .logo-container {
            text-align: center;
            margin-bottom: 12px;
          }
          .logo-container img {
            width: 80px;
            height: auto;
          }
          .title-header {
            text-align: center;
            font-weight: bold;
            font-size: 11pt;
            line-height: 1.35;
            margin-bottom: 18px;
          }
          .title-header .doc-no {
            margin-top: 8px;
            font-size: 10pt;
            font-weight: bold;
          }
          p {
            margin-top: 0;
            margin-bottom: 8px;
            text-align: justify;
            text-justify: inter-word;
          }
          .party-block {
            margin-left: 15px;
            margin-bottom: 8px;
          }
          .table-party {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 4px;
          }
          .table-party td {
            padding: 1px 4px;
            vertical-align: top;
          }
          .table-party td.label {
            width: 85px;
          }
          .table-party td.colon {
            width: 15px;
            text-align: center;
          }
          .section-title {
            font-weight: bold;
            margin-top: 12px;
            margin-bottom: 4px;
            page-break-after: avoid;
          }
          .sub-block {
            padding-left: 15px;
          }
          .sub-block-2 {
            padding-left: 15px;
          }
          .signature-container {
            margin-top: 40px;
            display: flex;
            justify-content: space-between;
            page-break-inside: avoid;
          }
          .signature-box {
            width: 45%;
            text-align: center;
          }
          .signature-title {
            font-weight: bold;
            margin-bottom: 2px;
          }
          .signature-role {
            margin-bottom: 60px;
          }
          .signature-name {
            font-weight: bold;
          }
          @media print {
            body {
              padding: 0;
              margin: 0;
            }
          }
        </style>
      </head>
      <body>

        <div class="logo-container">
          <img src="${logoUrl}" alt="Logo Jawa Barat" />
        </div>

        <div class="title-header">
          PERJANJIAN<br>
          LARANGAN PENGUNGKAPAN DAN KERAHASIAAN<br>
          ANTARA<br>
          DINAS KOMUNIKASI DAN INFORMATIKA PROVINSI JAWA BARAT<br>
          DENGAN<br>
          MAHASISWA MAGANG<br>
          ${safeKampusUpper}<br>
          <div class="doc-no">${generatedNomorSurat}</div>
        </div>

        <p>
          Perjanjian Larangan Pengungkapan dan Kerahasiaan (untuk selanjutnya disebut sebagai "Perjanjian") ini diadakan dan ditandatangani pada hari ${fullDateText}, antara:
        </p>

        <div class="party-block">
          <table class="table-party">
            <tr>
              <td class="label">1. Nama</td>
              <td class="colon">:</td>
              <td>Dian Istanti, S.Sos, MAP</td>
            </tr>
            <tr>
              <td class="label">&nbsp;&nbsp;&nbsp;NIP</td>
              <td class="colon">:</td>
              <td>19690519 199803 2 001</td>
            </tr>
            <tr>
              <td class="label">&nbsp;&nbsp;&nbsp;Jabatan</td>
              <td class="colon">:</td>
              <td>Kepala Bidang Aplikasi Informatika</td>
            </tr>
          </table>
          <p style="margin-left: 0;">
            yang bertindak sebagai dan atas nama Dinas Komunikasi dan Informatika Provinsi Jawa Barat untuk selanjutnya disebut sebagai <strong>PIHAK PERTAMA</strong>.
          </p>
        </div>

        <div class="party-block">
          <table class="table-party">
            <tr>
              <td class="label">2. Nama</td>
              <td class="colon">:</td>
              <td>${safeNama}</td>
            </tr>
            <tr>
              <td class="label">&nbsp;&nbsp;&nbsp;Jabatan</td>
              <td class="colon">:</td>
              <td>Mahasiswa Magang</td>
            </tr>
          </table>
          <p style="margin-left: 0;">
            yang bertindak sebagai Mahasiswa Magang Dari ${safeKampus} untuk selanjutnya disebut Sebagian <strong>PIHAK KEDUA</strong>.
          </p>
        </div>

        <p>
          PIHAK PERTAMA dan PIHAK KEDUA selanjutnya bersama-sama dapat disebut "Para Pihak", atau masing-masing disebut "Pihak" dengan ini menjelaskan dan menyatakan sebagai berikut:
        </p>

        <p>
          Bahwa, dalam pelaksanaan kerja sama, Para Pihak akan saling bertukar informasi yang wajib dijaga kerahasiaannya.
        </p>

        <p>
          Bahwa, para Pihak merasa perlu untuk melindungi kepentingannya atas informasi yang diberikan kepada Pihak lainnya.
        </p>

        <p>
          Karenanya, Para Pihak dengan ini mengadakan Perjanjian ini, berdasarkan syarat-syarat dan ketentuan sebagai berikut:
        </p>

        <div class="section-title">1. PENGERTIAN</div>
        <div class="sub-block">
          <p>a. "Pihak Yang Mengungkapkan" berarti suatu Pihak yang memberikan Informasi Rahasia kepada Pihak lainnya;</p>
          <p>b. "Pihak Yang Menerima" berarti suatu Pihak yang menerima Informasi Rahasia dari Pihak lainnya;</p>
          <p>c. "Afiliasi" berarti setiap pihak, kerabat, anak perusahaan, atau induk perusahaan dari suatu Pihak, Perorangan atau perusahaan yang dikendalikan oleh, atau mengendalikan suatu Pihak;</p>
          <p>d. "Informasi Rahasia" berarti mencakup Informasi "Rahasia/Penting/Strategis" milik Pemerintah Daerah Provinsi Jawa Barat dapat berupa dokumen tercetak (hardcopy) atau file elektronik (softcopy), meliputi antara lain:</p>
          <div class="sub-block-2">
            <p>1) Data pribadi pegawai;</p>
            <p>2) Konfigurasi IT dan IP address;</p>
            <p>3) Password;</p>
            <p>4) Kode program (source code);</p>
            <p>5) Hasil scanning vulnerability/penetration testing;</p>
            <p>6) Hasil kajian risiko (risk assessment) dan hasil audit;</p>
            <p>7) Data lelang; dan</p>
            <p>8) Data/Informasi berkategori "Internal/Terbatas/Sensitif/Kritikal/Rahasia" lainnya milik Pemerintah Daerah Provinsi Jawa Barat.</p>
          </div>
        </div>

        <div class="section-title">2. KERAHASIAAN</div>
        <div class="sub-block">
          <p>a. Pihak Yang Menerima dengan ini setuju bahwa Informasi Rahasia merupakan hak milik dari, dan dimiliki oleh Pihak Yang Mengungkapkan. Tidak ada satu ketentuan pun dalam Perjanjian ini yang memberikan pengertian atau penafsiran, atau dapat ditafsirkan bahwa setiap Informasi Rahasia yang diberikan, dikirimkan atau diungkapkan kepada Pihak Yang Menerima adalah bentuk dari pengalihan kepemilikan, hibah, pemberian opsi, atau pemberian lisensi hak kekayaan intelektual atas Informasi Rahasia;</p>
          <p>b. Dengan diberikan atau diungkapkannya Informasi Rahasia oleh Pihak Yang Mengungkapkan kepada Pihak Yang Menerima, Pihak Yang Menerima wajib untuk:</p>
          <div class="sub-block-2">
            <p>1) Tidak membocorkan Informasi Rahasia/Penting/Strategis kepada pihak manapun baik secara langsung maupun tidak langsung;</p>
            <p>2) Tidak mempergunakan Informasi Rahasia yang dapat merugikan Pihak Yang Mengungkapkan dan tidak, dengan cara melawan hukum atau dengan cara yang tidak etis, mempergunakan Informasi Rahasia untuk keuntungan dirinya sendiri atau pihak lain;</p>
            <p>3) Tidak memanfaatkan informasi yang diakses dari Pemerintah Daerah Provinsi Jawa Barat selama penugasan untuk kepentingan di luar pelaksanaan tugas dan pekerjaan yang diberikan;</p>
            <p>4) Menjaga kerahasiaannya dan memastikan bahwa Informasi Rahasia tidak diungkapkan kepada Personil atau Afiliasi kecuali dalam hal pengungkapan tersebut dipandang perlu untuk kepentingan pekerjaan dan atas dasar "perlu untuk diketahui" untuk kepentingan pekerjaan tanpa mengesampingkan ketentuan lain dari Perjanjian ini;</p>
            <p>5) Mengamankan seluruh informasi dan sistem informasi sesuai kebijakan yang ditetapkan Pemerintah Daerah Provinsi Jawa Barat;</p>
            <p>6) Tidak membuka Informasi Rahasia kepada pihak ketiga manapun kecuali sebelumnya telah mendapatkan persetujuan tertulis dari Pihak Yang Mengungkapkan;</p>
            <p>7) Tidak, atau mengizinkan pihak lain, termasuk Personil dan Afiliasinya, untuk membuat fotokopi/salinan atau mereproduksi dalam bentuk apapun, setiap Informasi Rahasia tanpa sebelumnya telah mendapatkan persetujuan tertulis dari Pihak Yang Mengungkapkan, kecuali yang secara wajar diperlukan untuk pekerjaan; dan</p>
            <p>8) Mematuhi seluruh kebijakan dan prosedur yang ditetapkan Pemerintah Daerah Provinsi Jawa Barat menyangkut keamanan informasi.</p>
          </div>
          <p>c. Kewajiban untuk menjaga Informasi Rahasia sebagaimana dimaksud dalam butir b di atas tidak berlaku dalam hal Informasi Rahasia:</p>
          <div class="sub-block-2">
            <p>1) Telah menjadi pengetahuan umum atau telah dipublikasikan kepada umum dengan cara yang tidak melanggar ketentuan kerahasiaan berdasarkan Perjanjian ini maupun ketentuan lain yang terkait dengannya;</p>
            <p>2) Telah diketahui oleh Pihak Yang Menerima sebelum Informasi Rahasia diberikan atau diungkapkan kepada Pihak Yang Menerima sebagaimana dibuktikan dengan bukti tertulis Pihak Yang Menerima; dan</p>
            <p>3) Disyaratkan untuk diungkapkan berdasarkan ketentuan hukum yang berlaku atau berdasarkan perintah badan peradilan atau instansi Pemerintah terkait.</p>
          </div>
        </div>

        <div class="section-title">3. PENGEMBALIAN DAN PEMUSNAHAN INFORMASI RAHASIA</div>
        <p>
          Atas permintaan Pihak Yang Mengungkapkan, Pihak Yang Menerima wajib mengembalikan seluruh dokumen atau fasilitas sistem informasi Pemerintah Daerah Provinsi Jawa Barat yang dipinjamkan selama penugasan saya, termasuk mengembalikan hak akses baik logic (User ID) maupun fisik (ID Card) yang saya terima sebagai bagian dari pelaksanaan tugas dan pekerjaan yang diberikan.
        </p>

        <div class="section-title">4. JANJI LEBIH LANJUT</div>
        <p>Untuk lebih lanjut menjaga kerahasiaan dari Informasi Rahasia, Pihak Yang Menerima wajib:</p>
        <div class="sub-block">
          <p>a. Membuat agar seluruh Informasi Rahasia dan seluruh informasi yang dihasilkan oleh Pihak Yang Menerima dari Informasi Rahasia terpisah dari dokumen dan catatan-catatan/rekaman-rekaman lain Pihak Yang Menerima dan mengatur serta memelihara tempat penyimpanan yang layak dan aman atas setiap Informasi Rahasia dalam bentuk apapun yang berada padanya; dan</p>
          <p>b. Untuk tidak menggunakan, mereproduksi, mengalih bentuk, atau menyimpan setiap dari Informasi Rahasia pada komputer atau sistem penerimaan informasi elektronik yang dapat diakses oleh eksternal atau mengirimkan Informasi Rahasia tersebut dalam bentuk apapun ke luar tempat usaha Pihak Yang Menerima.</p>
        </div>

        <div class="section-title">5. PEMULIHAN</div>
        <p>
          Para Pihak mengakui dan sepakat bahwa ganti rugi berupa uang mungkin bukan merupakan penggantian yang cukup dalam hal pelanggaran terhadap Perjanjian ini oleh Pihak Yang Menerima. Karenanya, Para Pihak sepakat bahwa Pihak Yang Mengungkapkan berhak untuk mendapatkan penetapan-penetapan atau putusan-putusan pengadilan yang memerintahkan Pihak Yang Menerima wajib untuk berbuat atau untuk tidak berbuat sesuatu, termasuk penetapan-penetapan pengadilan yang mewajibkan Pihak Yang Menerima untuk melaksanakan ketentuan Perjanjian ini dalam hal terjadinya pelanggaran terhadap Perjanjian ini, sebagai tambahan dari hak-hak pemulihan lain yang dimiliki oleh Pihak Yang Mengungkapkan berdasarkan ketentuan peraturan yang berlaku.
        </p>

        <div class="section-title">6. KEBERLAKUAN</div>
        <p>
          Perjanjian ini memiliki jangka waktu paling lama selama 1 (satu) tahun. Meskipun demikian, kewajiban-kewajiban untuk menjaga kerahasiaan dan pembatasan-pembatasan atas penggunaan dan pengungkapan Informasi Rahasia yang berlaku atas Pihak Yang Menerima berdasarkan Perjanjian ini akan tetap berlanjut walaupun perjanjian telah diselesaikan, tidak berjalan, dibatalkan atau terjadinya pengakhiran dari Perjanjian ini.
        </p>

        <div class="section-title">7. HUKUM YANG BERLAKU</div>
        <p>
          Perjanjian ini serta pelaksanaan dari dan penafsiran atas Perjanjian ini diatur oleh dan tunduk pada hukum Negara Republik Indonesia.
        </p>

        <div class="section-title">8. PERUBAHAN</div>
        <p>
          Setiap perubahan terhadap Perjanjian ini tidak berlaku dan tidak mengikat bagi Para Pihak kecuali apabila perubahan tersebut dituangkan secara tertulis dan ditandatangani oleh wakil-wakil yang sah dari Para Pihak. Setelah perubahan tersebut ditandatangani dengan sebagaimana mestinya oleh wakil-wakil yang sah dari Para Pihak, perubahan tersebut akan menjadi satu kesatuan dengan dan bagian yang tidak terpisahkan dari Perjanjian ini.
        </p>

        <div class="section-title">9. KESELURUHAN PERJANJIAN</div>
        <p>
          Perjanjian ini memuat keseluruhan perjanjian antara Para Pihak dalam Perjanjian ini yang berkaitan dengan materi pokok dari Perjanjian ini, dan menggantikan setiap dan semua perjanjian, komunikasi dan kesepahaman sebelumnya, baik secara tertulis atau lisan, mengenai materi pokok tersebut.
        </p>

        <p style="margin-top: 15px;">
          Demikian Perjanjian ini dibuat, yang masing-masing ditandatangani serta bermeterai cukup dengan sebagaimana mestinya oleh Para Pihak pada tanggal sebagaimana disebut di awal Perjanjian ini, dan masing-masing mempunyai kekuatan hukum yang sama.
        </p>

        <div class="signature-container">
          <div class="signature-box">
            <div class="signature-title">PIHAK KESATU</div>
            <div class="signature-role">Kepala Bidang Aplikasi Informatika,</div>
            <div class="signature-name">Dian Istanti, S.Sos, MAP</div>
          </div>
          <div class="signature-box">
            <div class="signature-title">PIHAK KEDUA</div>
            <div class="signature-role">Mahasiswa Magang,</div>
            <div class="signature-name">${safeNama}</div>
          </div>
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();

  return { ok: true, nomorSurat: generatedNomorSurat };
}
