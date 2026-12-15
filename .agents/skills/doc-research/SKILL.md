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
   - Terapkan hierarki visual:
     1. **Rekaman asli berizin** (lokal, arsip publik/CC, atau kanal resmi yang jelas status pakainya)
     2. **Arsip foto/video beratribusi** (wawancara, liputan lama, dokumentasi instansi)
     3. **Ilustrasi gerak** (animasi Remotion/SVG atau video generatif untuk mengisi adegan yang tidak ada rekamannya)
     4. **Gambar diam / ImageGen** (pilihan terakhir, hanya jika tidak ada opsi lebih baik)
   - Uji tautan atau file lokal sejak tahap riset. **Jika cerita mengangkat tokoh nyata bernama, utamakan *real footage* atau foto asli tokohnya yang berizin jelas** — jangan mengganti tokohnya dengan stok jalanan generik atau foto orang lain dari kota berbeda. **Jika *real footage* susah didapat lisensinya**, rancang pembuatan **animasi / ilustrasi gerak reka ulangnya sendiri** untuk momen kunci cerita agar tokohnya tetap hidup tanpa melanggar hak cipta. Jika cerita tidak memiliki konflik/klimaks yang kuat, sarankan ganti sudut atau ganti cerita.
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
