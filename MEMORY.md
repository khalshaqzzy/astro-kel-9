# MEMORY: film "Malam Langit Semeru"

Catatan kerja untuk Claude (atau agen lain) yang melanjutkan proyek ini. Isinya keputusan, permintaan pemilik, cara
kerja, dan jebakan yang sudah pernah kena, supaya tidak perlu ditemukan ulang.

> **Baca skill dulu, sebelum menyentuh apa pun:** [`.skills/cinetic/SKILL.md`](.skills/cinetic/SKILL.md).
> Film ini dibangun di atas kit skill itu, dan aturan geraknya berlaku untuk setiap perubahan. Setelah itu baca
> `references/taste.md` (daftar larangan, rubrik nilai, putaran poles) dan `references/rendering.md`.
> Baru kemudian berkas ini, lalu `video/BEATS.md`.

Urutan baca yang disarankan: `SKILL.md` → `MEMORY.md` (mulai dari **bagian 0**) → `video/BRIEF.md` → `video/BEATS.md` →
`video/src/films/main/`. Ulasan dan saran lengkap ada di `video/docs/`.

---

## 0. Status sekarang (22 Desember 2026) dan langkah berikutnya

**Versi 4:56 sudah selesai dibangun, tetapi BELUM dirender final.** Semua kode, suara, gambar, musik, klip, dan subtitle sudah ada.
Tidak ada lagi yang perlu dibuat lewat gcloud. Yang tersisa hanya pemeriksaan terakhir, render, encode, dan mengunggah hasil.

| Hal | Status |
|---|---|
| Temuan dua tinjauan (Neon dan Opus, masing-masing 16/20) | ditangani semua, lihat `video/BEATS.md` |
| Narasi 25 segmen, waktu kata | lengkap, teks cocok dengan suara (dicek ulang dengan STT) |
| Musik (malam dan siang, versi panjang `*-x.wav`) | lengkap |
| Gambar generatif | lengkap di `data/gen`, prompt di `docs/prompt-gambar.md` |
| Klip, matte, enam foto bergerak | lengkap di `public/clip`, `public/matte`, `public/spread` |
| Campuran suara (`tools/mix.py`) | jadi, −14,8 LUFS, puncak −1,5 dB |
| Subtitle `.srt` | jadi, `film/Malam Langit Semeru.srt` |
| Pratinjau seluruh film dengan suara | `film/Pratinjau versi 4m56s (kasar).mp4` (960×540, 6 sub-render, jadi blur dan bayangannya kasar) |
| Render final 48 sub-render, dua kali, dibandingkan | **belum** |
| Encode 1080p60, GitHub Release, README untuk versi baru | **belum** |

### Langkah berikutnya, berurutan

1. `cd video`, siapkan lingkungan kalau perlu (bagian 6), lalu `npx tsc --noEmit -p .`.
2. Tonton pratinjau sekali penuh. Yang paling layak dicurigai:
   - **Pergantian musik malam ke siang (2:03 sampai 2:09).** Sudah tiga kali diperbaiki: ketukan terakhir musik malam bergema di ruang
     yang lembut, ada embusan angin, dan musik siang masuk lebih pelan. Penilaian model tidak konsisten (4 sampai 8,5 dari 10), jadi
     dengarkan sendiri. Pengaturannya di `tools/mix.py`, bagian `music`.
   - Suara asli booth 3:02 sampai 4:01: sekarang ada satu alas suara ruangan tanpa putus di bawah semua potongan.
   - Gambar pratinjau sama dengan kode sekarang; hanya jumlah sub-render dan ukurannya yang lebih kecil.
   - `spikes.py` dan `glitch.py` sudah dijalankan pada pratinjau: tidak ada gambar diam, dan semua lonjakan adalah potongan yang disengaja.
3. Kalau narasi, `time.ts`, `cuts.ts`, atau `daytimes.ts` diubah: `node tools/clock.mjs && .venv/bin/python tools/mix.py &&
   .venv/bin/python tools/caps.py out/film.srt`, lalu perbarui `JOINS` di `Film.tsx`.
4. Render final: `tools/final.sh out/seqD` lalu `tools/final.sh out/seqE` (masing-masing sekitar 20 menit, jangan bersamaan), kemudian
   `.venv/bin/python tools/verify.py out/seqD out/seqE 0 17758`. Harus "0 visibly different" (bagian 9).
   **Jangan memakai `out/seq` lama**: isinya film 4:11, dan `final.sh` melewati frame yang sudah ada.
5. `SEQ=out/seqD tools/encode.sh` → master 1080p60 dan salinan di bawah 95 MB. Periksa berkas jadinya: panjang 4:56, ukuran, suara,
   `tools/spikes.py`, beberapa frame 100%.
6. Ganti pratinjau di `film/` dengan film jadi, perbarui `README.md`, bagian 0 berkas ini, dan poster, commit, push, lalu buat Release
   dengan master.
7. Laporan akhir ke pemilik: apa yang masih lemah, apa yang tidak bisa diperiksa, apa yang dibuat model generatif (bagian 11).

---

## 1. Ringkas

| | |
|---|---|
| Apa | Video tugas Kelompok 9, proyek bersama AS3106 Astronomi dan Lingkungan × AS3107 Astrowisata, ITB, Semester 1 2026/2027 |
| Isi | Kajian Ranu Kumbolo secara ringkas, lalu diskusi, persiapan, pameran booth 4 Desember 2026, dan juara 1 booth favorit |
| Panjang | 4:55,99 (17.759 frame, 0 sampai 17758). Batas pemilik: 5:00 |
| Keluaran | **1920×1080, 60 fps**, H.264, narasi bahasa Indonesia, musik asli, subtitle `.srt` terpisah, **tanpa caption di gambar** |
| Disusun di | 1920×1080 @60, dirender dengan skala 4/3 (2560×1440) lalu dikecilkan dengan lanczos supaya tepinya bersih |
| Teknik | Remotion 4.0.545, React 19.3.1, three.js 0.186.0, kit cinetic 3.0.0 |
| Konsep | "Satu titik cahaya": bintang hilang oleh lampu kota, catatan pengunjung naik menjadi bintang |

Versi lama 4:11 (2K60 dan 1080p60) masih ada di mesin pemilik, `film/lama/`, tidak masuk git. Kodenya ada di commit `13f220f`.

---

## 2. Permintaan pemilik (semua mengikat, urut waktu)

1. Analisis laporan 50 halaman dan dokumentasi 4 Desember, lalu buat video motion design: jelaskan proyek, lalu
   kegiatan (diskusi, persiapan booth, pameran), pakai foto dan videonya, boleh dipotong.
2. Mutu harus membuat orang yang pekerjaannya di bidang ini terkesan. Proses: pelajari rujukan → versi kasar utuh →
   habiskan waktu untuk melihat hasil render dan memperbaiki → anggap selesai pertama sebagai draf → **kritik dari
   subagent baru** → satu putaran penuh lagi → final yang tajam → periksa juga finalnya → katakan apa yang masih lemah
   dan apa yang tidak bisa diperiksa.
3. TTS dengan Gemini 3.1 Flash TTS lewat gcloud; STT, gambar, dan musik juga boleh lewat gcloud.
4. Naskah narasi ditulis model `antigravity/gemini-4-neon`, dalam bahasa Indonesia.
5. "menjelaskan proyek tidak perlu terlalu detail di video".
6. Panjang maksimum 5 menit, lalu "buat 4 menitan".
7. Subagent harus diberi akses ke berkas untuk konteks.
8. "render in 2k 60fps".
9. "tidak perlu credits yang menyebutkan klarifikasi". Kartu akhir hanya judul, kelompok, nama. Sumber dicatat di
   `video/CREDITS.md`.
10. Narasi dibuat sedikit lebih natural dan verbose (versi kedua dari Neon).
11. "tidak harus menggunakan asli dari situs … situs hanya as reference". Visual dibuat sendiri.
12. "tidak perlu poster". Replika poster dibuang; poster hanya tampil lewat foto dan rekaman aslinya.
13. Setelah selesai: repo GitHub, `MEMORY.md` lengkap, skill cinetic di `.skills`, tulis untuk membaca skill dulu, push.
14. "ubah jd booth favorit saja". Teks di dinding dan narasi s19 diganti dari "Booth dengan pengunjung terbanyak"
    menjadi "Booth favorit". Ini juga bunyi sertifikatnya ("Booth Terfavorit"). **Jangan dikembalikan.**
15. Tinjauan versi 4:11 oleh `antigravity/gemini-4-neon` dan `claudeAgent/claude-opus-5-6` (selesai, 16/20 dan 16/20).
16. Setelah tinjauan: perbaiki **semua** temuan; NIM **tidak perlu disamarkan**; nama ke-11 ditambahkan dengan ejaan
    **"Carlen Asadel Axelle"**.
17. Tambahan: sedikit isi lagi dari laporan (tidak terlalu banyak), lebih banyak rekaman booth, penutup (nama) lebih berkesan dan
    terpoles. Minta saran Neon dan Opus untuk ini (selesai, `video/docs/3-saran-*.md`).
18. Panjang boleh sampai 5:00. **Render sebagai 1080p60** (menggantikan nomor 8).
19. "nama jangan pakai rasi skorpio, buat lebih minimalist namun tetap polished, advanced dan berkesan". "tidak harus juga 3d, bisa 2d".
20. "tidak perlu captions tambahan". Dikonfirmasi lewat pertanyaan: **hapus caption bawah**. Tidak ada caption yang menempel di gambar;
    `.srt` terpisah tetap dikirim; tulisan yang menjadi bagian gambar tetap ada.
21. "wrap this up first": dokumentasi, memori, aset gcloud, dan repo dilengkapi supaya bisa dilanjutkan dari sesi baru, lalu push.

Pemilik memberi kebebasan mengambil keputusan kreatif sendiri.

### Selera pemilik
- Bahasa Indonesia yang natural, ringkas, tidak seperti iklan.
- Tidak ada label huruf kapital semua, eyebrow, titik tengah sebagai pemisah meta, panah "→" pada tombol, huruf monospace.
- Tidak ada catatan seperti "simulasi ilustratif" di layar.
- Penutup dan nama: minimalis, 2D boleh, asal halus. Hiasan yang memaksa (nama di rasi bintang) ditolak.
- Tidak ada caption narasi di gambar.
- Subagent hanya untuk yang diminta. Temuan kecil diperbaiki sendiri, tanpa tinjauan tambahan.

### Batas kerja
- `documentations/`, `materials/`, dan repo situs kelompok (`kelompok-9-astro`) hanya dibaca, tidak diubah.
- Jangan mengirim nama, surel, atau nama proyek ke layanan luar lewat header, URL, atau User-Agent.
- Jangan mengubah wajah, tubuh, atau pakaian orang di foto, dan jangan menempatkan mereka di tempat yang tidak mereka datangi.
- Jangan menebak kata ganti orang.
- Tidak ada rahasia di repo. Semua alat mengambil project dan token dari `gcloud` saat dijalankan.

---

## 3. Fakta yang dipakai (sudah dicek ke laporan)

- Lebih dari sepertiga penduduk dunia tidak lagi bisa melihat Bima Sakti dari tempat tinggalnya (Falchi dkk., 2016).
- Ranu Kumbolo 2.461 mdpl di laporan; di rekaman booth disebut "2.400". Lintang −8,04633, bujur 112,92328.
- SQM 21,47 mag/arcsec², Bortle 4. Poster dan foto menampilkan angka yang sedikit berbeda (21,42) di satu tempat.
- Cahaya buatan +63% terhadap langit alami, tumbuh 4,92% per tahun, melampaui cahaya alami sekitar 2035.
- Skor 12 kriteria: Ranu Kumbolo 2,87 dari 5 (layak bersyarat), TWA Ruteng 3,13 (layak). Penahan: akses, pemandu, fasilitas.
- Kalau pemandu dilatih (2→4) dan fasilitas sederhana dilengkapi (2→3), nilainya naik menjadi 3,09, layak (laporan 4.7).
- Usulan: zona inti (danau dan area kemah; tanpa lampu permanen, senter merah), penyangga (jalur pendakian dan Ranupani; lampu tertutup
  dan hangat), luar (kota dan kabupaten sekitar; menata lampu jalan); pelatihan pemandu lokal; paket "Malam Langit Semeru" dua hari satu malam.
- Pusat galaksi naik sampai 69 derajat, pantulan langit di danau, hujan meteor musim kemarau (laporan 4.6).
- Booth 8, Kelompok 9, 4 Desember 2026, juara 1 booth favorit.

Tidak ada data jumlah pengunjung atau jumlah suara, jadi film tidak menyebut angkanya.
Tidak ada rekaman diskusi internal atau persiapan. Bagian itu memakai motion design dari benda aslinya, bukan adegan pura-pura.

### Nama di penutup (11, urutan di layar)
Putu Agustya Dharma · Mohamad Dimas Raditya · Novri Yani Safitri · Syifa Alya Putri · Deswita Amanda Putri · Nurul Na'im Natifah ·
Marsya Gadi Priyatna · Rajendra Aryasuta · Irene Wardhani Ichsan · M Khalfani Shaquille Indrajaya · Carlen Asadel Axelle.
Daftarnya di `NAMES`, `video/src/films/main/finale.tsx`. Sampul laporan dan situs hanya mencantumkan 10; nama ke-11 ada di poster dan
ejaannya dikonfirmasi pemilik.

---

## 4. Alur film dan jam

Suara adalah jam filmnya. `src/films/main/time.ts` menyusun segmen narasi dan suara booth (`ORDER`), lalu semua gambar dan
bunyi mengambil waktunya dari `st(id)`, `en(id)`, `wd(id, kata)`. **Kalau narasi berubah, gambar ikut bergeser sendiri**,
tetapi `clock.json`, `mix.wav`, `film.srt`, dan frame setelah titik itu harus dibuat ulang.

| Berkas | Isi |
|---|---|
| `src/films/main/vo.json` | durasi dan waktu tiap kata (dari `tools/vo.py`) |
| `src/films/main/time.ts` | jam utama dan fungsi easing (`arr`, `leave`, `io`, `path`, `pathLog`) |
| `src/films/main/gl/daytimes.ts` | `DAY` (meja, ponsel, foto, papan) dan `NOTES_T` |
| `src/films/main/cuts.ts` | `CUT` (awal tiap adegan booth), `IN` (detik klip saat dipotong), `HIT` (hitungan 1 2 3) |
| `data/clock.json` | jam yang sama untuk Python, ditulis `node tools/clock.mjs` |

Urutan segmen (bukan urut nomor): s01 s02 s03 s04 s05 s06 s07 **s07b** s08 **s08b s08c** s09 s10 s11 s12 s13 s14 hai s15 **kisah**
**s15b s15c** s16 tiga s17 sky **tepuk** s18 s19 s20. `hai`, `kisah`, `tiga`, `sky`, `tepuk` adalah suara asli booth.
Film berakhir 16,8 detik setelah s20 selesai.

Detik penting (versi 4:56, dari `data/clock.json`):

- s01 1,20 · s02 11,07 · s03 23,29 · s04 32,97 · s05 46,02 · s06 61,19 · s07 74,37 · s07b 88,27 · s08 97,84 · s08b 109,30 · s08c 118,45
- s09 127,55 · s10 138,45 · s11 143,46 · s12 152,81 · s13 166,08 · s14 175,77 · hai 182,41 · s15 185,71 · kisah 189,43 · s15b 194,13 ·
  s15c 201,47 · s16 206,57 · tiga 218,91 · s17 222,06 · sky 233,87 · tepuk 235,92 · s18 243,54 · s19 256,00 · s20 268,59
- DAY: paper 126,93 · fifty 131,09 · ask 133,66 · pick 139,75 · rest 141,21 · poster 144,39 · table 154,89 · scan 156,38 ·
  open 157,91 · deal 166,42 · vote 170,89 · show 175,22
- CUT: foto 175,22 · datang 178,19 · hai 180,11 · salam 185,51 · kisah 188,93 · demo 193,28 · bortle 198,03 · objek 199,59 ·
  pindai 201,35 · meja 206,15 · game 209,83 · runding 212,13 · tiga 215,61 · pikir 223,64 · cetak 225,68 · tunjuk 229,97 ·
  tepuk 236,52 · enam 239,52 · notes 242,54 · makro 249,50 · tim 255,04 · juara 258,42 · naik 266,69 · langit 269,34 · end 295,99
- Fajar menjadi cetakan foto pada frame 7615 → 7616.

`wd()` melempar galat saat film dimuat kalau kata yang dicari sudah tidak ada di narasi. Jadi setelah mengganti kalimat, cari semua
`wd('sNN'` lebih dulu.

Daftar sambungan ada di `JOINS` (`Film.tsx`); tabel cerita, uji sambungan, dan daftar poles ada di `video/BEATS.md`.

---

## 5. Peta kode (`video/src/films/main/`)

| Berkas | Peran |
|---|---|
| `Film.tsx` | menyusun NightPart, DayPart, BoothPart, Finale, Wipe; ekspor `duration`, `T`, `JOINS` |
| `night.tsx` | bagian kajian: kota → danau → cakram langit → peta → 2035 → skor 2,87 lalu 3,09 → tiga zona dari luar ke dalam → lampu kemah padam, pusat galaksi 69°, danau sebagai cermin (`Dark`) → Skorpius dan paket → fajar |
| `day.tsx` | bagian persiapan: memilih adegan studio kertas, tampilan geser tahun saat layar ponsel memenuhi gambar (`Tahun`) |
| `booth.tsx` | hari pameran: foto 2,5D, rekaman, tulisan di dinding belakang orang, angka 1 2 3, skyglow, tepuk tangan yang mundur menjadi enam foto bergerak (`Tepuk`), juara |
| `finale.tsx` | catatan menjadi bintang; penutup 2D: 11 bintang turun menjadi satu kolom, tiap nama terbuka dari bintangnya, kolom berputar menjadi garis datar, judul naik dari garis itu dengan pantulannya (`Judul`); `NAMES`, `CROWD`, `Wipe` |
| `captions.tsx`, `caps.json` | caption narasi di gambar, **mati** (`REMOTION_CAPTIONS=1` untuk melihatnya). `caps.json` dibuat `tools/caps.py` |
| `gl/engine.tsx` | satu renderer WebGL2 bersama, `Set3D`, HDR + bloom + tone map |
| `gl/sky.ts` | langit asli: katalog bintang, Bima Sakti, kubah cahaya lima kota, proyeksi lensa sampai fisheye |
| `gl/lake.ts` | danau dari elevasi asli, pantulan, pohon, kabut, perkemahan (`CAMP`, `CAMP_CAM`), lampu tiap tenda (`lamp`), senter merah (`red`) |
| `gl/city.ts` | kota pembuka, lima jenis fasad |
| `gl/map.ts` | relief malam Jawa Timur di dalam peta Jawa sampai Flores; `shield` (lampu kota ditutup), `pools` (lampu jalur), `ex` (tinggi relief) |
| `gl/scorpius.ts` | bintang dan garis Skorpius, `horizon()` untuk menghitung tinggi benda langit; dipakai adegan pemandu dan 69° |
| `gl/boards.ts`, `gl/score.ts` | gambar 2D yang diletakkan di langit 3D: judul, grafik 2012–2045, skor sebagai titik cahaya |
| `gl/studio.ts` | "studio kertas": tiap frame adalah rata-rata N render penuh (DOF, blur gerak, bayangan lembut) |
| `gl/daysets.ts` | semua adegan studio: halaman, meja, ponsel (`PORTAL`, `YEAR`), permainan, catatan, papan, `naik` |
| `gl/finalelake.ts` | danau penutup, dipakai juga di balik meja pada adegan `naik`; `FIN` = jam penutup, semuanya jatuh di ketukan musik malam |

Gaya kode: semua pose adalah fungsi murni dari waktu (detik). Tidak ada state antar frame, jadi frame mana pun bisa dirender sendiri.

Dunia visual: malam `#0a1a22`, bintang `#e7f0ec`, lampu `#f0a456` (selalu cahaya buatan), langit `#7cc3dd`, lumut `#a9cc6c`,
catatan `#f3e27c`, alas potong `#4d7f79`, tinta di ruangan `#12262f`. Huruf hanya Bricolage Grotesque Variable (lebar 88%),
bobot 440–560, jarak huruf −0,012 untuk kalimat dan 0 untuk angka.

---

## 6. Menyiapkan ulang dari repo

```bash
cd video
npm ci
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
node scripts/sfx.mjs get mixkit-2384 mixkit-1530 mixkit-1433 mixkit-1133   # tidak disimpan di repo karena lisensinya
node tools/shots.mjs main out/cek 0.5 3318,14100                            # dua still sebagai uji
```

Semua yang dibutuhkan untuk merender gambar **dan** mencampur suara ada di repo. Potongan suara booth yang dipakai film disimpan di
`data/rekaman/*.flac`, jadi `tools/mix.py` tidak lagi memerlukan rekaman mentah. Yang tidak ada di git:

- `documentations/` (rekaman mentah 709 MB, beberapa berkas di atas batas 100 MB GitHub, HEIC menyimpan lokasi). Ada di mesin
  pemilik. Hanya diperlukan untuk memotong klip baru atau mengambil potongan suara booth yang baru.
- Empat efek Mixkit (lisensinya melarang membagikan berkasnya sendiri), diambil dengan perintah di atas.
- `film/lama/` dan master 1080p60 (terlalu besar).
- Unduhan besar (`data/*.npy, *.csv, *.exr, *.pkl`). Buat lagi dengan alat di bawah hanya kalau relief, langit, atau peta diubah.

Urutan pembuatan data dari nol:

1. `tools/sources.sh` → `data/src/{jpg,sdr,pdf}` (HEIC ke JPG, video HDR ke SDR dengan `avconvert`, halaman PDF).
2. Peta: `tools/geo.py`, `tools/roads.py 12`, `tools/lights.py`, `tools/wide.py`, `tools/mid.py` (lapisan tengah supaya tepi peta tajam) → `public/geo`.
3. Langit: unduh HYG v4.1 penuh (119.627 baris) ke `data/hyg-full.csv` dan peta SVS 4851, lalu `tools/sky.py` → `public/sky`.
4. Danau: `tools/lakedem.py`, `tools/lakebuild.py`, `tools/trees.py`, `tools/camp.py` → `public/lake`.
5. Booth: `swiftc -O tools/matte.swift -o tools/bin/matte`, lalu `tools/build-booth.sh data/src/sdr`, `tools/cut.py`,
   `tools/award.py`, `tools/wallspots.py`. `build-booth.sh` juga menjalankan `tools/spread.py` (enam foto bergerak).
6. Meja: `tools/daytex.py`, `node tools/print/make.mjs card|screen` → `public/day`.
7. Suara: lihat bagian 8.

---

## 7. Alat

| Perintah | Guna |
|---|---|
| `node tools/shots.mjs main OUTDIR SKALA f1,f2` | still cepat; **jangan dua sekaligus** (bundler berebut cache) |
| `tools/look.sh NAMA kolom lebarSel skala t1 t2 …` | still pada detik tertentu dalam satu lembar → `out/look/NAMA.jpg` |
| `tools/sheet.sh NAMA dari sampai langkah [kolom] [skala]` | contact sheet dari render |
| `tools/preview.sh [skala]` | seluruh film kecil 60 fps dengan suara → `out/preview.mp4` dan urutan gambarnya di `out/pvseq` (sekitar 8 menit). `KEEP=1` melanjutkan yang terhenti; log di `out/pv/` |
| `node tools/bundle.mjs OUTDIR` | bundel beku untuk render panjang. `public/` di dalamnya **symlink**: jangan ubah aset selama render |
| `tools/final.sh OUTDIR [bagian]` | seluruh gambar final, beberapa browser dengan satu halaman masing-masing |
| `node tools/seq.mjs OUTDIR dari sampai skala [conc] [mutu]` | satu rentang frame sebagai JPEG; bisa dilanjutkan, frame rusak cukup dihapus lalu dijalankan lagi. **`conc` selalu 1** |
| `tools/tiled.py DIR dari sampai [--rm]` | mencari frame berisi ubin berulang di urutan gambar; `--rm` menghapusnya supaya dirender ulang |
| `tools/glitch.py DIR dari sampai` | mencari cacat satu frame di bagian mana pun dari gambar |
| `tools/verify.py A B dari sampai [batas]` | membandingkan dua render lengkap; selisih yang terlihat berarti salah satunya rusak |
| `tools/torn.py VIDEO [frame awal] [langkah]` | mencari frame sobek dari Chrome |
| `tools/encode.sh [master\|light\|all]` | urutan gambar (`SEQ=…`) + mix menjadi film 1080p60 di `../film/` |
| `tools/spikes.py VIDEO` | lonjakan dan gambar diam; selain potongan yang disengaja berarti bug |
| `tools/contact.py`, `tools/mosaic.py` | contact sheet bertanda waktu, mosaik gambar |
| `tools/dawn.py MALAM.jpg KERTAS.jpg` | membuat ulang `public/day/dawn.jpg` kalau frame fajar terakhir (7615) berubah. Render dulu frame 7615 dan 7616 dengan skala 1.3333 |
| `tools/ears.py PROMPT berkas…` | meminta model menilai audio atau video. Untuk rasa (transisi musik) jawabannya berubah-ubah; pakai untuk kejelasan kata dan cacat |
| `tools/caps.py [out/film.srt] [-v]` | subtitle dari teks narasi, waktu kata, dan `script/live.json` (suara booth) |
| `tools/extend.py SRC OUT bar ketukan fase dari sampai` | memanjangkan musik per bar di tempat yang paling mirip dengan dirinya sendiri |
| `tools/spread.py` | frame untuk enam foto bergerak → `public/spread` |
| `tools/img.py OUT ASPEK UKURAN "prompt" [input]` | gambar lewat Vertex; jalankan satu per satu (sering 429 kalau paralel) |
| `tools/birefnet.py MODEL.onnx IN OUT [ubin]` | matte halus sampai helai rambut (foto 4488); modelnya BiRefNet matting, MIT |

---

## 8. Suara

- Narator: Gemini 3.1 Flash TTS (`gemini-3.1-flash-tts-preview`, us-central1), suara **Achird**. Dipilih dari audisi lima suara
  (Achird 9,5; Sulafat 9,2; Aoede 8,0; Iapetus 7,2; Kore 7,0).
- Take: `data/tts/a1` untuk hampir semua. Pengecualian ada di `TAKE` pada `tools/vo.py`: s07 a2; s19 b1; s07b, s11, s15c n2;
  s08, s15b n3; s08b, s15 n1; s08c m1. `SP` = tempo, `CUT` = bagian take yang dipakai (s10 hanya kalimat pertama, s15b mulai 2,92 detik).
- Kalimat baru (s07b, s08, s08b, s08c, s11, s15, s15b, s15c) ditulis Neon dan disesuaikan sedikit.
- `kode QR` ditulis "kode kyu ar" di kolom `tts`, angka ditulis dengan huruf.

**Mengganti satu kalimat narasi:**

```bash
# 1. ubah text dan tts di script/narration.json
python3 tools/tts.py gemini-3.1-flash-tts-preview Achird data/tts/b1 s19     # beberapa take: b1, b2, …
python3 tools/ears.py prompt.txt take1.wav take2.wav                          # pilih
.venv/bin/python tools/vo.py s19        # hanya s19; tanpa argumen semua diproses dan waktu kata lain bisa bergeser
# 2. periksa kata di vo.json: STT menulis "boot" untuk "booth"
node tools/clock.mjs && .venv/bin/python tools/mix.py && .venv/bin/python tools/caps.py out/film.srt
# 3. render ulang mulai adegan yang memakai kalimat itu sampai akhir
```

- Musik: `data/music/malam.mp3` dan `siang.mp3`, Lyria 3 Pro (`tools/lyria.py`, prompt di `script/musik/`). Malam 97,15 BPM (D mayor,
  terbuka), siang 135 BPM (A minor / F mayor). Untuk versi 4:56 keduanya dipanjangkan tanpa membuat musik baru:
  `tools/extend.py data/music/malam.mp3 data/music/malam-x.wav 8 0.6176 0.138 34 92` dan
  `tools/extend.py data/music/siang.mp3 data/music/siang-x.wav 7 0.4444 0.10 30 104`.
  Puncak musik siang jatuh pada kata "juara"; tema malam kembali saat danau muncul lagi. Penutup hanya musik.
- Mix (`tools/mix.py`): −14,8 LUFS, puncak −1,5 dB, LRA 2,7. Musik turun 8,5 dB di bawah suara, dan bagian tengahnya (2,3 kHz) turun lagi
  hanya saat ada yang bicara. Semua waktu relatif terhadap jam film.
- Suara booth asli: sapaan dan "Jadi kalau teman-teman nonton film 5 cm…" (4493), hitungan, "Di ufuknya kena skyglow", "Benar… senyuman
  aja dan tepuk tangan", dan tepuk tangannya (4497). Sorakan di bawah adegan juara dari 4497 detik 102–105. Satu alas suara ruangan
  (4495) berjalan tanpa putus dari foto pertama sampai papan catatan.
- Demo situs memakai suara ruangan netral, karena suara aslinya berisi candaan.
- Sengaja tidak dipakai: suara 4508 ("Hening banget") dan sorakan di 4494 (salah ucap).

---

## 9. Render final

```bash
cd video
tools/final.sh out/seqD                                  # 6 browser, masing-masing SATU halaman, 48 sub-render
tools/final.sh out/seqE                                  # sekali lagi sebagai pembanding
.venv/bin/python tools/verify.py out/seqD out/seqE 0 17758  # harus "0 visibly different"
SEQ=out/seqD tools/encode.sh                             # master 1080p60, salinan < 95 MB, subtitle
```

- Pakai folder kosong. `final.sh` melewati frame yang sudah ada, dan `out/seq`, `out/seqA`, `out/seqB`, `out/seqC` di mesin pemilik masih
  berisi film 4:11 (sekitar 36 GB, boleh dihapus kalau ruang diperlukan).
- Kalau satu bagian berhenti di tengah tanpa pesan (pernah terjadi pada pratinjau), jalankan perintah yang sama sekali lagi; ia melanjutkan.
- Kalau ada frame yang berbeda: lihat keduanya, hapus yang rusak dari `out/seqD`, jalankan `tools/final.sh out/seqD` lagi
  (frame yang sudah ada dilewati), bandingkan lagi.
- Sekitar 15 frame per detik pada Mac pemilik, kira-kira 20 menit untuk satu render penuh. Ruang disk sekitar 14 GB per urutan.
- `REMOTION_SAMPLES` bawaan 12 (cukup untuk pratinjau), final 48.
- Frame JPEG Remotion berentang penuh; `encode.sh` mengubahnya ke BT.709 rentang terbatas dan menandainya.

---

## 10. Jebakan yang sudah kena

1. **Chrome headless shell tidak pernah menjalankan `requestAnimationFrame` di macOS ini.** Pakai `chrome-for-testing` dan
   `gl=angle` (sudah diatur di `remotion.config.ts` dan semua alat).
2. **Chrome memotret sebelum gambarnya lengkap (paling parah).** Tiga gejala dengan satu sebab: satu ubin diulang ke seluruh
   frame (periode 360 px), sisi kanan mengulang sisi kiri, atau satu label dan beberapa catatan hilang selama satu frame. Pada
   render final pertama lebih dari 500 frame kena, tanpa pesan galat, dan di pratinjau kecil hampir tidak terlihat.
   - Sebab: dengan `concurrency` 2, Remotion berpindah tab tepat sebelum memotret, dan tab yang baru muncul belum selesai
     menggambar ubinnya. Beban GPU dari 48 sub-render memperparahnya.
   - Obat: **satu halaman per browser** (`tools/final.sh` menjalankan enam browser), Chrome dengan
     `--run-all-compositor-stages-before-draw --disable-checker-imaging` (`tools/chrome.sh`), dan `settle()` di
     `gl/engine.tsx` yang membaca satu piksel supaya GPU benar-benar selesai.
   - Hasil uji pada 120 frame penutup, dua render dibandingkan: sebelum 46 frame berbeda, sesudah 0 (identik per byte).
   - Pelajaran: periksa **urutan gambar final**, bukan hanya pratinjau, dan bandingkan dua render dengan `verify.py`.
     Pemindai satu video (`torn.py`, `tiled.py`, `glitch.py`) melewatkan bagian kecil yang hilang.
3. **Shader dan MSAA.** Varying yang diekstrapolasi di tepi segitiga membuat titik-titik terang di sudut gedung pada resolusi 2K.
   Obatnya `flat` untuk nilai per instance dan tidak menyalakan lampu di piksel terakhir dinding (`gl/city.ts`).
   Baru terlihat pada render 2K, tidak pada pratinjau: selalu perbesar frame 100% dari skala akhir.
4. `python3` sistem tidak punya numpy, dan skrip heredoc bisa gagal tanpa suara. Pakai `.venv/bin/python`.
5. zsh tidak memecah `$P` menjadi kata (`${=P}`), dan glob yang tidak cocok menghentikan perintah.
6. Dua `shots.mjs` bersamaan bisa gagal karena berebut cache webpack.
7. "Unable to close browser tab ProtocolError" dari Remotion tidak berbahaya.
8. Klip rentang TV gagal diekstrak ke mjpeg. Ambil still sebagai PNG.
9. ffmpeg di mesin ini tanpa `drawtext`, `vidstab`, `zscale`. Stabilisasi memakai OpenCV sendiri (`clip.py`).
10. Fajar: potongan 7615 → 7616 adalah gambar yang sama. Kalau adegan fajar diubah, jalankan `tools/dawn.py` lagi.
11. HYG v3 yang terunduh pertama kali terpotong di tengah. Periksa jumlah baris (119.627).
12. STT salah mendengar hitungan "satu, dua, tiga"; waktunya dicari dari tingkat suara.
13. Overpass sering menolak; jalan diambil dari ubin OpenFreeMap.
14. BiRefNet per frame video terlalu lambat (sekitar 9 detik per frame) dan tidak perlu; matte Apple Vision cukup.
15. Klip yang lebih pendek dari geserannya meninggalkan strip gelap (poster, 2:49). Panjang `Clip` harus mencakup waktu
    panel itu keluar layar, bukan hanya sampai panel berikutnya masuk.
16. Halaman putih di atas dasar putih tidak terbaca, jadi ada alas potong hijau. Adegan danau yang diam 20 detik terasa mati,
    jadi ada perkemahan dan gerak mundur.
17. Relief yang diperbesar terlalu dekat membuat cincin zona bergelombang dan peta buram. Relief didatarkan saat kamera turun (`ex`),
    kamera berhenti di jarak 11,5, dan ada derau halus pada normalnya.
18. Lampu kota di bawah cincin "zona luar" harus benar-benar redup saat aturannya disebut, kalau tidak gambarnya membantah narasinya.
19. Suara asli dari klip demo berisi candaan. Selalu dengarkan potongan sebelum memakai suara rekaman booth.
20. Dua kali potongan suara ruangan yang berbeda terdengar bolong di sambungannya. Obatnya satu alas panjang di bawah semuanya.
21. `-v` sebagai argumen pertama `caps.py` dulu membuat berkas bernama `-v`. Argumen pertama selalu nama `.srt`.

---

## 11. Riwayat keputusan

- Ditolak: "laporan dibuka halaman demi halaman" (terlalu rinci) dan "satu hari di booth" (kajian jadi tempelan).
- Putaran kritik oleh subagent baru: nilai **14 dari 20**, 25 temuan, semuanya ditangani. Dua belas yang besar tercatat di
  `BEATS.md`. Yang dibangun ulang dari nol: neraca skor, adegan ponsel, potongan orang pada foto 4 Desember, cahaya "ufuk".
- Setelah final 2K pertama dilihat 100%: titik di sudut gedung diperbaiki, ubin rusak ditemukan dan dicegah, klip pengunjung
  dipotong ulang lebih panjang (4494, 10,7–15,3 detik) supaya geseran ke poster tidak bolong, dan teks juara diganti atas
  permintaan pemilik.
- Versi 4:56 (22 Desember 2026): dua tinjauan memberi 16/20. Semua temuan diperbaiki, lalu ditambah isi laporan (nilai 3,09, aturan
  zona, 69°, pantulan, meteor), rekaman booth (cerita film 5 cm, demo situs, skala Bortle, objek langit, berunding, tepuk tangan, enam foto
  bergerak), dan penutup baru.
- Penutup: gagasan pertama nama pada rasi Skorpius (dan saran Opus/Neon tentang rasi Semeru) **ditolak pemilik**. Yang dipakai: kolom nama
  minimalis 2D yang berputar menjadi satu garis, lalu judul dengan pantulannya.
- Caption yang menempel di gambar sempat dibuat lengkap, lalu dimatikan atas permintaan pemilik. Kodenya dibiarkan.
- Poster asli di adegan persiapan: kamera berhenti di peta cahaya, lalu di blok 2,87, sesuai kalimat s11 yang baru.
- Gambar poster film: 4:30 (versi lama 3:55), catatan tempel naik di atas danau dengan tenda menyala.

### Yang dibuat dengan model generatif (terbuka saja kalau ditanya)
Enam foto permainan di adegan meja 3D, papan voting kosong dan kayu meja, tenda, dua pendaki dan fotografer di tepi danau,
musik, dan suara narator. Ruangan di belakang foto "4 Desember 2026" digambar ulang dari foto aslinya supaya bisa diberi kedalaman. Tulisan tangan di papan, foto, dan rekaman booth asli. Pada foto juara, empat noda kecil di dinding
dihapus supaya tidak terbaca sebagai tanda baca di dekat tulisan.

### Atribusi kalau diunggah untuk umum
Wajib: OpenStreetMap (ODbL), HYG (CC BY-SA), NASA SVS dan Black Marble, Terrain Tiles. Teks siap salin ada di `video/CREDITS.md`.

---

## 12. Repo

- `khalshaqzzy/astro-kel-9`, **privat**: berisi wajah, nama, dan NIM orang sungguhan. Jangan dijadikan publik tanpa persetujuan anggota
  dan pengunjung yang terekam.
- `git-lfs` tidak dipakai. Batas berkas GitHub 100 MB, jadi master ditaruh di Release. **Belum ada Release** sampai render final selesai.
- Pesan commit diakhiri baris `Co-Authored-By` sesuai model yang mengerjakan.

## 13. Kalau diminta melanjutkan

1. Baca `.skills/cinetic/SKILL.md`, lalu berkas ini, mulai dari bagian 0.
2. Ubah, `npx tsc --noEmit`, lihat still (`tools/look.sh`), lalu periksa frame berurutan di sekitar perubahan.
3. Setelah final ada: render ulang hanya rentang frame yang terpengaruh ke folder urutan yang sama (hapus frame lama dulu), `tools/encode.sh`, pindai, lihat.
4. Perbarui `BEATS.md`, berkas ini, dan Release.
