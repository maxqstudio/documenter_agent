---
name: doc-research
description: Riset kisah nyata, profil tokoh, sejarah, human interest, dan berita evergreen untuk dokumenter Facebook. Gunakan saat mencari ide episode, memverifikasi 5W1H, memisahkan tanggal kejadian vs terbit, dan mengaudit kesiapan footage sebelum menulis naskah.
---

# Riset & Audit Bahan Dokumenter (`doc-research`)

Gunakan skill ini untuk memastikan cerita yang dipilih **layak fakta** dan **layak visual** sebelum waktu dihabiskan untuk menulis naskah atau merender.

## Input

- Topik, tokoh, peristiwa sejarah, atau tautan awal dari pengguna
- Profil kanal dari `node engine/doc_agent.mjs project` (niche & audiens)

## Langkah Kerja

1. **Saring Kesesuaian Editorial & Anti-Duplikasi**:
   - **Wajib periksa indeks proyek terlebih dahulu** (`project/index.csv` atau `node engine/doc_agent.mjs episode list`) agar tidak mengusulkan atau menggarap topik yang sudah pernah diproduksi.
   - Fokus pada kisah nyata, profil tokoh, sejarah, human interest, budaya, atau berita *evergreen* (masih relevan berbulan-bulan kemudian).
   - Hindari breaking news sesaat kecuali diambil sudut dokumenter/latar belakangnya yang tahan lama.
2. **Verifikasi 5W1H & Sumber Independen**:
   - Buka sumber awal pengguna dan cari minimal satu sumber penguat independen.
   - Pisahkan **tanggal kejadian**, **tanggal terbit artikel/video**, dan **lokasi**.
   - Untuk tarif, aturan, status layanan, atau kondisi lokasi saat ini, verifikasi informasi terbaru atau tulis tanggal terakhir yang terkonfirmasi.
   - Bedakan dengan tegas: **fakta terverifikasi**, **penuturan narasumber**, **dugaan**, dan **reka ulang**. Jangan menamai orang di dalam klip sebelum identitasnya terkonfirmasi oleh liputan.
3. **Audit Kesiapan Visual (Sejak Awal)**:
   - Terapkan hierarki visual ketat berdasarkan keamanan izin & lisensi:
     1. **Rekaman asli (*real footage*) yang memiliki hak izin *publish* dan lisensi aman** (Domain Publik, VOA PD, CC BY/CC BY-SA sesuai syarat, atau izin resmi tertulis)
     2. **Foto asli berizin dan berlisensi aman** (jika *real footage* berizin tidak didapat)
     3. **Animasi / ilustrasi gerak reka ulang buatan sendiri** (wajib dibuat jika video maupun foto asli tidak ada izin atau tidak punya lisensi aman)
   - Uji tautan atau file lokal sejak tahap riset. **Dilarang memakai klip/foto berita tanpa izin *publish* untuk tayangan final**, dan jangan mengganti tokohnya dengan stok jalanan generik atau foto orang lain dari kota berbeda. Jika tanpa izin/lisensi yang aman, rancang segmen **animasi sinematik sendiri** atau sarankan ganti cerita bila tidak memiliki konflik/klimaks yang kuat.
   - Tolak bahan arsip/film jadul anonim yang tidak jelas tokoh, lokasi, maupun faedahnya terhadap benang merah cerita.
4. **Catat Ledger Riset**:
   - Buat folder episode: `node engine/doc_agent.mjs episode new "<slug>" "<Judul>"`.
   - Catat klaim utama (angka, tanggal, kutipan, nama) memakai `node engine/doc_agent.mjs claim add "<slug>" "<klaim>" "<URL>"`.
   - Catat aset kandidat (pemilik, URL, timecode, jenis: `asli|arsip|ilustrasi`, syarat kredit) memakai `node engine/doc_agent.mjs asset add ...`.

## Output

Serahkan ringkasan riset ke pengguna (atau teruskan ke `doc-script` jika pengguna langsung meminta naskah):
- Sudut cerita & premis 1 kalimat
- Ringkasan 5W1H + garis waktu kejadian
- Daftar sumber utama (`https://` lengkap) dan poin yang belum terverifikasi (jika ada)
- Peta kesiapan visual (mana yang pakai rekaman asli/arsip, mana yang butuh ilustrasi gerak)
