# Flexible 3D Interactive Developer Portfolio (React Bits + Built-in Master CMS)

Website portofolio interaktif bergaya **React Bits & Three.js** yang dilengkapi **Halaman Rahasia Master / Admin Panel (`/admin`)** berproteksi PIN sehingga siapa pun yang menggunakan proyek ini bisa mengubah seluruh konten secara visual tanpa perlu mengedit kode.

## Cara Mengakses Halaman Master / Admin Panel (`/admin`)

1. Jalankan proyek:
   ```bash
   npm install
   npm run dev
   ```
2. Buka halaman utama di `http://localhost:5173`. *(Pengunjung biasa tidak melihat tombol edit sama sekali).*
3. Untuk masuk ke **Master Panel**, akses URL rahasia:
   - `http://localhost:5173/admin` *(atau `http://localhost:5173/#admin` di GitHub Pages)*
4. Masukkan PIN / Password awal:
   - **`admin123`** *(Segera ganti PIN Anda di tab **Keamanan & Reset**; PIN disimpan dalam bentuk hash SHA-256).*

## Apa Saja yang Bisa Diedit dari `/admin`?

1. **Home & Branding**: Judul tab browser, logo monogram, nama brand, teks preloader, heading sambutan, daftar role animasi mesin tik (*typewriter*), bio perkenalan, dan teks tombol CTA.
2. **3D Lanyard ID Card**: Upload foto profil (otomatis dikompresi), nama tercetak di tali strap hitam, badge atas (`FULLSTACK`), headline besar (`DEVELOPER`), pita nama lengkap, teks vertikal samping, kode ID, hingga desain sisi belakang kartu saat di-*flip*.
3. **About, Edu, Exp & Spotify**: Foto tengah ber-efek hover *Liquid Cyber Reveal*, paragraf bio (mendukung `**teks tebal**`), CRUD daftar *Education* & *Experience*, kartu statistik Bento, serta link playlist *Spotify* (cukup tempel URL playlist biasa, otomatis dikonversi menjadi *embed*).
4. **Portfolio Projects**: Tambah, ubah urutan, hapus, upload screenshot asli (atau gunakan mockup browser otomatis), warna glow, daftar *Technologies Used*, *Key Features*, link GitHub & Live Demo.
5. **Certificates & Achievements**: CRUD daftar sertifikat (mendukung upload gambar sertifikat asli) dan daftar penghargaan/badge.
6. **Tech Stack**: CRUD daftar teknologi dengan 18 ikon SVG bawaan maupun URL ikon kustom.
7. **Contact, Socials & Moderasi Komentar**: Ubah email penerima form, tambah/hapus link sosial media (*GitHub, LinkedIn, Instagram, TikTok, YouTube, Twitter/X, WhatsApp, Website, Email*), serta moderasi/hapus komentar buku tamu pengunjung.

## Penyimpanan Data Otomatis & Deployment

- **Saat `npm run dev` (Lokal)**: Menekan tombol **Simpan Perubahan** di `/admin` secara otomatis menulis langsung ke file [`public/portfolio-config.json`](./public/portfolio-config.json) melalui plugin Vite! Setelah selesai mengedit, Anda tinggal `git push` atau deploy ke Vercel/Netlify/GitHub Pages dan seluruh pengunjung akan langsung melihat data terbaru Anda.
- **Saat Sudah Online (Static Hosting)**: Anda tetap bisa mencoba perubahan di `/admin` dan menekan tombol **Export JSON** untuk mengunduh file `portfolio-config.json` terbaru kapan saja.
