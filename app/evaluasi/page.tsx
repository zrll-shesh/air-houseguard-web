"use client";
import Link from "next/link";
import { useRumah } from "@/lib/store";
import { BatangHarian, PorsiBar } from "@/components/charts";
import { Icon, Judul, PageHeader, Pill, Tag } from "@/components/ui";
import { AMBANG, ispuPm25, rata } from "@/lib/engine";
import { fmtJam, fmtTgl, namaHari } from "@/lib/waktu";
import { fmt } from "@/lib/view";

export default function Evaluasi() {
  const { ringkas: R, hariData, seri, saran, state, now, rentan } = useRumah();
  const batasRh = rentan ? AMBANG.rhLembap.ketat : AMBANG.rhLembap.standar;
  const penuh = hariData >= 7;
  const sep = seri.length ? seri[Math.floor(seri.filter((p) => p.t <= now).length / 2)].t : 0;
  const a1 = seri.filter((p) => p.t <= sep).map((p) => p.pmDalam), a2 = seri.filter((p) => p.t > sep && p.t <= now).map((p) => p.pmDalam);
  const turun = a1.length && a2.length ? rata(a1) - rata(a2) : 0;
  const prioritas = saran.slice(0, 3);
  return (
    <div>
      <PageHeader judul="Evaluasi 7 hari" sub={`${fmtTgl(R.mulai)} - ${fmtTgl(R.akhir)}`} balik={false} />
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        {!penuh && (
          <section className="rounded-card bg-info-tint p-3.5 text-[13px] leading-relaxed text-info lg:col-span-2" role="status">
            <p className="font-extrabold">Evaluasi sementara: baru {fmt(hariData, 1)} dari 7 hari data.</p>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-info" style={{ width: `${(hariData / 7) * 100}%` }} /></div>
            <p className="mt-1.5">Angka di bawah sudah nyata untuk periode yang ada dan akan makin akurat. Perbandingan dengan minggu sebelumnya tampil setelah 14 hari data.</p>
          </section>
        )}
        <section className="rounded-card p-4 text-white lg:col-span-2" style={{ background: "linear-gradient(160deg,#006b54,#0b4a3a)" }}>
          <p className="text-[12px] font-semibold text-white/75">Jam lembap per hari (rata-rata)</p>
          <p className="mt-0.5 text-[38px] font-extrabold leading-none">{fmt(R.jamLembapPerHari)} <span className="text-[18px] font-bold">jam</span></p>
          <p className="mt-1 text-[12.5px] text-white/80">Dalam rumah di atas {batasRh}%. Semakin sedikit semakin baik.</p>
        </section>
        <section className="card"><Judul>Jam lembap tiap hari</Judul><BatangHarian satuan="jam" ambang={12} data={R.rhPerHari.map((d) => ({ label: namaHari(d.hari).slice(0, 3), nilai: d.jam }))} /></section>
        <section className="grid grid-cols-2 gap-3">
          <div className="card"><p className="label">PM2.5 dalam rumah</p><p className="text-[26px] font-extrabold" style={{ color: ispuPm25(R.pm25Rata).warna }}>{fmt(R.pm25Rata)}<span className="text-[12px] font-bold text-ink-mute"> µg/m³</span></p><p className="text-[11.5px] text-ink-mute">rata-rata, WHO 15</p></div>
          <div className="card"><p className="label">Jam PM di atas 15</p><p className="text-[26px] font-extrabold text-ink">{R.jamPmDiAtas15}</p><p className="text-[11.5px] text-ink-mute">dari {Math.round(hariData * 24)} jam</p></div>
          <div className="card"><p className="label">Hari rata-rata aman</p><p className="text-[26px] font-extrabold text-ink">{R.hariAman}<span className="text-[12px] font-bold text-ink-mute"> hari</span></p><p className="text-[11.5px] text-ink-mute">PM harian ≤ 15</p></div>
          <div className="card"><p className="label">Jam paling pekat</p><p className="text-[26px] font-extrabold text-ink">{String(R.jamPuncak).padStart(2, "0")}.00</p><p className="text-[11.5px] text-ink-mute">rata-rata tertinggi</p></div>
        </section>
        <section className="card"><Judul>Asal lonjakan</Judul>{R.nLonjakan ? <PorsiBar a={R.porsiLuar} b={R.porsiDalam} la="Dari luar" lb="Dari dalam" /> : <p className="h-sub">Belum ada lonjakan.</p>}<div className="mt-2"><Pill href="/asal">Lihat kejadian</Pill></div></section>
        <section className="card"><Judul>Tren dalam periode ini</Judul><p className="text-[13.5px] leading-relaxed text-ink-soft">{a1.length && a2.length ? (turun > 1 ? `PM2.5 dalam rumah turun ${fmt(turun)} µg/m³ dari paruh pertama ke paruh kedua periode.` : turun < -1 ? `PM2.5 dalam rumah naik ${fmt(-turun)} µg/m³ dibanding paruh pertama periode, sebagian besar mengikuti kondisi udara luar.` : "PM2.5 dalam rumah relatif stabil sepanjang periode.") : "Belum cukup data."}</p></section>
        <section className="card lg:col-span-2">
          <Judul>Prioritas minggu ini</Judul>
          <ol className="space-y-2.5">{prioritas.map((s, i) => (<li key={s.id} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand-tint text-[12px] font-extrabold text-brand">{i + 1}</span><p className="text-[13.5px] font-semibold leading-snug text-ink">{s.teks} <span className="text-ink-mute">({s.jam})</span></p></li>))}</ol>
          <div className="mt-3"><Link href="/saran" className="btn-primary w-full sm:w-auto">Jalankan saran minggu ini</Link></div>
        </section>
        <section className="rounded-card bg-warn-tint p-3.5 text-[12.5px] leading-relaxed text-warn-ink lg:col-span-2"><div className="flex gap-2"><Icon n="info" s={18} /><p>Laporan ini bukan diagnosis medis. Dalam rumah adalah simulasi sampai sensor terpasang. Bila ada gejala sesak atau batuk berulang, temui tenaga kesehatan. {state.gejala.length ? `Anda mencatat ${state.gejala.length} gejala, lihat di Riwayat.` : ""}</p></div></section>
      </div>
      <div className="mt-3 flex flex-wrap gap-2"><Link href="/riwayat" className="btn-ghost">Riwayat saran dan gejala</Link><Link href="/rt" className="btn-ghost">Laporan bersama RT</Link></div>
      <p className="mt-3 text-[11px] text-ink-mute">Diperbarui {fmtJam(now)} WIB.</p>
    </div>
  );
}
