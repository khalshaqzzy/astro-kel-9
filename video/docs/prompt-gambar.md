# Prompt gambar (Gemini lewat Vertex, `tools/img.py`, model `gemini-nano-banana-3`)

Semua hasilnya sudah tersimpan di `data/gen/`. Berkas ini hanya untuk membuat ulang atau membuat varian.
Jalankan satu per satu, karena permintaan paralel sering ditolak (429).

`python3 tools/img.py KELUARAN.png ASPEK UKURAN "prompt" [gambar masukan]`

## Enam foto permainan dan benda meja (3:2, 2K)

Awalan untuk p1 sampai p6: *A real amateur DSLR night photograph printed for a small stargazing game, natural noise, no text, no watermark, no people, full frame without any border.*

| Berkas | Lanjutan prompt |
|---|---|
| `p1.png` | Dense city seen from a hill at night, thousands of orange sodium street lights filling the lower half, the whole sky glowing deep orange-red from light pollution, no stars at all. |
| `p2.png` | The bright violet-white core of the Milky Way rising above the black silhouette of a gentle bare hill ridge, very dark sky, many stars, no artificial light. |
| `p3.png` | A quiet village at night, two small houses with red-tiled roofs lit by an orange lamp and a bare tree at the left, teal sky with a strong pale skyglow band near the horizon and only a few stars higher up. |
| `p4.png` | Houses on a hillside at night with warm yellow windows and a bright street lamp at the lower left, a dark grey-blue sky above with a good number of stars and a faint patch of Milky Way, skyglow near the roofs. (`p4b.jpg` adalah versi yang dipakai) |
| `p5.png` | A mountain lake at night, a wide blue Milky Way arch above it and its reflection in still water, a thin orange glow line of a distant town on the horizon. |
| `p6.png` | Roofs and power lines of a suburb under a low overcast night sky that glows dark red-brown from city lights, no stars. |
| `wood.png` (1:1) | Seamless tileable top-down texture photograph of a light maple laminate school desk surface, very subtle straight horizontal wood grain, even diffuse light, no shadow, no edge, no objects, colour close to #d9b98c. |
| `board.png` | Masukan: `IMG_4503`, diputar 90 derajat, setengah ukuran. Edit this photo: remove every yellow sticky note, so the plain royal-blue cardboard board is completely empty below its hand-drawn header. Keep the hand-lettered header exactly as it is (gold outlined 'AYO VOTING!', white 'BOOTH 8', white '#1 VOTE' doodles, white 'RANU KUMBOLO' in one line below, and the gold box 'YES \| YES' at the right) with the same paint-marker strokes and doodles. Show the board perfectly straight-on, flat, filling the entire frame edge to edge, even soft daylight, no table, no cable, no shadows. The blue cardboard has a very fine paper grain. The header occupies the top 30 percent, the lower 70 percent is empty blue cardboard. |

## Perkemahan (`data/gen/camp/`, 1K)

Akhiran untuk semuanya: *Isolated cut-out on a completely flat, uniform pure green #00FF00 studio background. No ground, no grass, no shadow, no text, no logo. The whole subject is inside the frame with a clear margin.*

| Berkas | Prompt |
|---|---|
| `tentA.png` (4:3) | Photograph at night of one modern two-person dome trekking tent, warm orange fabric glowing evenly from a lantern inside, brighter low in the middle and darker towards the poles and the top, visible seams, poles and a closed zip door, seen from behind at a three-quarter angle, eye level. |
| `tentB.png` (4:3) | Photograph at night of one low geodesic dome trekking tent, pale yellow-olive rainfly glowing softly from a small lamp inside, darker poles and seams, guy lines not visible, seen from the side, eye level. |
| `duduk.png` (4:3) | Photograph of two young adult hikers sitting close together on the ground, seen directly from behind, wearing warm jackets and knitted beanies, both looking up at the sky, the one on the right raising an arm and pointing upward. Soft even light, muted dark clothing colours, faces not visible. |
| `foto.png` (3:4) | Photograph of one adult hiker standing next to a camera on a tripod that points up at the sky, seen directly from behind, wearing a warm jacket, long trousers and a beanie, looking up. Soft even light, muted dark clothing colours, face not visible. |

Setelah itu: `tools/daytex.py` (meja) dan `tools/camp.py` (perkemahan) memotong dan menyimpan hasilnya ke `public/`.
