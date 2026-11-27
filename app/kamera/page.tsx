"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRumah } from "@/lib/store";
import { StackedBars } from "@/components/charts";
import { Icon, Judul, PageHeader, Tag } from "@/components/ui";
import { deteksi, muatModel, type Kotak } from "@/lib/detect";
import { komposisi } from "@/lib/data";
import { HARI_MS, JAM, awalHari } from "@/lib/waktu";

type Sumber = "demo" | "berkas" | "kamera" | "foto1" | "foto2";
const WARNA: Record<string, string> = { mobil: "#17956f", motor: "#2b6cb0", bus: "#e0861f", truk: "#8a4f0a", sepeda: "#7a8c84", asap: "#d92d20", api: "#d92d20" };

export default function Kamera() {
  const { seri, now } = useRumah();
  const vid = useRef<HTMLVideoElement>(null); const img = useRef<HTMLImageElement>(null); const cv = useRef<HTMLCanvasElement>(null);
  const jalan = useRef(false); const riwayatAsap = useRef<boolean[]>([]);
  const [sumber, setSumber] = useState<Sumber>("demo"); const [aktif, setAktif] = useState(false); const [status, setStatus] = useState("Model belum dimuat."); const [galat, setGalat] = useState("");
  const [hit, setHit] = useState<Record<string, number>>({}); const [ms, setMs] = useState<number | null>(null); const [asap, setAsap] = useState<Kotak[]>([]); const [alarm, setAlarm] = useState(false);
  const [mode, setMode] = useState<"keduanya" | "kendaraan" | "asap">("keduanya");
  const [hari, setHari] = useState<"ini" | "kemarin">("ini");
  const modeRef = useRef(mode); modeRef.current = mode;

  const gambar = useCallback((k: Kotak[], w: number, h: number) => {
    const c = cv.current; if (!c) return; c.width = w; c.height = h; const g = c.getContext("2d")!; g.clearRect(0, 0, w, h);
    g.lineWidth = Math.max(2, w / 300); g.font = `bold ${Math.max(11, w / 45)}px sans-serif`;
    for (const b of k) { const col = WARNA[b.nama] ?? "#fff"; g.strokeStyle = col; g.strokeRect(b.x1, b.y1, b.x2 - b.x1, b.y2 - b.y1); const t = `${b.nama} ${(b.skor * 100).toFixed(0)}`; const tw = g.measureText(t).width + 6; g.fillStyle = col; g.fillRect(b.x1, Math.max(0, b.y1 - 16), tw, 16); g.fillStyle = "#fff"; g.fillText(t, b.x1 + 3, Math.max(12, b.y1 - 4)); }
  }, []);

  const satuKali = useCallback(async () => {
    const el = sumber === "foto1" || sumber === "foto2" ? img.current : vid.current; if (!el) return;
    const w = el instanceof HTMLVideoElement ? el.videoWidth : el.naturalWidth; const h = el instanceof HTMLVideoElement ? el.videoHeight : el.naturalHeight; if (!w || !h) return;
    let semua: Kotak[] = []; let waktu = 0;
    if (modeRef.current !== "asap") { const r = await deteksi(el, w, h, "kendaraan", 0.35); semua = semua.concat(r.kotak); waktu += r.ms; const c: Record<string, number> = {}; r.kotak.forEach((b) => (c[b.nama] = (c[b.nama] ?? 0) + 1)); setHit(c); }
    if (modeRef.current !== "kendaraan") { const r = await deteksi(el, w, h, "asap", 0.4); semua = semua.concat(r.kotak); waktu += r.ms; setAsap(r.kotak); riwayatAsap.current = [...riwayatAsap.current.slice(-2), r.kotak.length > 0]; setAlarm(riwayatAsap.current.filter(Boolean).length >= 2 || (sumber.startsWith("foto") && r.kotak.length > 0)); }
    setMs(waktu); gambar(semua, w, h);
  }, [gambar, sumber]);

  useEffect(() => {
    if (!aktif) return; jalan.current = true; let t: ReturnType<typeof setTimeout>;
    const loop = async () => { if (!jalan.current) return; try { await satuKali(); } catch (e) { setGalat(e instanceof Error ? e.message : "Gagal menjalankan model"); setAktif(false); return; } if (jalan.current && !sumber.startsWith("foto")) t = setTimeout(loop, 250); };
    loop(); return () => { jalan.current = false; clearTimeout(t); };
  }, [aktif, satuKali, sumber]);

  useEffect(() => () => { const s = vid.current?.srcObject as MediaStream | null; s?.getTracks().forEach((x) => x.stop()); }, []);

  async function mulai(s: Sumber, file?: File) {
    setGalat(""); setAktif(false); setAlarm(false); setAsap([]); setHit({}); riwayatAsap.current = []; setSumber(s);
    await new Promise((r) => setTimeout(r, 30)); const v = vid.current!;
    try {
      const o = vid.current?.srcObject as MediaStream | null; o?.getTracks().forEach((x) => x.stop()); v.srcObject = null;
      setStatus("Memuat model ke browser (sekali saja, lalu tersimpan di cache)...");
      await Promise.all([muatModel("kendaraan"), muatModel("asap")]);
      if (s === "demo") { v.src = "/demo/jalan.mp4"; v.loop = true; v.muted = true; await v.play(); }
      else if (s === "berkas" && file) { v.src = URL.createObjectURL(file); v.loop = true; v.muted = true; await v.play(); }
      else if (s === "kamera") { v.removeAttribute("src"); v.srcObject = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }); await v.play(); }
      setStatus("Model berjalan di browser Anda."); setAktif(true);
    } catch (e) { setGalat(e instanceof Error ? e.message : "Gagal memulai"); setStatus("Gagal."); }
  }

  const hariIni = awalHari(now); const mulaiHari = hari === "ini" ? hariIni : hariIni - HARI_MS;
  const batang = Array.from({ length: 24 }, (_, j) => {
    const a = seri.filter((p) => p.t >= mulaiHari + j * JAM && p.t < mulaiHari + (j + 1) * JAM && p.t <= now); if (!a.length) return null;
    const s4 = [0, 0, 0, 0]; for (const p of a) { const k = komposisi(p.t, p.lalin, p.berat); s4[0] += k.motor; s4[1] += k.mobil; s4[2] += k.bus; s4[3] += k.truk; }
    return s4.map((v) => v / 60);
  });
  const totalJam = batang.map((b) => (b ? b.reduce((x, y) => x + y, 0) : 0)); const puncakJam = totalJam.indexOf(Math.max(...totalJam));
  const total = Object.values(hit).reduce((a, b) => a + b, 0);

  return (
    <div>
      <PageHeader judul="Kamera halaman" sub="Hitung kendaraan dan deteksi asap atau api. Model berjalan langsung di browser Anda, tidak ada gambar yang dikirim ke server." />
      <div className="grid gap-3 lg:grid-cols-5 lg:gap-4">
        <section className="card lg:col-span-3">
          <div className="relative aspect-video overflow-hidden rounded-xl bg-ink">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {(sumber === "foto1" || sumber === "foto2") && <img ref={img} src={sumber === "foto1" ? "/demo/asap-1.jpg" : "/demo/asap-2.jpg"} alt="Foto uji kejadian asap" onLoad={() => aktif && satuKali()} className="absolute inset-0 h-full w-full object-contain" />}
            <video ref={vid} playsInline muted className={`absolute inset-0 h-full w-full object-contain ${sumber.startsWith("foto") ? "hidden" : ""}`} />
            <canvas ref={cv} className="absolute inset-0 h-full w-full object-contain" aria-label="Kotak hasil deteksi" />
            {!aktif && <div className="absolute inset-0 flex items-center justify-center bg-ink/60 p-4 text-center text-[13px] font-semibold text-white">{status}</div>}
            {alarm && <div className="pulse-danger absolute left-2 top-2 rounded-lg bg-danger px-2.5 py-1 text-[12px] font-extrabold text-white">ASAP ATAU API TERDETEKSI</div>}
            {aktif && <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/60 px-2 py-1 text-[11px] font-bold text-white"><span className="h-2 w-2 rounded-full bg-danger" />{ms != null ? `${ms} ms/bingkai` : "..."}</div>}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-primary" onClick={() => mulai("demo")}><Icon n="play" s={16} />&nbsp;Video contoh</button>
            <label className="btn-ghost cursor-pointer"><Icon n="upload" s={16} />&nbsp;Unggah video<input type="file" accept="video/*" className="sr-only" onChange={(e) => e.target.files?.[0] && mulai("berkas", e.target.files[0])} /></label>
            <button type="button" className="btn-ghost" onClick={() => mulai("kamera")}><Icon n="camera" s={16} />&nbsp;Kamera perangkat</button>
            {aktif && <button type="button" className="btn-ghost" onClick={() => setAktif(false)}><Icon n="stop" s={16} />&nbsp;Berhenti</button>}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2"><span className="label">Uji deteksi asap pada foto:</span>
            <button type="button" className="chip" onClick={() => mulai("foto1")}>Foto kejadian 1</button><button type="button" className="chip" onClick={() => mulai("foto2")}>Foto kejadian 2</button>
            <span className="label ml-auto">Mode:</span>{(["keduanya", "kendaraan", "asap"] as const).map((m) => <button key={m} type="button" className="chip" aria-pressed={mode === m} onClick={() => setMode(m)}>{m === "keduanya" ? "Keduanya" : m === "kendaraan" ? "Kendaraan" : "Asap/api"}</button>)}
          </div>
          {galat && <p role="alert" className="mt-2 rounded-lg bg-danger-tint p-2.5 text-[12.5px] font-semibold text-danger-dark">{galat}</p>}
        </section>

        <section className="space-y-3 lg:col-span-2">
          <div className="card">
            <Judul aksi={<Tag tone={alarm ? "red" : "green"}>{alarm ? "BAHAYA" : "AMAN"}</Tag>}>Asap dan api</Judul>
            <p className="h-sub">{alarm ? "Terdeteksi pada beberapa bingkai berturut-turut. Tutup jendela dan laporkan ke RT." : asap.length ? "Ada deteksi sesaat, menunggu konfirmasi bingkai berikutnya agar tidak salah alarm." : "Tidak ada asap atau api di bingkai saat ini."}</p>
          </div>
          <div className="card">
            <Judul aksi={<span className="text-[12px] font-bold text-ink-soft">{total} terlihat</span>}>Kendaraan di bingkai ini</Judul>
            <div className="grid grid-cols-5 gap-1.5 text-center">
              {["mobil", "motor", "bus", "truk", "sepeda"].map((k) => <div key={k} className="rounded-lg bg-canvas py-2"><p className="text-[16px] font-extrabold" style={{ color: WARNA[k] }}>{hit[k] ?? 0}</p><p className="text-[10.5px] font-semibold text-ink-mute">{k}</p></div>)}
            </div>
          </div>
        </section>

        <section className="card lg:col-span-5">
          <Judul aksi={<div className="grid grid-cols-2 gap-1 rounded-lg bg-canvas p-1" role="tablist" aria-label="Pilih hari">{(["ini", "kemarin"] as const).map((h) => <button key={h} type="button" role="tab" aria-selected={hari === h} onClick={() => setHari(h)} className={`min-h-[32px] rounded-md px-3 text-[12.5px] font-bold ${hari === h ? "bg-white text-ink shadow-card" : "text-ink-mute"}`}>{h === "ini" ? "Hari ini" : "Kemarin"}</button>)}</div>}>Kendaraan per menit (estimasi)</Judul>
          <StackedBars ariaLabel={`Rata-rata kendaraan per menit tiap jam, ${hari === "ini" ? "hari ini" : "kemarin"}, ditumpuk per jenis`} tinggi={190} satuan="kendaraan/menit"
            nama={["Motor", "Mobil", "Bus", "Truk"]} warna={["#2b6cb0", "#17956f", "#e0861f", "#8a4f0a"]} data={batang} label={Array.from({ length: 24 }, (_, i) => (i % 4 === 0 ? String(i).padStart(2, "0") : ""))} />
          <p className="mt-1 text-[12.5px] font-semibold text-ink-soft">{totalJam[puncakJam] > 0 ? `Jam tersibuk ${String(puncakJam).padStart(2, "0")}.00 dengan sekitar ${Math.round(totalJam[puncakJam])} kendaraan per menit.` : "Belum ada data."}</p>
          <p className="mt-1 text-[11.5px] text-ink-mute">Angka ini estimasi dari pola jam sibuk karena kamera belum berjalan kontinu. Deteksi pada kotak di atas adalah hasil model asli (YOLO11 untuk kendaraan, model HouseGuard untuk asap dan api).</p>
        </section>
      </div>
    </div>
  );
}
