# photobooth_next — IHC Photobooth

Photobooth Indonesia Heart Center memiliki 80 frame dalam 5 layout, filter wajah, efek tangan 3D, dan studio video. Foto dan video pengunjung diproses di browser. Foto contoh di beranda adalah ilustrasi buatan AI, bukan dokumentasi staf atau pasien.

Dibuat oleh Hakim, [ngabdullahhakim.com](https://ngabdullahhakim.com).

## Menjalankan
Jalankan server HTTP statis di folder proyek, misalnya `python3 -m http.server 3000 --bind 127.0.0.1`. Buka `http://localhost:3000/`. Gunakan HTTPS bila mengakses dari perangkat lain.

Untuk mencoba di Mac, klik dua kali `mulai.command`; ia memakai server bawaan macOS. Di Windows atau Linux, pakai ekstensi Live Server di VS Code. Membuka `index.html` langsung tidak bisa, karena browser memblokir modul JavaScript dari `file://`.

## Dashboard

Buka **Dashboard** dari bagian bawah beranda atau buka `dashboard.html`. Ubah sakelar fitur, pilih **Hanya IHC** untuk mengaktifkan 12 frame IHC saja, atau cari frame berdasarkan nama, kategori, dan status. Bintang memilih frame untuk beranda sekaligus mengaktifkannya di galeri. Panah mengubah urutannya. Beranda menampilkan tiga frame per halaman. Jika semua sorotan dinonaktifkan, frame aktif pertama akan menggantikannya.

Klik **Simpan perubahan**, lalu muat ulang photobooth. Pengaturan berlaku untuk sesi baru. Perubahan tidak memutus sesi pemotretan yang sedang berjalan.

- **Mode perangkat** berlaku secara bawaan di server statis, termasuk GitHub Pages, unggahan folder `dist`, dan Netlify tanpa kunci admin. Pengaturan disimpan di localStorage per browser dan alamat situs. Siapa pun yang menggunakan browser itu dapat mengubahnya.
- **Mode situs** memerlukan deployment Git di Netlify dengan Netlify Functions dan Netlify Blobs. Gunakan `netlify.toml` dari repo ini. Di pengaturan Netlify, buat variabel rahasia `IHC_ADMIN_KEY` berupa nilai acak yang panjang dan unik, tersedia untuk Functions, lalu deploy ulang. Jangan taruh nilainya di repo atau JavaScript frontend. Masukkan kunci di dashboard saat menyimpan. Hanya ID frame, urutan sorotan, dan status fitur yang dikirim ke server bersama kunci otorisasi. Dashboard tetap bisa dilihat publik. Hanya admin dengan kunci yang bisa menyimpan pengaturan situs. Pengaturan mode perangkat tidak otomatis dipindah ke mode situs.

## Filter wajah

Di **Photobooth**, pilih **Filter wajah** sebelum memotret. Kacamata, Kacamata hati, IHC Glow, Tim IHC, dan Beautify mengikuti posisi wajah di kamera, termasuk saat foto dan live frame disimpan. Mode **Coba tanpa kamera** mencontohkan efek pada beruang. Untuk hasil terbaik, hadapkan wajah ke kamera dalam cahaya yang cukup.

Model MediaPipe Face Detection jarak dekat dimuat saat filter wajah diperlukan. Sumber berkas `vendor/mediapipe/face_detection_short_range.tflite` adalah `mediapipe/modules/face_detection/face_detection_short_range.tflite` di distribusi resmi PyPI `mediapipe==0.10.21` (SHA-256 model `bbff11cebd1eb27a1e004cae0b0e63ec8c551cbf34a4451148b4908b8db3eca8`). Lihat pemberitahuan metrik MediaPipe di `vendor/mediapipe/NOTICE`.

## Pengujian

Dengan Node.js 22 atau lebih baru, jalankan `npm ci` dan `npm test` untuk memeriksa koordinat filter, validasi konfigurasi, otorisasi, dan penyimpanan di emulator Netlify Blobs. Untuk pemeriksaan interaktif, buka `dev/uji.html` dari server statis lokal.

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
Three.js (MIT), MediaPipe Tasks Vision beserta model tangan, deteksi wajah, dan selfie segmenter (Apache-2.0), font dari Fontsource (OFL-1.1). Salinan lisensi ada di `vendor/`.
