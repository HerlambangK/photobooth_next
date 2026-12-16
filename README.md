# Cekrek! Photobooth Imut

Photobooth di browser dengan 68 frame × 5 layout, animasi 3D yang dikendalikan tangan, dan Studio 3D untuk membuat video vertikal 9:16 bersuara. Situs statis: tanpa backend, tanpa unggahan.

Dibuat oleh Hakim, [ngabdullahhakim.com](https://ngabdullahhakim.com).

## Menjalankan
Isinya hanya HTML, CSS, dan JavaScript: tidak ada Python, Node, build, atau backend. Cara termudah adalah menerbitkannya (lihat bagian GitHub Pages di bawah).

Untuk mencoba di Mac, klik dua kali `mulai.command`; ia memakai server bawaan macOS. Di Windows atau Linux, pakai ekstensi Live Server di VS Code. Membuka `index.html` langsung tidak bisa, karena browser memblokir modul JavaScript dari `file://`.

## Struktur
| Berkas | Isi |
|---|---|
| `js/frames.js` | Mesin frame, layout, dan daftar tema |
| `js/doodles.js` | Doodle asli untuk hiasan dan stiker |
| `js/magic3d.js`, `js/shapes.js` | Panggung 3D: partikel, teman mochi, ujung jari |
| `js/bingkai.js` | Bingkai jari, tabung filter, jendela tempel, kerangka tangan |
| `js/hands.js` | Pelacak tangan dan pembaca gestur |
| `js/photo.js` | Filter, live frame, rekaman |
| `js/app.js` | Alur aplikasi |
| `js/studio.js`, `js/studio3d.js` | Layar dan adegan Studio 3D |
| `js/bola.js`, `js/balapan.js` | Fisika bola musik dan data balapan |
| `js/foto3d.js` | Pemisah orang dan latar, gaya clay/kartun/stiker |
| `js/musik.js` | Kotak musik WebAudio, lagu domain publik |
| `dev/katalog.html` | Lihat semua frame (`?layout=grid4`, `?doodles`) |
| `dev/uji.html`, `dev/uji3d.html` | Uji gestur dan lembar eksperimen 3D |

## Menerbitkan di GitHub Pages
Unggah isi folder ini ke repositori, lalu Settings → Pages → Deploy from a branch → `main` / root. Kamera butuh https, dan GitHub Pages sudah memakainya.

## Menambah frame
Tambahkan satu `T(id, nama, kategori, judul, {...})` di `THEMES`: `bg` latar, `win` bentuk jendela, `back`/`frame`/`over` hiasan, `foot` bagian bawah. Kelima layout dibuat otomatis; periksa hasilnya di katalog.

## Lisensi pihak ketiga
Three.js (MIT), MediaPipe Tasks Vision beserta model tangan dan selfie segmenter (Apache-2.0), font dari Fontsource (OFL-1.1). Salinan lisensi ada di `vendor/`.
# photobooth_v1
