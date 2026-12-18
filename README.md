# photobooth_next — IHC Photobooth

Photobooth Indonesia Heart Center memiliki 80 frame dalam 5 layout, filter wajah, efek tangan 3D, dan studio video. Foto dan video pengunjung diproses di browser. Foto contoh di beranda adalah ilustrasi buatan AI, bukan dokumentasi staf atau pasien.

Dibuat oleh Hakim, [ngabdullahhakim.com](https://ngabdullahhakim.com).

## Menjalankan Next.js

Gunakan Node.js 22 atau 24. Jalankan `npm ci`, salin `.env.example` ke `.env.local`, lalu isi `ADMIN_INVITE_CODE` dengan kode acak dari `openssl rand -hex 32`. Jalankan `npm run dev` dan buka http://localhost:3000. Pengembangan lokal dapat memakai libSQL dengan `TURSO_DATABASE_URL=file:local.db`. Tabel dibuat otomatis pada koneksi pertama.

Untuk produksi, gunakan hosting Next.js dengan runtime Node.js dan HTTPS. Di Netlify, gunakan integrasi Git dengan konfigurasi `netlify.toml`. Atur variabel berikut di lingkungan server dan jangan simpan nilainya di Git.

- `TURSO_DATABASE_URL` memakai URL libsql:// dari Turso.
- `TURSO_AUTH_TOKEN` memerlukan izin baca dan tulis serta pembuatan tabel.
- `ADMIN_INVITE_CODE` mengizinkan pendaftaran admin selama kode aktif. Kosongkan setelah membuat akun untuk menutup pendaftaran.

Jalankan `npm test` dan `npm run build`. Gunakan `npm start` untuk memeriksa hasil build. Hosting statis dan server HTTP di direktori proyek tidak sesuai untuk aplikasi ini. Pengaturan dari localStorage dan Netlify Blobs versi lama perlu dimasukkan kembali.

## Dashboard dan QRIS manual

1. Buat akun di `/register` dengan email, kata sandi minimal 10 karakter, dan kode undangan. Masuk melalui `/login`. Sesi admin berlaku delapan jam.
2. Di `/dashboard` buka **QRIS**. Isi nama merchant dan unggah QRIS statis PNG atau JPEG maksimal 512 KB. Periksa tujuan dengan aplikasi pembayaran sebelum menekan **Simpan QRIS**. Gambar disimpan di Turso. Pesanan yang telah dibuat tetap menggunakan QRIS saat pesanan dibuat.
3. Semua frame awalnya gratis. Buka **Frame**, pilih desain, atur visibilitas galeri, urutan beranda, harga premium dan teks Instagram, YouTube atau website. Teks yang diisi dicetak kecil di bawah hasil foto dan live frame. Pilih **Fitur** untuk mengatur sakelar. Simpan perubahan dan muat ulang photobooth.
4. Pengunjung memilih hingga 20 frame premium di keranjang dan menekan **Lanjut bayar**, mengisi nama dan nomor telepon, lalu menekan **Buat pesanan QRIS**. Harga dalam rupiah diperiksa di server. Pindai atau unduh QRIS dan bayar sesuai nominal. Isi nomor referensi dari bukti transfer lalu klik **Saya sudah bayar**.
5. Di **Pesanan**, klik **Muat ulang**. Cocokkan referensi, nominal dan tujuan dengan transaksi masuk di aplikasi merchant. Pilih **Setujui** hanya setelah dana diterima. Pilih **Tolak** untuk transaksi yang tidak sesuai. Satu referensi hanya bisa disetujui sekali.
6. Pengunjung menekan **Cek pembayaran** di browser pemesan. Server membuka akses frame tersebut selama 24 jam sejak persetujuan melalui cookie perangkat. Jangan hapus cookie selama proses ini. Akses mengikuti browser sehingga pengguna berikutnya di kios bersama bisa memakai frame yang sudah dibuka. Gunakan profil terpisah untuk pembeli berbeda.

Server mengirim kode gambar template premium hanya ke sesi yang berhak. Template yang sudah diterima browser tetap dapat disalin. Hindari menerbitkan kode sumber privat jika template bersifat eksklusif. Data pemesan dan riwayat pembayaran disimpan sampai dihapus oleh pengelola database. Tetapkan masa retensi sesuai kebutuhan operasional. Foto dan video tetap lokal.

## Impor frame
Di **Dashboard → Impor**, gunakan [templat PNG](public/template.png) 1200 × 1500 piksel, maksimal 1 MiB. Sediakan satu jendela foto transparan penuh dengan koordinat x 84–1115 dan y 84–1193, dihitung mulai nol. Letakkan dekorasi di luar jendela. Sisakan setidaknya satu piksel terlihat. Setelah impor, pilih harga, aktifkan di galeri, lalu simpan. Layout otomatis Polaroid.

Tabel frames menyimpan katalog dan PNG impor beserta thumbnail. frame_designs menyimpan salinan definisi 80 desain bawaan. Untuk keamanan, hanya kode renderer bawaan aplikasi yang dijalankan. Konfigurasi harga dan sosial ada di config. Pesanan menyimpan ID frame dipisahkan koma dan total yang dihitung server. Frame gratis dapat dipakai tanpa mengisi data pribadi.

## Struktur proyek

- `app/` berisi halaman React Next.js App Router, dashboard, autentikasi, dan API.
- `components/ui/` berisi komponen shadcn/ui dengan Radix dan Tailwind CSS. Lisensi MIT ada di folder tersebut.
- `lib/` berisi akses Turso, konfigurasi, logika pembayaran dan sumber renderer. Tambahkan tema di `lib/frames.js` dengan ID unik dan siapkan contoh `public/previews/<id>.webp`.
- `public/js/` menjalankan kamera, Canvas, MediaPipe, Three.js dan ekspor di perangkat. Modul `/js/frames.js` disajikan secara dinamis oleh Next.js.

## Filter wajah

Di **Photobooth**, pilih **Filter wajah** sebelum memotret. Kacamata, Kacamata hati, IHC Glow, Tim IHC, dan Beautify mengikuti posisi wajah di kamera, termasuk saat foto dan live frame disimpan. Mode **Coba tanpa kamera** mencontohkan efek pada beruang. Untuk hasil terbaik, hadapkan wajah ke kamera dalam cahaya yang cukup.

Model MediaPipe Face Detection jarak dekat dimuat saat filter wajah diperlukan. Sumber berkas `public/vendor/mediapipe/face_detection_short_range.tflite` adalah `mediapipe/modules/face_detection/face_detection_short_range.tflite` di distribusi resmi PyPI `mediapipe==0.10.21` (SHA-256 model `bbff11cebd1eb27a1e004cae0b0e63ec8c551cbf34a4451148b4908b8db3eca8`). Lihat pemberitahuan metrik MediaPipe di `public/vendor/mediapipe/NOTICE`.

## Lisensi pihak ketiga
Three.js (MIT), MediaPipe Tasks Vision beserta model tangan, deteksi wajah, dan selfie segmenter (Apache-2.0), font dari Fontsource (OFL-1.1). Salinan lisensi ada di `public/vendor/`.
