import type {
  Inventaris, Kejadian, KunciKebutuhan, Saran, StatusJendela, Tingkat, Titik,
} from "./types";
import { HARI_MS, JAM, MENIT15, awalHari, fmtJam, jamDesimal, kunciHari, pad, wib } from "./waktu";

// ---------------------------------------------------------------------------
// Ambang batas. Nilai acuan resmi dipakai langsung; sisanya [Asumsi] dan perlu
// dikalibrasi dengan data rumah (lihat README bagian ambang).
// ---------------------------------------------------------------------------
export const AMBANG = {
  rhLembap: { standar: 60, ketat: 55 },
  rhAktivitasNaik: 8,
  marginAh: 1.0,
  selisihAhTetap: 2.0,
  pm25Buka: { standar: 25, ketat: 15 },
  pm10Buka: { standar: 50, ketat: 45 },
  pm25Bahaya: 55.4,
  pm25Who: 15,
  lonjakanMin: 10,
  lonjakanRasio: 1.5,
  hujanProb: 50,
  kuotaSaran: 3,
} as const;

export function kelembapanAbsolut(suhuC: number, rh: number) {
  const es = 6.112 * Math.exp((17.67 * suhuC) / (suhuC + 243.5));
  return (216.7 * ((rh / 100) * es)) / (273.15 + suhuC);
}

export function ispuPm25(v: number) {
  if (v <= 15.5) return { label: "Baik", warna: "#17956f", bg: "#e3f2ec" };
  if (v <= 55.4) return { label: "Sedang", warna: "#b7791f", bg: "#fdf0dc" };
  if (v <= 150.4) return { label: "Tidak sehat", warna: "#d9480f", bg: "#fdeadf" };
  if (v <= 250.4) return { label: "Sangat tidak sehat", warna: "#c2255c", bg: "#fbe8f0" };
  return { label: "Berbahaya", warna: "#862e9c", bg: "#f3e8f7" };
}

export const rata = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
export function median(a: number[]) {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
export function persentil(a: number[], p: number) {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y);
  const idx = (s.length - 1) * p;
  const lo = Math.floor(idx), hi = Math.ceil(idx);
  return s[lo] + (s[hi] - s[lo]) * (idx - lo);
}

// ---------------------------------------------------------------------------
// Ambang kendaraan dari data sendiri (persentil per jam). Syarat: >= 7 hari data.
// ---------------------------------------------------------------------------
export interface AmbangLalin {
  sepi: number; ramai: number; puncak: number; beratTinggi: number;
  polaJam: Record<number, number>;
  hariData: number;
}

export function ambangLalin(seri: Titik[]): AmbangLalin | null {
  const perJam = new Map<number, { n: number; b: number }>();
  for (const p of seri) {
    const k = Math.floor(p.t / JAM);
    const v = perJam.get(k) ?? { n: 0, b: 0 };
    v.n += p.lalin; v.b += p.berat;
    perJam.set(k, v);
  }
  const hariData = perJam.size / 24;
  if (hariData < 3) return null;
  const n = [...perJam.values()].map((v) => v.n);
  const b = [...perJam.values()].map((v) => v.b);
  const per: Record<number, number[]> = {};
  for (const [k, v] of perJam) (per[wib(k * JAM).jam] ??= []).push(v.n);
  const polaJam: Record<number, number> = {};
  for (let j = 0; j < 24; j++) polaJam[j] = Math.round(rata(per[j] ?? []));
  return {
    sepi: persentil(n, 0.25), ramai: persentil(n, 0.75), puncak: persentil(n, 0.9),
    beratTinggi: persentil(b, 0.9), polaJam, hariData: Math.round(hariData),
  };
}

// ---------------------------------------------------------------------------
// Keputusan ventilasi
// ---------------------------------------------------------------------------
export interface Keadaan {
  rhDalam: number; suhuDalam: number; rhLuar: number; suhuLuar: number;
  pm25Luar: number; pm10Luar: number; pm25Dalam: number;
  hujanSekarang: boolean; probHujan1Jam: number; lalinRamai: boolean; asap: boolean;
}

export interface HasilStatus { status: StatusJendela; alasan: string; ahDalam: number; ahLuar: number; lembap: boolean }

export function statusJendela(s: Keadaan, rentan: boolean): HasilStatus {
  const p = rentan ? "ketat" : "standar";
  const ahD = kelembapanAbsolut(s.suhuDalam, s.rhDalam);
  const ahL = kelembapanAbsolut(s.suhuLuar, s.rhLuar);
  const lembap = s.rhDalam > AMBANG.rhLembap[p];
  const dasar = { ahDalam: ahD, ahLuar: ahL, lembap };
  if (s.asap) return { status: "tutup", alasan: "Asap terdeteksi di halaman. Tutup semua jendela dan laporkan sumber asap ke pengurus RT.", ...dasar };
  if (s.hujanSekarang || s.probHujan1Jam >= AMBANG.hujanProb)
    return { status: "tutup", alasan: "Sedang atau akan hujan dalam 1 jam." + (lembap ? " Pakai AC mode dry, dehumidifier, atau penyerap lembap bila ada." : ""), ...dasar };
  if (lembap && ahL >= ahD - AMBANG.marginAh)
    return { status: "tutup", alasan: `Udara luar tidak lebih kering (luar ${ahL.toFixed(1)} vs dalam ${ahD.toFixed(1)} g/m³). Memakai alat pengering yang ada lebih efektif.`, ...dasar };
  const pmOk = s.pm25Luar <= AMBANG.pm25Buka[p] && s.pm10Luar <= AMBANG.pm10Buka[p];
  if (!pmOk || s.lalinRamai)
    return { status: "tunda", alasan: !pmOk ? "PM halaman masih di atas batas aman untuk membuka jendela." : "Jam sibuk kendaraan di depan rumah.", ...dasar };
  return { status: "buka", alasan: (lembap ? "Udara luar lebih kering dan PM rendah. " : "PM halaman rendah dan kendaraan sepi. ") + "Ventilasi silang selama kondisi ini bertahan.", ...dasar };
}

export function jamAmanTerdekat(ramalan: { jam: number; prob: number }[], pola: Record<number, number>, ramai: number | null, mulaiJam: number) {
  for (const r of ramalan) {
    if (r.jam <= mulaiJam && r.jam !== mulaiJam) continue;
    if (r.prob < AMBANG.hujanProb && (ramai === null || (pola[r.jam % 24] ?? 0) < ramai)) return r.jam % 24;
  }
  return null;
}

export function rataJamTerakhir(seri: Titik[], now: number, menit = 60) {
  const a = seri.filter((p) => p.t <= now && p.t > now - menit * 60000);
  const x = a.length ? a : seri.slice(-4);
  return {
    pmLuar: rata(x.map((p) => p.pmLuar)), pm10Luar: rata(x.map((p) => p.pm10Luar)),
    pmDalam: rata(x.map((p) => p.pmDalam)), rhLuar: rata(x.map((p) => p.rhLuar)),
    rhDalam: rata(x.map((p) => p.rhDalam)), suhuLuar: rata(x.map((p) => p.suhuLuar)),
    suhuDalam: rata(x.map((p) => p.suhuDalam)), lalin: x.reduce((s, p) => s + p.lalin, 0),
    asap: x.some((p) => p.asap),
  };
}

// ---------------------------------------------------------------------------
// Deteksi kejadian
// ---------------------------------------------------------------------------
function lonjakan(v: number[]): boolean[] {
  return v.map((x, i) => {
    const w = v.slice(Math.max(0, i - 12), i);
    if (w.length < 6) return false;
    const dasar = median(w);
    return x - dasar >= AMBANG.lonjakanMin && x >= dasar * AMBANG.lonjakanRasio;
  });
}

type Label = "asap" | "jalan" | "dalam" | "lembap" | "hujan" | "";

const JENDELA_MASAK: Record<string, [number, number]> = { pagi: [5, 8.5], siang: [10.5, 13.5], sore: [16, 19] };

function sedangMasak(t: number, inv: Inventaris) {
  const j = jamDesimal(t);
  return inv.masak.some((m) => JENDELA_MASAK[m] && j >= JENDELA_MASAK[m][0] && j <= JENDELA_MASAK[m][1]);
}

export function deteksiKejadian(seri: Titik[], inv: Inventaris, ambang: AmbangLalin | null): Kejadian[] {
  const n = seri.length;
  const lonjL = lonjakan(seri.map((p) => p.pmLuar));
  const lonjD = lonjakan(seri.map((p) => p.pmDalam));
  const label: Label[] = new Array(n).fill("");
  for (let i = 0; i < n; i++) {
    const p = seri[i];
    const luarBaru = lonjL.slice(Math.max(0, i - 3), i + 1).some(Boolean);
    const lalin1j = seri.slice(Math.max(0, i - 3), i + 1).reduce((s, q) => s + q.lalin, 0);
    const ramai = ambang ? lalin1j >= ambang.ramai : false;
    const naikRh = i >= 2 && p.rhDalam - seri[i - 2].rhDalam >= AMBANG.rhAktivitasNaik;
    if (!p.ada) continue;
    if (p.asap) label[i] = "asap";
    else if (lonjD[i] && luarBaru && ramai) label[i] = "jalan";
    else if (lonjD[i] && !luarBaru) label[i] = "dalam";
    else if (naikRh) label[i] = "lembap";
    else if (p.hujan && i > 0 && !seri[i - 1].hujan) label[i] = "hujan";
  }

  const hasil: Kejadian[] = [];
  let i = 0;
  while (i < n) {
    const lb = label[i];
    if (!lb) { i++; continue; }
    let j = i, gap = 0;
    for (let k = i + 1; k < n && gap <= 2; k++) {
      if (label[k] === lb) { j = k; gap = 0; } else gap++;
    }
    const seg = seri.slice(i, j + 1);
    const t = seri[i].t;
    const puncakDalam = Math.max(...seg.map((p) => p.pmDalam));
    const puncakLuar = Math.max(...seg.map((p) => p.pmLuar));
    const rhMaks = Math.max(...seg.map((p) => p.rhDalam));
    const masak = sedangMasak(t, inv);
    const lalinSeg = seg.reduce((s, p) => s + p.lalin, 0) * (4 / Math.max(seg.length, 1));
    const id = `kj-${t}`;
    const base = { id, t, selesai: seri[j].t + MENIT15 };

    if (lb === "asap") {
      hasil.push({ ...base, jenis: "asap", judul: "Asap terdeteksi di halaman",
        detail: `Kamera halaman mengenali asap atau api. PM2.5 halaman mencapai ${puncakLuar.toFixed(0)} µg/m³.`,
        tindak: "Tutup semua jendela dan laporkan ke pengurus RT.", puncak: puncakLuar,
        alasan: "Model deteksi asap di kamera mengenali asap atau api pada beberapa pengecekan berturut-turut. Asap yang menempel di kotak kendaraan (knalpot) diabaikan.", kunciSaran: null });
    } else if (lb === "jalan") {
      hasil.push({ ...base, jenis: "jalan", judul: "Polusi masuk dari jalan depan",
        detail: `PM2.5 halaman naik lebih dulu (${puncakLuar.toFixed(0)} µg/m³), lalu PM dalam rumah ikut naik ke ${puncakDalam.toFixed(0)} µg/m³. Sekitar ${Math.round(lalinSeg)} kendaraan per jam lewat.`,
        tindak: "Tutup jendela sisi jalan pada jam sibuk dan tutup celah bawah pintu.", puncak: puncakDalam,
        alasan: "PM halaman melonjak, PM dalam rumah menyusul dalam 45 menit, dan jumlah kendaraan 1 jam berada di atas ambang ramai hasil kalibrasi kamera Anda.", kunciSaran: "polusi_jalan" });
    } else if (lb === "dalam") {
      const dapur = masak;
      const nyamuk = !dapur && inv.obat_nyamuk_bakar && jamDesimal(t) >= 18.5;
      hasil.push({ ...base, jenis: "dalam",
        judul: dapur ? "Asap dari aktivitas memasak" : nyamuk ? "Asap obat nyamuk bakar" : "Sumber dari dalam rumah",
        detail: dapur
          ? `PM dalam rumah naik ke ${puncakDalam.toFixed(0)} µg/m³ saat jam masak, sementara PM halaman tetap rendah.`
          : nyamuk ? `PM dalam rumah naik ke ${puncakDalam.toFixed(0)} µg/m³ pada malam hari, bertepatan dengan kebiasaan memakai obat nyamuk bakar.`
          : `PM dalam rumah naik ke ${puncakDalam.toFixed(0)} µg/m³ di luar jadwal yang Anda isi. Cek sumber yang tidak terjadwal.`,
        tindak: dapur ? "Nyalakan exhaust atau buka jendela dapur saat memasak." : nyamuk ? "Ganti dengan kelambu atau obat nyamuk elektrik." : "Cari sumber asap, debu, atau aerosol di dalam rumah.",
        puncak: puncakDalam,
        alasan: "PM dalam rumah melonjak sementara PM halaman tidak, sehingga sumbernya hampir pasti berada di dalam rumah." + (dapur ? " Waktunya cocok dengan jam masak yang Anda isi." : ""),
        kunciSaran: dapur ? "asap_dapur" : "sumber_dalam" });
    } else if (lb === "lembap") {
      hasil.push({ ...base, jenis: "lembap", judul: "Kelembapan naik karena aktivitas",
        detail: `Kelembapan dalam rumah naik sampai ${rhMaks.toFixed(0)}% dalam 30 menit. Biasanya akibat memasak, mandi, atau menjemur pakaian di dalam.`,
        tindak: "Kurangi uap: tutup panci saat memasak, nyalakan exhaust, jemur di luar.", puncak: rhMaks,
        alasan: "Kelembapan dalam rumah naik 8 poin atau lebih dalam 30 menit, pola khas uap dari aktivitas.", kunciSaran: "lembap_umum" });
    } else {
      hasil.push({ ...base, jenis: "hujan", judul: "Hujan turun",
        detail: "Hujan terdeteksi. Jendela otomatis disarankan tertutup sampai hujan reda.", tindak: "Tutup jendela yang menghadap hujan.", puncak: 0,
        alasan: "Data cuaca menunjukkan hujan pada jam ini.", kunciSaran: null });
    }
    i = j + 1;
  }
  return hasil.filter((k) => k.jenis !== "hujan");
}

// ---------------------------------------------------------------------------
// Sumber lembap tetap: AH dalam jauh di atas AH luar pada dini hari >= 3 malam
// ---------------------------------------------------------------------------
export function lembapTetap(seri: Titik[]) {
  const malam = new Map<number, number[]>();
  for (const p of seri) {
    const j = wib(p.t).jam;
    if (j >= 0 && j < 5) {
      const d = kunciHari(p.t);
      (malam.get(d) ?? malam.set(d, []).get(d)!).push(
        kelembapanAbsolut(p.suhuDalam, p.rhDalam) - kelembapanAbsolut(p.suhuLuar, p.rhLuar),
      );
    }
  }
  const hari = [...malam.entries()].sort((a, b) => a[0] - b[0]).slice(-7);
  const selisih = hari.map(([, v]) => median(v));
  const jumlah = selisih.filter((s) => s >= AMBANG.selisihAhTetap).length;
  return { malam: selisih.length, jumlah, tetap: jumlah >= 3, rataSelisih: rata(selisih) };
}

// ---------------------------------------------------------------------------
// Ringkasan 7 hari
// ---------------------------------------------------------------------------
export interface RingkasanMinggu {
  mulai: number; akhir: number;
  jamLembapPerHari: number; pm25Rata: number; jamPmDiAtas15: number; jamPuncak: number;
  rhPerHari: { hari: number; jam: number }[];
  hariAman: number;
  porsiLuar: number; porsiDalam: number; nLonjakan: number;
  jamLembapJamKe: number[]; // 24 nilai: rata-rata RH per jam-hari
}

export function ringkasanMinggu(seri: Titik[], akhir: number, kejadian: Kejadian[]): RingkasanMinggu {
  const mulai = akhir - 7 * HARI_MS;
  const a = seri.filter((p) => p.t > mulai && p.t <= akhir);
  const perJam = new Map<number, Titik[]>();
  for (const p of a) (perJam.get(Math.floor(p.t / JAM)) ?? perJam.set(Math.floor(p.t / JAM), []).get(Math.floor(p.t / JAM))!).push(p);
  const jam = [...perJam.entries()].map(([k, v]) => ({ k, pm: rata(v.map((x) => x.pmDalam)), rh: rata(v.map((x) => x.rhDalam)) }));
  const perHari = new Map<number, number>();
  for (const h of jam) if (h.rh > AMBANG.rhLembap.standar) perHari.set(kunciHari(h.k * JAM), (perHari.get(kunciHari(h.k * JAM)) ?? 0) + 1);
  const hariUnik = [...new Set(jam.map((h) => kunciHari(h.k * JAM)))].sort((x, y) => x - y);
  const rhPerHari = hariUnik.map((d) => ({ hari: d * HARI_MS - 7 * 3600e3, jam: perHari.get(d) ?? 0 }));
  const pmPerJamHari: number[][] = Array.from({ length: 24 }, () => []);
  const rhJam: number[][] = Array.from({ length: 24 }, () => []);
  for (const h of jam) { pmPerJamHari[wib(h.k * JAM).jam].push(h.pm); rhJam[wib(h.k * JAM).jam].push(h.rh); }
  const mean24 = pmPerJamHari.map(rata);
  const kj = kejadian.filter((k) => k.t > mulai && k.t <= akhir && (k.jenis === "jalan" || k.jenis === "dalam"));
  const luar = kj.filter((k) => k.jenis === "jalan").length;
  const total = kj.length || 1;
  const pmHarian = new Map<number, number[]>();
  for (const h of jam) (pmHarian.get(kunciHari(h.k * JAM)) ?? pmHarian.set(kunciHari(h.k * JAM), []).get(kunciHari(h.k * JAM))!).push(h.pm);
  return {
    mulai, akhir,
    jamLembapPerHari: rhPerHari.length ? rata(rhPerHari.map((x) => x.jam)) : 0,
    pm25Rata: rata(jam.map((h) => h.pm)),
    jamPmDiAtas15: jam.filter((h) => h.pm > AMBANG.pm25Who).length,
    jamPuncak: mean24.indexOf(Math.max(...mean24)),
    rhPerHari,
    hariAman: [...pmHarian.values()].filter((v) => rata(v) <= AMBANG.pm25Who).length,
    porsiLuar: Math.round((luar / total) * 100), porsiDalam: Math.round(((kj.length - luar) / total) * 100), nLonjakan: kj.length,
    jamLembapJamKe: rhJam.map(rata),
  };
}

// ---------------------------------------------------------------------------
// Saran sesuai peralatan (tingkatan: alat ada > tanpa biaya > biaya rendah > investasi)
// ---------------------------------------------------------------------------
export const URUTAN: Tingkat[] = ["alat_ada", "tanpa_biaya", "biaya_rendah", "investasi"];
export const NAMA_TINGKAT: Record<Tingkat, string> = {
  alat_ada: "Pakai alat yang sudah ada", tanpa_biaya: "Tanpa biaya", biaya_rendah: "Biaya rendah", investasi: "Investasi",
};
export const KATALOG: Record<KunciKebutuhan, Partial<Record<Tingkat, string>>> = {
  asap_dapur: {
    alat_ada: "Nyalakan exhaust fan atau cooker hood selama memasak dan beberapa menit sesudahnya.",
    tanpa_biaya: "Buka jendela dapur saat memasak bila udara luar baik, dan tutup panci saat merebus.",
    biaya_rendah: "Arahkan kipas angin ke luar jendela dapur.",
    investasi: "Pasang exhaust fan dinding atau cooker hood.",
  },
  lembap_umum: {
    alat_ada: "Nyalakan AC mode dry atau dehumidifier pada jam yang disarankan.",
    tanpa_biaya: "Ventilasi silang saat udara luar lebih kering dan PM rendah, jemur pakaian di luar, dan perbaiki kebocoran.",
    biaya_rendah: "Pakai penyerap lembap untuk lemari dan ruang kecil.",
    investasi: "Beli dehumidifier.",
  },
  polusi_jalan: {
    alat_ada: "Nyalakan penjernih udara HEPA di kamar tidur pada jam sibuk kendaraan.",
    tanpa_biaya: "Tutup jendela sisi jalan pada jam sibuk dan tutup celah bawah pintu.",
    biaya_rendah: "Pasang filter udara di bagian belakang kipas angin.",
    investasi: "Beli penjernih udara HEPA.",
  },
  sumber_dalam: {
    tanpa_biaya: "Tidak merokok di dalam rumah dan ganti obat nyamuk bakar dengan kelambu.",
    biaya_rendah: "Gunakan obat nyamuk elektrik.",
  },
};
export const NAMA_KEBUTUHAN: Record<KunciKebutuhan, string> = {
  asap_dapur: "Asap dapur", lembap_umum: "Kelembapan tinggi", polusi_jalan: "Polusi dari jalan", sumber_dalam: "Sumber dalam rumah",
};

export function alatTersedia(k: KunciKebutuhan, inv: Inventaris) {
  switch (k) {
    case "asap_dapur": return inv.exhaust_dapur === "berfungsi";
    case "lembap_umum": return inv.ac === "dry" || inv.dehumidifier;
    case "polusi_jalan": return inv.hepa;
    default: return false;
  }
}

/** Jam bermasalah rata-rata per hari untuk tiap kebutuhan (7 hari terakhir). */
export function jamBermasalah(seri: Titik[], akhir: number, kejadian: Kejadian[], inv: Inventaris) {
  const mulai = akhir - 7 * HARI_MS;
  const lembapJam = new Set<number>();
  const perJam = new Map<number, number[]>();
  for (const p of seri) if (p.t > mulai && p.t <= akhir) (perJam.get(Math.floor(p.t / JAM)) ?? perJam.set(Math.floor(p.t / JAM), []).get(Math.floor(p.t / JAM))!).push(p.rhDalam);
  const ambang = inv.penghuni_rentan.length || inv.noda_jamur !== "tidak" ? AMBANG.rhLembap.ketat : AMBANG.rhLembap.standar;
  for (const [k, v] of perJam) if (rata(v) > ambang) lembapJam.add(k);
  const hasil: Record<KunciKebutuhan, number> = { asap_dapur: 0, lembap_umum: lembapJam.size / 7, polusi_jalan: 0, sumber_dalam: 0 };
  for (const k of kejadian) {
    if (k.t > mulai && k.t <= akhir && k.kunciSaran && k.kunciSaran !== "lembap_umum") {
      hasil[k.kunciSaran] += Math.max((k.selesai - k.t) / JAM, 0.25) / 7;
    }
  }
  return hasil;
}

export function pilihSaran(jam: Record<KunciKebutuhan, number>, inv: Inventaris, tidakDijalankan: Record<string, number>, n = 3) {
  const hasil: { kunci: KunciKebutuhan; tingkat: Tingkat; teks: string; jam: number }[] = [];
  const urut = (Object.keys(jam) as KunciKebutuhan[]).filter((k) => jam[k] > 0.05).sort((a, b) => jam[b] - jam[a]);
  for (const k of urut) {
    const awal = alatTersedia(k, inv) ? 0 : 1;
    for (const tg of URUTAN.slice(awal)) {
      const teks = KATALOG[k][tg];
      if (teks && (tidakDijalankan[teks] ?? 0) < 2) { hasil.push({ kunci: k, tingkat: tg, teks, jam: jam[k] }); break; }
    }
    if (hasil.length === n) break;
  }
  return hasil;
}

/** Jam saran dipicu: jam puncak masalah menurut kejadian/pola. */
export function jamSaran(kunci: KunciKebutuhan, seri: Titik[], akhir: number, inv: Inventaris, kejadian: Kejadian[]): string {
  const mulai = akhir - 7 * HARI_MS;
  if (kunci === "lembap_umum") {
    const per: number[][] = Array.from({ length: 24 }, () => []);
    for (const p of seri) if (p.t > mulai && p.t <= akhir) per[wib(p.t).jam].push(p.rhDalam);
    const m = per.map(rata);
    const j = m.indexOf(Math.max(...m));
    return `${pad(j)}.00`;
  }
  const k = kejadian.filter((x) => x.kunciSaran === kunci && x.t > mulai);
  if (!k.length) return "07.00";
  const cnt: number[] = new Array(24).fill(0);
  for (const x of k) cnt[wib(x.t).jam]++;
  const j = cnt.indexOf(Math.max(...cnt));
  return `${pad(j)}.00`;
}

export function buatSaran(seri: Titik[], akhir: number, inv: Inventaris, kejadian: Kejadian[], tidakDijalankan: Record<string, number>): Saran[] {
  const jam = jamBermasalah(seri, akhir, kejadian, inv);
  return pilihSaran(jam, inv, tidakDijalankan).map((s, i) => ({
    id: `sr-${s.kunci}-${s.tingkat}`,
    kunci: s.kunci, tingkat: s.tingkat, teks: s.teks,
    jam: jamSaran(s.kunci, seri, akhir, inv, kejadian),
    jamBermasalah: s.jam,
    alasan: `${NAMA_KEBUTUHAN[s.kunci]} menyumbang sekitar ${s.jam.toFixed(1)} jam bermasalah per hari minggu ini.` +
      (alatTersedia(s.kunci, inv) ? " Anda sudah punya alatnya, jadi cukup dipakai pada jam yang tepat." : " Alat yang dibutuhkan belum ada, jadi disarankan cara termurah lebih dulu."),
  })).slice(0, AMBANG.kuotaSaran);
}

export const fmtJamMenit = (t: number) => fmtJam(t);
export { awalHari };
