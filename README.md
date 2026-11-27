# AIR HouseGuard (web)

Web app Next.js 14 + React + Tailwind untuk memantau udara halaman dan dalam rumah. Bagian web dan RAG dari proyek AIR Impact.

- **Model jalan di browser**: deteksi asap/api (HouseGuard YOLOv8n) dan kendaraan (YOLO11s) sudah dikonversi ke ONNX dan dijalankan dengan `onnxruntime-web` (WebAssembly). Tidak ada gambar yang dikirim ke server.
- **RAG**: halaman Tanya Udara memakai Gemini (`gemini-3.5-flash-lite`). Retrieval BM25 atas basis pengetahuan (`lib/rag.ts`) ditambah snapshot data rumah, dijawab dengan sitasi [K1], [K2].
- **Tanpa emoji, tanpa dependensi grafik**: grafik SVG buatan sendiri.

## Yang sudah dikerjakan

### 1. Web app (Next.js 14, React, Tailwind, TypeScript)
UI mengikuti desain Figma AIR HouseGuard. Mobile memakai bottom nav, desktop memakai sidebar dan grid dua kolom.

| Halaman | Isi |
|---|---|
| `/mulai` | Onboarding 4 langkah: sambutan, kalibrasi alat, inventaris peralatan, penghuni dan kebiasaan |
| `/` Beranda | Status jendela (buka/tunda/tutup) depan dan belakang, tabel halaman vs dalam rumah, jam lembap hari ini, perkiraan 1 jam, saran berikutnya |
| `/udara` | Grafik 24 jam (PM2.5, kelembapan, uap air) beserta padat kendaraan, kejadian, pembanding wilayah |
| `/asal` | Porsi lonjakan dari luar vs dalam dan deteksi lembap tetap (daftar kejadian spekulatif sengaja dihapus) |
| `/saran` | Saran sesuai peralatan, tangga 4 tingkat (alat ada, tanpa biaya, biaya rendah, investasi), catat sudah/belum dijalankan |
| `/notifikasi` | Peringatan bahaya asap dengan foto kamera, tombol Sudah ditutup dan Laporkan ke RT, daftar per hari |
| `/kamera` | Deteksi kendaraan dan asap/api langsung di browser (video contoh, unggah video, kamera perangkat, foto uji) dan grafik stacked bar kendaraan per jam (tab Hari ini / Kemarin) |
| `/evaluasi` | Evaluasi 7 hari: jam lembap per hari, PM rata-rata, hari aman, jam pekat, tren, prioritas minggu ini |
| `/riwayat` | Catatan gejala dan riwayat saran |
| `/rumah` | Profil rumah, sumber data, batas aman, pengaturan, hapus data lokal |
| `/rt` | Laporan bersama RT (data agregat tanpa data pribadi) |
| `/tanya` | Tanya Udara (RAG Gemini) |

### 2. Logika keputusan (`lib/engine.ts`)
Port dari `keputusan.py` tim analisis ke TypeScript: kelembapan absolut, status jendela dengan ambang standar dan ketat untuk penghuni rentan, deteksi lonjakan PM, klasifikasi kejadian (dari jalan, dari dalam, lembap, asap), ambang kendaraan dari persentil data sendiri, sumber lembap tetap, ringkasan 7 hari, dan pemilih saran bertingkat dengan penggantian saran yang berulang tidak dijalankan.

### 3. Konversi model ke ONNX
Model `.pt` dari repo dikonversi dengan Ultralytics 8.3.143 (`imgsz=640`, `opset=12`, input statis, FP32):

```python
from ultralytics import YOLO
YOLO("houseguard_model_best.pt").export(format="onnx", imgsz=640, opset=12, simplify=False, dynamic=False)
YOLO("yolo11s.pt").export(format="onnx", imgsz=640, opset=12, simplify=False, dynamic=False)
```

| Model | Berkas | Output | Kelas |
|---|---|---|---|
| HouseGuard asap/api (YOLOv8n) | `public/models/houseguard_asap_api.onnx` | `1x6x8400` | smoke, fire |
| YOLO11s kendaraan | `public/models/yolo11s_kendaraan.onnx` | `1x84x8400` | dipakai kelas COCO sepeda, mobil, motor, bus, truk |

Hasil diverifikasi dengan `onnxruntime` pada foto kejadian di `foto_asap/` (api terdeteksi di posisi yang benar), pada frame video contoh, dan di browser sungguhan: alarm asap menyala dan kendaraan terhitung.

### 4. Inferensi di browser (`lib/detect.ts`)
`onnxruntime-web` backend WebAssembly, letterbox 640, NMS per kelas, filter kelas kendaraan, alarm asap butuh 2 dari 3 bingkai berturut-turut agar tidak salah alarm. Runtime WASM disalin ke `public/ort` oleh `scripts/copy-ort.mjs` saat `npm install` dan dimuat langsung (tidak dibundel webpack, karena bundler Next gagal memproses berkas ESM-nya).

### 5. RAG (`lib/rag.ts`, `app/api/tanya/route.ts`)
- Basis pengetahuan 18 dokumen (cara kerja, status jendela, kelembapan absolut, WHO dan ISPU, EPA kelembapan, asal polusi, saran bertingkat, asap dapur, obat nyamuk, HEPA, penghuni rentan, kamera, kalibrasi, cuaca, privasi, batasan sistem).
- Retrieval BM25 dengan sinonim Bahasa Indonesia. Tidak butuh layanan embedding.
- Prompt = aturan sistem + snapshot data rumah saat ini + dokumen terambil. Dijawab Gemini (`gemini-3.5-flash-lite`) dengan sitasi [K#], tanpa emoji, tanpa mengarang angka.
- Penanganan galat: tanpa API key, kuota habis (429), key atau model ditolak, dan waktu habis. Semua menampilkan pesan Bahasa Indonesia.

### 6. Integrasi data tim
- `Data_Cuaca` (sheet 2): sumber data luar rumah, dibaca langsung dan dikosongkan di UI bila jam itu tidak tersedia (sesuai arahan tim soal batas API).
- `Data_Per_Jam`: pembanding lima wilayah di halaman Udara.
- `kejadian_asap.csv` dan `foto_asap/`: kejadian asap nyata dari log deteksi.
- Dalam rumah disimulasikan secara fisik dari data luar dan kebiasaan onboarding, dengan label jelas di UI.

### 7. Pengujian
`npm install` dan `next build` dari nol berhasil tanpa error. Seluruh rute memberi respons 200, endpoint API dicek, model dijalankan di runtime WASM dan di browser headless.

## Yang belum / langkah berikutnya
- Sensor dalam rumah masih simulasi. Sambungkan data asli lewat `buatSeri()` di `lib/data.ts`.
- Hitungan kendaraan per jam masih estimasi pola. Ganti dengan keluaran `deteksi_kendaraan.py` bila sudah berjalan kontinu.
- Evaluasi 7 hari dan ambang jam sibuk baru akurat setelah data cukup 7 hari.
- Umpan balik "Benar/Bukan itu", catatan gejala, dan riwayat saran tersimpan di browser saja (belum di server).
- Pemanggilan Gemini perlu dicoba dengan API key asli setelah deploy.

## Menjalankan lokal

```bash
npm install
cp .env.example .env.local   # isi GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

Butuh Node 18.18 atau lebih baru. `npm install` otomatis menyalin runtime WASM ke `public/ort`.

## Deploy ke Vercel

1. Push ke GitHub, lalu Import Project di Vercel (terdeteksi Next.js, tanpa pengaturan tambahan).
2. Settings > Environment Variables:
   - `GEMINI_API_KEY` (wajib untuk Tanya Udara)
   - `GEMINI_MODEL` (opsional, bawaan `gemini-3.5-flash-lite`)
   - `CUACA_SHEET_ID` (opsional, ID Google Sheet data cuaca; bawaan sudah diisi)
3. Redeploy setelah menambah variabel.

Tanpa `GEMINI_API_KEY`, Tanya Udara tetap menampilkan referensi paling relevan (tanpa jawaban model).

## Sumber data (penting dibaca)

| Bagian | Sumber |
|---|---|
| Cuaca, PM2.5, PM10, ISPU, ramalan 1 jam (luar rumah) | **Nyata.** `/api/cuaca` membaca sheet `Data_Cuaca` langsung (cache 5 menit). Jika gagal, memakai arsip `public/data/data_cuaca.csv`. Sheet harus dibagikan "siapa saja dengan link". |
| Jam yang datanya kosong (batas API) | **Dibiarkan kosong** di UI, tidak diganti data jam lama. Opsi "Mode data terakhir" di halaman Rumah untuk peragaan. |
| Kejadian asap/api | Log nyata `public/data/kejadian_asap.csv` dan model ONNX di halaman Kamera. |
| Dalam rumah (PM, kelembapan, suhu) | **Simulasi**, karena sensor belum terpasang. Dihitung dari data luar nyata + inventaris/kebiasaan onboarding (`lib/data.ts`). |
| Kendaraan per jam | **Estimasi** pola jam sibuk. Deteksi di halaman Kamera memakai model asli. |

Menyambungkan sensor asli: ganti isi `buatSeri()` di `lib/data.ts` agar mengembalikan `Titik[]` dari data sensor. Semua halaman, deteksi kejadian, dan saran otomatis mengikuti.

## Struktur

```
app/            halaman + api/
components/     shell, UI, grafik SVG
lib/engine.ts   port logika keputusan (status jendela, kejadian, saran bertingkat)
lib/rag.ts      basis pengetahuan + BM25
lib/detect.ts   inferensi ONNX di browser
public/models/  houseguard_asap_api.onnx, yolo11s_kendaraan.onnx
```

Ambang jam sibuk dihitung dari data yang ada dan ditandai "sementara" sampai data 7 hari. Aplikasi bukan alat diagnosis medis.
