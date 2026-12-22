# Malam Langit Semeru

Video motion design untuk tugas Kelompok 9, proyek bersama AS3106 Astronomi dan Lingkungan × AS3107 Astrowisata, ITB,
Semester 1 2026/2027. Panjangnya 4 menit 56 detik, berbahasa Indonesia, 1920×1080, 60 fps.

![Catatan pengunjung naik di atas Ranu Kumbolo](film/poster.jpg)

Bagian pertama menjelaskan kajian Ranu Kumbolo secara ringkas. Bagian kedua menceritakan diskusi, persiapan, dan pameran
booth 4 Desember 2026, tempat kelompok ini meraih juara 1 booth favorit.

## Menonton

- **Pratinjau, 960×540, 60 fps, dengan suara:** `film/Pratinjau versi 4m56s (kasar).mp4`. Isinya sudah lengkap, tetapi dirender cepat
  sehingga blur dan bayangannya masih kasar.
- **Versi final 1080p60:** belum dirender. Langkahnya ada di bagian 0 [`MEMORY.md`](MEMORY.md); hasilnya masuk ke [`film/`](film) dan halaman
  [Releases](../../releases).
- **Subtitle:** `film/Malam Langit Semeru.srt`.

## Isi repo

| Folder | Isi |
|---|---|
| `film/` | pratinjau, subtitle, gambar poster |
| `video/` | proyek Remotion: kode adegan di `src/films/main`, alat di `tools`, naskah di `script`, aset di `public` |
| `video/docs/` | tinjauan, saran, dan prompt gambar |
| `materials/` | laporan kelompok |
| `.skills/cinetic/` | skill dan kit film yang dipakai (lisensi MIT) |
| `MEMORY.md` | catatan kerja lengkap untuk melanjutkan proyek |

Rekaman mentah di `documentations/` tidak ikut disimpan karena ukurannya melewati batas GitHub dan fotonya memuat data lokasi.

## Membuka proyek

```bash
cd video
npm ci
node scripts/sfx.mjs get mixkit-2384 mixkit-1530 mixkit-1433 mixkit-1133
npm run studio
```

Langkah render final, penggantian narasi, dan jebakan yang perlu dihindari ada di [`MEMORY.md`](MEMORY.md).

Sumber dan lisensi setiap aset ada di [`video/CREDITS.md`](video/CREDITS.md). Repo ini privat karena memuat wajah dan nama orang.
