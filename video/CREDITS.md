# Sumber dan lisensi

Daftar ini menyertai video dan tidak ditampilkan di dalam video. Kalau video diunggah ke tempat umum, sertakan
bagian "Wajib dicantumkan" di keterangannya.

## Wajib dicantumkan

- Peta jalan dan lampu kota: © kontributor OpenStreetMap, lisensi ODbL, lewat OpenFreeMap dan Overpass API.
- Katalog bintang HYG v3 (David Nash, astronexus.com), CC BY-SA.
- Peta Bima Sakti: NASA/Goddard Space Flight Center Scientific Visualization Studio, "Deep Star Maps 2020" (SVS 4851).
- Cahaya malam: NASA Black Marble (VIIRS) 2016, lewat NASA GIBS/Worldview.
- Elevasi: Terrain Tiles di AWS (Mapzen/Tilezen), antara lain dari SRTM milik NASA/USGS.

## Dibuat dengan model generatif

| Bagian | Model |
|---|---|
| Suara narator (teks dari `script/narration.json`) | Gemini 3.1 Flash TTS |
| Naskah narasi | gemini-4-neon, beberapa kalimat disesuaikan sedikit |
| Musik malam dan siang | Lyria 3 Pro, dipanjangkan per bar dengan `tools/extend.py` |
| Ruangan di belakang foto "4 Desember 2026" | digambar ulang dari foto asli kelompok supaya bisa diberi kedalaman |
| Enam foto permainan pada adegan meja 3D | Gemini, gambar baru; foto asli milik kelompok terlihat di rekaman booth |
| Papan voting tanpa catatan dan permukaan kayu pada adegan 3D | Gemini, dibersihkan dari foto papan asli |
| Tenda, dua pendaki, dan fotografer di tepi danau | Gemini; mereka bukan orang sungguhan |

Danau, hutan, langit, kota, peta, kertas, ponsel, dan meja dirender sendiri dengan three.js.

## Milik kelompok

Laporan 50 halaman, poster, kartu QR, situs `ranu-kumbolo.vercel.app`, foto dan video 4 Desember 2026, serta tulisan
tangan pengunjung di papan voting.

## Huruf

Bricolage Grotesque (Mathieu Triay), SIL Open Font License 1.1.

## Efek suara

- Paper quick slice (`mixkit-2384`), Mixkit Sound Effects Free License: https://mixkit.co/free-sound-effects/paper/
- RPG Audio: cloth4 (`kenney-rpg-cloth4`), Kenney, CC0: https://opengameart.org/content/50-rpg-sound-effects
- RPG Audio: cloth3 (`kenney-rpg-cloth3`), Kenney, CC0: https://opengameart.org/content/50-rpg-sound-effects
- RPG Audio: cloth1 (`kenney-rpg-cloth1`), Kenney, CC0: https://opengameart.org/content/50-rpg-sound-effects
- Paper slide (`mixkit-1530`), Mixkit Sound Effects Free License: https://mixkit.co/free-sound-effects/paper/
- RPG Audio: bookflip3 (`kenney-rpg-bookflip3`), Kenney, CC0: https://opengameart.org/content/50-rpg-sound-effects
- RPG Audio: bookflip2 (`kenney-rpg-bookflip2`), Kenney, CC0: https://opengameart.org/content/50-rpg-sound-effects
- RPG Audio: bookopen (`kenney-rpg-bookopen`), Kenney, CC0: https://opengameart.org/content/50-rpg-sound-effects
- Camera lens shutter (`mixkit-1433`), Mixkit Sound Effects Free License: https://mixkit.co/free-sound-effects/camera/
- Camera shutter click (`mixkit-1133`), Mixkit Sound Effects Free License: https://mixkit.co/free-sound-effects/camera/
- Interface Sounds: switch 001 (`kenney-interface-switch_001`), Kenney, CC0: https://opengameart.org/content/interface-sounds
- Interface Sounds: tick 001 (`kenney-interface-tick_001`), Kenney, CC0: https://opengameart.org/content/interface-sounds

Suara ruangan, sapaan, cerita di depan poster, hitungan, dan tepuk tangan berasal dari rekaman booth kelompok (`data/rekaman`).

## Perangkat

Remotion, three.js, FFmpeg, OpenCV, Apple Vision dan BiRefNet (MIT; memisahkan orang dari latar), dan kit cinetic.
