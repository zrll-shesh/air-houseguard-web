import type { Inventaris, Titik } from "./types";
import type { AsapLog, CuacaRow } from "./cuaca";
import { kelembapanAbsolut } from "./engine";
import { JAM, MENIT15, jamDesimal, kunciHari, lantai15 } from "./waktu";

export const INVENTARIS_AWAL: Inventaris = {
  exhaust_dapur: "tidak_ada", exhaust_kamar_mandi: "berfungsi", jendela_sisi_non_jalan: true, ac: "tanpa_dry",
  dehumidifier: false, hepa: false, kipas: true, rokok_dalam: false, obat_nyamuk_bakar: true, noda_jamur: "kecil",
  penghuni_rentan: ["balita"], masak: ["pagi", "sore"], tidur: "22.00 - 05.00", jemur_dalam: true, nama: "Bu Rahma", rt: "RT 05",
};

// Derau deterministik: nilai sama untuk waktu yang sama, jadi grafik stabil antar muat ulang.
const rnd = (t: number, k: number) => { const x = Math.sin((t / 60000) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const gauss = (h: number, c: number, s: number) => Math.exp(-((h - c) ** 2) / (2 * s * s));

/** Estimasi kendaraan per 15 menit di depan rumah (pola jam sibuk). Ganti dengan data kamera bila sudah kontinu. */
export function lalinPola(t: number) {
  const h = jamDesimal(t); const hari = new Date(t + 7 * JAM).getUTCDay(); const akhirPekan = hari === 0 || hari === 6;
  const dasar = 14 + 120 * gauss(h, 7.4, 1.2) + 105 * gauss(h, 17.4, 1.4) + 42 * gauss(h, 12.2, 2.2) + 20 * gauss(h, 20.5, 1.5);
  const total = dasar * (akhirPekan ? 0.68 : 1) * (0.88 + 0.24 * rnd(t, 1));
  return { lalin: Math.round(total), berat: Math.round(total * (0.04 + 0.05 * gauss(h, 9.5, 3)) * (0.8 + 0.4 * rnd(t, 2))) };
}

const rhDariAh = (ah: number, suhu: number) => {
  const es = 6.112 * Math.exp((17.67 * suhu) / (suhu + 243.5));
  return Math.max(25, Math.min(99, (100 * ah * (273.15 + suhu)) / (216.7 * es)));
};
const adaJendela = (h: number, [a, b]: [number, number]) => h >= a && h < b;
const JM: Record<string, [number, number]> = { pagi: [5.75, 6.75], siang: [11.5, 12.5], sore: [16.75, 17.75] };

/**
 * Seri 15 menit. Sisi luar rumah memakai data cuaca/PM nyata (per jam). Sisi dalam rumah
 * SIMULASI (sensor belum terpasang): fisika sederhana + kebiasaan dari onboarding.
 */
export function buatSeri(rows: CuacaRow[], inv: Inventaris, now: number, asap: AsapLog[]): Titik[] {
  if (!rows.length) return [];
  const mulai = lantai15(rows[0].t); const akhir = Math.max(lantai15(now), mulai + MENIT15);
  const byJam = new Map(rows.map((r) => [r.t, r]));
  const seri: Titik[] = []; let last = rows[0]; let pmD = last.pm25 * 0.6; let ahD = last.ah * 0.8; let suhuD = 28;
  for (let t = mulai; t <= akhir; t += MENIT15) {
    const jam = Math.floor(t / JAM) * JAM; const r = byJam.get(jam); if (r) last = r;
    const ada = !!r; const h = jamDesimal(t);
    const hujan = ada ? last.hujanMm > 0 || /hujan|gerimis/i.test(last.cuaca) : false;
    const { lalin, berat } = lalinPola(t);
    // PM dalam
    let sumber = 0;
    for (const m of inv.masak) if (JM[m] && adaJendela(h, JM[m])) sumber += inv.exhaust_dapur === "berfungsi" ? 9 : 24;
    if (inv.obat_nyamuk_bakar && adaJendela(h, [19.5, 22.5]) && rnd(kunciHari(t), 5) > 0.35) sumber += 16;
    if (inv.rokok_dalam && rnd(t, 6) > 0.93) sumber += 20;
    const malam = h >= 22 || h < 5.5; const ac = inv.ac !== "tidak" && malam;
    const infil = 0.55 * (inv.hepa && malam ? 0.55 : 1);
    pmD += 0.26 * (last.pm25 * infil + sumber + (rnd(t, 3) - 0.5) * 3 - pmD);
    // uap air dalam: AC mode dry menurunkan, memasak/jemur dalam menambah
    let target = last.ah * 0.82;
    for (const m of inv.masak) if (JM[m] && adaJendela(h, [JM[m][0], JM[m][1] + 0.5])) target += 3.2;
    if (inv.jemur_dalam && adaJendela(h, [13, 17])) target += 2;
    if (ac) target = inv.ac === "dry" ? last.ah * 0.48 : last.ah * 0.62;
    if (inv.dehumidifier && adaJendela(h, [13, 15])) target -= 3;
    if (hujan) target += 0.8;
    ahD += 0.18 * (target - ahD);
    suhuD += 0.15 * ((ac ? 25.5 : 27.3 + 0.55 * (last.suhu - 28)) + (rnd(t, 4) - 0.5) * 0.4 - suhuD);
    seri.push({
      t, pmLuar: last.pm25, pm10Luar: last.pm10, pmDalam: Math.max(2, pmD), rhLuar: last.rh, rhDalam: rhDariAh(ahD, suhuD),
      suhuLuar: last.suhu, suhuDalam: suhuD, lalin, berat, hujan, asap: asap.some((a) => a.t < t + MENIT15 && a.selesai >= t), ada,
    });
  }
  return seri;
}

export const ahDariTitik = (p: Titik) => ({ luar: kelembapanAbsolut(p.suhuLuar, p.rhLuar), dalam: kelembapanAbsolut(p.suhuDalam, p.rhDalam) });

/** Pecah total kendaraan per 15 menit menjadi jenis (estimasi, mengikuti pola jam). */
export function komposisi(t: number, lalin: number, berat: number) {
  const h = jamDesimal(t);
  const share = 0.6 + 0.1 * gauss(h, 7.4, 1.5) + 0.08 * gauss(h, 17.4, 1.6);
  const ringan = Math.max(lalin - berat, 0); const motor = Math.round(ringan * share);
  const bus = Math.round(berat * 0.35);
  return { motor, mobil: ringan - motor, bus, truk: berat - bus };
}
