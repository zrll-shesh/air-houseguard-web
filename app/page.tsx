"use client";
import Link from "next/link";
import { useRumah } from "@/lib/store";
import { Icon, Judul, Kosong, Pill, Tag } from "@/components/ui";
import { StripJam } from "@/components/charts";
import { AMBANG, ispuPm25, kelembapanAbsolut } from "@/lib/engine";
import { fmtHari, fmtJam, sapaan, HARI_MS } from "@/lib/waktu";
import { STATUS, fmt, perJamHariIni } from "@/lib/view";

export default function Beranda() {
  const R = useRumah();
  const { now, rowNow, depan, belakang, dalamNow, seri, saran, kejadian, state, rentan } = R;
  const batasRh = rentan || state.inv.noda_jamur !== "tidak" ? AMBANG.rhLembap.ketat : AMBANG.rhLembap.standar;
  const rhJam = perJamHariIni(seri, now, (p) => p.rhDalam);
  const jamLembap = rhJam.filter((v) => v != null && v > batasRh).length;
  const baru = kejadian.filter((k) => k.t > now - HARI_MS).length;
  const s = saran[0];
  const sudah = s ? state.log.find((l) => l.id === `${s.id}-${new Date(now).toDateString()}`) : undefined;

  return (
    <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
      <header className="flex items-center justify-between lg:col-span-2">
        <div>
          <p className="label">{fmtHari(now)} · {fmtJam(now)} WIB{state.peragaan ? " · mode data terakhir" : ""}</p>
          <h1 className="text-[22px] font-extrabold tracking-tight text-ink">{sapaan(now)}, {state.inv.nama}</h1>
        </div>
        <Link href="/notifikasi" aria-label={`Notifikasi, ${baru} kejadian baru`} className="relative flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-ink hover:bg-canvas">
          <Icon n="bell" />{baru > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-extrabold text-white">{baru}</span>}
        </Link>
      </header>

      {rowNow && depan && belakang ? (
        <section className="rounded-card bg-brand-deep p-4 text-white lg:col-span-2" style={{ background: "linear-gradient(160deg,#0b2f25,#08241c)" }} aria-label="Status jendela">
          <div className="mb-2 flex items-center gap-2">
            <span className="tag" style={{ background: STATUS[depan.status].warna, color: "#fff" }}>{STATUS[depan.status].label}</span>
            <span className="text-[11.5px] font-semibold text-white/70">Status jendela depan</span>
          </div>
          <h2 className="max-w-xl text-[22px] font-extrabold leading-tight tracking-tight">{STATUS[depan.status].judul("depan")}</h2>
          <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-white/75">{depan.alasan}</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[["Depan", STATUS[depan.status].label], ["Belakang", STATUS[belakang.status].label], ["PM 1 jam lagi", rowNow.pm25Next > rowNow.pm25 ? "Naik" : "Turun"]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-white/10 px-2 py-2.5"><p className="text-[10.5px] font-semibold text-white/60">{k}</p><p className="text-[15px] font-extrabold">{v}</p></div>
            ))}
          </div>
        </section>
      ) : (
        <section className="lg:col-span-2">
          <Kosong judul="Data cuaca jam ini belum tersedia"
            isi="Data luar rumah diambil per jam dan sedang kosong (kemungkinan batas pemanggilan API). Status jendela sengaja tidak ditampilkan agar tidak memakai angka lama. Tampilan terisi otomatis saat data jam berikutnya masuk."
            aksi={<button type="button" className="btn-ghost" onClick={() => R.update({ peragaan: true })}>Lihat data jam terakhir yang tersedia</button>} />
        </section>
      )}

      <section className="card" aria-label="Halaman dan dalam rumah">
        <Judul aksi={<Pill href="/udara">Detail</Pill>}>Halaman vs dalam rumah</Judul>
        {rowNow && dalamNow ? (
          <div className="overflow-hidden rounded-xl border border-line text-[13px]">
            <div className="grid grid-cols-[1.2fr_1fr_1fr] bg-canvas px-3 py-1.5 text-[11px] font-bold text-ink-mute"><span /><span className="text-right">Halaman</span><span className="text-right">Dalam*</span></div>
            {[
              ["PM2.5 (µg/m³)", fmt(rowNow.pm25), fmt(dalamNow.pmDalam), ispuPm25(rowNow.pm25).warna],
              ["Kelembapan (%)", fmt(rowNow.rh), fmt(dalamNow.rhDalam), ""],
              ["Uap air (g/m³)", fmt(rowNow.ah, 1), fmt(kelembapanAbsolut(dalamNow.suhuDalam, dalamNow.rhDalam), 1), ""],
              ["Suhu (°C)", fmt(rowNow.suhu, 1), fmt(dalamNow.suhuDalam, 1), ""],
            ].map(([k, a, b, w]) => (
              <div key={k} className="grid grid-cols-[1.2fr_1fr_1fr] border-t border-line px-3 py-2"><span className="font-semibold text-ink-soft">{k}</span><span className="text-right font-extrabold" style={{ color: w || undefined }}>{a}</span><span className="text-right font-extrabold">{b}</span></div>
            ))}
          </div>
        ) : <p className="h-sub">Menunggu data jam ini.</p>}
        <p className="mt-2 text-[11.5px] leading-relaxed text-ink-mute">*Dalam rumah adalah simulasi karena sensor belum terpasang. Halaman memakai data wilayah nyata: {rowNow ? `${rowNow.cuaca}, ISPU ${rowNow.ispu} (${rowNow.kategori})` : "belum tersedia"}.</p>
      </section>

      <section className="card" aria-label="Jam lembap hari ini">
        <Judul aksi={<Tag tone={jamLembap > 12 ? "orange" : "green"}>{jamLembap} jam di atas {batasRh}%</Tag>}>Jam lembap hari ini</Judul>
        <StripJam nilai={rhJam} ambang={batasRh} />
        <p className="h-sub mt-2">Sel oranye berarti kelembapan dalam rumah di atas {batasRh}%, kondisi yang disukai jamur dan tungau.{rentan ? " Batas diperketat karena ada penghuni rentan." : ""}</p>
      </section>

      {rowNow && (
        <section className="card" aria-label="Perkiraan satu jam ke depan">
          <Judul>Perkiraan 1 jam ke depan</Judul>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-canvas p-2.5"><p className="label">Cuaca</p><p className="text-[13px] font-extrabold text-ink">{rowNow.cuacaNext}</p></div>
            <div className="rounded-xl bg-canvas p-2.5"><p className="label">Peluang hujan</p><p className="text-[15px] font-extrabold text-ink">{fmt(rowNow.probHujanNext)}%</p></div>
            <div className="rounded-xl bg-canvas p-2.5"><p className="label">PM2.5</p><p className="text-[15px] font-extrabold" style={{ color: ispuPm25(rowNow.pm25Next).warna }}>{fmt(rowNow.pm25Next)}</p></div>
          </div>
          <p className="h-sub mt-2">{rowNow.pm25Next > rowNow.pm25 ? "PM2.5 diperkirakan naik, jangan buru-buru membuka jendela." : "PM2.5 diperkirakan turun. Pantau terus sebelum membuka jendela."}</p>
        </section>
      )}

      <section className="card" aria-label="Saran berikutnya">
        <Judul aksi={<Pill href="/saran">Semua saran</Pill>}>Saran berikutnya</Judul>
        {s ? (
          <>
            <div className="flex gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-[13px] font-extrabold text-brand">{s.jam}</div>
              <p className="text-[14px] font-bold leading-snug text-ink">{s.teks}</p>
            </div>
            <p className="h-sub mt-2">{s.alasan}</p>
            {sudah ? <p className="mt-3 text-[13px] font-bold text-brand">{sudah.dijalankan ? "Dicatat: sudah dijalankan." : "Dicatat: belum dijalankan."}</p> : (
              <div className="mt-3 grid grid-cols-2 gap-2"><button type="button" className="btn-primary" onClick={() => R.tandai(s, true)}>Sudah dijalankan</button><button type="button" className="btn-ghost" onClick={() => R.tandai(s, false)}>Belum</button></div>
            )}
          </>
        ) : <p className="h-sub">Belum ada saran. Sistem butuh beberapa hari data untuk menyusun saran yang sesuai rumah Anda.</p>}
      </section>

      <section className="grid grid-cols-2 gap-3 lg:col-span-2 lg:grid-cols-4">
        {[["/asal", "Dari mana polusinya?", "wind"], ["/kamera", "Kamera halaman", "camera"], ["/tanya", "Tanya Udara", "chat"], ["/rt", "Laporan RT", "users"]].map(([h, t, i]) => (
          <Link key={h} href={h} className="card flex items-center gap-3 hover:bg-canvas"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-tint text-brand"><Icon n={i} s={18} /></span><span className="text-[13px] font-extrabold leading-tight text-ink">{t}</span></Link>
        ))}
      </section>
    </div>
  );
}
