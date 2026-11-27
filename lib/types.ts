export type StatusJendela = "buka" | "tunda" | "tutup";

export type Penghuni = "balita" | "lansia" | "ibu_hamil" | "asma_paru";
export type ExhaustStatus = "berfungsi" | "rusak" | "tidak_ada";
export type AcStatus = "dry" | "tanpa_dry" | "tidak";
export type NodaJamur = "tidak" | "kecil" | "besar";

export interface Inventaris {
  exhaust_dapur: ExhaustStatus;
  exhaust_kamar_mandi: ExhaustStatus;
  jendela_sisi_non_jalan: boolean;
  ac: AcStatus;
  dehumidifier: boolean;
  hepa: boolean;
  kipas: boolean;
  rokok_dalam: boolean;
  obat_nyamuk_bakar: boolean;
  noda_jamur: NodaJamur;
  penghuni_rentan: Penghuni[];
  masak: string[]; // "pagi" | "siang" | "sore"
  tidur: string;
  jemur_dalam: boolean;
  nama: string;
  rt: string;
}

export interface Titik {
  t: number; // epoch ms, kelipatan 15 menit
  pmLuar: number;
  pm10Luar: number;
  pmDalam: number;
  rhLuar: number;
  rhDalam: number;
  suhuLuar: number;
  suhuDalam: number;
  lalin: number; // kendaraan per 15 menit
  berat: number; // bus + truk per 15 menit
  hujan: boolean;
  asap: boolean;
  ada: boolean; // true bila data cuaca/PM luar jam ini benar-benar tersedia (bukan carry-forward)
}

export type JenisKejadian = "jalan" | "dalam" | "lembap" | "asap" | "hujan";

export interface Kejadian {
  id: string;
  t: number;
  selesai: number;
  jenis: JenisKejadian;
  judul: string;
  detail: string;
  tindak: string;
  puncak: number;
  alasan: string;
  kunciSaran: KunciKebutuhan | null;
}

export type KunciKebutuhan = "asap_dapur" | "lembap_umum" | "polusi_jalan" | "sumber_dalam";
export type Tingkat = "alat_ada" | "tanpa_biaya" | "biaya_rendah" | "investasi";

export interface Saran {
  id: string;
  kunci: KunciKebutuhan;
  tingkat: Tingkat;
  teks: string;
  jam: string;
  alasan: string;
  jamBermasalah: number;
}

export interface LogTindakan {
  id: string;
  waktu: number;
  teks: string;
  dijalankan: boolean | null;
}

export interface CatatanGejala {
  id: string;
  waktu: number;
  jenis: string;
  catatan: string;
}

export interface Pengaturan {
  jamTenangAktif: boolean;
  batasSaran: number;
  bagiRT: boolean;
}
