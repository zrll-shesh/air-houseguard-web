"use client";
import { useRumah } from "@/lib/store";
import { PorsiBar } from "@/components/charts";
import { Judul, PageHeader, Pill } from "@/components/ui";

export default function Asal() {
  const { ringkas, lembapTetap, hariData } = useRumah();
  return (
    <div>
      <PageHeader judul="Dari mana polusinya?" sub={`Dibaca dari ${hariData.toFixed(1).replace(".", ",")} hari data: lonjakan PM dalam rumah dibandingkan dengan udara halaman.`} />
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        <section className="card">
          <Judul>Porsi lonjakan PM dalam rumah</Judul>
          {ringkas.nLonjakan ? <PorsiBar a={ringkas.porsiLuar} b={ringkas.porsiDalam} la="Dari luar" lb="Dari dalam" /> : <p className="h-sub">Belum ada lonjakan yang bisa diklasifikasikan.</p>}
          <p className="h-sub mt-3">{ringkas.porsiLuar >= ringkas.porsiDalam ? "Sebagian besar lonjakan masuk dari luar, jadi menutup jendela sisi jalan di jam sibuk paling berpengaruh." : "Sebagian besar lonjakan berasal dari aktivitas di dalam rumah, jadi ventilasi dapur dan kebiasaan harian paling berpengaruh."} Berdasarkan {ringkas.nLonjakan} lonjakan.</p>
        </section>
        <section className="card">
          <Judul>Kelembapan yang menetap</Judul>
          <p className="text-[13.5px] leading-relaxed text-ink-soft">
            {lembapTetap.malam < 3 ? "Perlu minimal 3 malam data untuk menilai." : lembapTetap.tetap
              ? `Pada ${lembapTetap.jumlah} dari ${lembapTetap.malam} malam, uap air dalam rumah jauh di atas udara luar. Kemungkinan ada sumber lembap tetap seperti rembesan atau pipa bocor.`
              : `Tidak ada tanda sumber lembap tetap: pada dini hari uap air dalam rumah tidak lebih tinggi dari udara luar (${lembapTetap.jumlah} dari ${lembapTetap.malam} malam).`}
          </p>
        </section>
        <section className="card lg:col-span-2">
          <Judul>Langkah selanjutnya</Judul>
          <p className="h-sub">Lihat saran yang disusun dari pola ini dan dari peralatan yang sudah Anda punya.</p>
          <div className="mt-2"><Pill href="/saran">Buka saran</Pill></div>
        </section>
      </div>
    </div>
  );
}
