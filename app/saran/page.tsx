"use client";
import { useRumah } from "@/lib/store";
import { Judul, Kosong, PageHeader, Tag } from "@/components/ui";
import { KATALOG, NAMA_KEBUTUHAN, NAMA_TINGKAT, URUTAN, alatTersedia } from "@/lib/engine";
import { STATUS } from "@/lib/view";

export default function SaranPage() {
  const R = useRumah(); const { saran, state, now, depan, belakang } = R;
  const hari = new Date(now).toDateString();
  return (
    <div>
      <PageHeader judul="Saran hari ini" sub="Disusun dari kebiasaan 7 hari terakhir dan peralatan yang sudah Anda punya. Paling murah lebih dulu." balik={false} />
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        <section className="lg:col-span-2">
          {depan && belakang && (
            <div className="card mb-3 flex flex-wrap items-center gap-3">
              <p className="text-[13px] font-extrabold text-ink">Sekarang:</p>
              <Tag tone={STATUS[depan.status].tone}>Depan {STATUS[depan.status].label}</Tag><Tag tone={STATUS[belakang.status].tone}>Belakang {STATUS[belakang.status].label}</Tag>
              <p className="h-sub flex-1 basis-60">{depan.alasan}</p>
            </div>
          )}
        </section>
        {saran.length === 0 && <div className="lg:col-span-2"><Kosong judul="Belum ada saran" isi="Saran muncul setelah sistem menemukan pola yang berulang." /></div>}
        {saran.map((s, i) => {
          const log = state.log.find((l) => l.id === `${s.id}-${hari}`);
          return (
            <article key={s.id} className="card">
              <div className="mb-2 flex items-center justify-between"><div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-[13px] font-extrabold text-white">{i + 1}</span><Tag tone="green">{NAMA_TINGKAT[s.tingkat].toUpperCase()}</Tag></div><span className="text-[13px] font-extrabold text-ink">{s.jam}</span></div>
              <p className="text-[14.5px] font-bold leading-snug text-ink">{s.teks}</p>
              <p className="h-sub mt-1.5">{s.alasan}</p>
              {log ? <p className="mt-3 text-[13px] font-bold text-brand">{log.dijalankan ? "Sudah dijalankan. Terima kasih." : "Dicatat belum dijalankan. Bila berulang, kami ganti dengan saran lain."}</p> : (
                <div className="mt-3 grid grid-cols-2 gap-2"><button type="button" className="btn-primary" onClick={() => R.tandai(s, true)}>Sudah dijalankan</button><button type="button" className="btn-ghost" onClick={() => R.tandai(s, false)}>Belum</button></div>
              )}
            </article>
          );
        })}
        {saran[0] && (
          <section className="card lg:col-span-2">
            <Judul>Kenapa saran ini, bukan yang lain?</Judul>
            <p className="h-sub mb-3">Untuk masalah &quot;{NAMA_KEBUTUHAN[saran[0].kunci]}&quot;, sistem mencoba empat tingkat dari yang termurah. Yang disorot dipilih berdasarkan peralatan Anda.</p>
            <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {URUTAN.map((t, i) => {
                const teks = KATALOG[saran[0].kunci][t]; const pilih = saran[0].tingkat === t; const lewat = URUTAN.indexOf(saran[0].tingkat) > i;
                if (!teks) return null;
                return (
                  <li key={t} className={`rounded-xl border p-3 ${pilih ? "border-brand bg-brand-tint" : "border-line bg-white"} ${lewat ? "opacity-50" : ""}`}>
                    <p className="text-[11px] font-extrabold tracking-wide text-ink-mute">{NAMA_TINGKAT[t].toUpperCase()}</p>
                    <p className="mt-1 text-[12.5px] font-semibold leading-snug text-ink">{teks}</p>
                    {t === "alat_ada" && <p className="mt-1.5 text-[11.5px] font-bold text-ink-soft">{alatTersedia(saran[0].kunci, state.inv) ? "Anda punya alatnya" : "Alat belum ada, dilewati"}</p>}
                    {pilih && <p className="mt-1.5 text-[11.5px] font-extrabold text-brand">Dipilih</p>}
                  </li>
                );
              })}
            </ol>
          </section>
        )}
      </div>
    </div>
  );
}
