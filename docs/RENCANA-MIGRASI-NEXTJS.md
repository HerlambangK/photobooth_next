# Rencana Migrasi ke Next.js dan Admin Panel

Dokumen perencanaan historis. Implementasi saat ini memakai Next.js, shadcn/ui, Turso dan QRIS manual. Lihat README untuk panduan terbaru.

## Tujuan

Memigrasikan Cekrek! Photobooth dari situs statis HTML/CSS/JavaScript menjadi aplikasi Next.js dengan TypeScript, menambahkan admin panel untuk pengelolaan brand dan frame, serta menyiapkan struktur yang bisa dikembangkan untuk fitur berikutnya.

Migrasi harus mempertahankan pengalaman utama yang sudah ada: mengambil beberapa foto, memilih foto, menghias hasil, memakai layout, menyimpan foto atau live frame, menggunakan efek kamera/gerakan tangan, dan membuat adegan Studio 3D.

## Kondisi Saat Ini

- Aplikasi berupa situs statis, tanpa backend dan tanpa proses build.
- `js/frames.js` berisi renderer Canvas 2D, lima layout foto, dan katalog tema yang digambar melalui fungsi JavaScript.
- `js/doodles.js` berisi ilustrasi Canvas yang digunakan sebagai dekorasi dan stiker.
- `js/app.js` mengatur navigasi, pilihan tema, sesi kamera, pemilihan foto, dekorasi, dan ekspor.
- `js/photo.js` menangani filter foto, unduhan, cetak, dan perekaman live frame.
- `js/hands.js` memakai MediaPipe untuk mendeteksi tangan dan gestur.
- `js/magic3d.js`, `js/bingkai.js`, dan `js/studio3d.js` memakai Three.js/WebGL untuk fitur 3D.
- Aset vendor, model, font, dan WASM tersedia lokal di `vendor/`.

## Teknologi yang Direncanakan

- Next.js App Router dan TypeScript untuk aplikasi web serta endpoint server.
- Tailwind CSS dan shadcn/ui untuk sistem styling dan komponen admin.
- PostgreSQL sebagai database relasional.
- Prisma sebagai ORM dan pengelola migrasi skema database.
- Penyimpanan object yang kompatibel dengan S3, misalnya Cloudflare R2 atau Amazon S3, untuk logo dan aset gambar.
- Solusi autentikasi yang mendukung akun admin dan pembatasan akses per brand. Pilihan implementasi diputuskan sebelum tahap autentikasi.
- Hosting Next.js yang mendukung server runtime dan environment variables. Pilihan provider diputuskan setelah kebutuhan biaya dan deployment diketahui.

## Prinsip Arsitektur

1. Migrasi dilakukan bertahap dan perilaku yang ada dijadikan acuan.
2. Kode yang memakai kamera, Canvas, MediaPipe, Three.js, `window`, atau API browser lain harus berjalan pada sisi client. Fitur tersebut tidak boleh dieksekusi saat server melakukan rendering.
3. Foto pengguna tetap diproses di browser dan tidak diunggah ke server secara default.
4. Frame baru dari admin disimpan sebagai data terstruktur, bukan fungsi JavaScript bebas yang dieksekusi dari database.
5. Frame lama yang memiliki ilustrasi atau teknik gambar khusus boleh memakai renderer legacy selama masa transisi.
6. File gambar dan font disimpan di object storage atau aset statis; database menyimpan metadata dan referensinya.
7. Admin API harus memeriksa autentikasi, peran, dan kepemilikan tenant di sisi server.

## Cakupan Fitur

### Aplikasi Photobooth

- Halaman utama dan navigasi.
- Pemilihan layout dan tema frame.
- Izin kamera, hitung mundur, pemotretan, dan pemilihan hasil.
- Filter, stiker, tulisan, tanggal, ekspor PNG/video, dan cetak.
- Efek tangan dan Studio 3D, dengan pemuatan modul client secara sesuai.

### Admin Panel

- Login dan halaman dashboard.
- Pengelolaan brand/tenant.
- Pengaturan white-label: nama aplikasi, logo, warna, font yang diizinkan, dan teks dasar.
- Pengelolaan frame: buat, lihat, ubah, duplikasi, arsipkan, pratinjau, dan terbitkan.
- Status draft dan published agar perubahan dapat diperiksa sebelum dipakai pengguna.
- Pembatasan akses berdasarkan peran dan tenant.

### Tidak Termasuk pada Tahap Awal

- Mengunggah atau menyimpan foto pengguna di server.
- Editor grafis bebas setara aplikasi desain profesional.
- Marketplace atau distribusi frame antar-tenant.
- Pembayaran, paket berlangganan, dan analitik pengguna.

## Rancangan Data Awal

- `User`: akun admin.
- `Tenant`: brand atau organisasi yang menggunakan aplikasi.
- `Membership`: hubungan user dengan tenant beserta perannya.
- `BrandSettings`: nama, logo, token warna, font, dan konfigurasi white-label.
- `Frame`: identitas, nama, kategori, konfigurasi desain, status, dan tenant pemilik atau status global.
- `FrameRevision`: snapshot perubahan desain untuk riwayat dan pemulihan.
- `Asset`: metadata aset di object storage, misalnya logo atau tekstur.

Semua record yang dimiliki tenant perlu memiliki relasi tenant yang konsisten. Aset menyimpan key/path object storage, bukan isi file biner di database.

## Strategi Format Frame

Saat ini frame digambar dengan fungsi JavaScript di `js/frames.js`. Fungsi tidak dapat disimpan dengan aman sebagai data biasa dalam database. Karena itu, admin memerlukan format desain deklaratif yang dapat divalidasi, misalnya JSON dengan pilihan:

- Warna solid, gradien, pola yang sudah disediakan, dan warna garis.
- Bentuk jendela foto dari daftar bentuk yang diizinkan.
- Dekorasi dari katalog doodle yang tersedia.
- Judul, tanggal, font yang diizinkan, ukuran relatif, dan posisi.
- Spasi/padding khusus yang dibatasi agar semua layout tetap dapat dirender.

Renderer akan membaca konfigurasi tersebut dan menggambar hasilnya menggunakan Canvas. Konfigurasi harus divalidasi berdasarkan schema dan batas nilai yang ditentukan. Jangan menerima kode JavaScript atau shader dari input admin.

Untuk memigrasikan katalog lama, lakukan inventaris tema dan klasifikasikan menjadi:

- Bisa dikonversi ke konfigurasi deklaratif.
- Perlu renderer khusus yang dipanggil berdasarkan ID tema.
- Tidak perlu dipertahankan atau perlu desain ulang, setelah dikonfirmasi.

## Tahapan Pengerjaan

### Tahap 1: Inventaris dan baseline

- Dokumentasikan fitur, alur pengguna, daftar tema, layout, dan browser yang didukung.
- Catat perilaku kamera, unduhan, rekaman, cetak, efek tangan, serta Studio 3D.
- Buat baseline visual dan fungsional untuk alur kritis sebelum migrasi.
- Sepakati batas white-label, peran admin, kebutuhan domain, dan fitur frame editor.

Hasil tahap: daftar kebutuhan dan kriteria penerimaan yang disetujui.

### Tahap 2: Fondasi Next.js

- Siapkan Next.js App Router dengan TypeScript.
- Konfigurasikan Tailwind CSS, shadcn/ui, format/lint, dan variabel environment.
- Buat layout publik dan kerangka route admin.
- Tetapkan batas modul untuk fitur publik, admin, database, dan renderer.

Hasil tahap: aplikasi dapat dijalankan dan dibangun, belum menggantikan fitur lama.

### Tahap 3: Migrasi Photobooth inti

- Pindahkan alur pemilihan layout, tema, kamera, pemotretan, dan pemilihan foto.
- Integrasikan renderer Canvas dengan tipe TypeScript secara bertahap.
- Pindahkan dekorasi, filter, unduhan PNG/video, serta cetak.
- Cocokkan hasil visual pada semua layout dengan baseline.

Hasil tahap: alur Photobooth utama bekerja di Next.js.

### Tahap 4: Migrasi fitur browser 3D

- Integrasikan MediaPipe serta model/WASM lokal.
- Muat komponen Three.js dan Studio hanya saat fitur terkait dibuka.
- Pastikan semua akses kamera dan WebGL hanya berjalan di client.
- Uji fallback saat kamera, WebGL, atau format rekaman tidak tersedia.

Hasil tahap: fitur sihir tangan dan Studio 3D tersedia atau memiliki pesan fallback yang jelas.

### Tahap 5: Database, login, dan hak akses

- Buat schema PostgreSQL dan migrasi Prisma.
- Implementasikan login dan peran minimal, misalnya owner dan editor.
- Terapkan pemeriksaan tenant di setiap operasi baca/tulis admin.
- Siapkan object storage, validasi jenis/ukuran file, dan URL akses aset.

Hasil tahap: admin terautentikasi dan data tiap tenant terisolasi.

### Tahap 6: White-label dan pengelolaan frame

- Buat formulir BrandSettings dengan pratinjau tampilan.
- Terapkan pengaturan brand pada aplikasi publik berdasarkan tenant/domain yang dipilih.
- Buat CRUD frame, kategori, duplikasi, draft/published, dan arsip.
- Implementasikan schema frame deklaratif, renderer, validasi, serta pratinjau kelima layout.
- Konversi tema lama yang sesuai dan pertahankan renderer khusus untuk tema yang belum dapat dikonversi.

Hasil tahap: admin dapat mengelola brand dan frame tanpa mengedit kode untuk perubahan yang didukung editor.

### Tahap 7: Verifikasi dan deployment

- Jalankan typecheck, lint, tes unit renderer/schema, dan tes alur admin.
- Uji kamera, render, unduhan, dan rekaman pada browser target.
- Uji akses lintas tenant agar data admin tidak bocor antar-brand.
- Konfigurasikan database production, object storage, environment variables, domain, dan backup.
- Deploy bertahap dan sediakan cara rollback.

Hasil tahap: rilis dapat dipantau, dipulihkan, dan memenuhi kriteria penerimaan.

## Pengujian dan Kriteria Penerimaan

- Build produksi dan typecheck berhasil.
- Alur foto utama bekerja pada perangkat/browser target, termasuk izin kamera dan mode demo bila tersedia.
- Semua layout tetap menampilkan foto serta frame dengan proporsi benar.
- PNG, live frame, dan cetak dapat diuji dengan output yang dapat dibuka.
- Frame baru dapat dibuat atau diedit dengan konfigurasi valid, dipratinjau di lima layout, lalu diterbitkan.
- Pengaturan white-label diterapkan pada tenant yang benar.
- User yang bukan anggota tenant tidak dapat membaca atau mengubah datanya.
- Tidak ada upload foto pengguna ke server tanpa fitur dan persetujuan eksplisit.
- Kegagalan kamera, WebGL, object storage, dan database menghasilkan penanganan error yang layak.

## Keputusan yang Perlu Dikonfirmasi

1. Apakah white-label berarti hanya mengganti logo/warna/nama, atau setiap brand juga memerlukan domain dan konten sendiri?
2. Apakah satu akun dapat mengelola beberapa brand? Peran admin apa saja yang dibutuhkan?
3. Apakah frame dibuat dengan editor visual drag-and-drop, atau cukup dengan formulir untuk warna, pola, teks, doodle, dan aset?
4. Apakah katalog frame saat ini harus seluruhnya dipertahankan dan dapat diedit, termasuk tema dengan gambar khusus?
5. Apakah aplikasi tetap harus mendukung pemakaian privat tanpa akun, selain pengalaman admin yang memerlukan login?
6. Apakah sudah ada preferensi layanan hosting, PostgreSQL, autentikasi, dan object storage?

## Catatan Asumsi

- “Database torso” pada permintaan awal ditafsirkan sebagai database tersendiri untuk data admin, brand, dan frame.
- Aplikasi publik akan tetap memproses foto di browser.
- White-label ditujukan untuk beberapa brand/tenant, tetapi cakupan domain dan isolasi tenant harus dikonfirmasi sebelum implementasi.
- Dokumen ini hanya rencana dan belum mengubah kode aplikasi, database, atau konfigurasi deployment.
