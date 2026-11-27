"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { HouseProvider, useRumah } from "@/lib/store";
import { Icon, Skeleton } from "./ui";

const NAV = [
  { href: "/", label: "Beranda", ikon: "home" },
  { href: "/saran", label: "Saran", ikon: "shield" },
  { href: "/evaluasi", label: "Laporan", ikon: "chart" },
  { href: "/rumah", label: "Rumah", ikon: "house" },
];
const EKSTRA = [
  { href: "/tanya", label: "Tanya Udara", ikon: "chat" },
  { href: "/kamera", label: "Kamera halaman", ikon: "camera" },
  { href: "/notifikasi", label: "Notifikasi", ikon: "bell" },
];

const aktif = (p: string, h: string) => (h === "/" ? p === "/" : p.startsWith(h));

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white"><Icon n="house" s={18} /></span>
      <span className="text-[15px] font-extrabold tracking-tight text-ink">AIR HouseGuard</span>
    </div>
  );
}

function Isi({ children }: { children: ReactNode }) {
  const p = usePathname(); const r = useRouter(); const { ready, state, sumber } = useRumah();
  const mulai = p.startsWith("/mulai");
  useEffect(() => { if (ready && !state.onboarded && !mulai) r.replace("/mulai"); }, [ready, state.onboarded, mulai, r]);

  if (mulai) return <div className="min-h-screen px-4 py-6">{children}</div>;
  return (
    <div className="min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-line bg-white p-4 lg:flex">
        <div className="mb-6 mt-1"><Logo /></div>
        <nav className="flex flex-col gap-1" aria-label="Menu utama">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={aktif(p, n.href) ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-bold ${aktif(p, n.href) ? "bg-brand-tint text-brand" : "text-ink-soft hover:bg-canvas"}`}>
              <Icon n={n.ikon} />{n.label}
            </Link>
          ))}
        </nav>
        <div className="my-4 h-px bg-line" />
        <nav className="flex flex-col gap-1" aria-label="Menu tambahan">
          {EKSTRA.map((n) => (
            <Link key={n.href} href={n.href} aria-current={aktif(p, n.href) ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold ${aktif(p, n.href) ? "bg-brand-tint text-brand" : "text-ink-soft hover:bg-canvas"}`}>
              <Icon n={n.ikon} s={18} />{n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-xl bg-canvas p-3 text-[11.5px] leading-relaxed text-ink-soft">
          <p className="font-extrabold text-ink">Sumber data</p>
          <p>Luar rumah: data nyata ({sumber === "live" ? "langsung dari sheet" : "arsip"}).</p>
          <p>Dalam rumah: simulasi, sensor belum terpasang.</p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-[520px] px-3.5 pb-28 pt-4 lg:max-w-[1040px] lg:px-8 lg:pb-12 lg:pt-8">{ready ? children : <Skeleton />}</div>
      </div>

      {!p.startsWith("/tanya") && <Link href="/tanya" aria-label="Tanya Udara" className="fixed bottom-[84px] right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white shadow-lg hover:bg-brand-dark lg:bottom-8 lg:right-8 lg:h-14 lg:w-14"><Icon n="chat" s={24} /></Link>}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 backdrop-blur lg:hidden" aria-label="Menu utama">
        <div className="mx-auto flex max-w-[520px] justify-around px-2 pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={aktif(p, n.href) ? "page" : undefined}
              className={`flex min-w-[64px] flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[10.5px] font-bold ${aktif(p, n.href) ? "text-brand" : "text-ink-mute"}`}>
              <Icon n={n.ikon} s={22} w={aktif(p, n.href) ? 2.2 : 1.8} />{n.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  return <HouseProvider><Isi>{children}</Isi></HouseProvider>;
}
