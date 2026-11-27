"use client";
import { useEffect, useRef, useState } from "react";
import { useRumah } from "@/lib/store";
import { Icon, PageHeader } from "@/components/ui";

interface Pesan { peran: "user" | "model"; teks: string; sumber?: { id: string; judul: string; sumber: string }[]; galat?: boolean }
const CONTOH = ["Kenapa jendela depan disarankan ditunda?", "Kenapa rumah saya gampang lembap?", "Apa yang bisa dilakukan saat memasak tanpa exhaust?", "Apakah PM2.5 sekarang berbahaya untuk balita?"];

export default function Tanya() {
  const { konteks } = useRumah(); const [p, setP] = useState<Pesan[]>([]); const [q, setQ] = useState(""); const [muat, setMuat] = useState(false); const ujung = useRef<HTMLDivElement>(null);
  useEffect(() => { ujung.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [p, muat]);
  async function kirim(t: string) {
    const teks = t.trim(); if (!teks || muat) return; setQ(""); const riw = p.filter((x) => !x.galat).map((x) => ({ peran: x.peran, teks: x.teks }));
    setP((a) => [...a, { peran: "user", teks }]); setMuat(true);
    try {
      const r = await fetch("/api/tanya", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pertanyaan: teks, konteks: konteks(), riwayat: riw }) });
      const j = await r.json();
      setP((a) => [...a, r.ok ? { peran: "model", teks: j.jawaban, sumber: j.sumber } : { peran: "model", teks: j.error ?? "Terjadi masalah.", galat: true }]);
    } catch { setP((a) => [...a, { peran: "model", teks: "Tidak dapat terhubung ke server. Periksa koneksi Anda.", galat: true }]); }
    setMuat(false);
  }
  return (
    <div className="flex min-h-[calc(100vh-9rem)] flex-col lg:min-h-[calc(100vh-6rem)]">
      <PageHeader judul="Tanya Udara" sub="Jawaban disusun dari data rumah Anda saat ini dan referensi kualitas udara, dengan sumber yang bisa dicek." />
      <div className="flex-1 space-y-3 pb-3" aria-live="polite">
        {p.length === 0 && (
          <div className="card"><p className="text-[13.5px] font-bold text-ink">Coba tanyakan:</p><div className="mt-2 flex flex-col gap-2">{CONTOH.map((c) => <button key={c} type="button" className="chip h-auto min-h-[40px] justify-start py-2 text-left" onClick={() => kirim(c)}>{c}</button>)}</div></div>
        )}
        {p.map((m, i) => (
          <div key={i} className={m.peran === "user" ? "flex justify-end" : "flex"}>
            <div className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[14px] leading-relaxed lg:max-w-[70%] ${m.peran === "user" ? "bg-brand text-white" : m.galat ? "bg-danger-tint text-danger-dark" : "bg-white text-ink shadow-card"}`}>
              <p className="whitespace-pre-wrap">{m.teks}</p>
              {m.sumber && m.sumber.length > 0 && <div className="mt-2 border-t border-line pt-2"><p className="label mb-1">Sumber</p><ul className="space-y-0.5">{m.sumber.map((s) => <li key={s.id} className="text-[11.5px] text-ink-soft"><b>[{s.id}]</b> {s.judul} <span className="text-ink-mute">({s.sumber})</span></li>)}</ul></div>}
            </div>
          </div>
        ))}
        {muat && <div className="flex"><div className="rounded-2xl bg-white px-4 py-3 shadow-card" aria-label="Sedang menyusun jawaban"><span className="inline-flex gap-1">{[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-ink-mute" style={{ animationDelay: `${d * 120}ms` }} />)}</span></div></div>}
        <div ref={ujung} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); kirim(q); }} className="sticky bottom-[72px] flex gap-2 rounded-2xl border border-line bg-white p-2 shadow-card lg:bottom-4">
        <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={800} placeholder="Tulis pertanyaan Anda" aria-label="Pertanyaan" className="min-h-[44px] flex-1 rounded-xl px-3 text-[14px] outline-none" />
        <button type="submit" disabled={!q.trim() || muat} className="btn-primary px-4" aria-label="Kirim"><Icon n="send" s={18} /></button>
      </form>
      <p className="mt-2 text-center text-[11px] text-ink-mute">Bukan pengganti saran tenaga kesehatan. Data dalam rumah masih simulasi.</p>
    </div>
  );
}
