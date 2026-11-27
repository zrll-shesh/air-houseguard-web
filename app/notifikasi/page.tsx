"use client";
import { useState } from "react";
import { useRumah } from "@/lib/store";
import { Kosong, PageHeader, Tag } from "@/components/ui";
import { HARI_MS, awalHari, fmtHari, fmtJam } from "@/lib/waktu";

export default function Notifikasi() {
  const { kejadian, asap, now } = useRumah(); const [tutup, setTutup] = useState<Record<string, boolean>>({}); const [salin, setSalin] = useState<string | null>(null);
  const daftar = kejadian.filter((k) => k.t > now - 5 * HARI_MS && k.t <= now);
  const bahaya = daftar.find((k) => k.jenis === "asap");
  const foto = bahaya ? asap.find((a) => Math.abs(a.t - bahaya.t) < 15 * 60000)?.foto : undefined;
  const grup = (k: { t: number }) => (k.t >= awalHari(now) ? "Hari ini" : k.t >= awalHari(now) - HARI_MS ? "Kemarin" : "Sebelumnya");
  const kelompok = ["Hari ini", "Kemarin", "Sebelumnya"].map((g) => [g, daftar.filter((k) => k !== bahaya && grup(k) === g)] as const).filter(([, v]) => v.length);

  async function lapor() {
    if (!bahaya) return;
    const teks = `Laporan AIR HouseGuard: asap atau api terdeteksi di halaman ${fmtHari(bahaya.t)} pukul ${fmtJam(bahaya.t)} WIB (Jl. Manggarai Utara 2). Mohon dicek bersama.`;
    try { if (navigator.share) await navigator.share({ text: teks }); else { await navigator.clipboard.writeText(teks); setSalin("Teks laporan disalin. Tempel ke grup RT."); } } catch { setSalin(teks); }
    setSalin((s) => s ?? "Laporan dibagikan.");
  }

  return (
    <div>
      <PageHeader judul="Notifikasi" />
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        {bahaya && (
          <section className="rounded-card bg-danger p-4 text-white lg:col-span-2" role="alert">
            <div className="mb-2 flex items-center justify-between"><span className="tag bg-white text-danger-dark">BAHAYA</span><span className="text-[11.5px] font-semibold text-white/80">{fmtHari(bahaya.t)} · {fmtJam(bahaya.t)}</span></div>
            <h2 className="text-[19px] font-extrabold leading-tight">Asap terdeteksi di halaman. Tutup semua jendela sekarang.</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-white/85">{bahaya.detail} Bila api membesar, hubungi pemadam kebakaran di 113.</p>
            {foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={foto} alt="Cuplikan kamera saat api atau asap terdeteksi" className="mt-3 max-h-56 w-full rounded-xl object-cover" />}
            <div className="mt-3 grid grid-cols-2 gap-2"><button type="button" className="btn bg-white text-danger-dark hover:bg-white/90" onClick={() => setTutup({ ...tutup, b: true })}>{tutup.b ? "Tercatat tertutup" : "Sudah ditutup"}</button><button type="button" className="btn border border-white/60 text-white hover:bg-white/10" onClick={lapor}>Laporkan ke RT</button></div>
            {salin && <p className="mt-2 text-[12px] text-white/85" role="status">{salin}</p>}
          </section>
        )}
        {kelompok.length === 0 && !bahaya && <div className="lg:col-span-2"><Kosong judul="Tidak ada notifikasi" isi="Notifikasi muncul saat ada asap, lonjakan polusi, atau kelembapan naik." /></div>}
        {kelompok.map(([g, v]) => (
          <section key={g}>
            <p className="label mb-2 uppercase tracking-wide">{g}</p>
            <div className="space-y-2">
              {v.map((k) => (
                <article key={k.id} className="card flex gap-3">
                  <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${k.jenis === "jalan" ? "bg-warn" : k.jenis === "lembap" ? "bg-info" : k.jenis === "asap" ? "bg-danger" : "bg-brand-mid"}`} />
                  <div className="min-w-0"><div className="flex items-center justify-between gap-2"><p className="text-[13.5px] font-extrabold text-ink">{k.jenis === "asap" ? "Asap terdeteksi" : k.judul}</p><span className="shrink-0 text-[11px] font-semibold text-ink-mute">{fmtJam(k.t)}</span></div><p className="h-sub">{k.detail}</p><div className="mt-1.5"><Tag tone="green">{k.tindak}</Tag></div></div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
