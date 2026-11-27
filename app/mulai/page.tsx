"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useRumah } from "@/lib/store";
import { Icon } from "@/components/ui";
import type { Inventaris } from "@/lib/types";

function Pilih<T extends string | boolean>({ nilai, opsi, onPilih, label }: { nilai: T | T[]; opsi: [T, string][]; onPilih: (v: T) => void; label: string }) {
  const sel = (v: T) => (Array.isArray(nilai) ? nilai.includes(v) : nilai === v);
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {opsi.map(([v, t]) => <button key={String(v)} type="button" className="chip" aria-pressed={sel(v)} onClick={() => onPilih(v)}>{t}</button>)}
    </div>
  );
}
const Tanya = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <div className="card"><p className="mb-2 text-[13.5px] font-extrabold text-ink">{t}</p>{children}</div>
);
const YT: [boolean, string][] = [[true, "Ya"], [false, "Tidak"]];

export default function Mulai() {
  const { state, selesaiOnboarding } = useRumah(); const r = useRouter();
  const [langkah, setLangkah] = useState(0); const [inv, setInv] = useState<Inventaris>(state.inv);
  const set = <K extends keyof Inventaris>(k: K, v: Inventaris[K]) => setInv((x) => ({ ...x, [k]: v }));
  const toggle = (k: "penghuni_rentan" | "masak", v: string) =>
    setInv((x) => ({ ...x, [k]: (x[k] as string[]).includes(v) ? (x[k] as string[]).filter((y) => y !== v) : [...(x[k] as string[]), v] } as Inventaris));
  const total = 4;

  return (
    <main className="mx-auto w-full max-w-[520px]">
      {langkah > 0 && (
        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between"><button type="button" aria-label="Kembali" onClick={() => setLangkah(langkah - 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white"><Icon n="back" s={18} /></button><p className="label">Langkah {langkah} dari 3</p></div>
          <div className="flex gap-1.5">{[1, 2, 3].map((i) => <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= langkah ? "bg-brand" : "bg-line"}`} />)}</div>
        </div>
      )}

      {langkah === 0 && (
        <div>
          <div className="mb-5 flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white"><Icon n="house" s={18} /></span><span className="text-[15px] font-extrabold">AIR HouseGuard</span></div>
          <div className="mb-5 rounded-card bg-white p-5 shadow-card">
            <svg viewBox="0 0 320 150" className="w-full" role="img" aria-label="Ilustrasi rumah dengan sensor halaman dan sensor dalam rumah">
              <rect x="0" y="118" width="320" height="32" fill="#e3f2ec" /><path d="M80 118V62l80-40 80 40v56z" fill="#fff" stroke="#006b54" strokeWidth="3" strokeLinejoin="round" />
              <rect x="108" y="72" width="40" height="30" rx="3" fill="#e3f2ec" stroke="#006b54" strokeWidth="2.5" /><rect x="176" y="72" width="40" height="46" rx="3" fill="#cfe8de" stroke="#006b54" strokeWidth="2.5" />
              <rect x="34" y="78" width="30" height="22" rx="4" fill="#0b2f25" /><text x="49" y="93" textAnchor="middle" fontSize="8" fill="#fff" fontWeight="700">HALAMAN</text><path d="M49 100v18" stroke="#0b2f25" strokeWidth="3" />
              <rect x="258" y="82" width="34" height="20" rx="4" fill="#17956f" /><text x="275" y="95" textAnchor="middle" fontSize="8" fill="#fff" fontWeight="700">DALAM</text>
            </svg>
          </div>
          <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-ink">Udara rumah lebih sehat, dimulai dari tahu sumbernya.</h1>
          <p className="h-sub mt-2">Dua alat kecil membandingkan udara di halaman dan di dalam rumah. Sistem membaca polanya, lalu memberi saran sederhana yang sesuai peralatan Anda.</p>
          <ol className="mt-4 space-y-2">
            {["Bandingkan udara halaman dan dalam rumah", "Kenali sumber polusi dan jam rawannya", "Dapat saran paling murah lebih dulu, dievaluasi tiap 7 hari"].map((t, i) => (
              <li key={t} className="flex items-center gap-3 rounded-xl bg-white px-3 py-2.5 text-[13px] font-semibold text-ink shadow-card"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-tint text-[12px] font-extrabold text-brand">{i + 1}</span>{t}</li>
            ))}
          </ol>
          <button type="button" className="btn-primary mt-5 w-full" onClick={() => setLangkah(1)}>Mulai pasang alat</button>
          <button type="button" className="btn-ghost mt-2 w-full" onClick={() => { selesaiOnboarding(inv); r.push("/"); }}>Saya sudah punya akun, pakai profil contoh</button>
          <p className="mt-3 text-center text-[11.5px] text-ink-mute">Kamera halaman hanya menghitung kendaraan dan mendeteksi asap. Wajah dan plat nomor tidak disimpan.</p>
        </div>
      )}

      {langkah === 1 && (
        <div>
          <h1 className="text-[22px] font-extrabold tracking-tight">Kalibrasi berdampingan selama 24-48 jam</h1>
          <p className="h-sub mt-1">Letakkan kedua alat berdekatan dulu agar sistem tahu selisih bawaan sensor. Sesudahnya selisih angka berarti perbedaan udara yang sebenarnya.</p>
          <div className="card mt-4 flex items-center gap-4">
            <svg width="92" height="92" viewBox="0 0 92 92" role="img" aria-label="Kalibrasi belum dimulai"><circle cx="46" cy="46" r="38" fill="none" stroke="#e6ede9" strokeWidth="9" /><circle cx="46" cy="46" r="38" fill="none" stroke="#17956f" strokeWidth="9" strokeDasharray="239" strokeDashoffset="239" strokeLinecap="round" transform="rotate(-90 46 46)" /><text x="46" y="50" textAnchor="middle" fontSize="15" fontWeight="800" fill="#10231c">0 j</text></svg>
            <div><p className="text-[14px] font-extrabold">Menunggu alat dinyalakan</p><p className="h-sub">Minimal 24 jam, idealnya 48 jam. Jangan taruh dekat kompor, AC, atau jendela.</p></div>
          </div>
          <div className="mt-3 rounded-xl bg-info-tint p-3 text-[12.5px] leading-relaxed text-info">Sementara menunggu, isi profil rumah. Jawaban Anda dipakai untuk memilih saran yang masuk akal, misalnya tidak menyuruh memakai exhaust bila rumah belum punya.</div>
          <button type="button" className="btn-primary mt-4 w-full" onClick={() => setLangkah(2)}>Isi profil rumah sekarang</button>
        </div>
      )}

      {langkah === 2 && (
        <div className="space-y-3">
          <div><h1 className="text-[22px] font-extrabold tracking-tight">Apa saja yang ada di rumah?</h1><p className="h-sub mt-1">Hanya alat yang sudah ada. Jawab sebisanya, bisa diubah kapan saja.</p></div>
          <Tanya t="Exhaust fan atau cooker hood di dapur?"><Pilih label="Exhaust dapur" nilai={inv.exhaust_dapur} onPilih={(v) => set("exhaust_dapur", v)} opsi={[["berfungsi", "Ada, berfungsi"], ["rusak", "Ada, rusak"], ["tidak_ada", "Tidak ada"]]} /></Tanya>
          <Tanya t="Exhaust fan atau jendela ventilasi di kamar mandi?"><Pilih label="Exhaust kamar mandi" nilai={inv.exhaust_kamar_mandi} onPilih={(v) => set("exhaust_kamar_mandi", v)} opsi={[["berfungsi", "Ada, berfungsi"], ["rusak", "Ada, rusak"], ["tidak_ada", "Tidak ada"]]} /></Tanya>
          <Tanya t="Ada jendela yang tidak menghadap jalan?"><Pilih label="Jendela sisi non jalan" nilai={inv.jendela_sisi_non_jalan} onPilih={(v) => set("jendela_sisi_non_jalan", v)} opsi={YT} /></Tanya>
          <Tanya t="AC di rumah?"><Pilih label="AC" nilai={inv.ac} onPilih={(v) => set("ac", v)} opsi={[["dry", "AC dengan mode dry"], ["tanpa_dry", "AC tanpa mode dry"], ["tidak", "Tidak ada"]]} /></Tanya>
          <Tanya t="Dehumidifier?"><Pilih label="Dehumidifier" nilai={inv.dehumidifier} onPilih={(v) => set("dehumidifier", v)} opsi={YT} /></Tanya>
          <Tanya t="Penjernih udara dengan filter HEPA?"><Pilih label="HEPA" nilai={inv.hepa} onPilih={(v) => set("hepa", v)} opsi={YT} /></Tanya>
          <Tanya t="Kipas angin?"><Pilih label="Kipas" nilai={inv.kipas} onPilih={(v) => set("kipas", v)} opsi={YT} /></Tanya>
          <button type="button" className="btn-primary w-full" onClick={() => setLangkah(3)}>Lanjut</button>
        </div>
      )}

      {langkah === 3 && (
        <div className="space-y-3">
          <div><h1 className="text-[22px] font-extrabold tracking-tight">Siapa dan bagaimana kebiasaan di rumah?</h1><p className="h-sub mt-1">Membantu sistem menilai kapan angka naik itu wajar dan siapa yang perlu dilindungi.</p></div>
          <Tanya t="Penghuni rentan"><Pilih label="Penghuni rentan" nilai={inv.penghuni_rentan} onPilih={(v) => toggle("penghuni_rentan", v)} opsi={[["balita", "Bayi atau balita"], ["lansia", "Lansia"], ["ibu_hamil", "Ibu hamil"], ["asma_paru", "Asma atau penyakit paru"]]} /></Tanya>
          <Tanya t="Kapan biasanya memasak?"><Pilih label="Jam masak" nilai={inv.masak} onPilih={(v) => toggle("masak", v)} opsi={[["pagi", "Pagi 06-07"], ["siang", "Siang 11-13"], ["sore", "Sore 17-18"]]} /></Tanya>
          <Tanya t="Menjemur pakaian di dalam rumah?"><Pilih label="Jemur dalam" nilai={inv.jemur_dalam} onPilih={(v) => set("jemur_dalam", v)} opsi={YT} /></Tanya>
          <Tanya t="Ada yang merokok di dalam rumah?"><Pilih label="Rokok" nilai={inv.rokok_dalam} onPilih={(v) => set("rokok_dalam", v)} opsi={YT} /></Tanya>
          <Tanya t="Memakai obat nyamuk bakar?"><Pilih label="Obat nyamuk bakar" nilai={inv.obat_nyamuk_bakar} onPilih={(v) => set("obat_nyamuk_bakar", v)} opsi={YT} /></Tanya>
          <Tanya t="Ada noda jamur, rembesan, atau bau apek?"><Pilih label="Noda jamur" nilai={inv.noda_jamur} onPilih={(v) => set("noda_jamur", v)} opsi={[["tidak", "Tidak"], ["kecil", "Ya, area kecil"], ["besar", "Ya, area luas"]]} /></Tanya>
          {(inv.noda_jamur === "besar") && <p className="rounded-xl bg-warn-tint p-3 text-[12.5px] leading-relaxed text-warn-ink">Jamur yang luas sebaiknya diperiksa langsung oleh orang yang paham bangunan. Aplikasi ini hanya membantu memantau.</p>}
          <label className="card block"><span className="mb-1 block text-[13px] font-extrabold">Nama panggilan</span><input value={inv.nama} onChange={(e) => set("nama", e.target.value)} maxLength={24} className="min-h-[44px] w-full rounded-lg border border-line px-3 text-[14px]" /></label>
          <button type="button" className="btn-primary w-full" onClick={() => { selesaiOnboarding(inv); r.push("/"); }}>Selesai, lihat udara rumah</button>
          <p className="text-center text-[11.5px] text-ink-mute">Langkah {total - 1} dari 3 selesai. Data hanya tersimpan di perangkat ini.</p>
        </div>
      )}
    </main>
  );
}
