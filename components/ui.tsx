"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

const P: Record<string, string> = {
  home: "M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10",
  shield: "M12 3 4.5 6v5.5c0 4.6 3.1 8 7.5 9.5 4.4-1.5 7.5-4.9 7.5-9.5V6L12 3Zm-3 9 2.2 2.2L15.5 10",
  chart: "M4 20V10m6 10V4m6 16v-7m4 7H3",
  house: "M4 20V9.5L12 4l8 5.5V20H4Zm5 0v-6h6v6",
  bell: "M6 17.5h12l-1.6-2.4V10a4.4 4.4 0 0 0-8.8 0v5.1L6 17.5Zm4 2.5h4",
  back: "m15 5-7 7 7 7",
  chat: "M5 5h14v10H10l-4 4v-4H5V5Z",
  camera: "M4 8h3l1.5-2h7L17 8h3v11H4V8Zm8 8.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z",
  check: "m5 12.5 4.5 4.5L19 7.5",
  close: "M6 6l12 12M18 6 6 18",
  info: "M12 11v5m0-8.2v.1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
  wind: "M3 9h11a3 3 0 1 0-3-3M3 15h14a3 3 0 1 1-3 3M3 12h7",
  drop: "M12 3.5s6 6.2 6 10.3a6 6 0 0 1-12 0C6 9.7 12 3.5 12 3.5Z",
  clock: "M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  arrow: "m9 5 7 7-7 7",
  send: "m4 12 16-8-6 16-2.5-6.5L4 12Z",
  warn: "M12 4 2.8 20h18.4L12 4Zm0 6v4.5m0 2.8v.1",
  upload: "M12 16V5m0 0L7.5 9.5M12 5l4.5 4.5M5 19h14",
  play: "M8 5.5v13l11-6.5-11-6.5Z",
  stop: "M7 7h10v10H7z",
  users: "M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11Zm-6 8c0-3 2.7-5 6-5s6 2 6 5M16.5 5.4a3 3 0 0 1 0 5.6m1.8 3.3c1.7.6 2.7 2 2.7 3.7",
  list: "M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1",
};

export function Icon({ n, s = 20, c = "currentColor", w = 1.8 }: { n: keyof typeof P | string; s?: number; c?: string; w?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[n] ?? P.info} />
    </svg>
  );
}

export function Tag({ children, tone = "gray" }: { children: ReactNode; tone?: "gray" | "green" | "orange" | "red" | "blue" | "dark" }) {
  const t = { gray: "bg-canvas text-ink-soft", green: "bg-brand-tint text-brand", orange: "bg-warn-tint text-warn-ink", red: "bg-danger-tint text-danger-dark", blue: "bg-info-tint text-info", dark: "bg-white/15 text-white" }[tone];
  return <span className={`tag ${t}`}>{children}</span>;
}

export function PageHeader({ judul, sub, balik = true, aksi }: { judul: string; sub?: string; balik?: boolean | string; aksi?: ReactNode }) {
  const r = useRouter();
  return (
    <div className="mb-3 flex items-start gap-2 pt-1">
      {balik && (
        <button type="button" aria-label="Kembali" onClick={() => (typeof balik === "string" ? r.push(balik) : r.back())}
          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-white text-ink hover:bg-canvas">
          <Icon n="back" s={18} />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-[20px] font-extrabold leading-tight tracking-tight text-ink">{judul}</h1>
        {sub && <p className="h-sub mt-0.5">{sub}</p>}
      </div>
      {aksi}
    </div>
  );
}

export function Kosong({ judul, isi, aksi }: { judul: string; isi: string; aksi?: ReactNode }) {
  return (
    <div className="card border border-dashed border-line text-center">
      <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-canvas text-ink-mute"><Icon n="clock" /></div>
      <p className="text-[14px] font-extrabold text-ink">{judul}</p>
      <p className="h-sub mx-auto mt-1 max-w-sm">{isi}</p>
      {aksi && <div className="mt-3">{aksi}</div>}
    </div>
  );
}

export function Skeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Memuat">
      {[120, 90, 160].map((h, i) => <div key={i} className="animate-pulse rounded-card bg-white/70" style={{ height: h }} />)}
    </div>
  );
}

export function Pill({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="inline-flex items-center gap-1 text-[12.5px] font-bold text-brand hover:underline">{children}<Icon n="arrow" s={14} /></Link>;
}

export function Judul({ children, aksi }: { children: ReactNode; aksi?: ReactNode }) {
  return <div className="mb-2 flex items-center justify-between gap-2"><h2 className="text-[14.5px] font-extrabold text-ink">{children}</h2>{aksi}</div>;
}
