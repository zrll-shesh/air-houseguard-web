// Inferensi model ONNX langsung di browser (onnxruntime-web, backend WebAssembly).
// Tidak ada gambar yang dikirim ke server.
export type ModelId = "kendaraan" | "asap";
export interface Kotak { x1: number; y1: number; x2: number; y2: number; skor: number; kelas: number; nama: string }

const MODEL: Record<ModelId, { url: string; nama: Record<number, string>; boleh?: number[] }> = {
  kendaraan: { url: "/models/yolo11s_kendaraan.onnx", boleh: [1, 2, 3, 5, 7], nama: { 1: "sepeda", 2: "mobil", 3: "motor", 5: "bus", 7: "truk" } },
  asap: { url: "/models/houseguard_asap_api.onnx", nama: { 0: "asap", 1: "api" } },
};
const UKURAN = 640;

import type * as OrtNS from "onnxruntime-web/wasm";
type Ort = typeof OrtNS;
let ortP: Promise<Ort> | null = null;
const sesi = new Map<ModelId, Promise<OrtNS.InferenceSession>>();

// Runtime ORT dimuat langsung dari /public/ort (disalin saat npm install), bukan dibundel webpack.
async function ort(): Promise<Ort> {
  if (!ortP) {
    const url = "/ort/ort.wasm.min.mjs";
    ortP = (import(/* webpackIgnore: true */ url) as Promise<Ort>).then((m) => { m.env.wasm.wasmPaths = "/ort/"; m.env.wasm.numThreads = 1; m.env.wasm.proxy = false; return m; });
  }
  return ortP;
}
export function muatModel(id: ModelId) {
  if (!sesi.has(id)) {
    sesi.set(id, ort().then((o) => o.InferenceSession.create(MODEL[id].url, { executionProviders: ["wasm"], graphOptimizationLevel: "all" })).catch((e) => { sesi.delete(id); throw e; }));
  }
  return sesi.get(id)!;
}

let kanvas: HTMLCanvasElement | null = null;
function praproses(el: CanvasImageSource, w: number, h: number) {
  kanvas ??= document.createElement("canvas"); kanvas.width = kanvas.height = UKURAN;
  const c = kanvas.getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = "rgb(114,114,114)"; c.fillRect(0, 0, UKURAN, UKURAN);
  const r = Math.min(UKURAN / w, UKURAN / h); const nw = Math.round(w * r), nh = Math.round(h * r);
  const dx = Math.floor((UKURAN - nw) / 2), dy = Math.floor((UKURAN - nh) / 2);
  c.drawImage(el, dx, dy, nw, nh);
  const d = c.getImageData(0, 0, UKURAN, UKURAN).data; const n = UKURAN * UKURAN; const f = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) { f[i] = d[i * 4] / 255; f[n + i] = d[i * 4 + 1] / 255; f[2 * n + i] = d[i * 4 + 2] / 255; }
  return { f, r, dx, dy };
}

const iou = (a: Kotak, b: Kotak) => {
  const x1 = Math.max(a.x1, b.x1), y1 = Math.max(a.y1, b.y1), x2 = Math.min(a.x2, b.x2), y2 = Math.min(a.y2, b.y2);
  const i = Math.max(0, x2 - x1) * Math.max(0, y2 - y1); const u = (a.x2 - a.x1) * (a.y2 - a.y1) + (b.x2 - b.x1) * (b.y2 - b.y1) - i;
  return u > 0 ? i / u : 0;
};

export async function deteksi(el: CanvasImageSource, w: number, h: number, id: ModelId, conf = 0.35): Promise<{ kotak: Kotak[]; ms: number }> {
  const t0 = performance.now(); const o = await ort(); const s = await muatModel(id);
  const { f, r, dx, dy } = praproses(el, w, h);
  const out = await s.run({ [s.inputNames[0]]: new o.Tensor("float32", f, [1, 3, UKURAN, UKURAN]) });
  const y = out[s.outputNames[0]]; const dim = y.dims as number[]; const data = y.data as Float32Array;
  const C = dim[1], N = dim[2], nc = C - 4; const cfg = MODEL[id]; const calon: Kotak[] = [];
  for (let i = 0; i < N; i++) {
    let best = -1, skor = 0;
    for (let c = 0; c < nc; c++) { if (cfg.boleh && !cfg.boleh.includes(c)) continue; const v = data[(4 + c) * N + i]; if (v > skor) { skor = v; best = c; } }
    if (best < 0 || skor < conf) continue;
    const cx = data[i], cy = data[N + i], bw = data[2 * N + i], bh = data[3 * N + i];
    calon.push({ x1: (cx - bw / 2 - dx) / r, y1: (cy - bh / 2 - dy) / r, x2: (cx + bw / 2 - dx) / r, y2: (cy + bh / 2 - dy) / r, skor, kelas: best, nama: cfg.nama[best] ?? String(best) });
  }
  calon.sort((a, b) => b.skor - a.skor);
  const pilih: Kotak[] = [];
  for (const k of calon) if (!pilih.some((p) => p.kelas === k.kelas && iou(p, k) > 0.45)) pilih.push(k);
  return { kotak: pilih.slice(0, 80), ms: Math.round(performance.now() - t0) };
}
