"use client";
import { useState } from "react";
import { useRumah } from "@/lib/store";
import { PorsiBar } from "@/components/charts";
import { Judul, Kosong, PageHeader, Tag } from "@/components/ui";
import { fmtHari, fmtJam } from "@/lib/waktu";

export default function Asal() {
  const { ringkas, kejadian, lembapTetap, hariData } = useRumah();
  const [umpan, setUmpan] = useState<Record<string, boolean | null>>({});
  const [buka, setBuka] = useState<string | null>(null);
  const daftar = kejadian.filter((k) => k.jenis !== "asap").slice(0, 10);
  return (
    <div>
      <PageHeader judul="Dari mana polusinya?" sub={`Dibaca dari ${hariData.toFixed(1).replace(".", ",")} hari data. Lonjakan dicocokkan dengan kamera, jam masak, dan kelembapan.`} />
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        <section className="card">
          <Judul>Porsi lonjakan PM dalam rumah</Judul>
          {ringkas.nLonjakan ? <PorsiBar a={ringkas.porsiLuar} b={ringkas.porsiDalam} la="Dari luar" lb="Dari dalam" /> : <p className="h-sub">Belum ada lonjakan yang bisa diklasifikasikan.</p>}
          <p className="h-sub mt-3">{ringkas.porsiLuar >= ringkas.porsiDalam ? "Sebagian besar lonjakan masuk dari luar, jadi menutup jendela sisi jalan di jam sibuk paling berpengaruh." : "Sebagian besar lonjakan berasal dari aktivitas di dalam rumah, jadi ventilasi dapur dan kebiasaan harian paling berpengaruh."} Berdasarkan {ringkas.nLonjakan} kejadian.</p>
        </section>
        <section className="card">
          <Judul>Kelembapan yang menetap</Judul>
          <p className="text-[13.5px] leading-relaxed text-ink-soft">
            {lembapTetap.malam < 3 ? "Perlu minimal 3 malam data untuk menilai." : lembapTetap.tetap
              ? `Pada ${lembapTetap.jumlah} dari ${lembapTetap.malam} malam, uap air dalam rumah jauh di atas udara luar. Kemungkinan ada sumber lembap tetap seperti rembesan atau pipa bocor.`
              : `Tidak ada tanda sumber lembap tetap: pada dini hari uap air dalam rumah tidak lebih tinggi dari udara luar (${lembapTetap.jumlah} dari ${lembapTetap.malam} malam).`}
          </p>
        </section>
        <section className="lg:col-span-2">
          <Judul>Kejadian terdeteksi</Judul>
          {daftar.length ? (
            <div className="grid gap-3 lg:grid-cols-2">
              {daftar.map((k) => (
                <article key={k.id} className="card">
                  <div className="mb-1 flex items-center justify-between"><Tag tone={k.jenis === "jalan" ? "orange" : k.jenis === "lembap" ? "blue" : "green"}>{k.jenis === "jalan" ? "DARI LUAR" : k.jenis === "lembap" ? "LEMBAP" : "DARI DALAM"}</Tag><span className="text-[11.5px] font-semibold text-ink-mute">{fmtHari(k.t)} · {fmtJam(k.t)}</span></div>
                  <h3 className="text-[14.5px] font-extrabold text-ink">{k.judul}</h3>
                  <p className="h-sub mt-0.5">{k.detail}</p>
                  <p className="mt-2 rounded-lg bg-brand-tint px-3 py-2 text-[12.5px] font-bold text-brand">Tindak lanjut: {k.tindak}</p>
                  <button type="button" className="mt-2 text-[12.5px] font-bold text-ink-soft underline underline-offset-2" aria-expanded={buka === k.id} onClick={() => setBuka(buka === k.id ? null : k.id)}>Mengapa kami menduga ini?</button>
                  {buka === k.id && <p className="mt-1.5 rounded-lg bg-canvas p-2.5 text-[12.5px] leading-relaxed text-ink-soft">{k.alasan}</p>}
                  <div className="mt-2 flex items-center gap-2"><span className="text-[12px] font-semibold text-ink-mute">Tebakan ini?</span>
                    {umpan[k.id] == null ? (<><button type="button" className="chip" onClick={() => setUmpan({ ...umpan, [k.id]: true })}>Benar</button><button type="button" className="chip" onClick={() => setUmpan({ ...umpan, [k.id]: false })}>Bukan itu</button></>)
                      : <span className="text-[12.5px] font-bold text-brand">{umpan[k.id] ? "Terima kasih, dicatat benar." : "Dicatat. Sistem akan menyesuaikan ambang."}</span>}</div>
                </article>
              ))}
            </div>
          ) : <Kosong judul="Belum ada kejadian" isi="Kejadian muncul saat PM atau kelembapan naik tajam." />}
        </section>
      </div>
    </div>
  );
}
