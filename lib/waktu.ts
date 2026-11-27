// Semua perhitungan waktu memakai WIB (UTC+7) secara eksplisit, sehingga hasilnya sama
// di server Vercel (UTC) maupun di perangkat pengguna.
const WIB = 7 * 3600 * 1000;
const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const BULAN_PANJANG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

export const MENIT15 = 15 * 60 * 1000;
export const JAM = 3600 * 1000;
export const HARI_MS = 24 * JAM;

export function wib(t: number) {
  const d = new Date(t + WIB);
  return {
    tahun: d.getUTCFullYear(),
    bulan: d.getUTCMonth(),
    tgl: d.getUTCDate(),
    hari: d.getUTCDay(),
    jam: d.getUTCHours(),
    menit: d.getUTCMinutes(),
  };
}

export const pad = (n: number) => String(n).padStart(2, "0");
export const fmtJam = (t: number) => {
  const w = wib(t);
  return `${pad(w.jam)}.${pad(w.menit)}`;
};
export const fmtJamBulat = (jam: number) => `${pad(jam)}.00`;
export const fmtHari = (t: number) => {
  const w = wib(t);
  return `${HARI[w.hari]}, ${w.tgl} ${BULAN[w.bulan]}`;
};
export const fmtTgl = (t: number) => {
  const w = wib(t);
  return `${w.tgl} ${BULAN[w.bulan]}`;
};
export const fmtTglPanjang = (t: number) => {
  const w = wib(t);
  return `${w.tgl} ${BULAN_PANJANG[w.bulan]}`;
};
export const namaHari = (t: number) => HARI[wib(t).hari];
export const jamDesimal = (t: number) => {
  const w = wib(t);
  return w.jam + w.menit / 60;
};
/** Awal hari WIB (00.00) dalam epoch ms. */
export const awalHari = (t: number) => Math.floor((t + WIB) / HARI_MS) * HARI_MS - WIB;
export const kunciHari = (t: number) => Math.floor((t + WIB) / HARI_MS);
export const lantai15 = (t: number) => Math.floor(t / MENIT15) * MENIT15;

export function sapaan(t: number) {
  const j = wib(t).jam;
  if (j < 11) return "Selamat pagi";
  if (j < 15) return "Selamat siang";
  if (j < 18) return "Selamat sore";
  return "Selamat malam";
}

export function selisihRelatif(t: number, sekarang: number) {
  const m = Math.round((sekarang - t) / 60000);
  if (m < 1) return "baru saja";
  if (m < 60) return `${m} menit lalu`;
  const j = Math.round(m / 60);
  if (j < 24) return `${j} jam lalu`;
  const h = Math.round(j / 24);
  return h === 1 ? "kemarin" : `${h} hari lalu`;
}
