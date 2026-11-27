export interface Dokumen { id: string; judul: string; sumber: string; teks: string }

export const KB: Dokumen[] = [
  { id: "K1", judul: "Cara kerja AIR HouseGuard", sumber: "Dokumentasi proyek", teks: "AIR HouseGuard membandingkan udara halaman dan udara dalam rumah, lalu menyarankan kapan jendela dibuka, ditunda, atau ditutup. Sistem memakai sensor PM2.5, kelembapan, dan suhu di halaman dan dalam rumah, kamera halaman untuk menghitung kendaraan dan mendeteksi asap atau api, serta data cuaca. Hasilnya berupa saran sederhana yang disesuaikan dengan peralatan yang sudah ada di rumah." },
  { id: "K2", judul: "Status jendela: buka, tunda, tutup", sumber: "Logika keputusan proyek", teks: "Tutup: ada asap terdeteksi, sedang atau akan hujan dalam 1 jam, atau udara luar tidak lebih kering padahal rumah lembap. Tunda: PM halaman di atas batas aman membuka jendela (25 µg/m³ standar, 15 µg/m³ bila ada penghuni rentan) atau sedang jam sibuk kendaraan. Buka: PM halaman rendah, kendaraan sepi, tidak hujan, dan bila rumah lembap udara luar harus lebih kering." },
  { id: "K3", judul: "Mengapa kelembapan absolut, bukan hanya persen", sumber: "Fisika udara", teks: "Kelembapan relatif (persen) bergantung suhu, jadi tidak adil membandingkan luar dan dalam rumah. Kelembapan absolut (gram uap air per meter kubik) membandingkan jumlah uap air sebenarnya. Jendela baru berguna mengeringkan rumah bila udara luar lebih kering secara absolut daripada udara dalam, dengan selisih minimal sekitar 1 g/m³. Di Jakarta dan Surabaya, udara luar sering justru lebih basah, sehingga membuka jendela malah menambah lembap." },
  { id: "K4", judul: "Batas PM2.5 WHO dan kategori ISPU", sumber: "WHO 2021; Permen LHK ISPU", teks: "Pedoman WHO 2021: PM2.5 rata-rata 24 jam sebaiknya tidak lebih dari 15 µg/m³ dan rata-rata tahunan 5 µg/m³. Kategori ISPU untuk PM2.5: Baik 0-15,5; Sedang 15,6-55,4; Tidak sehat 55,5-150,4; Sangat tidak sehat 150,5-250,4; Berbahaya di atas 250,4 µg/m³." },
  { id: "K5", judul: "Batas kelembapan dalam rumah dan jamur", sumber: "EPA; panduan kelembapan rumah", teks: "EPA menyarankan kelembapan dalam rumah di bawah 60 persen, idealnya 30-50 persen, untuk mencegah jamur dan tungau debu. Rumah dengan penghuni rentan atau noda jamur sebaiknya memakai batas lebih ketat, sekitar 55 persen. Kelembapan di atas 60 persen berjam-jam setiap hari membuat dinding, lemari, dan pakaian mudah berjamur." },
  { id: "K6", judul: "Asal polusi dalam rumah: dari luar atau dari dalam", sumber: "Logika klasifikasi kejadian", teks: "Bila PM dalam rumah melonjak setelah PM halaman melonjak dan kendaraan ramai, sumbernya polusi dari jalan. Bila PM dalam melonjak sementara PM halaman tidak, sumbernya dari dalam rumah, misalnya memasak, obat nyamuk bakar, atau rokok. Bila kelembapan naik cepat 8 poin atau lebih dalam 30 menit, penyebabnya aktivitas seperti memasak, mandi, atau menjemur di dalam." },
  { id: "K7", judul: "Saran bertingkat dari termurah", sumber: "Katalog saran proyek", teks: "Saran selalu mulai dari alat yang sudah dimiliki, lalu cara tanpa biaya, lalu biaya rendah, terakhir investasi. Contoh asap dapur: nyalakan exhaust bila ada; bila tidak, buka jendela dapur saat memasak; lalu arahkan kipas angin ke luar jendela; baru pasang exhaust. Saran yang berulang tidak dijalankan akan diganti dengan saran lain yang lebih sesuai." },
  { id: "K8", judul: "Asap memasak dan PM2.5", sumber: "Kajian polusi dapur", teks: "Memasak, terutama menumis dan menggoreng, melepas PM2.5 dan uap air dalam jumlah besar. Exhaust fan atau cooker hood yang menyedot ke luar adalah langkah paling efektif. Bila tidak ada, jendela dapur yang dibuka saat udara luar bersih dan kipas yang diarahkan ke luar dapat membantu. Tutup panci saat merebus untuk mengurangi uap." },
  { id: "K9", judul: "Obat nyamuk bakar dan rokok di dalam rumah", sumber: "Kajian polusi dalam ruang", teks: "Obat nyamuk bakar dan rokok menghasilkan PM2.5 dalam jumlah besar di ruang tertutup, terutama saat tidur dengan jendela tertutup. Alternatif: kelambu, obat nyamuk elektrik, atau lotion antinyamuk. Merokok sebaiknya dilakukan di luar rumah." },
  { id: "K10", judul: "Penjernih udara HEPA dan filter kipas", sumber: "Panduan penjernih udara", teks: "Penjernih udara dengan filter HEPA menurunkan PM2.5 di dalam ruangan, paling berguna di kamar tidur pada jam sibuk kendaraan. Alternatif murah: memasang filter udara di bagian belakang kipas angin. Pasang di ruangan tertutup dan ganti filter sesuai petunjuk." },
  { id: "K11", judul: "Penghuni rentan", sumber: "Panduan kesehatan", teks: "Balita, lansia, ibu hamil, dan penderita asma atau penyakit paru lebih rentan terhadap PM2.5. Untuk rumah dengan penghuni rentan, sistem memakai ambang lebih ketat: PM2.5 di bawah 15 µg/m³ untuk membuka jendela dan kelembapan di bawah 55 persen. Bila ada gejala sesak, batuk, atau mata perih berulang, konsultasikan ke tenaga kesehatan." },
  { id: "K12", judul: "Asap atau api di halaman", sumber: "Fitur deteksi kamera", teks: "Kamera halaman memakai model deteksi asap dan api yang berjalan langsung di browser. Bila asap atau api terdeteksi, sistem menyarankan menutup semua jendela dan melapor ke pengurus RT. Bila ada api besar, hubungi pemadam kebakaran (113). Deteksi bisa keliru, misalnya uap knalpot atau kabut, jadi selalu cek kondisi sebenarnya." },
  { id: "K13", judul: "Hitungan kendaraan dan jam sibuk", sumber: "Deteksi kendaraan", teks: "Model YOLO11 mendeteksi mobil, motor, bus, truk, dan sepeda dari kamera halaman. Ambang jam sibuk dihitung dari data rumah sendiri (persentil 75 jumlah kendaraan per jam), bukan angka tetap, sehingga sesuai dengan jalan di depan rumah. Dibutuhkan data beberapa hari agar ambang ini akurat." },
  { id: "K14", judul: "Kalibrasi alat selama 24-48 jam", sumber: "Pemasangan alat", teks: "Sensor halaman dan dalam rumah dipasang berdampingan selama 24-48 jam agar pembacaan keduanya dibandingkan. Selisih sistematis dicatat sebagai koreksi, sehingga perbedaan angka kemudian benar-benar berasal dari udara, bukan dari sensor." },
  { id: "K15", judul: "Data cuaca dan peluang hujan", sumber: "Data cuaca per jam", teks: "Data cuaca diambil per jam untuk lokasi Jl. Manggarai Utara 2: suhu, kelembapan, hujan, PM2.5, PM10, NO2, CO, ISPU, serta ramalan satu jam ke depan termasuk peluang hujan. Karena batas pemanggilan API, bila data jam berikutnya belum tersedia, tampilan dikosongkan dan tidak memakai angka lama sebagai pengganti." },
  { id: "K16", judul: "Privasi dan laporan bersama RT", sumber: "Kebijakan data", teks: "Laporan bersama RT hanya berisi data agregat yang dibagikan sukarela: pola jam, sumber polusi umum, dan ringkasan, tanpa gambar kamera atau data pribadi rumah. Pengaturan berbagi dapat dimatikan kapan saja di halaman Rumah." },
  { id: "K17", judul: "Batasan sistem", sumber: "Catatan proyek", teks: "AIR HouseGuard bukan alat diagnosis medis dan tidak menggantikan dokter. Angka dari sensor murah memiliki ketidakpastian. Saran bersifat panduan praktis. Sumber data dalam rumah pada versi demo ini disimulasikan karena sensor belum terpasang, sedangkan data luar rumah berasal dari data cuaca dan polusi nyata." },
  { id: "K18", judul: "Hujan dan kelembapan", sumber: "Logika keputusan", teks: "Saat hujan atau peluang hujan 1 jam ke depan 50 persen atau lebih, jendela disarankan tertutup karena udara luar menambah kelembapan. Pada rumah lembap, gunakan AC mode dry, dehumidifier, atau penyerap lembap. Setelah hujan reda dan PM turun, udara luar sering lebih bersih karena polutan tercuci." },
];

const STOP = new Set("yang dan di ke dari untuk dengan atau pada ini itu adalah apa kah saya aku kamu kita ada tidak akan bisa sudah belum juga agar karena jadi lebih sangat saat bila jika kapan bagaimana mengapa kenapa apakah dalam oleh sebagai the".split(" "));
const SINONIM: Record<string, string[]> = {
  jamur: ["lembap", "kelembapan"], lembab: ["lembap", "kelembapan"], lembap: ["kelembapan", "jamur"], asap: ["pm25", "pm2", "polusi"],
  debu: ["pm25", "polusi"], polusi: ["pm25"], jendela: ["buka", "tutup", "tunda"], masak: ["dapur", "exhaust"], dapur: ["exhaust", "masak"],
  nyamuk: ["obat", "bakar"], kendaraan: ["lalin", "jalan", "yolo"], motor: ["kendaraan"], mobil: ["kendaraan"], hujan: ["cuaca"],
  sesak: ["rentan", "penghuni"], anak: ["balita", "rentan"], bayi: ["balita", "rentan"], rt: ["laporan", "privasi"], who: ["batas"], ispu: ["kategori"],
  ac: ["dry", "lembap"], hepa: ["penjernih"], kipas: ["murah", "saran"], kalibrasi: ["sensor"], sensor: ["kalibrasi"],
};

const tok = (s: string) => s.toLowerCase().replace(/pm\s?2[.,]5/g, "pm25").replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
  .filter((w) => w.length > 1 && !STOP.has(w)).map((w) => w.replace(/(nya|kan|lah)$/, ""));

const DOC_TOK = KB.map((d) => tok(d.judul + " " + d.judul + " " + d.teks));
const AVG = DOC_TOK.reduce((s, d) => s + d.length, 0) / DOC_TOK.length;
const DF = new Map<string, number>();
for (const d of DOC_TOK) for (const w of new Set(d)) DF.set(w, (DF.get(w) ?? 0) + 1);

export function cari(pertanyaan: string, k = 4): Dokumen[] {
  const q = tok(pertanyaan); const ekstra = q.flatMap((w) => SINONIM[w] ?? []);
  const kata = [...q, ...ekstra.map((w) => tok(w)[0] ?? w)];
  const skor = DOC_TOK.map((d, i) => {
    const tf = new Map<string, number>(); for (const w of d) tf.set(w, (tf.get(w) ?? 0) + 1);
    let s = 0;
    for (const w of kata) {
      const f = tf.get(w); if (!f) continue;
      const idf = Math.log(1 + (KB.length - (DF.get(w) ?? 0) + 0.5) / ((DF.get(w) ?? 0) + 0.5));
      s += idf * ((f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (d.length / AVG))));
    }
    return { i, s };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, k);
  return (skor.length ? skor : [{ i: 0, s: 0 }, { i: 1, s: 0 }]).map((x) => KB[x.i]);
}
