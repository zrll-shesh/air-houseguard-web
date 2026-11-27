import type { StatusJendela, Titik } from "./types";
import { HARI_MS, JAM, awalHari, pad, wib } from "./waktu";
import { rata } from "./engine";

export const STATUS: Record<StatusJendela, { label: string; tone: "green" | "orange" | "red"; judul: (s: string) => string; warna: string }> = {
  buka: { label: "BUKA", tone: "green", judul: (s) => `Aman membuka jendela ${s} sekarang`, warna: "#17956f" },
  tunda: { label: "TUNDA", tone: "orange", judul: (s) => `Tunda membuka jendela ${s}`, warna: "#e0861f" },
  tutup: { label: "TUTUP", tone: "red", judul: (s) => `Tutup jendela ${s} sekarang`, warna: "#d92d20" },
};

/** 24 jam terakhir pada resolusi 15 menit. Nilai luar null bila datanya memang tidak tersedia. */
export function jendela24(seri: Titik[], now: number) {
  const a = seri.filter((p) => p.t <= now && p.t > now - HARI_MS);
  const label = a.map((p, i) => { const w = wib(p.t); return w.menit === 0 && w.jam % 4 === 0 ? pad(w.jam) : ""; });
  return { a, label };
}

/** Rata-rata per jam-hari untuk hari ini (indeks 0..23); jam belum lewat = null. */
export function perJamHariIni(seri: Titik[], now: number, f: (p: Titik) => number): (number | null)[] {
  const mulai = awalHari(now); const out: (number | null)[] = [];
  for (let j = 0; j < 24; j++) {
    const a = seri.filter((p) => p.t >= mulai + j * JAM && p.t < mulai + (j + 1) * JAM && p.t <= now);
    out.push(a.length ? rata(a.map(f)) : null);
  }
  return out;
}

export const fmt = (v: number | null | undefined, d = 0) => (v == null || !Number.isFinite(v) ? "-" : v.toFixed(d).replace(".", ","));
export const ranking = (a: number, b: number) => (a < b ? "lebih rendah" : "lebih tinggi");
