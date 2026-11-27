// Menyalin berkas WebAssembly onnxruntime-web ke public/ort agar bisa dimuat dari domain sendiri.
// Dijalankan otomatis setelah `npm install`. Aman: tidak pernah menggagalkan instalasi.
import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

try {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const src = join(root, "node_modules", "onnxruntime-web", "dist");
  const dst = join(root, "public", "ort");
  if (!existsSync(src)) {
    console.log("[copy-ort] onnxruntime-web belum terpasang, dilewati.");
  } else {
    mkdirSync(dst, { recursive: true });
    const target = readdirSync(src).filter((f) => /^(ort-wasm-simd-threaded\.(wasm|mjs)|ort\.wasm\.min\.mjs)$/.test(f));
    for (const f of target) copyFileSync(join(src, f), join(dst, f));
    console.log("[copy-ort] disalin:", target.join(", ") || "(tidak ada berkas cocok)");
  }
} catch (e) {
  console.log("[copy-ort] dilewati:", e && e.message);
}
