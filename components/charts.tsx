"use client";
import { useEffect, useId, useRef, useState } from "react";

interface Seri { nama: string; warna: string; nilai: (number | null)[]; putus?: boolean }

/** Grafik garis ringan (SVG). x = indeks, label sumbu x diberikan terpisah. */
export function GarisGrafik({ seri, label, batas, satuan = "", tinggi = 150, batang, maks, ariaLabel }: {
  seri: Seri[]; label: string[]; batas?: { nilai: number; teks: string }; satuan?: string; tinggi?: number; batang?: number[]; maks?: number; ariaLabel: string;
}) {
  const id = useId(); const W = 320, H = tinggi, L = 28, R = 6, T = 8, B = batang ? 46 : 20;
  const n = Math.max(...seri.map((s) => s.nilai.length), 2);
  const semua = seri.flatMap((s) => s.nilai.filter((v): v is number => v != null));
  const top = maks ?? Math.max(10, Math.ceil((Math.max(...semua, batas?.nilai ?? 0) * 1.1) / 10) * 10);
  const x = (i: number) => L + (i / (n - 1)) * (W - L - R);
  const y = (v: number) => T + (1 - v / top) * (H - T - B);
  const bmax = batang ? Math.max(...batang, 1) : 1;
  const ticks = [0, top / 2, top];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={ariaLabel}>
      {ticks.map((t) => (<g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#e6ede9" /><text x={L - 4} y={y(t) + 3} textAnchor="end" fontSize="8.5" fill="#7a8c84">{Math.round(t)}</text></g>))}
      {batas && (<g><line x1={L} x2={W - R} y1={y(batas.nilai)} y2={y(batas.nilai)} stroke="#e0861f" strokeDasharray="3 3" /><text x={W - R} y={y(batas.nilai) - 3} textAnchor="end" fontSize="8.5" fill="#8a4f0a" fontWeight="700">{batas.teks}</text></g>)}
      {batang && batang.map((b, i) => (<rect key={i} x={x(i) - (W - L - R) / (n - 1) / 2 + 0.6} width={Math.max(1, (W - L - R) / (n - 1) - 1.2)} y={H - 18 - (b / bmax) * 24} height={(b / bmax) * 24} rx="1.5" fill="#cfe0d8" />))}
      {seri.map((s) => {
        let d = ""; let gap = true;
        s.nilai.forEach((v, i) => { if (v == null) { gap = true; return; } d += `${gap ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)} `; gap = false; });
        return <path key={s.nama} d={d} fill="none" stroke={s.warna} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={s.putus ? "4 3" : undefined} />;
      })}
      {label.map((l, i) => (l ? <text key={id + i} x={x(i)} y={H - 4} textAnchor="middle" fontSize="8.5" fill="#7a8c84">{l}</text> : null))}
    </svg>
  );
}

export function Legenda({ item }: { item: { nama: string; warna: string; putus?: boolean }[] }) {
  return (
    <div className="mb-1 flex flex-wrap gap-x-4 gap-y-1">
      {item.map((i) => (<span key={i.nama} className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-soft"><span className="inline-block h-[3px] w-4 rounded" style={{ background: i.warna }} />{i.nama}</span>))}
    </div>
  );
}

/** 24 sel jam; sel di atas ambang diwarnai. */
export function StripJam({ nilai, ambang, tebal = 38 }: { nilai: (number | null)[]; ambang: number; tebal?: number }) {
  return (
    <div>
      <div className="flex gap-[3px]" role="img" aria-label="Kelembapan per jam, sel oranye berarti di atas batas">
        {nilai.map((v, i) => (
          <div key={i} className="flex-1 rounded-[3px]" style={{ height: tebal, background: v == null ? "#e6ede9" : v > ambang ? (v > ambang + 12 ? "#e0861f" : "#f2b45f") : "#cfe0d8" }} title={v == null ? "tidak ada data" : `${String(i).padStart(2, "0")}.00 - ${v.toFixed(0)}%`} />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] font-semibold text-ink-mute"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>
    </div>
  );
}

export function BatangHarian({ data, ambang, satuan }: { data: { label: string; nilai: number; sub?: string }[]; ambang?: number; satuan: string }) {
  const maks = Math.max(...data.map((d) => d.nilai), ambang ?? 0, 1);
  return (
    <div className="flex h-[120px] items-end gap-1.5" role="img" aria-label={`Grafik batang per hari dalam ${satuan}`}>
      {data.map((d, i) => (
        <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1">
          <span className="text-[10.5px] font-bold text-ink-soft">{d.nilai.toFixed(0)}</span>
          <div className="w-full rounded-t-md" style={{ height: `${(d.nilai / maks) * 78}px`, minHeight: 3, background: ambang != null && d.nilai > ambang ? "#e0861f" : "#17956f" }} />
          <span className="text-[10px] font-semibold text-ink-mute">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function PorsiBar({ a, b, la, lb }: { a: number; b: number; la: string; lb: string }) {
  const tot = a + b || 1;
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-canvas" role="img" aria-label={`${la} ${Math.round((a / tot) * 100)} persen, ${lb} ${Math.round((b / tot) * 100)} persen`}>
        <div style={{ width: `${(a / tot) * 100}%`, background: "#e0861f" }} /><div style={{ width: `${(b / tot) * 100}%`, background: "#006b54" }} />
      </div>
      <div className="mt-1.5 flex justify-between text-[12px] font-bold"><span className="text-warn-ink">{la} {Math.round((a / tot) * 100)}%</span><span className="text-brand">{lb} {Math.round((b / tot) * 100)}%</span></div>
    </div>
  );
}

/** Bar bertumpuk per kategori. data[i] = nilai tiap kategori pada kolom i, atau null bila belum ada data. */
export function StackedBars({ data, nama, warna, label, ariaLabel, tinggi = 180, satuan = "" }: {
  data: (number[] | null)[]; nama: string[]; warna: string[]; label: string[]; ariaLabel: string; tinggi?: number; satuan?: string;
}) {
  const box = useRef<HTMLDivElement>(null); const [W, setW] = useState(320);
  useEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width)))); ro.observe(el); return () => ro.disconnect(); }, []);
  const H = tinggi, L = 28, R = 4, T = 8, B = 22; const n = data.length;
  const tot = data.map((d) => (d ? d.reduce((a, b) => a + b, 0) : 0));
  const maks = Math.max(5, Math.ceil(Math.max(...tot) / 5) * 5);
  const bw = (W - L - R) / n; const y = (v: number) => T + (1 - v / maks) * (H - T - B);
  return (
    <div>
      <div className="mb-1 flex flex-wrap gap-x-4 gap-y-1">
        {nama.map((k, i) => (<span key={k} className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-soft"><span className="inline-block h-2.5 w-2.5 rounded-[3px]" style={{ background: warna[i] }} />{k}</span>))}
      </div>
      <div ref={box} className="w-full">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} className="block">
        {[0, maks / 2, maks].map((t) => (<g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#e6ede9" /><text x={L - 4} y={y(t) + 3.5} textAnchor="end" fontSize="10" fill="#7a8c84">{Math.round(t)}</text></g>))}
        {data.map((d, i) => {
          if (!d) return null; let acc = 0;
          return (
            <g key={i}>
              <title>{`${label[i] || ""} ${tot[i].toFixed(1)} ${satuan}`}</title>
              {d.map((v, k) => { const y1 = y(acc + v), y0 = y(acc); acc += v; return v > 0 ? <rect key={k} x={L + i * bw + 1} width={Math.max(1, bw - 2)} y={y1} height={Math.max(0, y0 - y1)} fill={warna[k]} /> : null; })}
            </g>
          );
        })}
        {label.map((l, i) => (l ? <text key={i} x={L + i * bw + bw / 2} y={H - 6} textAnchor="middle" fontSize="10" fill="#7a8c84">{l}</text> : null))}
      </svg>
      </div>
    </div>
  );
}
