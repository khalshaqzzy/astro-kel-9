# MEMORY: film "Malam Langit Semeru"

Catatan kerja untuk Claude (atau agen lain) yang melanjutkan proyek ini. Isinya keputusan, permintaan pemilik, cara
kerja, dan jebakan yang sudah pernah kena, supaya tidak perlu ditemukan ulang.

> **Baca skill dulu, sebelum menyentuh apa pun:** [`.skills/cinetic/SKILL.md`](.skills/cinetic/SKILL.md).
> Film ini dibangun di atas kit skill itu, dan aturan geraknya berlaku untuk setiap perubahan. Setelah itu baca
> `references/taste.md` (daftar larangan, rubrik nilai, putaran poles) dan `references/rendering.md`.
> Baru kemudian berkas ini, lalu `video/BEATS.md`.

Urutan baca yang disarankan: `SKILL.md` → `MEMORY.md` → `video/BRIEF.md` → `video/BEATS.md` → `video/src/films/main/`.

---

## 1. Ringkas

| | |
|---|---|
| Apa | Video tugas Kelompok 9, proyek bersama AS3106 Astronomi dan Lingkungan × AS3107 Astrowisata, ITB, Semester 1 2026/2027 |
| Isi | Kajian Ranu Kumbolo secara ringkas, lalu diskusi, persiapan, pameran booth 4 Desember 2026, dan juara 1 booth favorit |
| Panjang | 4:10,97 (15.058 frame, 0 sampai 15057) |
| Keluaran | 2560×1440, 60 fps, H.264, narasi bahasa Indonesia, musik asli, subtitle `.srt` terpisah |
| Disusun di | 1920×1080 @60, dirender dengan skala 4/3 |
| Teknik | Remotion 4.0.545, React 19.3.1, three.js 0.186.0, kit cinetic 3.0.0 |
| Konsep | "Satu titik cahaya": bintang hilang oleh lampu kota, catatan pengunjung naik menjadi bintang |

Hasil akhir ada di `film/` (salinan 1080p60 dan subtitle) dan di GitHub Release (master 2K60 dan `mix.wav`).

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

Pemilik memberi kebebasan mengambil keputusan kreatif sendiri.

### Selera pemilik
- Bahasa Indonesia yang natural, ringkas, tidak seperti iklan.
- Tidak ada label huruf kapital semua, eyebrow, titik tengah sebagai pemisah meta, panah "→" pada tombol, huruf monospace.
- Tidak ada catatan seperti "simulasi ilustratif" di layar.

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
- Usulan: zona inti (danau dan area kemah), penyangga (jalur pendakian dan Ranupani), luar (kota dan kabupaten sekitar);
  pelatihan pemandu lokal; paket "Malam Langit Semeru" dua hari satu malam.
- Booth 8, Kelompok 9, 4 Desember 2026, juara 1 booth favorit.

Tidak ada data jumlah pengunjung atau jumlah suara, jadi film tidak menyebut angkanya.
Tidak ada rekaman diskusi internal atau persiapan. Bagian itu memakai motion design dari benda aslinya, bukan adegan pura-pura.

### Yang belum pasti
- **Anggota ke-11.** Sampul laporan dan situs mencantumkan 10 nama. Poster mencantumkan 11, dan foto kelompok
  memperlihatkan 11 orang. Nama ke-11 terbaca kira-kira "Carlen/Carlan Asadel Axelle", ejaannya tidak pasti. Kartu akhir
  memakai 10 nama. Kalau pemilik memberi ejaan yang benar: tambah di `NAMES` pada `video/src/films/main/finale.tsx`,
  lalu render ulang mulai frame `CUT.langit`.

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

Detik penting (versi akhir):

- s01 1,20 · s02 11,07 · s03 23,29 · s04 32,97 · s05 46,02 · s06 60,84 · s07 74,02 · s08 88,42 · s09 104,17 · s10 115,07
- s11 123,51 · s12 132,53 · s13 145,80 · s14 155,49 · hai 162,13 · s15 165,43 · s16 176,37 · tiga 188,72 · s17 191,87
- sky 203,67 · s18 207,12 · s19 219,58 · s20 232,17
- DAY: paper 103,55 · fifty 107,71 · ask 110,28 · pick 116,37 · rest 119,42 · poster 124,40 · table 134,61 · scan 136,10 ·
  open 137,63 · deal 146,14 · vote 150,61 · show 154,94
- CUT: foto 154,94 · datang 157,92 · hai 159,83 · salam 165,23 · poster 168,41 · layar 170,77 · pindai 172,11 · meja 175,95 ·
  game 179,63 · tiga 185,42 · pikir 193,45 · cetak 195,49 · tunjuk 199,77 · notes 206,12 · makro 213,08 · tim 218,62 ·
  juara 222,00 · naik 230,27 · langit 232,92 · end 250,97

Daftar sambungan ada di `JOINS` (`Film.tsx`); tabel cerita, uji sambungan, dan daftar poles ada di `video/BEATS.md`.

---

## 5. Peta kode (`video/src/films/main/`)

| Berkas | Peran |
|---|---|
| `Film.tsx` | menyusun NightPart, DayPart, BoothPart, Finale, Wipe; ekspor `duration`, `T`, `JOINS` |
| `night.tsx` | bagian kajian: kota → danau → cakram langit → peta → 2035 → skor → zona → satu malam → fajar |
| `day.tsx` | bagian persiapan: memilih adegan studio kertas, tampilan geser tahun saat layar ponsel memenuhi gambar (`Tahun`) |
| `booth.tsx` | hari pameran: foto 2,5D, rekaman, tulisan di dinding belakang orang, angka 1 2 3, skyglow, juara |
| `finale.tsx` | catatan menjadi bintang, judul, nama (`NAMES`), `CROWD` (catatan memberi jalan bagi orang), `Wipe` |
| `gl/engine.tsx` | satu renderer WebGL2 bersama, `Set3D`, HDR + bloom + tone map |
| `gl/sky.ts` | langit asli: katalog bintang, Bima Sakti, kubah cahaya lima kota, proyeksi lensa sampai fisheye |
| `gl/lake.ts` | danau dari elevasi asli, pantulan, pohon, kabut, perkemahan (`CAMP`, `CAMP_CAM`) |
| `gl/city.ts` | kota pembuka, lima jenis fasad |
| `gl/map.ts` | relief malam Jawa Timur di dalam peta Jawa sampai Flores |
| `gl/boards.ts`, `gl/score.ts` | gambar 2D yang diletakkan di langit 3D: judul, grafik 2012–2045, skor sebagai titik cahaya |
| `gl/studio.ts` | "studio kertas": tiap frame adalah rata-rata N render penuh (DOF, blur gerak, bayangan lembut) |
| `gl/daysets.ts` | semua adegan studio: halaman, meja, ponsel (`PORTAL`, `YEAR`), permainan, catatan, papan, `naik` |
| `gl/finalelake.ts` | danau penutup, dipakai juga di balik meja pada adegan `naik` |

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

Semua yang dibutuhkan untuk merender **gambar** ada di repo. Yang tidak ada:

- `documentations/` (rekaman mentah 709 MB, beberapa berkas di atas batas 100 MB GitHub, HEIC menyimpan lokasi). Ada di mesin
  pemilik. Hanya diperlukan untuk memotong klip baru dan untuk menjalankan `tools/mix.py`, yang mengambil suara asli
  dari `IMG_4493/4494/4497.MOV`. `mix.wav` jadi tersedia di Release, jadi render ulang gambar tidak memerlukannya.
- Unduhan besar (`data/*.npy, *.csv, *.exr, *.pkl`). Buat lagi dengan alat di bawah hanya kalau relief, langit, atau peta diubah.

Urutan pembuatan data dari nol:

1. `tools/sources.sh` → `data/src/{jpg,sdr,pdf}` (HEIC ke JPG, video HDR ke SDR dengan `avconvert`, halaman PDF).
2. Peta: `tools/geo.py`, `tools/roads.py 12`, `tools/lights.py`, `tools/wide.py` → `public/geo`.
3. Langit: unduh HYG v4.1 penuh (119.627 baris) ke `data/hyg-full.csv` dan peta SVS 4851, lalu `tools/sky.py` → `public/sky`.
4. Danau: `tools/lakedem.py`, `tools/lakebuild.py`, `tools/trees.py`, `tools/camp.py` → `public/lake`.
5. Booth: `swiftc -O tools/matte.swift -o tools/bin/matte`, lalu `tools/build-booth.sh data/src/sdr`, `tools/cut.py`,
   `tools/award.py`, `tools/wallspots.py`.
6. Meja: `tools/daytex.py`, `node tools/print/make.mjs card|screen` → `public/day`.
7. Suara: lihat bagian 8.

---

## 7. Alat

| Perintah | Guna |
|---|---|
| `node tools/shots.mjs main OUTDIR SKALA f1,f2` | still cepat; **jangan dua sekaligus** (bundler berebut cache) |
| `tools/look.sh NAMA kolom lebarSel skala t1 t2 …` | still pada detik tertentu dalam satu lembar → `out/look/NAMA.jpg` |
| `tools/sheet.sh NAMA dari sampai langkah [kolom] [skala]` | contact sheet dari render |
| `tools/preview.sh [skala]` | seluruh film kecil 30 fps, tanpa suara → `out/preview.mp4` (sekitar 4–5 menit) |
| `node tools/bundle.mjs OUTDIR` | bundel beku untuk render panjang. `public/` di dalamnya **symlink**: jangan ubah aset selama render |
| `node tools/seq.mjs OUTDIR dari sampai skala [conc] [mutu]` | gambar final sebagai urutan JPEG; bisa dilanjutkan, frame rusak cukup dihapus lalu dijalankan lagi |
| `tools/tiled.py DIR dari sampai [--rm]` | mencari frame berisi ubin berulang di urutan gambar; `--rm` menghapusnya supaya dirender ulang |
| `tools/glitch.py DIR dari sampai` | mencari cacat satu frame di bagian mana pun dari gambar |
| `tools/verify.py A B dari sampai [C]` | membandingkan dua render lengkap byte demi byte; yang berbeda pasti ada yang rusak. C = render ketiga khusus frame itu, suara terbanyak menang |
| `tools/torn.py VIDEO [frame awal] [langkah]` | mencari frame sobek dari Chrome |
| `tools/encode.sh [master\|light\|all]` | urutan gambar + mix menjadi film di `../film/` |
| `tools/spikes.py VIDEO` | lonjakan dan gambar diam; selain potongan yang disengaja berarti bug |
| `tools/contact.py`, `tools/mosaic.py` | contact sheet bertanda waktu, mosaik gambar |
| `tools/dawn.py MALAM.jpg KERTAS.jpg` | membuat ulang `public/day/dawn.jpg` kalau frame fajar terakhir (6212) berubah |
| `tools/ears.py PROMPT berkas…` | meminta model menilai audio atau video |
| `tools/img.py OUT ASPEK UKURAN "prompt" [input]` | gambar lewat Vertex; jalankan satu per satu (sering 429 kalau paralel) |
| `tools/birefnet.py MODEL.onnx IN OUT [ubin]` | matte halus sampai helai rambut (foto 4488); modelnya BiRefNet matting, MIT |

---

## 8. Suara

- Narator: Gemini 3.1 Flash TTS (`gemini-3.1-flash-tts-preview`, us-central1), suara **Achird**. Dipilih dari audisi lima suara
  (Achird 9,5; Sulafat 9,2; Aoede 8,0; Iapetus 7,2; Kore 7,0).
- Take: `data/tts/a1` untuk hampir semua; s07, s08, s15 dari `a2`; s19 dari `b1` (rekaman ulang untuk "booth favorit").
  Pilihan take ada di `TAKE` pada `tools/vo.py`.
- `kode QR` ditulis "kode kyu ar" di kolom `tts`, angka ditulis dengan huruf.

**Mengganti satu kalimat narasi:**

```bash
# 1. ubah text dan tts di script/narration.json
python3 tools/tts.py gemini-3.1-flash-tts-preview Achird data/tts/b1 s19     # beberapa take: b1, b2, …
python3 tools/ears.py prompt.txt take1.wav take2.wav                          # pilih
.venv/bin/python tools/vo.py s19        # hanya s19; tanpa argumen semua diproses dan waktu kata lain bisa bergeser
# 2. periksa kata di vo.json: STT menulis "boot" untuk "booth"
node tools/clock.mjs && .venv/bin/python tools/mix.py && .venv/bin/python tools/srt.py out/film.srt
# 3. render ulang mulai adegan yang memakai kalimat itu sampai akhir
```

- Musik: `data/music/malam.mp3` dan `siang.mp3`, Lyria 3 Pro (`tools/lyria.py`, prompt di `script/musik/`). 96 BPM, D mayor.
  Musik siang diletakkan supaya puncaknya jatuh pada kata "juara", tema malam kembali saat danau muncul lagi.
- Mix (`tools/mix.py`): −14,9 LUFS, puncak −1,5 dB, LRA 2,5. Musik turun 8,5 dB di bawah suara. Penutup hanya musik.
- Suara booth asli: sapaan (4493), hitungan "satu, dua, tiga" dan "Di ufuknya kena skyglow" (4497), tepuk tangan dari
  momen kuis (4497, detik 102–105) yang dipakai di bawah adegan juara.
- Sengaja tidak dipakai: suara 4508 ("Hening banget") dan sorakan di 4494 (salah ucap).

---

## 9. Render final

```bash
cd video && node tools/bundle.mjs out/bundle && export BUNDLE=$PWD/out/bundle REMOTION_SAMPLES=48
node tools/seq.mjs out/seq 0 5279 1.3333333333 2 97 &
node tools/seq.mjs out/seq 5280 10079 1.3333333333 2 97 &
node tools/seq.mjs out/seq 10080 15057 1.3333333333 2 97 & wait
# ulangi ketiga baris itu dengan out/seq2, lalu bandingkan
.venv/bin/python tools/verify.py out/seq out/seq2 0 15057            # daftar frame yang berbeda
# render frame yang berbeda ke out/seq3 satu proses saja, lalu:
.venv/bin/python tools/verify.py out/seq out/seq2 0 15057 out/seq3   # suara terbanyak masuk ke out/seq
tools/encode.sh        # periksa jumlah frame, lalu master 2K60, salinan 1080p60, subtitle
```

- Tiga proses sekaligus sekitar 15–20 frame per detik pada Mac pemilik, kira-kira 15 menit untuk seluruh film.
- `REMOTION_SAMPLES` bawaan 12 (cukup untuk pratinjau), final 48.
- Frame JPEG Remotion berentang penuh; encode mengubahnya ke BT.709 rentang terbatas dan menandainya.

---

## 10. Jebakan yang sudah kena

1. **Chrome headless shell tidak pernah menjalankan `requestAnimationFrame` di macOS ini.** Pakai `chrome-for-testing` dan
   `gl=angle` (sudah diatur di `remotion.config.ts` dan semua alat).
2. **Frame berisi ubin berulang (paling parah).** Pada render final pertama, sekitar 500 frame adegan meja rusak: Chrome mengulang satu
   ubin raster ke seluruh gambar (periode vertikal 360 px), tanpa pesan galat, dan pemindai frame sobek tidak menangkapnya.
   Sebabnya Chrome mengambil gambar halaman saat GPU masih mengerjakan 48 sub-render. Obatnya `settle()` di `gl/engine.tsx`
   (membaca satu piksel supaya GPU benar-benar selesai), dipanggil setelah setiap set dan setiap enam sub-render. Masih tersisa
   beberapa frame kalau tiga proses jalan bersamaan, jadi `tiled.py --rm` lalu render ulang tetap wajib.
   Jenis ketiga: satu ubin **teks** hilang selama satu frame (label peta di 2705 dan 2708). Pemindai mudah melewatkannya.
   Render ini deterministik sampai ke byte, jadi cara paling pasti adalah merender dua kali dan membandingkan (`verify.py`).
   Pelajaran: lihat contact sheet dari **urutan gambar final**, bukan hanya dari pratinjau.
   **Frame sobek** adalah saudaranya: Chrome kadang mengembalikan permukaan selebar 1200 px: sisi kanan mengulang sisi kiri. Acak, bukan dari
   adegannya. Karena itu final dirender sebagai urutan gambar lalu dipindai dengan `torn.py`.
3. **Shader dan MSAA.** Varying yang diekstrapolasi di tepi segitiga membuat titik-titik terang di sudut gedung pada resolusi 2K.
   Obatnya `flat` untuk nilai per instance dan tidak menyalakan lampu di piksel terakhir dinding (`gl/city.ts`).
   Baru terlihat pada render 2K, tidak pada pratinjau: selalu perbesar frame 100% dari skala akhir.
4. `python3` sistem tidak punya numpy, dan skrip heredoc bisa gagal tanpa suara. Pakai `.venv/bin/python`.
5. zsh tidak memecah `$P` menjadi kata (`${=P}`), dan glob yang tidak cocok menghentikan perintah.
6. Dua `shots.mjs` bersamaan bisa gagal karena berebut cache webpack.
7. "Unable to close browser tab ProtocolError" dari Remotion tidak berbahaya.
8. Klip rentang TV gagal diekstrak ke mjpeg. Ambil still sebagai PNG.
9. ffmpeg di mesin ini tanpa `drawtext`, `vidstab`, `zscale`. Stabilisasi memakai OpenCV sendiri (`clip.py`).
10. Fajar: potongan 6212 → 6213 adalah gambar yang sama. Kalau adegan fajar diubah, jalankan `tools/dawn.py` lagi.
11. HYG v3 yang terunduh pertama kali terpotong di tengah. Periksa jumlah baris (119.627).
12. STT salah mendengar hitungan "satu, dua, tiga"; waktunya dicari dari tingkat suara.
13. Overpass sering menolak; jalan diambil dari ubin OpenFreeMap.
14. BiRefNet per frame video terlalu lambat (sekitar 9 detik per frame) dan tidak perlu; matte Apple Vision cukup.
15. Klip yang lebih pendek dari geserannya meninggalkan strip gelap (poster, 2:49). Panjang `Clip` harus mencakup waktu
    panel itu keluar layar, bukan hanya sampai panel berikutnya masuk.
16. Halaman putih di atas dasar putih tidak terbaca, jadi ada alas potong hijau. Adegan danau yang diam 20 detik terasa mati,
    jadi ada perkemahan dan gerak mundur.

---

## 11. Riwayat keputusan

- Ditolak: "laporan dibuka halaman demi halaman" (terlalu rinci) dan "satu hari di booth" (kajian jadi tempelan).
- Putaran kritik oleh subagent baru: nilai **14 dari 20**, 25 temuan, semuanya ditangani. Dua belas yang besar tercatat di
  `BEATS.md`. Yang dibangun ulang dari nol: neraca skor, adegan ponsel, potongan orang pada foto 4 Desember, cahaya "ufuk".
- Setelah final 2K pertama dilihat 100%: titik di sudut gedung diperbaiki, ubin rusak ditemukan dan dicegah, klip pengunjung
  dipotong ulang lebih panjang (4494, 10,7–15,3 detik) supaya geseran ke poster tidak bolong, dan teks juara diganti atas
  permintaan pemilik.
- Gambar poster film: 3:55, catatan tempel naik di atas danau dengan tenda menyala.

### Yang dibuat dengan model generatif (terbuka saja kalau ditanya)
Enam foto permainan di adegan meja 3D, papan voting kosong dan kayu meja, tenda, dua pendaki dan fotografer di tepi danau,
musik, dan suara narator. Tulisan tangan di papan, foto, dan rekaman booth asli. Pada foto juara, empat noda kecil di dinding
dihapus supaya tidak terbaca sebagai tanda baca di dekat tulisan.

### Atribusi kalau diunggah untuk umum
Wajib: OpenStreetMap (ODbL), HYG (CC BY-SA), NASA SVS dan Black Marble, Terrain Tiles. Teks siap salin ada di `video/CREDITS.md`.

---

## 12. Repo

- `khalshaqzzy/astro-kel-9`, **privat**: berisi wajah, nama, dan NIM orang sungguhan. Jangan dijadikan publik tanpa persetujuan anggota
  dan pengunjung yang terekam.
- `git-lfs` tidak dipakai. Batas berkas GitHub 100 MB, jadi master 2K ditaruh di Release.
- Pesan commit diakhiri baris `Co-Authored-By` sesuai model yang mengerjakan.

## 13. Kalau diminta melanjutkan

1. Baca `.skills/cinetic/SKILL.md`, lalu berkas ini.
2. Ubah, `npx tsc --noEmit`, lihat still (`tools/look.sh`), lalu periksa frame berurutan di sekitar perubahan.
3. Render ulang hanya rentang frame yang terpengaruh ke `out/seq` (hapus frame lama dulu), `tools/encode.sh`, pindai, lihat.
4. Perbarui `BEATS.md`, berkas ini, dan Release.
