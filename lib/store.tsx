"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CatatanGejala, Inventaris, Kejadian, LogTindakan, Pengaturan, Saran, Titik } from "./types";
import { ambilTeks, parseAsap, parseCuaca, parseWilayah, type AsapLog, type CuacaRow, type WilayahRow } from "./cuaca";
import { INVENTARIS_AWAL, buatSeri } from "./data";
import {
  type AmbangLalin, type HasilStatus, type Keadaan, type RingkasanMinggu, ambangLalin, buatSaran, deteksiKejadian,
  lembapTetap, ringkasanMinggu, statusJendela,
} from "./engine";
import { JAM, fmtHari, fmtJam } from "./waktu";

const KEY = "airhg:v2";
interface Simpanan { inv: Inventaris; onboarded: boolean; log: LogTindakan[]; gejala: CatatanGejala[]; pengaturan: Pengaturan; peragaan: boolean }
const AWAL: Simpanan = { inv: INVENTARIS_AWAL, onboarded: false, log: [], gejala: [], pengaturan: { jamTenangAktif: true, batasSaran: 3, bagiRT: true }, peragaan: false };

export interface Ctx {
  ready: boolean; now: number; nowAsli: number; sumber: "live" | "arsip" | "kosong";
  rows: CuacaRow[]; wilayah: WilayahRow[]; asap: AsapLog[]; seri: Titik[]; ambang: AmbangLalin | null;
  rowNow: CuacaRow | null; keadaan: Keadaan | null; depan: HasilStatus | null; belakang: HasilStatus | null;
  dalamNow: Titik | null; lalin1j: number; ramai: boolean;
  kejadian: Kejadian[]; saran: Saran[]; ringkas: RingkasanMinggu; lembapTetap: ReturnType<typeof lembapTetap>;
  hariData: number; rentan: boolean;
  state: Simpanan; update: (p: Partial<Simpanan>) => void; setInv: (i: Inventaris) => void; selesaiOnboarding: (i: Inventaris) => void;
  tandai: (s: Saran, ya: boolean) => void; tambahGejala: (jenis: string, catatan: string) => void; reset: () => void; konteks: () => string;
}

const C = createContext<Ctx | null>(null);
export const useRumah = () => { const c = useContext(C); if (!c) throw new Error("HouseProvider hilang"); return c; };

export function HouseProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [nowAsli, setNow] = useState(0);
  const [state, setState] = useState<Simpanan>(AWAL);
  const [rows, setRows] = useState<CuacaRow[]>([]);
  const [sumber, setSumber] = useState<Ctx["sumber"]>("kosong");
  const [wilayah, setWilayah] = useState<WilayahRow[]>([]);
  const [asap, setAsap] = useState<AsapLog[]>([]);

  useEffect(() => {
    try { const s = localStorage.getItem(KEY); if (s) setState({ ...AWAL, ...JSON.parse(s) }); } catch { /* abaikan */ }
    setNow(Date.now());
    let batal = false;
    const muat = async () => {
      let csv: string | null = null; let src: Ctx["sumber"] = "arsip";
      try {
        const r = await fetch("/api/cuaca", { cache: "no-store" }); const j = await r.json();
        if (j.ok && j.csv) { csv = j.csv; src = "live"; }
      } catch { /* pakai arsip */ }
      if (!csv) csv = await ambilTeks("/data/data_cuaca.csv");
      if (batal) return;
      if (csv) { const p = parseCuaca(csv); if (p.length) { setRows(p); setSumber(src); } }
    };
    muat();
    ambilTeks("/data/data_per_jam.csv").then((t) => !batal && t && setWilayah(parseWilayah(t)));
    ambilTeks("/data/kejadian_asap.csv").then((t) => !batal && t && setAsap(parseAsap(t)));
    setReady(true);
    const a = setInterval(() => setNow(Date.now()), 30000);
    const b = setInterval(muat, 10 * 60 * 1000);
    return () => { batal = true; clearInterval(a); clearInterval(b); };
  }, []);

  const simpan = useCallback((s: Simpanan) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* abaikan */ } }, []);
  const update = useCallback((p: Partial<Simpanan>) => setState((s) => { const n = { ...s, ...p }; simpan(n); return n; }), [simpan]);

  const now = useMemo(() => {
    if (!nowAsli) return 0;
    if (state.peragaan && rows.length) return rows[rows.length - 1].t + 30 * 60000;
    return nowAsli;
  }, [nowAsli, state.peragaan, rows]);

  const d = useMemo(() => {
    const inv = state.inv;
    const seri = rows.length && now ? buatSeri(rows, inv, now, asap) : [];
    const ambang = ambangLalin(seri);
    const kejadian = deteksiKejadian(seri, inv, ambang).sort((a, b) => b.t - a.t);
    const rowNow = rows.find((r) => r.t === Math.floor(now / JAM) * JAM) ?? null;
    const dalamNow = seri.length ? [...seri].reverse().find((p) => p.t <= now) ?? null : null;
    const lalin1j = seri.filter((p) => p.t <= now && p.t > now - JAM).reduce((s, p) => s + p.lalin, 0);
    const ramai = ambang ? lalin1j >= ambang.ramai : false;
    const rentan = inv.penghuni_rentan.length > 0;
    let keadaan: Keadaan | null = null; let depan: HasilStatus | null = null; let belakang: HasilStatus | null = null;
    if (rowNow && dalamNow) {
      const asapSkrg = seri.some((p) => p.asap && p.t > now - 30 * 60000 && p.t <= now);
      keadaan = {
        rhDalam: dalamNow.rhDalam, suhuDalam: dalamNow.suhuDalam, rhLuar: rowNow.rh, suhuLuar: rowNow.suhu, pm25Luar: rowNow.pm25, pm10Luar: rowNow.pm10,
        pm25Dalam: dalamNow.pmDalam, hujanSekarang: rowNow.hujanMm > 0, probHujan1Jam: rowNow.probHujanNext, lalinRamai: ramai, asap: asapSkrg,
      };
      depan = statusJendela(keadaan, rentan);
      belakang = inv.jendela_sisi_non_jalan ? statusJendela({ ...keadaan, lalinRamai: false }, rentan) : depan;
    }
    const tidakDijalankan: Record<string, number> = {};
    for (const l of state.log) if (l.dijalankan === false) tidakDijalankan[l.teks] = (tidakDijalankan[l.teks] ?? 0) + 1;
    const saran = seri.length ? buatSaran(seri, now, inv, kejadian, tidakDijalankan) : [];
    const ringkas = ringkasanMinggu(seri, now, kejadian);
    const hariData = seri.length ? Math.min(7, Math.round(((now - seri[0].t) / (24 * JAM)) * 10) / 10) : 0;
    return { seri, ambang, kejadian, rowNow, dalamNow, lalin1j, ramai, rentan, keadaan, depan, belakang, saran, ringkas, hariData, lembapTetap: lembapTetap(seri) };
  }, [rows, now, state.inv, state.log, asap]);

  const tandai = useCallback((s: Saran, ya: boolean) => setState((st) => {
    const hari = new Date(now || Date.now()).toDateString();
    const id = `${s.id}-${hari}`;
    const log = [{ id, waktu: now || Date.now(), teks: s.teks, dijalankan: ya }, ...st.log.filter((l) => l.id !== id)].slice(0, 100);
    const n = { ...st, log }; simpan(n); return n;
  }), [now, simpan]);

  const tambahGejala = useCallback((jenis: string, catatan: string) => setState((st) => {
    const n = { ...st, gejala: [{ id: `g-${Date.now()}`, waktu: now || Date.now(), jenis, catatan }, ...st.gejala].slice(0, 100) }; simpan(n); return n;
  }), [now, simpan]);

  const konteks = useCallback(() => {
    const r = d.rowNow; const w = d.dalamNow; const inv = state.inv;
    const L: string[] = [`Waktu: ${fmtHari(now)} pukul ${fmtJam(now)} WIB. Lokasi: Jl. Manggarai Utara 2, Jakarta.`];
    if (r) L.push(`Luar rumah (data nyata jam ini): PM2.5 ${r.pm25} µg/m³ (${r.kategori}), PM10 ${r.pm10}, suhu ${r.suhu}°C, kelembapan ${r.rh}%, uap air ${r.ah} g/m³, cuaca ${r.cuaca}, peluang hujan 1 jam ke depan ${r.probHujanNext}%.`);
    else L.push("Data cuaca dan PM jam ini belum tersedia (batas API), jadi status jendela tidak dapat ditentukan.");
    if (w) L.push(`Dalam rumah (SIMULASI): PM2.5 ${w.pmDalam.toFixed(0)} µg/m³, kelembapan ${w.rhDalam.toFixed(0)}%, suhu ${w.suhuDalam.toFixed(1)}°C.`);
    if (d.depan) L.push(`Status jendela depan: ${d.depan.status.toUpperCase()} (${d.depan.alasan}). Jendela belakang: ${d.belakang?.status.toUpperCase()}.`);
    L.push(`Kendaraan 1 jam terakhir (estimasi): ${d.lalin1j}${d.ambang ? `, ambang ramai ${Math.round(d.ambang.ramai)}` : ""}.`);
    L.push(`Ringkasan ${d.hariData} hari data: rata-rata PM2.5 dalam rumah ${d.ringkas.pm25Rata.toFixed(0)} µg/m³, jam lembap per hari ${d.ringkas.jamLembapPerHari.toFixed(0)}, porsi lonjakan dari luar ${d.ringkas.porsiLuar}% dan dari dalam ${d.ringkas.porsiDalam}%, jam PM puncak ${d.ringkas.jamPuncak}.00.`);
    if (d.kejadian.length) L.push("Kejadian terbaru: " + d.kejadian.slice(0, 4).map((k) => `${fmtHari(k.t)} ${fmtJam(k.t)} ${k.judul}`).join("; ") + ".");
    if (d.saran.length) L.push("Saran aktif: " + d.saran.map((s) => `${s.jam} ${s.teks}`).join(" | "));
    L.push(`Peralatan: exhaust dapur ${inv.exhaust_dapur}, AC ${inv.ac}, dehumidifier ${inv.dehumidifier ? "ada" : "tidak"}, HEPA ${inv.hepa ? "ada" : "tidak"}, kipas ${inv.kipas ? "ada" : "tidak"}; penghuni rentan: ${inv.penghuni_rentan.join(", ") || "tidak ada"}; obat nyamuk bakar: ${inv.obat_nyamuk_bakar ? "ya" : "tidak"}; noda jamur: ${inv.noda_jamur}.`);
    return L.join("\n");
  }, [d, state.inv, now]);

  const v: Ctx = {
    ready: ready && nowAsli > 0, now, nowAsli, sumber, rows, wilayah, asap, ...d, state, update,
    setInv: (i) => update({ inv: i }), selesaiOnboarding: (i) => update({ inv: i, onboarded: true }), tandai, tambahGejala,
    reset: () => { try { localStorage.removeItem(KEY); } catch { /* */ } setState(AWAL); }, konteks,
  };
  return <C.Provider value={v}>{children}</C.Provider>;
}


