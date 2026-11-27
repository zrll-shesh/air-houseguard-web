"use client";
import { useRumah } from "@/lib/store";
import { Judul, PageHeader, Pill } from "@/components/ui";
import { ispuPm25 } from "@/lib/engine";
import { fmt } from "@/lib/view";

export default function RT() {
  const { state, ringkas: R, kejadian, rows, hariData, now } = useRumah();
  const luar = rows.filter((r) => r.t > now - 7 * 864e5 && r.t <= now);
  const jamBuruk = luar.filter((r) => r.pm25 > 55.4).length; const persen = luar.length ? Math.round((jamBuruk / luar.length) * 100) : 0;
  const pm = luar.length ? luar.reduce((s, r) => s + r.pm25, 0) / luar.length : 0;
  const hit = (j: string) => kejadian.filter((k) => k.jenis === j && k.t > now - 7 * 864e5).length;
  const sumber = [["Asap kendaraan dan jalan", hit("jalan") + hit("jalan")], ["Asap dapur dan sumber dalam", hit("dalam")], ["Asap atau api terdeteksi", hit("asap")]] as const;
  const maks = Math.max(...sumber.map((s) => s[1]), 1);
  return (
    <div>
      <PageHeader judul={`Laporan ${state.inv.rt}`} sub={`Gabungan data ${hariData.toFixed(1).replace(".", ",")} hari terakhir, tanpa data pribadi rumah.`} />
      {!state.pengaturan.bagiRT && <p className="mb-3 rounded-xl bg-warn-tint p-3 text-[12.5px] font-semibold text-warn-ink" role="status">Berbagi ke RT sedang dimatikan di pengaturan Rumah. Ini hanya pratinjau.</p>}
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        <section className="rounded-card p-4 text-white lg:col-span-2" style={{ background: "linear-gradient(160deg,#0b2f25,#08241c)" }}>
          <p className="text-[12px] font-semibold text-white/70">Jam udara tidak sehat (PM2.5 di atas 55,4) dalam periode ini</p>
          <p className="mt-0.5 text-[42px] font-extrabold leading-none">{persen}%</p>
          <p className="mt-1.5 max-w-xl text-[13px] text-white/80">Rata-rata PM2.5 wilayah {fmt(pm)} µg/m³ ({ispuPm25(pm).label.toLowerCase()}). Pedoman WHO hanya 15 µg/m³ untuk rata-rata 24 jam.</p>
        </section>
        <section className="card"><Judul>Sumber yang sering muncul</Judul>
          <div className="space-y-3">{sumber.map(([k, v]) => <div key={k}><div className="mb-1 flex justify-between text-[13px]"><span className="font-bold text-ink">{k}</span><span className="font-extrabold text-ink">{v} kali</span></div><div className="h-2.5 rounded-full bg-canvas"><div className="h-full rounded-full bg-brand-mid" style={{ width: `${(v / maks) * 100}%` }} /></div></div>)}</div>
        </section>
        <section className="grid grid-cols-2 gap-3"><div className="card"><p className="label">Lonjakan dari luar</p><p className="text-[30px] font-extrabold text-ink">{R.porsiLuar}%</p></div><div className="card"><p className="label">Jam paling pekat</p><p className="text-[30px] font-extrabold text-ink">{String(R.jamPuncak).padStart(2, "0")}.00</p></div></section>
        <section className="card lg:col-span-2"><Judul>Bahan obrolan warga</Judul><ul className="list-disc space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-ink-soft"><li>Hindari membakar sampah, terutama sore hingga malam saat PM paling tinggi.</li><li>Jam sibuk kendaraan pagi dan sore membuat udara di sisi jalan memburuk. Tutup jendela sisi jalan di jam itu.</li><li>Bila melihat asap tebal, laporkan ke pengurus RT. Bila api besar, hubungi 113.</li></ul></section>
      </div>
      <div className="mt-3"><Pill href="/rumah">Atur berbagi data</Pill></div>
    </div>
  );
}
