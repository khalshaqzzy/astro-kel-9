<!-- Tinjauan versi 4:11 oleh Opus 5.6, 16/20. Frame dan detik merujuk ke versi 4:11, bukan versi 4:56 -->

# Tinjauan film "Malam Langit Semeru"

Film ini sudah kuat, tetapi ada lima cacat yang akan terlihat penonton. Empat di antaranya ada di bagian booth. Semua 22 sambungan bersih, kecuali catatan kecil di 2:37,8.

Parameter perbaikan saya ambil dari membaca kode dan belum diuji, karena saya tidak merender.

## 12 temuan, dari yang paling merusak

**1. 3:31,4–3:33,1 dan 3:50,3–3:51: catatan tempel saling tembus. WAJIB**
- **Bukti:** f12720 dan f13850. Sudut catatan di bawah menembus catatan di atasnya sebagai segitiga dan menutupi tulisan tangan. Yang tertutup antara lain "jadi pengen" di (1770, 830) dan "Keren web" di (2060, 700).
- **Alasan:** ini momen bukti antusiasme pengunjung, tetapi terbaca sebagai galat 3D. Adegannya diam cukup lama dan muncul dua kali.
- **Perbaikan:** di `notePose` (`gl/daysets.ts`), jarak antarlapis hanya 0,055, sedangkan sudut terangkat 0,4–1,4.
  - Turunkan `lift` ke 0,1–0,25 dan `k` ke 0,003–0,008 untuk catatan yang tertindih.
  - Sisakan lengkungan besar hanya pada catatan paling atas. Adegan 3:50 ikut beres karena memakai fungsi yang sama.

**2. 3:42,0–3:43,2: "Juara 1" terlalu cepat pergi, dan tepi foto bocor. WAJIB**
- **Bukti:** teks mulai di f13321, dan huruf J sudah terpotong di f13392, jadi utuh hanya sekitar 1,1 detik. Baji abu-abu pucat sekitar 110×26 px terlihat di pojok kiri atas pada f13339–13375.
- **Alasan:** ini klimaks film. Teksnya gelap, miring, dan lewat sebelum sempat dirasakan. Baji itu adalah warna latar di luar foto.
- **Perbaikan:** di `Atap` (`booth.tsx`):
  - Mundurkan awal gerak turun dari 0,86 ke sekitar 1,4 detik.
  - Geser "Booth" dan "favorit" dengan selisih yang sama. Ruangnya ada karena teks itu bertahan sampai 3:50.
  - Naikkan `cy` awal sekitar 25 px atau perbesar 2–3 persen untuk menutup baji.

**3. 2:35,0–2:37,7: latar foto bersama tampak dihapus kasar. WAJIB**
- **Bukti:** f9299, di kanan (2360–2560, 300–600) ada noda abu-abu dan kuning. Di kiri, kusen hitam meleleh di atas kepala. Di f9390, kusen putus kabur di (480, 470) dan (1860, 590).
- **Alasan:** ini gambar pertama bagian booth, dan paling terang sebelum latarnya digelapkan.
- **Perbaikan:** `public/booth/belakang.jpg` hanya diisi warna terdekat. Tambal kusen, blok kaca, dan dinding sampai sekitar 150 px di bawah garis kepala. Alternatif cepat: mulai langsung dengan latar gelap dan blur lebih besar.

**4. 3:09,3–3:11,9: hitungan "1, 2, 3" tidak mulus. WAJIB**
- **Bukti:** "3" utuh hanya pada f11481–11490 (sekitar 0,15 detik), lalu kepalanya terpotong tepi atas (f11505). "1" tegak di f11366, tetapi makin miring seperti huruf italic di f11384 dan f11396.
- **Alasan:** "tiga" adalah puncak permainan, tetapi angkanya paling sulit dibaca. Angka "1" terlihat melar, bukan menempel di dinding.
- **Perbaikan:** kecilkan "3" dari 440 ke sekitar 330 dan turunkan posisinya supaya garis bawahnya tetap. Untuk "1", buang komponen condong dari data lacak dan pakai geser, skala, dan putar saja.

**5. 0:21,5; 0:29,0; 0:31,0: huruf pertama judul termakan pohon. WAJIB**
- **Bukti:** kaki kiri "M" pada "Malam" (f1290), pangkal "L" pada "Layak" (f1740), dan lengkung bawah "S" pada "Sampai" (f1860) tertutup bukit kiri.
- **Alasan:** ini judul film. Teks di balik bukit memang disengaja, tetapi hilangnya sepotong huruf terbaca sebagai salah posisi.
- **Perbaikan:** naikkan `az` papan sekitar 1,5–2 derajat atau kecilkan `wide` sekitar 8 persen (`night.tsx` baris 98–99, dan papan judul). Di 1:41,5 (f6090), "u" pada "Semeru" juga menyentuh pohon kanan.

**6. 1:34,5–1:35,9 dan 0:56–1:00: tepi peta beresolusi rendah. SEBAIKNYA**
- **Bukti:** f5700, f5730, f3548. Di tengah, jalan dan punggungan tajam. Di kiri dan kanan, lampu kota menjadi gumpalan berpola kotak dan gunung tampak meleleh, dengan batas yang jelas.
- **Alasan:** dua mutu gambar dalam satu bingkai langsung terlihat di layar besar.
- **Perbaikan:** peta detail hanya 143 km. Di `Zones`, kurangi jarak kamera akhir dari 178–192 ke sekitar 135 dan radius cincin luar dari 48 ke sekitar 36. Bisa juga gelapkan lampu di luar area detail.

**7. 1:12; 1:43; 2:24; 3:54–4:00: kabut danau bertumpuk seperti pita. SEBAIKNYA**
- **Bukti:** f4320, f14064, f14160, f14400. Ada dua sampai tiga garis mendatar tegas di garis air.
- **Alasan:** adegan penutup yang tenang jadi tampak seperti lapisan gambar.
- **Perbaikan:** di `gl/lake.ts`, tepi bawah tiap lapis kabut masih setengah tebal karena `smoothstep(0.,.04,vV.y+.02)`. Ganti dengan `smoothstep(0.,.25,vV.y)`.

**8. 0:56–1:00: cakram Ranu Kumbolo tidak di titik temu garis cahaya. SEBAIKNYA**
- **Bukti:** f3528 dan f3580. Garis dari kota bertemu di (1290, 690), sedangkan cakram ada sekitar 60 px di bawahnya, di lereng Semeru.
- **Alasan:** narasi bilang danau "dikepung cahaya", tetapi garisnya mengenai tempat lain.
- **Perbaikan:** di `night.tsx` baris 187, tinggi jangkarnya 0,91, sedangkan garis berakhir di 4,7. Pakai `2.461 * EXAG`.

**9. 2:16,3–2:18 dan 2:25,4–2:25,8: blur tampak seperti salinan bertumpuk. SEBAIKNYA**
- **Bukti:** f8250 dan f8745. Bingkai kartu terlihat berlapis, dan "Langit Ranu Kumbolo" di ponsel terbaca ganda.
- **Alasan:** terlihat seperti getaran, bukan fokus lensa.
- **Perbaikan:** jumlah sampel bawaan di `day.tsx` adalah 12. Naikkan ke 32–48 khusus dua rentang ini.

**10. 2:09–2:14,6: gambar poster tidak mengikuti narasi. SEBAIKNYA**
- **Bukti:** narasi "sampai usulan kawasan", tetapi f7920 menunjukkan "Potensi &amp; kelayakan" dan "Gambaran Kawasan Studi". Lalu kamera naik lagi ke "Ancaman ALAN" (f8022). Label kecilnya pecah.
- **Alasan:** penonton mencari usulan yang tidak pernah terlihat.
- **Perbaikan:** berhenti di blok "2,87 Layak Bersyarat" dan "POTENSI" sampai pindah adegan. Kurangi perbesaran sekitar 20 persen.

**11. 1:17–1:28: cahaya titik skor bercincin. SEBAIKNYA**
- **Bukti:** f4740 dan f5190. Ada lingkaran konsentris dan garis halus, paling jelas di kolom kiri.
- **Alasan:** terbaca sebagai kompresi buruk dan bisa makin parah setelah diunggah.
- **Perbaikan:** tambahkan derau halus pada gradien di `point()` (`gl/score.ts`) atau kecilkan radius cahayanya.

**12. 3:24,5–3:26,1: cahaya skyglow mirip efek "outer glow". SELERA**
- **Bukti:** f12330 menunjukkan jingga pekat menempel di tepi atap. Di f12300, ujung jari tampak tembus sesaat.
- **Alasan:** efeknya lebih mirip neon daripada cahaya ufuk.
- **Perbaikan:** turunkan opasitas lapisan paling terang dari 0,75 ke sekitar 0,45.

## Salah ketik
Tidak ada yang saya temukan di teks layar maupun `film.srt`.

## Fakta yang tidak cocok
- **Jumlah anggota:** poster yang terbaca di 2:50,0 (f10200) memuat 11 nama, termasuk Carlen Asadel Axelle. Sampul laporan dan kredit akhir memuat 10, tanpa nama itu. Pemilik perlu memastikan ini memang disengaja.
- **Privasi:** NIM semua anggota terbaca di sampul laporan (2:01,5) dan poster (2:50).
- **Cocok dengan laporan PDF:**
  - lebih dari sepertiga penduduk dunia, +4,92% per tahun, dan sekitar 2035
  - Bortle 4, SQM 21,47, dan +63%
  - 2,87 dan 3,13, serta skor 12 kriteria
  - lima kota, tiga zona, paket dua hari satu malam, dan 50 halaman

## Teks yang sulit dibaca
- **"Dua hari satu malam", 1:39,6–1:39,9 (f5976–5988):** kecil dan putih di atas Bima Sakti yang terang.
- **"Zona luar / kota di sekitarnya", 1:34,8–1:35,9:** lengkap hanya sekitar 1 detik.
- **Ekor rasi Skorpius, 1:37,5–1:38,5:** hampir hilang di bagian terang Bima Sakti.
- **Label kecil poster, 2:09–2:14:** nama kota dan 12 kriteria.

## Frame rusak
- Semua 15.058 frame terbuka dan berukuran sama. Pemindaian pada ukuran 1/8 tidak menemukan frame hitam, kilatan satu frame, atau frame ganda.
- Pola ubin berulang hanya saya periksa tiap lima frame dengan cara sederhana, dan tidak ada temuan.
- Catatan kecil di 2:37,8 (f9468–9474): saat foto digeser cepat, bidang gelap kosong terlihat di kanan sekitar 0,1 detik.

## Nilai: 16/20
Dunia malam, peralihan cakram ke peta, dan catatan yang menjadi bintang sudah berkelas, tetapi momen terpenting di booth masih punya cacat teknis yang mudah terlihat.

## Yang tidak bisa saya periksa
- **Audio:** saya tidak bisa mendengar, jadi mutu suara, kecocokan musik, dan ketepatan efek belum dinilai. Hasil ukur file 720p: −15,0 LUFS, puncak −1,4 dBTP, dan satu jeda senyap di 0:19,8–0:20,5.
- **Gerak secara langsung:** saya menilai dari frame berurutan, bukan pemutaran 60 fps.
- **Kode QR:** pembaca otomatis gagal pada tiga frame yang saya coba. Itu belum berarti kodenya rusak, jadi uji dengan ponsel di sekitar 2:15,8.
- **Hasil encode akhir:** saya menilai frame sumber dan versi 720p, bukan file kirim.
