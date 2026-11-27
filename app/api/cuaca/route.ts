import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const revalidate = 300;

// ID Google Sheet "Data Polusi Top 5 Wilayah". Bisa diganti lewat env CUACA_SHEET_ID.
const SHEET_ID = process.env.CUACA_SHEET_ID || "1hl-iSKhruwytWT8d87AVIOhRVmvKQrJn7EL8p_4dvqE";
const SHEET: Record<string, string> = { cuaca: "Data_Cuaca", perjam: "Data Per Jam" };

export async function GET(req: Request) {
  const jenis = new URL(req.url).searchParams.get("sheet") === "perjam" ? "perjam" : "cuaca";
  const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(SHEET[jenis])}`;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const teks = await r.text();
    if (!r.ok || !/Wilayah/.test(teks.slice(0, 200))) throw new Error("Sheet tidak dapat dibaca (cek izin berbagi)");
    return NextResponse.json({ ok: true, sumber: "live", csv: teks });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "gagal" }, { status: 200 });
  }
}
