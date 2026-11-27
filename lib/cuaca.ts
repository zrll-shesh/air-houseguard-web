import { JAM } from "./waktu";

export interface CuacaRow {
  t: number; suhu: number; rh: number; ah: number; embun: number; hujanMm: number; cuaca: string;
  angin: number; pm25: number; pm10: number; no2: number; co: number; ispu: number; kategori: string;
  tNext: number; suhuNext: number; rhNext: number; probHujanNext: number; cuacaNext: string;
  pm25Next: number; pm10Next: number; ispuNext: number; hujanDalam1Jam: boolean; permukaanKering: boolean; diambil: string;
}

export interface WilayahRow { wilayah: string; t: number; pm25: number; pm10: number; ispu: number; kategori: string; pm25Next: number; ispuNext: number; tren: number }

export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cur = ""; let q = false;
  const s = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur.replace(/\r$/, "")); rows.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur.length || row.length) { row.push(cur.replace(/\r$/, "")); rows.push(row); }
  return rows.filter((r) => r.length > 1 && r.some((x) => x.trim() !== ""));
}

const num = (v: string | undefined) => { const n = parseFloat((v ?? "").replace(",", ".")); return Number.isFinite(n) ? n : NaN; };
export function waktuWib(v: string | undefined): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec((v ?? "").trim());
  if (!m) return NaN;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - 7 * JAM;
}

function tabel(text: string) {
  const r = parseCsv(text); if (r.length < 2) return [];
  const h = r[0].map((x) => x.trim());
  return r.slice(1).map((c) => Object.fromEntries(h.map((k, i) => [k, c[i] ?? ""])) as Record<string, string>);
}

export function parseCuaca(text: string): CuacaRow[] {
  const per = new Map<number, CuacaRow>();
  for (const r of tabel(text)) {
    const t = waktuWib(r["Waktu (WIB)"]); const pm25 = num(r["PM2.5 Sekarang"]);
    if (!Number.isFinite(t) || !Number.isFinite(pm25)) continue;
    per.set(t, {
      t, suhu: num(r["Suhu (°C)"]), rh: num(r["Kelembapan (%)"]), ah: num(r["Kelembapan Absolut (g/m³)"]), embun: num(r["Titik Embun (°C)"]),
      hujanMm: num(r["Hujan (mm)"]) || 0, cuaca: r["Cuaca"], angin: num(r["Angin (km/j)"]), pm25, pm10: num(r["PM10 Sekarang"]),
      no2: num(r["NO2 (µg/m³)"]), co: num(r["CO (µg/m³)"]), ispu: num(r["ISPU Sekarang"]), kategori: r["Kategori Sekarang"],
      tNext: waktuWib(r["Waktu +1 Jam (WIB)"]), suhuNext: num(r["Suhu +1 Jam"]), rhNext: num(r["Kelembapan +1 Jam"]),
      probHujanNext: num(r["Peluang Hujan +1 Jam (%)"]), cuacaNext: r["Cuaca +1 Jam"], pm25Next: num(r["PM2.5 +1 Jam"]),
      pm10Next: num(r["PM10 +1 Jam"]), ispuNext: num(r["ISPU +1 Jam"]), hujanDalam1Jam: /ya/i.test(r["Hujan dalam 1 Jam"] ?? ""),
      permukaanKering: /ya/i.test(r["Permukaan Kering"] ?? ""), diambil: r["Diambil Pada"],
    });
  }
  return [...per.values()].sort((a, b) => a.t - b.t);
}

export function parseWilayah(text: string): WilayahRow[] {
  return tabel(text).map((r) => ({
    wilayah: r["Wilayah"], t: waktuWib(r["Waktu (WIB)"]), pm25: num(r["PM2.5 Sekarang"]), pm10: num(r["PM10 Sekarang"]),
    ispu: num(r["ISPU Sekarang"]), kategori: r["Kategori Sekarang"], pm25Next: num(r["PM2.5 +1 Jam"]), ispuNext: num(r["ISPU +1 Jam"]), tren: num(r["Tren 1 Jam"]),
  })).filter((r) => Number.isFinite(r.t) && Number.isFinite(r.pm25));
}

export interface AsapLog { t: number; selesai: number; jenis: string; conf: number; foto: string }
export function parseAsap(text: string): AsapLog[] {
  const out = new Map<number, AsapLog>();
  for (const r of tabel(text)) {
    const t = waktuWib(r["waktu_mulai"]); if (!Number.isFinite(t)) continue;
    const prev = out.get(t);
    const selesai = waktuWib(r["waktu_selesai"]);
    out.set(t, {
      t, selesai: Number.isFinite(selesai) ? selesai : (prev?.selesai ?? t + 30000), jenis: r["jenis"] || prev?.jenis || "api",
      conf: Math.max(num(r["conf_maks"]) || 0, prev?.conf ?? 0),
      foto: "/demo/" + (r["foto"] || "").split(/[\\/]/).pop(),
    });
  }
  return [...out.values()].sort((a, b) => a.t - b.t);
}

export async function ambilTeks(url: string): Promise<string | null> {
  try { const r = await fetch(url, { cache: "no-store" }); return r.ok ? await r.text() : null; } catch { return null; }
}
