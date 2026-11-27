"use client";
import { useRouter } from "next/navigation";
import { useRumah } from "@/lib/store";
import { Icon, Judul, PageHeader, Pill, Tag } from "@/components/ui";
import { fmtHari, fmtJam } from "@/lib/waktu";

const Baris = ({ k, v }: { k: string; v: string }) => <div className="flex justify-between gap-3 border-t border-line py-2 text-[13px] first:border-t-0"><span className="font-semibold text-ink-soft">{k}</span><span className="text-right font-extrabold text-ink">{v}</span></div>;
const TEKS = { berfungsi: "Berfungsi", rusak: "Rusak", tidak_ada: "Tidak ada" };

export default function Rumah() {
  const R = useRumah(); const { state, update, sumber, rows, seri, ambang, hariData } = R; const inv = state.inv; const r = useRouter();
  const terakhir = rows[rows.length - 1];
  return (
    <div>
      <PageHeader judul={`Rumah Keluarga ${inv.nama.replace(/^Bu |^Pak /, "")}`} sub={`Jl. Manggarai Utara 2, ${inv.rt}`} balik={false} />
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        <section className="card" id="sumber">
          <Judul>Sumber data</Judul>
          <Baris k="Luar rumah" v={`Nyata (${sumber === "live" ? "langsung" : "arsip"})`} /><Baris k="Dalam rumah" v="Simulasi" /><Baris k="Kendaraan" v="Estimasi pola" />
          <Baris k="Deteksi asap dan kendaraan" v="Model ONNX asli" /><Baris k="Data cuaca terakhir" v={terakhir ? `${fmtHari(terakhir.t)} ${fmtJam(terakhir.t)}` : "-"} />
          <p className="mt-2 text-[11.5px] leading-relaxed text-ink-mute">Sensor dalam rumah belum terpasang, jadi nilainya dihitung dari data luar dan kebiasaan Anda. Begitu sensor terpasang, bagian ini diganti data asli.</p>
          <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl bg-canvas p-3"><input type="checkbox" className="mt-1 h-4 w-4" checked={state.peragaan} onChange={(e) => update({ peragaan: e.target.checked })} /><span><span className="block text-[13px] font-extrabold text-ink">Mode data terakhir (peragaan)</span><span className="text-[12px] text-ink-soft">Tampilkan jam data terakhir yang tersedia sebagai &quot;sekarang&quot;. Saat mati, jam yang datanya kosong dibiarkan kosong.</span></span></label>
        </section>
        <section className="card">
          <Judul>Perawatan dan kebiasaan</Judul>
          <Baris k="Exhaust dapur" v={TEKS[inv.exhaust_dapur]} /><Baris k="Exhaust kamar mandi" v={TEKS[inv.exhaust_kamar_mandi]} /><Baris k="AC" v={inv.ac === "dry" ? "Ada, mode dry" : inv.ac === "tanpa_dry" ? "Ada, tanpa dry" : "Tidak ada"} />
          <Baris k="Dehumidifier / HEPA" v={`${inv.dehumidifier ? "Ya" : "Tidak"} / ${inv.hepa ? "Ya" : "Tidak"}`} /><Baris k="Kipas angin" v={inv.kipas ? "Ada" : "Tidak"} />
          <Baris k="Jam masak" v={inv.masak.join(", ") || "-"} /><Baris k="Penghuni rentan" v={inv.penghuni_rentan.length ? inv.penghuni_rentan.join(", ") : "Tidak ada"} />
          <button type="button" className="btn-ghost mt-3 w-full" onClick={() => { update({ onboarded: false }); r.push("/mulai"); }}>Ubah inventaris</button>
        </section>
        <section className="card">
          <Judul>Batas aman</Judul>
          <Baris k="Kelembapan dalam" v={inv.penghuni_rentan.length || inv.noda_jamur !== "tidak" ? "di bawah 55%" : "di bawah 60%"} /><Baris k="PM2.5 untuk buka jendela" v={inv.penghuni_rentan.length ? "di bawah 15 µg/m³" : "di bawah 25 µg/m³"} /><Baris k="Pedoman WHO 24 jam" v="15 µg/m³" />
          <Baris k="Ambang jam sibuk" v={ambang ? `${Math.round(ambang.ramai)} kend./jam (sementara, ${hariData.toFixed(1)} hari)` : "menunggu data"} />
        </section>
        <section className="card">
          <Judul>Pengaturan</Judul>
          <label className="flex items-center justify-between gap-3 py-2"><span><span className="block text-[13.5px] font-extrabold">Jam tenang 22.00-05.00</span><span className="text-[12px] text-ink-soft">Notifikasi biasa ditahan, bahaya asap tetap berbunyi.</span></span><input type="checkbox" className="h-5 w-5" checked={state.pengaturan.jamTenangAktif} onChange={(e) => update({ pengaturan: { ...state.pengaturan, jamTenangAktif: e.target.checked } })} aria-label="Jam tenang" /></label>
          <label className="flex items-center justify-between gap-3 border-t border-line py-2"><span><span className="block text-[13.5px] font-extrabold">Batas saran per hari</span></span><select className="min-h-[40px] rounded-lg border border-line px-2 text-[13px] font-bold" value={state.pengaturan.batasSaran} onChange={(e) => update({ pengaturan: { ...state.pengaturan, batasSaran: +e.target.value } })}>{[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
          <label className="flex items-center justify-between gap-3 border-t border-line py-2"><span><span className="block text-[13.5px] font-extrabold">Bagi laporan ke RT</span><span className="text-[12px] text-ink-soft">Hanya data ringkas, tanpa gambar.</span></span><input type="checkbox" className="h-5 w-5" checked={state.pengaturan.bagiRT} onChange={(e) => update({ pengaturan: { ...state.pengaturan, bagiRT: e.target.checked } })} aria-label="Bagi laporan ke RT" /></label>
          <div className="mt-2"><Pill href="/rt">Lihat laporan RT</Pill></div>
          <button type="button" className="mt-3 text-[12.5px] font-bold text-danger-dark underline" onClick={() => { if (confirm("Hapus semua data lokal dan ulangi onboarding?")) { R.reset(); r.push("/mulai"); } }}>Hapus data di perangkat ini</button>
        </section>
      </div>
    </div>
  );
}
