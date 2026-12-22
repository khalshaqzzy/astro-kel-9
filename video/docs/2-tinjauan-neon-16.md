<!-- Tinjauan versi 4:11 oleh Gemini 4 Neon, 16/20. Frame dan detik merujuk ke versi 4:11, bukan versi 4:56 -->

Requested model gemini-4-neon; the provider reported running gemini-4-neon-high.

# Laporan Tinjauan Akhir — *Malam Langit Semeru*

Seluruh 7 lembar contact sheet ([lembar-1.jpg](../out/neon/lembar-1.jpg)–[lembar-7.jpg](../out/neon/lembar-7.jpg)), 63 frame ukuran penuh di `out/neon/frame/`, rangkaian frame 60 fps pada seluruh 22 titik sambungan di `out/seq/`, audio penuh dari [film-720p.mp4](../out/neon/film-720p.mp4), naskah ([film.srt](../out/neon/film.srt), [narration.json](../script/narration.json)), dan laporan PDF ([UAS Project Bersama Asling_Astrowis-2.pdf](materials/UAS%20Project%20Bersama%20Asling_Astrowis-2.pdf)) telah diperiksa.

---

## Temuan Utama (diurutkan dari yang paling merusak kesan)

### 1. **[WAJIB]** `3:42,3–3:43,0` — Segitiga latar polos bocor di pojok kiri atas pada adegan plafon "Juara 1"
- **Yang terlihat:** Saat kamera menatap plafon dengan tulisan `"Juara 1"` dalam posisi miring, muncul segitiga rata berwarna abu-abu terang (`#cfd0c8`) di sudut kiri atas karena tepi foto plafon tertarik masuk ke dalam bidang 16:9. Terlihat jelas pada [3m42.6s.jpg](../out/neon/frame/3m42.6s.jpg) serta rangkaian [13340.jpg](../out/seq/13340.jpg)–[13365.jpg](../out/seq/13365.jpg) (berlangsung sekitar 40 frame).
- **Kenapa mengganggu:** Ini adegan andalan klimaks film; celah sudut kosong langsung membongkar ilusi kamera ruang nyata menjadi foto yang diputar.
- **Perbaikan risiko kecil:** Di [booth.tsx:219-220](../src/films/main/booth.tsx:219-220), naikkan sedikit skala zoom awal (`z` pada `u=0.9` dari `1.13` menjadi `~1.19–1.20`) atau geser `cy` sedikit ke bawah (`640 -> 695`) agar keempat sudut gambar selalu berada di luar viewport sepanjang rotasi.

### 2. **[WAJIB]** `3:11,5–3:11,9` — Angka "3" pada hitungan permainan terpotong separuh di tepi atas layar
- **Yang terlihat:** Setelah `1` dan `2` tampil utuh di dinding putih, angka `3` mulai sangat tinggi lalu terbawa gerak kamera menunduk hingga separuh bagian atasnya terpotong keluar frame. Bukti: [3m11.8s.jpg](../out/neon/frame/3m11.8s.jpg), [11495.jpg](../out/seq/11495.jpg)–[11508.jpg](../out/seq/11508.jpg).
- **Kenapa mengganggu:** Puncak ritme hitungan `1–2–3` justru rusak secara tipografis tepat sebelum tepukan meja, terlihat seperti kesalahan pelacakan/framing.
- **Perbaikan risiko kecil:** Di [booth.tsx:164](../src/films/main/booth.tsx:164), turunkan posisi `y` dari `-50` menjadi sekitar `+60` hingga `+80` (atau perkecil `size` dari `440` ke `380`) dan persingkat sedikit durasi tampil (`HIT.tiga + 0.55`) agar `3` tetap utuh di bidang dinding putih sebelum kamera menunduk.

### 3. **[WAJIB]** `3:24,8–3:26,0` — Efek cahaya oranye "Di ufuknya kena skyglow" bermasker terlalu kaku dan bocor menimpa jari pengunjung
- **Yang terlihat:** Pada foto cetak yang ditunjuk pengunjung, cahaya oranye di balik atap rumah bertepi poligon tajam dengan garis siluet gelap kaku mengelilingi atap, tampak pekat rata seperti sapuan airbrush tempelan, dan di [3m25.0s.jpg](../out/neon/frame/3m25.0s.jpg) serta [12310.jpg](../out/seq/12310.jpg) warna oranye bocor menimpa ujung jari penunjuk hingga ujung jarinya terlihat tembus pandang oranye. Bukti lanjutan: [12290.jpg](../out/seq/12290.jpg), [12330.jpg](../out/seq/12330.jpg), [12355.jpg](../out/seq/12355.jpg).
- **Kenapa mengganggu:** Momen ini seharusnya menjadi pembuktian paling autentik bahwa pengunjung paham materi; efek tempelan yang kasar dan bocor ke tangan justru mengalihkan perhatian ke teknis kompositing.
- **Perbaikan risiko kecil:** Di [booth.tsx:186-187](../src/films/main/booth.tsx:186-187), naikkan blur masker `#langit` (`1.6px -> 8–12px`), turunkan opasitas puncak lapisan oranye (`0.75 -> ~0.48`) dengan `mixBlendMode: 'screen'` agar menyatu sebagai pendar cahaya di langit foto, serta geser sedikit awal munculnya cahaya (`b + 4.3 -> b + 4.65`) sehingga puncak pendar hadir setelah ujung jari menarik diri.

### 4. **[WAJIB]** `3:30,5–3:33,1` & `3:50,5–3:52,0` — Catatan tempel 3D saling menembus (polygon clipping) di papan voting
- **Yang terlihat:** Ketika 64 catatan menumpuk di papan biru 3D, ujung melengkung catatan di lapisan bawah menusuk menembus bagian tengah kertas di atasnya sehingga membentuk lipatan segitiga tajam dan patahan geometris di puluhan titik—termasuk memotong tulisan `#jadi pengen ke Semeru` di kanan bawah. Bukti: [3m32.0s.jpg](../out/neon/frame/3m32.0s.jpg), [3m51.7s.jpg](../out/neon/frame/3m51.7s.jpg).
- **Kenapa mengganggu:** Papan 3D ini tepat dipotong langsung ke foto makro papan asli di `3:33,2`; artefak kertas saling menembus langsung terasa seperti cacat CG dan menurunkan realisme transisi ke dunia nyata.
- **Perbaikan risiko kecil:** Di [daysets.ts:344](../src/films/main/gl/daysets.ts:344), perkecil lengkungan sudut `lift` (`0.4 + rnd*1.0 -> 0.12 + rnd*0.25`) dan kelengkungan `k` (`0.010 + 0.026*rnd -> 0.005 + 0.010*rnd`), atau perbesar sedikit langkah ketinggian `y` antar-lapisan (`0.055 -> 0.09`) agar tumpukan tetap terpisah bersih.

### 5. **[WAJIB]** `1:26,6–1:27,9` — Tiga label kunci ("Polusi cahaya", "Langit terbuka", "Polusi udara") hanya tampil ~1,28 detik
- **Yang terlihat:** Pada grafik 12 kriteria, tiga label biru di sisi kanan baru mulai muncul di `1:26,59` ([1m26.5s.jpg](../out/neon/frame/1m26.5s.jpg) masih kosong; tampil penuh di [05235.jpg](../out/seq/05235.jpg)–[05270.jpg](../out/seq/05270.jpg)) lalu langsung terpotong keras ke peta zona di [05276.jpg](../out/seq/05276.jpg) (`1:27,93`). Selain itu, pendar halo biru/putih di titik cahaya cukup besar sehingga sedikit menabrak tepi huruf.
- **Kenapa mengganggu:** Penonton hanya punya sekitar 1 detik efektif (setelah animasi masuk) untuk membaca 6 kata sekaligus memahami bahwa dua kriteria langit ada di kolom skor 3 dan satu di skor 4—poin penting kalimat `"bukan langitnya"` lewat terlalu cepat.
- **Perbaikan risiko kecil:** Di [score.ts:22](../src/films/main/gl/score.ts:22), majukan `SAY.sky` sekitar `0,6–0,8` detik (pemicu pada kata `"bukan"` alih-alih `"langitnya"`), dan kecilkan sedikit halo titik (`mix(4.0, 4.6, q.say) -> mix(3.2, 3.6, q.say)` di [score.ts:105](../src/films/main/gl/score.ts:105)).

### 6. **[WAJIB]** `0:59,0–0:59,8` — Label "Lumajang" di peta lima kota hanya terlihat ~0,78 detik sebelum keluar layar
- **Yang terlihat:** Di [0m58.8s.jpg](../out/neon/frame/0m58.8s.jpg), empat kota pertama sudah tampil tetapi `Lumajang` belum muncul. Label `Lumajang` baru muncul di `0:59,01` ([03570.jpg](../out/seq/03570.jpg)), lalu segera terdorong keluar tepi kanan saat kamera menyelam ke danau pada [03610.jpg](../out/seq/03610.jpg) (`1:00,17`).
- **Kenapa mengganggu:** Penonton hampir tidak sempat membaca kota kelima maupun melihat busur cahayanya mencapai Ranu Kumbolo; terasa tergesa dibanding empat kota sebelumnya.
- **Perbaikan risiko kecil:** Di [night.tsx:207](../src/films/main/night.tsx:207) dan [night.tsx:43](../src/films/main/night.tsx:43), majukan kemunculan `Lumajang` ~`0,45` detik lebih awal atau tunda awal zoom penyelaman `tDive` ~`0,3` detik (dengan kurva akhir sedikit dipercepat agar potongan `1:00,5` tetap sama).

### 7. **[SEBAIKNYA]** `2:17,8–2:18,3` & `2:24,8–2:25,6` — Ghosting bokeh bertingkat pada kartu QR di belakang ponsel dan UI "2045" padam lalu melompat sisi saat keluar
- **Yang terlihat:** (a) Di [2m18.0s.jpg](../out/neon/frame/2m18.0s.jpg) dan [08282.jpg](../out/seq/08282.jpg), teks putih di kaki kartu QR buram di belakang ponsel terpecah menjadi 4–5 bayangan bertumpuk (stepped bokeh dari `SAMPLES = 12` dengan bukaan `lens` besar), sementara transisi masuk danau memotong viewfinder QR secara datar dan tajam. (b) Saat kamera mundur dari layar penuh ke ponsel ([08685.jpg](../out/seq/08685.jpg)–[08735.jpg](../out/seq/08735.jpg)), angka `2045` dan slider di kanan bawah menghilang total ~0,4 detik, lalu muncul kembali di dalam layar ponsel dengan `2045` melompat ke kiri bawah dan muncul judul baru `"Langit Ranu Kumbolo"`.
- **Kenapa mengganggu:** Kedua hal ini membuat ilusi "masuk dan keluar dari satu layar ponsel yang sama" terasa patah di sambungan masuk maupun keluar.
- **Perbaikan risiko kecil:** Perkecil `lens` selama rentang pindai QR di [daysets.ts:258](../src/films/main/gl/daysets.ts:258) (`0.7 -> ~0.32`) atau naikkan sampel khusus fase `scan..open`; samakan posisi horizontal `2045` di `phoneUi` ([daysets.ts:279](../src/films/main/gl/daysets.ts:279)) mengikuti ujung kanan slider seperti `<Tahun />` ([day.tsx:37](../src/films/main/day.tsx:37)) dan tumpang-tindihkan crossfade-nya agar UI tidak sempat kosong.

### 8. **[SEBAIKNYA]** `1:34,4–1:35,9` — Label "Zona luar / kota di sekitarnya" masuk terpotong di bawah lalu hanya terbaca ~1,1 detik
- **Yang terlihat:** Di `1:34,5` ([lembar-3.jpg](../out/neon/lembar-3.jpg)), `Zona luar` masih terpotong di tepi bawah frame karena kamera belum selesai mundur. Label baru masuk utuh sekitar [05690.jpg](../out/seq/05690.jpg) (`1:34,83`) dan [1m35.5s.jpg](../out/neon/frame/1m35.5s.jpg), lalu langsung terpotong ke langit Skorpius di [05756.jpg](../out/seq/05756.jpg) (`1:35,93`).
- **Kenapa mengganggu:** Dua zona pertama punya ruang napas jelas, sedangkan zona ketiga terasa terjepit di pojok kanan bawah dan cepat hilang.
- **Perbaikan risiko kecil:** Di [night.tsx:294](../src/films/main/night.tsx:294) dan [night.tsx:300](../src/films/main/night.tsx:300), percepat pull-back `dist` ke `178` sekitar `0,4` detik lebih awal dan naikkan sedikit sudut label `p2` (`2.35 -> 2.10`) agar langsung berada di zona aman frame.

### 9. **[SEBAIKNYA]** `0:13,5–0:22,5` — Pantulan teks judul di permukaan danau terlalu menyala dan beriak dibanding pantulan Bima Sakti
- **Yang terlihat:** Di [0m14.0s.jpg](../out/neon/frame/0m14.0s.jpg) dan [0m21.5s.jpg](../out/neon/frame/0m21.5s.jpg), pantulan `"Ranu Kumbolo"` dan `"Malam Langit Semeru"` di air tampak putih terang hampir menyamai sumbernya dengan distorsi riak yang jauh lebih ekstrem dibanding pantulan Bima Sakti di sebelahnya yang redup dan tenang. Selain itu, huruf awal `M` (`0m21.5s.jpg`), `L` ([0m29.0s.jpg](../out/neon/frame/0m29.0s.jpg)), dan `S` ([0m31.0s.jpg](../out/neon/frame/0m31.0s.jpg)) sedikit menyentuh siluet bukit kiri.
- **Kenapa mengganggu:** Pantulan yang terlalu terang menarik mata ke tepi bawah layar (bahkan sempat menempel tepi bawah di `0:13,5`) dan sedikit mengurangi ketenangan pembuka danau.
- **Perbaikan risiko kecil:** Turunkan penguatan pantulan papan teks di shader air ~40–50% agar konsisten dengan pantulan galaksi, serta naikkan sedikit `alt` papan teks judul/pertanyaan (`+1°`–`1,5°`) atau perkecil `wide` ~6% di [night.tsx:97-100](../src/films/main/night.tsx:97-100).

### 10. **[SEBAIKNYA]** `0:38,05–0:38,38` — Shimmer/kedipan ketajaman bintang pada cakram fisheye saat mengecil ke peta
- **Yang terlihat:** Saat cakram langit berputar dan mengecil menuju Jawa Timur, bintang-bintang di dalam cakram berkedip tajam-lembut bergantian dari frame ke frame (terdeteksi juga dari osilasi ukuran berkas `357 KB ↔ 461 KB` tiap 1–2 frame). Bukti: [02284.jpg](../out/seq/02284.jpg), [02285.jpg](../out/seq/02285.jpg), [02286.jpg](../out/seq/02286.jpg), [02302.jpg](../out/seq/02302.jpg).
- **Kenapa mengganggu:** Pada pemutaran 60 fps, perubahan ukuran buffer kanvas tiap frame (`ss={px}`) menimbulkan efek kilau aliasing ringan yang mengurangi kemulusan gerak cakram.
- **Perbaikan risiko kecil:** Kunci prop `ss` di [night.tsx:211](../src/films/main/night.tsx:211) pada nilai konstan (`ss={1}` atau `0.75`) alih-alih berubah terus mengikuti `d.scale`.

### 11. **[SELERA]** `2:50,8–2:52,5` — Panel monitor situs di booth tampil sempit dan sangat singkat (~1,2 detik) serta terlintasi tangan buram
- **Yang terlihat:** Saat narator menyebut `"menjelaskan di poster dan layar"`, panel monitor situs tidak pernah tampil penuh (hanya ~58–60% lebar frame di kanan, [2m52.0s.jpg](../out/neon/frame/2m52.0s.jpg)), langsung terlintasi gestur tangan buram di [10320.jpg](../out/seq/10320.jpg), dan sudah terdorong keluar oleh panel pindai QR di [10340.jpg](../out/seq/10340.jpg)–[10350.jpg](../out/seq/10350.jpg).
- **Kenapa mengganggu:** Penonton nyaris tidak sempat membaca atau menangkap tampilan nyata situs interaktif yang sedang berjalan di monitor booth.
- **Perbaikan risiko kecil:** Di [booth.tsx:113](../src/films/main/booth.tsx:113) dan [cuts.ts:9](../src/films/main/cuts.ts:9), geser batas kiri panel monitor `e2` sedikit lebih lebar (`742 -> ~520`) dan majukan masuknya `CUT.layar` ~`0,3` detik agar tampilan monitor sedikit lebih lega.

---

## Pemeriksaan Tambahan

### 1. Suara (didengarkan langsung dari [film-720p.mp4](../out/neon/film-720p.mp4))
- **Kualitas teknis & keseimbangan:** Audio berhasil didengarkan utuh 4:11 (`48 kHz stereo AAC`, integrated loudness `-15,0 LUFS`, loudness range `2,5 LU`, true peak `-1,4 dBFS`, nol clipping). Keseimbangan narator, musik, SFX kertas/rana/klik slider, serta tepuk tangan di `3:42` sudah bersih dan rapi; suara narator tetap jelas di atas tepuk tangan saat `"juara 1 booth favorit"`.
- **Catatan kecil:** Masuknya audio asli di `2:42` (`"Eh, selamat datang di booth 8 kelompok 9"`) terasa sedikit mendadak tepat di suku kata `"Eh"` dengan perubahan kebisingan ruang yang tiba-tiba—fade-in mikro `~40–60 ms` akan memperhalusnya.

### 2. Salah ketik
- **Teks di dalam video:** Tidak ditemukan salah ketik pada seluruh teks 3D, peta, grafik, UI ponsel, maupun 10 nama di kredit akhir.
- **Berkas subtitle ([film.srt:187](../out/neon/film.srt:187)):** Tertulis `“Halo, selamat datang di booth 8, kelompok 9.”`, padahal audio aslinya berbunyi `"Eh, selamat datang di booth 8, kelompok 9."` (bukan salah ketik, hanya ketidakcocokan kata pembuka).

### 3. Fakta yang tidak cocok / perlu diverifikasi terhadap laporan PDF
- **Data kuantitatif utama:** Seluruh angka ilmiah cocok dengan [UAS Project Bersama Asling_Astrowis-2.pdf](materials/UAS%20Project%20Bersama%20Asling_Astrowis-2.pdf) (tepat 50 halaman; >1/3 penduduk dunia di hal. 2; `8,05° LS` & `8,61° LS` di hal. 15 & 28; SQM `21,47 mag/arcsec²` & Bortle 4 di hal. 28; 5 kota di hal. 15 & 29; `+4,92%/tahun` & melampaui cahaya alami ~2035 di hal. 35; skor `2,87` layak bersyarat vs Ruteng `3,13` layak beserta sebaran 12 kriteria di hal. 38–39; tiga zona di hal. 40; paket 2 hari 1 malam `"Malam Langit Semeru"` di hal. 37).
- **Ketidaksesuaian / hal yang patut dicek pemilik:**
  1. **10 vs 11 anggota tim:** Kredit akhir ([4m09.0s.jpg](../out/neon/frame/4m09.0s.jpg)) memuat **10 nama** (persis sama dengan sampul PDF hal. 1). Namun, poster booth asli yang terlihat jelas di [2m06.0s.jpg](../out/neon/frame/2m06.0s.jpg), [2m09.0s.jpg](../out/neon/frame/2m09.0s.jpg), dan [2m50.0s.jpg](../out/neon/frame/2m50.0s.jpg) mencantumkan **11 nama** (ada `Carisa Asadel Axelle (18223017)`), dan kedua foto kelompok ([2m36.5s.jpg](../out/neon/frame/2m36.5s.jpg), [3m48.0s.jpg](../out/neon/frame/3m48.0s.jpg)) menampilkan **11 orang**. Perlu dipastikan apakah 10 nama memang sengaja mengikuti laporan akhir atau satu nama tertinggal.
  2. **Narasi poster `"dari peta cahaya sampai usulan kawasan"` (`2:09–2:12`):** Pada poster asli yang disorot ([2m06.0s.jpg](../out/neon/frame/2m06.0s.jpg), [2m12.0s.jpg](../out/neon/frame/2m12.0s.jpg)), bagian bawah poster berisi *Potensi & kelayakan astrowisata*, *Gambaran Kawasan Studi*, dan *POTENSI*, bukan bagian khusus *usulan kawasan / tiga zona*.
  3. **Rasi `"Skorpius"` (`1:37,5`) & tanggal `"4 Desember 2026"` (`2:36`):** Keduanya tidak tercantum eksplisit di PDF (PDF hanya menyebut tahun `2026` serta pusat galaksi & Awan Magellan Besar di hal. 37), namun tanggal sudah sesuai brief dan Skorpius akurat secara astronomis di sisi pusat Bima Sakti.

### 4. Teks yang terlalu cepat atau terlalu kecil
- **Terlalu cepat:**
  - `0:59,0–0:59,8`: `"Lumajang"` (~0,78 detik).
  - `1:26,6–1:27,9`: tiga label `"Polusi cahaya"`, `"Langit terbuka"`, `"Polusi udara"` (~1,28 detik).
  - `1:34,4–1:35,9`: `"Zona luar / kota di sekitarnya"` (~1,1 detik utuh di dalam frame).
  - `1:36,8–1:38,1`: `"Skorpius"` (~1,28 detik; masih terbaca karena satu kata, tetapi cukup singkat).
  - `3:11,1–3:11,9`: angka `"3"` (~0,78 detik dan separuhnya terpotong).
- **Terlalu kecil (untuk tampilan proyektor ruang kelas / 720p):**
  - `0:49,5–0:54,0` ([0m50.0s.jpg](../out/neon/frame/0m50.0s.jpg), [0m53.5s.jpg](../out/neon/frame/0m53.5s.jpg)): subjudul `"Bortle 4, masih gelap"` (`~34px` pada 1080p) di tengah bintang terang dan `"terang hampir di semua arah"` (`37px`) cukup kecil untuk barisan belakang.
  - `1:33,0–1:35,8` ([1m35.5s.jpg](../out/neon/frame/1m35.5s.jpg)): subjudul `"danau dan kemah"`, `"jalur pendakian"`, `"kota di sekitarnya"` (`~34px` pada 1080p) relatif tipis di atas relief peta.

### 5. Frame yang rusak
- **Tidak ditemukan frame rusak, kosong, hilang nomor, atau artefak ubin berulang** pada seluruh 15.058 frame `out/seq/00000.jpg`–`15057.jpg`. Seluruh 22 titik sambungan yang diminta juga bersih dari *flash frame* maupun strip gelap (termasuk transisi tersembunyi fajar → foto cetak di `1:44` dan sapuan catatan tempel → danau di `3:52,9`). Satu-satunya anomali antar-frame adalah shimmer ketajaman bintang pada `0:38,08–0:38,37` (Temuan #10).

---

## Nilai Akhir

**16 / 20** — Konsep, ritme penceritaan, dan bahasa visual 3D-nya sudah sangat matang dan nyaris setara karya profesional, tetapi masih terganjal enam cacat polesan yang langsung terlihat pada adegan-adegan penting (celah sudut plafon `"Juara 1"`, angka `"3"` terpotong, masker skyglow keras yang bocor ke jari, catatan 3D saling menembus, serta label `"Lumajang"` dan tiga kriteria langit yang terlalu cepat).

---

## Yang Tidak Bisa Diperiksa
1. Pemutaran video master 2560×1440 pada 60 fps secara real-time (yang tersedia sebagai video terenkode adalah `film-720p.mp4` 30 fps; rangkaian `out/seq/*.jpg` diperiksa sebagai gambar statis dan strip berurutan sehingga kelancaran gerak 60 fps penuh dan sinkronisasi audio-visual di bawah 1–2 frame tidak dapat diamati lewat pemutaran layar 60 Hz).
2. Kualitas kompresi akhir dan *banding* gradasi langit pada berkas master 2K (di luar `film-720p.mp4`) serta keterbacaan teks pada proyektor ruang kelas sesungguhnya.
3. Isi langsung tautan `ranu-kumbolo.vercel.app` (tidak mengakses layanan luar) dan konfirmasi keanggotaan `Carisa Asadel Axelle` antara poster booth (11 nama) dan laporan akhir/kredit (10 nama).
