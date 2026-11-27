"use client";
import { useState } from "react";
import { useRumah } from "@/lib/store";
import { GarisGrafik, Legenda } from "@/components/charts";
import { Judul, Kosong, PageHeader, Tag } from "@/components/ui";
import { AMBANG, ispuPm25, kelembapanAbsolut, rata } from "@/lib/engine";
import { fmtHari, fmtJam, wib, pad } from "@/lib/waktu";
import { fmt, jendela24 } from "@/lib/view";

type Tab = "pm" | "rh" | "ah";
export default function Udara() {
  const { seri, now, kejadian, wilayah, state, rentan } = useRumah(); const [tab, setTab] = useState<Tab>("pm");
  const { a, label } = jendela24(seri, now);
  if (!a.length) return <><PageHeader judul="Udara 24 jam terakhir" /><Kosong judul="Belum ada data" isi="Data akan muncul setelah data cuaca terbaca." /></>;
  const luar = (f: (p: (typeof a)[number]) => number) => a.map((p) => (p.ada ? f(p) : null));
  const batasRh = rentan ? AMBANG.rhLembap.ketat : AMBANG.rhLembap.standar;
  const batasPm = rentan ? AMBANG.pm25Buka.ketat : AMBANG.pm25Buka.standar;
  const defs = {
    pm: { s: [{ nama: "Halaman", warna: "#e0861f", nilai: luar((p) => p.pmLuar) }, { nama: "Dalam rumah (simulasi)", warna: "#006b54", nilai: a.map((p) => p.pmDalam), putus: true }], batas: { nilai: batasPm, teks: `batas buka ${batasPm}` }, sat: "µg/m³" },
    rh: { s: [{ nama: "Halaman", warna: "#e0861f", nilai: luar((p) => p.rhLuar) }, { nama: "Dalam rumah (simulasi)", warna: "#006b54", nilai: a.map((p) => p.rhDalam), putus: true }], batas: { nilai: batasRh, teks: `batas ${batasRh}%` }, sat: "%" },
    ah: { s: [{ nama: "Halaman", warna: "#e0861f", nilai: luar((p) => kelembapanAbsolut(p.suhuLuar, p.rhLuar)) }, { nama: "Dalam rumah (simulasi)", warna: "#006b54", nilai: a.map((p) => kelembapanAbsolut(p.suhuDalam, p.rhDalam)), putus: true }], batas: undefined, sat: "g/m³" },
  }[tab];
  const adaLuar = a.filter((p) => p.ada); const hilang = a.length - adaLuar.length;
  const puncak = adaLuar.reduce((m, p) => (p.pmLuar > m.pmLuar ? p : m), adaLuar[0] ?? a[0]);
  const dalamRata = rata(a.map((p) => p.pmDalam)); const luarRata = rata(adaLuar.map((p) => p.pmLuar));
  const k24 = kejadian.filter((k) => k.t > now - 24 * 3600e3);
  const terbaru: Record<string, { t: number; pm25: number; ispu: number; kat: string }> = {};
  for (const w of wilayah) if (!terbaru[w.wilayah] || w.t > terbaru[w.wilayah].t) terbaru[w.wilayah] = { t: w.t, pm25: w.pm25, ispu: w.ispu, kat: w.kategori };

  return (
    <div>
      <PageHeader judul="Udara 24 jam terakhir" sub="Bandingkan halaman dengan dalam rumah, lengkap dengan padatnya kendaraan." />
      <div className="grid gap-3 lg:grid-cols-5 lg:gap-4">
        <section className="card lg:col-span-3">
          <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl bg-canvas p-1" role="tablist" aria-label="Jenis grafik">
            {([["pm", "PM2.5"], ["rh", "Kelembapan"], ["ah", "Uap air"]] as [Tab, string][]).map(([k, t]) => (
              <button key={k} role="tab" aria-selected={tab === k} type="button" onClick={() => setTab(k)} className={`min-h-[38px] rounded-lg text-[13px] font-bold ${tab === k ? "bg-white text-ink shadow-card" : "text-ink-mute"}`}>{t}</button>
            ))}
          </div>
          <Legenda item={defs.s} />
          <GarisGrafik ariaLabel={`Grafik ${tab} 24 jam, halaman dibanding dalam rumah`} seri={defs.s} label={label} batas={defs.batas} satuan={defs.sat} batang={a.map((p) => p.lalin)} tinggi={190} />
          <p className="mt-1 text-[11px] text-ink-mute">Batang abu-abu: padatnya kendaraan (estimasi). Garis putus: simulasi. Garis terputus berarti data luar jam itu tidak tersedia{hilang ? ` (${Math.round(hilang / 4)} jam)` : ""}.</p>
        </section>

        <section className="card lg:col-span-2">
          <Judul>Intinya</Judul>
          <ul className="space-y-2.5 text-[13.5px] leading-relaxed text-ink-soft">
            <li>PM2.5 halaman tertinggi pukul <b className="text-ink">{fmtJam(puncak.t)}</b> ({fmt(puncak.pmLuar)} µg/m³, {ispuPm25(puncak.pmLuar).label.toLowerCase()}).</li>
            <li>Rata-rata 24 jam: halaman <b className="text-ink">{fmt(luarRata)}</b>, dalam rumah <b className="text-ink">{fmt(dalamRata)}</b> µg/m³. Pedoman WHO: maksimal 15.</li>
            <li>{dalamRata < luarRata ? `Dalam rumah sekitar ${Math.round((1 - dalamRata / luarRata) * 100)}% lebih bersih daripada halaman, bukti bahwa jendela tertutup membantu.` : "Dalam rumah tidak lebih bersih dari halaman, kemungkinan ada sumber di dalam."}</li>
          </ul>
        </section>

        <section className="card lg:col-span-3">
          <Judul>Kejadian 24 jam terakhir</Judul>
          {k24.length ? (
            <ol className="space-y-3">
              {k24.slice(0, 8).map((k) => (
                <li key={k.id} className="flex gap-3"><span className="w-12 shrink-0 text-[12.5px] font-extrabold text-ink">{fmtJam(k.t)}</span>
                  <div><div className="flex flex-wrap items-center gap-2"><p className="text-[13.5px] font-extrabold text-ink">{k.judul}</p><Tag tone={k.jenis === "asap" ? "red" : k.jenis === "jalan" ? "orange" : k.jenis === "lembap" ? "blue" : "green"}>{k.jenis === "jalan" ? "DARI LUAR" : k.jenis === "asap" ? "BAHAYA" : k.jenis === "lembap" ? "LEMBAP" : "DARI DALAM"}</Tag></div><p className="h-sub">{k.detail}</p></div></li>
              ))}
            </ol>
          ) : <p className="h-sub">Tidak ada lonjakan berarti dalam 24 jam terakhir.</p>}
        </section>

        <section className="card lg:col-span-2">
          <Judul>Pembanding wilayah</Judul>
          <div className="space-y-1.5">
            {Object.entries(terbaru).sort((x, y) => y[1].pm25 - x[1].pm25).map(([w, v]) => (
              <div key={w} className="flex items-center justify-between rounded-lg bg-canvas px-3 py-2 text-[13px]"><span className="font-bold text-ink">{w}</span><span className="font-extrabold" style={{ color: ispuPm25(v.pm25).warna }}>{fmt(v.pm25)} µg/m³</span></div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-ink-mute">Data arsip lima wilayah, terakhir {Object.values(terbaru)[0] ? `${fmtHari(Object.values(terbaru)[0].t)} ${pad(wib(Object.values(terbaru)[0].t).jam)}.00` : "-"} WIB. Hanya sebagai pembanding regional.</p>
        </section>
      </div>
      <p className="mt-3 text-[11.5px] text-ink-mute">Pengaturan aktif: {state.inv.penghuni_rentan.length ? "ambang ketat (ada penghuni rentan)" : "ambang standar"}.</p>
    </div>
  );
}
