"use client";
import { useState } from "react";
import { useRumah } from "@/lib/store";
import { Judul, Kosong, PageHeader, Tag } from "@/components/ui";
import { fmtHari, fmtJam, selisihRelatif } from "@/lib/waktu";

const GEJALA = ["Tidak ada keluhan", "Batuk", "Sesak atau mengi", "Mata perih", "Hidung tersumbat", "Pilek", "Sakit kepala"];
export default function Riwayat() {
  const { state, tambahGejala, now } = useRumah(); const [pilih, setPilih] = useState<string[]>([]); const [cat, setCat] = useState(""); const [ok, setOk] = useState(false);
  const toggle = (g: string) => setPilih((p) => (p.includes(g) ? p.filter((x) => x !== g) : [...p.filter((x) => x !== "Tidak ada keluhan" || g === "Tidak ada keluhan"), g]));
  return (
    <div>
      <PageHeader judul="Riwayat saran dan catatan gejala" />
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        <section className="card">
          <Judul>Ada keluhan hari ini?</Judul>
          <p className="h-sub mb-2">Catatan membantu melihat apakah keluhan berkaitan dengan hari berpolusi.</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih gejala">{GEJALA.map((g) => <button key={g} type="button" className="chip" aria-pressed={pilih.includes(g)} onClick={() => toggle(g)}>{g}</button>)}</div>
          <textarea value={cat} onChange={(e) => setCat(e.target.value)} maxLength={200} rows={2} placeholder="Catatan singkat (opsional)" aria-label="Catatan" className="mt-3 w-full rounded-lg border border-line p-2.5 text-[13.5px]" />
          <button type="button" className="btn-primary mt-2 w-full" disabled={!pilih.length} onClick={() => { tambahGejala(pilih.join(", "), cat.trim()); setPilih([]); setCat(""); setOk(true); setTimeout(() => setOk(false), 2500); }}>Simpan catatan</button>
          {ok && <p role="status" className="mt-2 text-[12.5px] font-bold text-brand">Tersimpan di perangkat ini.</p>}
          <p className="mt-2 text-[11.5px] text-ink-mute">Bukan diagnosis. Bila sesak berat atau berulang, segera ke tenaga kesehatan.</p>
        </section>
        <section className="card">
          <Judul>Catatan gejala</Judul>
          {state.gejala.length ? <ul className="space-y-2">{state.gejala.slice(0, 8).map((g) => <li key={g.id} className="rounded-lg bg-canvas p-2.5"><p className="text-[11.5px] font-bold text-ink-mute">{fmtHari(g.waktu)} · {fmtJam(g.waktu)}</p><p className="text-[13.5px] font-bold text-ink">{g.jenis}</p>{g.catatan && <p className="h-sub">{g.catatan}</p>}</li>)}</ul> : <p className="h-sub">Belum ada catatan.</p>}
        </section>
        <section className="card lg:col-span-2">
          <Judul>Riwayat saran</Judul>
          {state.log.length ? <ul className="divide-y divide-line">{state.log.slice(0, 15).map((l) => <li key={l.id} className="flex items-start justify-between gap-3 py-2.5"><div><p className="text-[13.5px] font-semibold leading-snug text-ink">{l.teks}</p><p className="text-[11.5px] text-ink-mute">{selisihRelatif(l.waktu, now)}</p></div><Tag tone={l.dijalankan ? "green" : "orange"}>{l.dijalankan ? "DIJALANKAN" : "BELUM"}</Tag></li>)}</ul> : <Kosong judul="Belum ada riwayat" isi="Tandai saran sebagai sudah dijalankan atau belum, riwayatnya muncul di sini." />}
        </section>
      </div>
    </div>
  );
}
