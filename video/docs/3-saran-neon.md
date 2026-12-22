<!-- Saran dan kalimat narasi Gemini 4 Neon untuk tambahan. Setelah ini pemilik menolak rasi dan caption tempel -->

Requested model gemini-4-neon; the provider reported running gemini-4-neon-high.

## 1. Kritik dan Versi Final (A–D)

### A. Isi laporan (~16 detik tambahan)

**Yang lemah di rencana sementara**
- **A1 (papan skor):** Di akhir `s07` ([1m26.5s.jpg](../out/neon/frame/1m26.5s.jpg)), kamera sedang rapat di sisi kanan (tiga titik langit biru). Jika dua titik langsung pindah tanpa tarik mundur, penonton kehilangan momen lepas dari kolom 2. Selain itu, di [score.ts](../src/films/main/gl/score.ts), `X(3.09)` hanya berjarak 11 px dari garis biru `Ruteng 3,13`—jarum akan hampir bertabrakan. Perlu dicatat juga bahwa `Penginapan` tetap di skor 2; hanya `Pemandu` (2→4) dan `Fasilitas` (2→3) yang pindah.
- **A2 (tiga zona):** Di [1m35.5s.jpg](../out/neon/frame/1m35.5s.jpg), peta penuh cahaya kota di sisi kiri dan kanan. Memasukkan kalimat aturan penuh ke label peta akan menabrak cahaya Malang–Lumajang dan label pojok kiri bawah.
- **A3 (daya tarik) & cadangan:** Menaruh A3 di dekat A1–A2 membuat akhir Bagian 1 menumpuk 40+ detik paparan data beruntun. Tiga cadangan (satwa, kalender Tengger, kuota 200) sebaiknya tidak ditambah agar proyek tetap ringkas.

**Versi final yang disarankan**
- **A3 ditaruh lebih awal: tepat setelah `s02` (dan judul), sebelum `s03` (+7,0 dtk narasi `n2`, +1,0 dtk napas).**
  - *Gambar & gerak:* Lanjutan satu ambilan danau 3D yang sama. Kamera mendongak sedikit, busur halus tipis menandai tinggi pusat galaksi `69°`, lalu kembali tenang ke air sambil angin turun (`wind: 0,8 → 0,15`) agar pantulan langit tajam bak kaca, dan 2–3 meteor tipis melintas di langit timur.
  - *Sambungan:* Masuk langsung dari judul `Malam Langit Semeru` yang reda; keluar dengan kamera mundur melewati kepala dua pendaki ke `s03`—membuat pertanyaan *"apakah Ranu Kumbolo layak..."* terasa jauh lebih beralasan.
  - *Bunyi:* Musik malam lembut + desau angin yang mereda; narasi `n2`.
- **A1 setelah `s07` (+6,4 dtk narasi `n1`, +0,6 dtk napas).**
  - *Gambar & gerak:* Kamera mundur perlahan membingkai penuh skala 1–5; label langit meredup, menyisakan `Pemandu` dan `Fasilitas` menyala hangat (`#f0a456`). `Pemandu` melengkung naik ke baris 4 kolom 4, disusul `Fasilitas` (selisih 0,35 dtk) ke baris 6 kolom 3 dengan jejak komet tipis. Jarum hangat bergeser dari `2,87` (tinggalkan tanda redup tipis di posisi lama) ke `3,09`, angka bergulir `2,87 → 3,09`, label `layak bersyarat` berganti `layak` (`#a9cc6c`). Redupkan `Ruteng 3,13` ke opasitas 45% dan geser labelnya 18 px ke kanan agar kedua garis tidak menumpuk.
  - *Sambungan:* Masuk mulus dari akhir `s07`; keluar tetap potong pada gerak maju menuju peta tiga zona.
  - *Bunyi:* Narasi `n1` + nada denting sangat pelan saat jarum berhenti di `3,09`.
- **A2 di `s08 baru` (16,5 dtk total, +2,65 dtk dari sekarang; 11 dtk zona + 5,5 dtk pemandu & paket).**
  - *Gambar & gerak:* Zoom mundur bertahap (`dist: 42 → 74 → 188`), tiap zona ~3 dtk dengan sub-label maksimal 3–4 kata (narasi dan caption membawa kalimat lengkap): `Zona inti` / `tanpa lampu tetap, senter merah` (titik hangat di cekungan danau meredup jadi titik merah samar); `Zona penyangga` / `lampu tertutup, cahaya hangat` (titik cahaya Ranupani menyusut hangat); `Zona luar` / `tata lampu jalan kota` (uniform `shield` menarik mundur pendar kota). Geser judul `"Tiga zona / penataan cahaya"` naik ke `top: 700` agar bebas caption.
  - *Sambungan & bunyi:* Sama seperti sekarang (potong ke langit Skorpius → fajar → kertas).

---

### B. Rekaman booth asli (~18 detik tambahan bersih)

**Yang lemah di rencana sementara (hasil cek contact sheet)**
- **4493 (26–30):** Pada detik `30,0` ([4493.jpg](../out/neon/rekaman/4493.jpg)), kamera mendadak menunduk ke bawah poster dan memotong kepala pembicara. Selain itu, klip poster lama memakai pembicara dan sudut yang sama (`4493 16,6–21,6`), sehingga akan terjadi *jump cut* jika berdekatan.
- **4494 (44–56):** Terlalu panjang dan goyah; detik 44–48 hanya panggilan awal, detik 54 lengan abu-abu menutupi sisi kiri monitor, detik 56 kamera mengayun keluar, dan [MEMORY.md](MEMORY.md) mencatat audio sorakannya ada salah ucap.
- **4494 (84–98) & 4496 (36–56):** Total 34 detik, jauh melebihi anggaran. Di `4494 84–90` layar hampir diam; di `4496 36–40` lengan melintas di atas layar dan setelah `47,0` pembicara berpaling.
- **4497 (98–106):** Detik `98` masih mengarah ke meja; detik `106` memotong kepala pengunjung.
- **Gagasan mosaik mundur:** Dinding banyak kotak kecil terasa seperti templat korporat, memutus bahasa panel geser arsitektural di [booth.tsx](../src/films/main/booth.tsx), dan membuat wajah serta monitor terlalu kecil di ruangan putih.

**Versi final yang disarankan (pakai bahasa `Strip` 1–2 panel, tanpa mosaik)**
- **B1 — Suara asli "film 5 cm": `IMG_4493` detik `26,0–29,6` (3,6 dtk).** Dipasang tepat setelah `hai` (`4493 0–5,5`), sebelum `s15`. Potongan sudut dari sambutan lebar ke medium Hadi di poster terasa alami. Ganti klip `poster` di dalam `s15` dengan **`IMG_4495` detik `21,0–25,0`** (anggota berbaju batik menjelaskan SQM `21,47` di samping poster dan monitor—lebih banyak anggota tampil, nol *jump cut*). *Bunyi:* Suara asli Hadi (musik turun 8,5 dB).
- **B2 — Demo situs fajar→malam: `IMG_4494` detik `49,4–54,6` (5,2 dtk, tanpa suara asli, dorong digital halus 1,10× ke monitor).** Layar berubah jelas dari halaman terang → danau siang → langit berbintang, berhenti sebelum lengan masuk. *Sambungan:* Masuk lewat potong bersih setelah `pindai` (`s15`), keluar didorong `Strip` ke B3.
- **B3 — Skala Bortle & isi langit: `IMG_4494` detik `93,2–97,8` (4,6 dtk, skala Bortle gelap→terang) lalu `Strip` 2-panel mendorong masuk `IMG_4496` detik `42,0–46,2` (4,2 dtk, "Yang bisa dilihat di Ranu Kumbolo").** Total B2+B3 dengan tumpang-tindih transisi: **9,0 dtk**, dibingkai narasi **`n3`** (6,2 dtk) + 2,8 dtk napas visual.
- **B4a — Pengunjung berunding: `IMG_4497` detik `36,2–40,6` (4,4 dtk).** Disisipkan di tengah `s16` tepat pada kalimat *"mereka boleh berunding memilih dua"* (memadatkan animasi meja 3D 6 foto dari 5,8 dtk menjadi 3,5 dtk, jadi +0 dtk total). *Sambungan:* Potong dari 6 foto 3D → pengunjung menimbang 6 foto asli → `4497 47,7` hitungan *"Satu, dua, tiga!"*.
- **B4b — Tepuk tangan jawaban benar: `IMG_4497` detik `100,2–104,8` (4,6 dtk).** Setelah `sky` (*"Di ufuknya kena skyglow"*), 1,6 dtk tepuk tangan dan tawa asli dibiarkan bernapas, lalu narasi **`n4`** (4,0 dtk) masuk sambil tepuk tangan melandai −8 dB, keluar potong halus ke papan voting (`s18`). *Catatan bunyi:* Geser sedikit potongan tepuk tangan yang dipakai ulang di adegan `juara` agar tidak terdengar identik.

---

### C. Penutup (17 detik, musik saja)

**Yang lemah di rencana sementara**
- **Rasi buatan berbentuk punggung Semeru + 11 nama di langit:** Film ini menjaga akurasi langit asli (katalog HYG dan rasi Skorpius sungguhan). Menggambar rasi tiruan di atas Bima Sakti—lalu menempel 11 nama panjang di sekitarnya—akan tumpang-tindih dan sulit dibaca.
- **Lampu tenda sudah keluar layar:** Di [finalelake.ts](../src/films/main/gl/finalelake.ts), kamera sudah maju melewati tenda sebelum `s20` habis (`4:00`), jadi tenda tidak ada di layar saat penutup dimulai.
- **Pantulan judul terpotong:** Pada `alt: 15,6°` ([4m05.5s.jpg](../out/neon/frame/4m05.5s.jpg)), permukaan danau terlalu sempit untuk memantulkan judul.

**Versi final yang disarankan**
Tahan posisi kamera di belakang perkemahan hingga akhir `s20`, padamkan lampu tenda (`lamp: 1 → 0` di [lake.ts](../src/films/main/gl/lake.ts)) sebagai gema aturan Zona Inti, baru meluncur ke atas danau yang dibuat nyaris tanpa riak (`wind: 0,22`) dengan sudut lebih rendah (`alt: 7,2°`). Sebelas bintang catatan di busur atas langit menyala lembut tersambung garis tipis lengkung (bukan rasi tiruan), berdenyut serempak dengan naiknya 11 nama dalam 3 baris rapi di zona gelap bawah; setelah nama turun, barulah judul `Malam Langit Semeru` muncul di langit beserta pantulannya di air, ditemani `Kelompok 9` dan dua mata kuliah. Rincian detik demi detik di Bagian 4.

---

### D. Caption

**Yang lemah di rencana sementara**
- **Kata menyala ala karaoke:** Sorotan kata mencolok membuat film dokumenter tenang ini terasa seperti klip media sosial dan menarik mata menjauh dari langit.
- **Bayangan tipis saja tidak cukup di adegan terang:** Di kertas laporan putih ([2m01.5s.jpg](../out/neon/frame/2m01.5s.jpg)) dan ruangan pameran ([2m44.0s.jpg](../out/neon/frame/2m44.0s.jpg)), huruf putih tanpa *scrim* gradien akan pudar atau memaksa bayangan hitam tebal yang kotor.
- **Tabrakan konkret di sepertiga bawah:** Slider `Tahun` (`y = 918` di [day.tsx](../src/films/main/day.tsx)), `"Enam foto, pilih dua"` ([3m04.0s.jpg](../out/neon/frame/3m04.0s.jpg)), `"Tiga zona"` (`top: 830`), dan `"Pelatihan pemandu lokal"` (`top: 850`) bertabrakan langsung dengan caption jika tidak dinaikkan.

**Versi final:** Lihat spesifikasi lengkap di Bagian 3.

---

## 2. Urutan dan Durasi Film Baru (Total 4:56)

| Waktu | Durasi | Bagian & isi | Status |
|---|---:|---|---|
| 0:00–0:11 | 11 dtk | Pembuka: Bima Sakti di atas kota dicuci lampu (`s01`) | Tetap |
| 0:11–0:23 | 12 dtk | Ranu Kumbolo, judul & pantulan di air (`s02`) | Tetap |
| 0:23–0:31 | 8 dtk | **Daya tarik langit:** pusat galaksi 69°, danau tenang, hujan meteor (`n2`) | **Baru (A3)** |
| 0:31–0:41 | 10 dtk | Tenda, dua pendaki, dua pertanyaan (`s03`) | Tetap |
| 0:41–0:54 | 13 dtk | Cakram zenit, Kelompok 9, peta Jawa–Flores & Ruteng (`s04`) | Tetap |
| 0:54–1:09 | 15 dtk | Zenit gelap, cakrawala terang 5 kota, menyelam ke danau (`s05`) | Tetap |
| 1:09–1:22 | 13 dtk | Grafik 2012–2045 (+4,92%/tahun), titik silang 2035 (`s06`) | Tetap |
| 1:22–1:37 | 15 dtk | Papan skor 12 titik cahaya: 2,87 vs Ruteng 3,13 (`s07`) | Tetap |
| 1:37–1:44 | 7 dtk | **Proyeksi skor 3,09:** Pemandu (2→4), Fasilitas (2→3), jarum geser (`n1`) | **Baru (A1)** |
| 1:44–2:02 | 18 dtk | **Tiga zona konkret**, Skorpius & pemandu lokal, paket 2H1M → fajar (`s08 baru`) | **Diperluas (A2)** |
| 2:02–2:21 | 19 dtk | Laporan 50 halaman di alas potong, kurasi materi booth (`s09`, `s10`) | Tetap |
| 2:21–2:30 | 9 dtk | Foto booth & poster asli: peta cahaya sampai skor 2,87 (`s11 baru`) | **Diubah ujung** |
| 2:30–2:43 | 13 dtk | Kartu QR, masuk layar ponsel, geser tahun 2012–2045 (`s12`) | Tetap |
| 2:43–2:53 | 10 dtk | Enam foto permainan & papan voting kosong (`s13`) | Tetap |
| 2:53–3:03 | 10 dtk | 4 Desember 2026 (2,5D) & sambutan dinding `hai` (`s14`, 4493 0–5,5) | Tetap |
| 3:03–3:07 | 4 dtk | **Suara asli poster:** *"film 5 cm ... Ranu Kumbolo"* (4493 26,0–29,6) | **Baru (B1)** |
| 3:07–3:18 | 11 dtk | Suasana santai, poster–monitor (4495 21–25), layar, pindai QR (`s15`) | **Ganti 1 klip** |
| 3:18–3:27 | 9 dtk | **Demo situs di monitor:** fajar→malam (4494), Bortle (4494), objek (4496) (`n3`) | **Baru (B2+B3)** |
| 3:27–3:42 | 15 dtk | Permainan 6 foto, **pengunjung berunding (4497 36,2–40,6)**, *"1 2 3"* (`s16`, `tiga`) | **Sisip (B4a)** |
| 3:42–3:56 | 14 dtk | Tanya alasan, foto cetak, *"Di ufuknya kena skyglow"* (`s17`, `sky`) | Tetap |
| 3:56–4:02 | 6 dtk | **Tepuk tangan & tawa asli (4497 100,2–104,8)** + penutup game (`n4`) | **Baru (B4b)** |
| 4:02–4:15 | 13 dtk | Papan voting penuh 64 catatan & makro tulisan tangan (`s18`) | Tetap |
| 4:15–4:27 | 12 dtk | Tim melambai, Juara 1 di plafon, `"Booth favorit"` + pose tim (`s19`) | Tetap |
| 4:27–4:39 | 12 dtk | Meja terbuka ke danau senja, catatan naik menjadi bintang (`s20`) | Tetap |
| 4:39–4:56 | 17 dtk | **Penutup (musik saja):** tenda padam, 11 bintang & nama, judul + pantulan | **Baru (C)** |

---

## 3. Spesifikasi Desain Caption (1920×1080)

- **Huruf, ukuran, bobot:** Bricolage Grotesque Variable (`fontStretch: 88%`), ukuran **38 px**, `lineHeight: 1,28`, `letterSpacing: -0,008em`. Bobot **470** untuk narator; **430** untuk suara asli booth.
- **Posisi & lebar baris:** Tengah bawah, jangkar bawah di **`bottom: 54 px`** (aman dari *title-safe* 5%), maks **2 baris**, lebar wadah maks **`1120 px`** (sekitar 42–48 karakter per baris). Baris bawah dijaga tetap rata di garis yang sama saat 1 baris agar mata tidak naik-turun.
- **Warna pada adegan gelap vs terang (tanpa kotak):**
  - *Narator:* Putih lembut **`#f2f6f4`** di semua adegan (konsisten, tidak berubah menjadi teks hitam di adegan terang).
  - *Keterbacaan tanpa kotak:* Gunakan **scrim gradien bawah ultra-halus** (`height: 210 px`, menempel bawah layar): di adegan malam `rgba(4,11,16, 0,24) → 0`; di adegan terang/booth/kertas `rgba(6,16,22, 0,46) → rgba(6,16,22, 0,18) 52% → 0` (transisi mulus 0,4 dtk antar adegan). Padukan dua lapis bayangan teks lembut: `0 1px 3px rgba(4,11,16,0.70), 0 4px 18px rgba(4,11,16,0.45)`.
- **Cara muncul, sinkronisasi kata, dan hilang:**
  - Tiap frasa masuk utuh dengan pudar + geser mikro (`opacity 0 → 1`, `translateY(6px → 0)` selama `160 ms`, `outX`), keluar `opacity 1 → 0` selama `140 ms`.
  - Sinkronisasi suara narator memakai **luminansi baca progresif**: kata yang belum diucapkan tampil di `opacity: 0,68`, lalu naik halus ke `1,00` selama `120 ms` tepat pada cap waktu kata di `vo.json` dan tetap `1,00` hingga frasa selesai. Tidak ada loncatan ukuran atau warna menyala.
- **Pembeda suara asli booth:** Warna krem hangat **`#f5e8a6`** (senada warna catatan tempel `INK.note`), bobot `430`, diapit tanda petik tipografis **`“…”`**, muncul per frasa utuh (tanpa sapuan per kata). Jangan pakai *italic* karena Bricolage Grotesque tidak punya *italic* asli (*oblique* sintetis terlihat kasar).
- **Pengecualian & penyesuaian elemen lain:**
  - **Tanpa caption:** `hai` (`Selamat datang di booth 8, kelompok 9`), `tiga` (`1 2 3`), `sky` (`Di ufuknya kena skyglow`), dan seluruh 17 detik penutup. Klip B1 (`film 5 cm`) **tetap diberi caption suara asli** karena tidak ada teks di dinding.
  - **Geser elemen sepertiga bawah:** Slider `Tahun` ([day.tsx](../src/films/main/day.tsx)) naik dari `y = 918` ke `y = 810`; `"Enam foto, pilih dua"` pindah ke sisi atas meja di atas 6 foto; `"Tiga zona"` naik ke `top: 700`; `"Pelatihan pemandu lokal"` naik ke `top: 740`; papan skor naik `+2°` di `alt`.
- **Aturan pemotongan baris:** Potong mengikuti jeda frasa/tanda baca (bukan batas karakter kaku); hindari kata sendirian (*orphan*) di baris kedua; jangan memisahkan preposisi/konjungsi (`di`, `ke`, `yang`, `dan`, `dari`) atau angka dari satuannya (`3,09`, `69 derajat`, `5 persen`, `2035`).
- **Yang harus dihindari:** Kotak/pil buram, *outline* hitam keras, warna kuning karaoke menyolok, *scale bounce* per kata, teks rata kiri, dan memunculkan 3 baris.

---

## 4. Penutup Detik demi Detik (4:39–4:56, 17 detik, musik saja)

*Prasyarat sebelum `0,0 dtk`: selama `s20`, kamera tetap di belakang perkemahan (`CAMP_CAM`) agar dua tenda menyala dan para pendaki masih terlihat saat seluruh 46 catatan selesai menjadi bintang.*

- **0,0–2,5 dtk (4:39–4:41,5) — Lampu tenda padam:** Tepat saat kata *"menjaganya"* usai, kedua lampu tenda meredup halus sampai padam (`lamp: 1 → 0`, selisih 0,35 dtk antar tenda). Sorot kuning di rumput lenyap; `glow` langit turun `0,26 → 0,14`, Bima Sakti menguat (`mw: 1,08 → 1,24`), dan bintang mencapai titik paling tajam.
- **2,5–4,0 dtk (4:41,5–4:43,0) — Meluncur ke atas air:** Kamera meluncur pelan maju meninggalkan tepi rumput ke atas danau; `alt` turun perlahan `13,5° → 7,2°` dan `wind` melandai `0,8 → 0,22` sehingga permukaan air berubah menjadi cermin gelap Bima Sakti.
- **4,0–8,5 dtk (4:43,0–4:47,5) — 11 bintang & 11 nama:** Di busur tenang langit atas (tidak menabrak inti Bima Sakti), 11 bintang catatan menyala berurutan dari kiri ke kanan (jeda 0,34 dtk) sambil disambungkan garis lengkung sangat tipis (`1,2 px`, `#e7f0ec`, opasitas `0,26`). Bersamaan dengan denyut tiap bintang, 11 nama anggota naik dari garis dasarnya di zona tenang bawah (`top: 790`, 34 px, bobot 450, `#e7f0ec`) dalam 3 baris seimbang (4 + 4 + 3):
  - Baris 1: `Putu Agustya Dharma` · `Mohamad Dimas Raditya` · `Novri Yani Safitri` · `Syifa Alya Putri` *(tanpa titik tengah—pisah dengan `gap: 48 px`)*
  - Baris 2: `Deswita Amanda Putri` · `Nurul Na’im Natifah` · `Marsya Gadi Priyatna` · `Rajendra Aryasuta`
  - Baris 3: `Irene Wardhani Ichsan` · `M Khalfani Shaquille Indrajaya` · `Carlen Asadel Axelle`
- **8,5–10,8 dtk (4:47,5–4:49,8) — Tahan baca & reda:** Seluruh 11 nama dan busur garis bertahan diam 2,3 dtk agar terbaca nyaman, lalu garis meredup dan 11 nama turun halus ke balik garis dasarnya selama 0,9 dtk; 11 bintangnya tetap bernapas di langit.
- **10,8–15,4 dtk (4:49,8–4:54,4) — Judul, pantulan, kelompok, mata kuliah:** `Malam Langit Semeru` muncul per huruf di langit 3D (`alt: 15,8°`) sehingga pantulannya terbaca utuh dan beriak tipis di danau di bawahnya. Di detik `11,8`, di pita gelap bawah di bawah pantulan air (`top: 842`), muncul berjenjang tanpa garis pemisah atau titik tengah:
  - `Kelompok 9` (40 px, bobot 500, `#e7f0ec`)
  - `AS3106 Astronomi dan Lingkungan` (26 px, bobot 440, `#e7f0ec`, opasitas 76%)
  - `AS3107 Astrowisata` (26 px, bobot 440, `#e7f0ec`, opasitas 76%)
- **15,4–17,0 dtk (4:54,4–4:56,0) — Penutupan:** Kamera hampir berhenti, akor terakhir musik malam mengurai alami, gambar dan teks memudar halus 1,2 dtk ke malam pekat `#040b10` (bukan hitam mati `#000`).

---

## 5. Tiga Risiko Terbesar dan Cara Menghindarinya

1. **Tambahan rekaman booth terasa kasar dibanding animasi 3D yang rapi.** Kamera genggam ruangan putih mudah jomplang jika potongan terlalu panjang atau berisi goyangan/lengan melintas (`4494 44–56`, `4493 30,0`). *Cara menghindari:* Potong ketat hanya di jendela stabil yang disebut di Bagian 1B, stabilkan ringan, samakan profil warna ruangan dengan klip `booth.tsx` yang ada, dan pakai transisi `Strip` yang konsisten—bukan mosaik kotak-kotak.
2. **Caption merusak komposisi dan mengubah nuansa film menjadi klip pendek medsos.** Sorotan kata karaoke dan tabrakan dengan teks bawah layar langsung menurunkan kesan sinematik. *Cara menghindari:* Gunakan luminansi baca progresif (`0,68 → 1,00`), tanpa kotak/pil, *scrim* gradien adaptif, dan naikkan seluruh elemen sepertiga bawah (`Tahun`, `Enam foto`, `Tiga zona`, `Pelatihan pemandu`).
3. **Penutup terasa penuh sesak dan artifisial.** Rasi tiruan berbentuk gunung plus 11 nama melayang di atas Bima Sakti akan menumpuk dan merusak penutup yang mestinya hening. *Cara menghindari:* Pisahkan waktu tampil—11 nama selesai dan turun lebih dulu sebelum judul + pantulan + 2 mata kuliah masuk—dan jaga garis penghubung bintang setipis dan setenang mungkin.

---

## Khusus Penulis Narasi (Neon): Kalimat Narasi Baru

*Kecepatan baca Achird di `vo.json` berkisar 1,9–2,2 kata/detik (sedikit lebih pelan saat menyebut angka). Semua angka sudah dicocokkan ke [laporan.txt](../out/neon/laporan.txt).*

### `n1` — setelah `s07` (target 6–7 detik)
- **Pilihan A (Disarankan)** (~6,5 dtk, 14 kata):
  > “Padahal, dengan pemandu terlatih dan fasilitas sederhana saja, nilainya naik menjadi 3,09, atau layak.”
  *(TTS: “…naik menjadi tiga koma nol sembilan, atau layak.”)*
- **Pilihan B** (~6,7 dtk, 14 kata):
  > “Kalau pemandunya dilatih dan fasilitas sederhananya dilengkapi, nilainya sudah bisa naik ke 3,09, kategori layak.”

### `s08 baru` — tiga zona konkret + pemandu + paket 2H1M (maksimum 17 detik)
- **Pilihan A (Disarankan)** (~16,2 dtk, 33 kata):
  > “Kami usulkan tiga zona: inti tanpa lampu permanen, cukup senter merah; penyangga berlampu tertutup dan hangat; luar menata lampu jalan. Juga pelatihan pemandu lokal dan paket dua hari satu malam, Malam Langit Semeru.”
- **Pilihan B** (~16,3 dtk, 33 kata):
  > “Kami mengusulkan tiga zona: inti cukup senter merah, penyangga berlampu tertutup dan hangat, dan luar mengajak kota menata lampu jalan. Diiringi pelatihan pemandu lokal dan paket dua hari satu malam, Malam Langit Semeru.”

### `n2` — yang bisa dilihat dari sana (target 6–8 detik)
*Letak yang disarankan:* **Tepat setelah `s02` (usai judul `Malam Langit Semeru` mereda) dan sebelum `s03`**, masih dalam satu ambilan danau 3D.
- **Pilihan A (Disarankan)** (~7,2 dtk, 16 kata):
  > “Pusat galaksinya naik hingga 69 derajat, memantul di danau yang tenang, ditemani hujan meteor saat kemarau.”
  *(TTS: “…naik hingga enam puluh sembilan derajat…”)*
- **Pilihan B** (~7,1 dtk, 16 kata):
  > “Dari sana, pusat galaksi terangkat 69 derajat, langit memantul di danau, dan kemarau menghadirkan hujan meteor.”

### `s11 baru` — poster: peta cahaya sampai skor kelayakan (~8,4 detik)
- **Pilihan A (Disarankan)** (~8,4 dtk, 18 kata):
  > “Intinya kami rangkum dalam satu poster berdiri, supaya pengunjung bisa melihat alurnya, dari peta cahaya sampai skor kelayakannya.”
- **Pilihan B** (~8,5 dtk, 18 kata):
  > “Intinya kami rangkum dalam satu poster berdiri, supaya pengunjung bisa mengikuti alurnya, dari peta cahaya sampai skor 2,87.”
  *(TTS: “…sampai skor dua koma delapan tujuh.”)*

### `n3` — pengantar demo situs di layar booth (target 5–7 detik)
- **Pilihan A (Disarankan)** (~6,3 dtk, 15 kata):
  > “Di layar booth, kami tunjukkan langsung langit siang ke malam, skala Bortle, dan objek langitnya.”
  *(TTS: “…skala Bortel, dan objek langitnya.” — uji pelafalan “Bortle” vs “Bortel” di take.)*
- **Pilihan B** (~6,0 dtk, 14 kata):
  > “Di depan monitor, pengunjung juga melihat langsung simulasi malam, skala Bortle, dan objek langitnya.”

### `n4` — setelah pengunjung menjawab benar dan semua bertepuk tangan (target 3–5 detik)
- **Pilihan A (Disarankan)** (~4,2 dtk, 10 kata):
  > “Setiap kali jawabannya tepat, obrolan kecil itu terasa benar-benar sampai.”
- **Pilihan B** (~4,0 dtk, 10 kata):
  > “Dari reaksi sederhana seperti itu, kami tahu pesannya ikut terbawa.”
