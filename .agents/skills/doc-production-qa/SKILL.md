---
name: doc-production-qa
description: Produksi VO Bahasa Indonesia dengan kamus pelafalan (lexicon), render video dokumenter Remotion, validasi visual Facebook Safe Zone (--guide), pemeriksaan audio/MP4, pembuatan caption Facebook, dan pencatatan indeks episode.
---

# Produksi VO, Render & QA Dokumenter (`doc-production-qa`)

Gunakan skill ini setelah storyboard dan aset siap di `project/episodes/<slug>/episode.json`.

## Langkah Kerja

1. **Cek Kamus Pelafalan (`lexicon`) & Generate VO**:
   - Uji kata rawan salah baca (singkatan seperti `GPS`, `ETLE`, `DPR`, `HP-nya`, nama daerah, angka/tahun) dengan `node engine/doc_agent.mjs lexicon test "..."`.
   - **Pastikan tanda baca (`.`, `,`, `?`) pada teks TTS rapi** agar jeda napas terdengar natural, dan **pertahankan tanda baca tersebut di takarir/subtitle** (pecah takarir di batas frasa atau tanda baca, jangan membuang titik/koma dari word-boundary TTS).
   - Tambahkan perbaikan pelafalan lewat `node engine/doc_agent.mjs lexicon "kata" "pelafalan"`. Ejaan fonetis hanya dipakai untuk audio TTS; subtitle tetap memakai ejaan baku dari naskah yang disetujui.
   - Jalankan `node engine/doc_agent.mjs vo "<slug>"` untuk menghasilkan audio per babak dan timing kata/frasa.
   - Jika memakai rekaman VO manusia dari pengguna, simpan di `project/episodes/<slug>/assets/vo/` dan sinkronkan durasi di `episode.json`.
   - Pastikan level suara antar-babak rata dan musik latar diturunkan (*ducking*) agar VO dan jeda penting terdengar jelas.
2. **Validasi Manifest**:
   - Jalankan `node engine/doc_agent.mjs validate "<slug>"`.
   - Perbaiki seluruh error (status belum `approved`, file aset hilang, klaim tanpa sumber, kredit kosong, atau pelanggaran konfigurasi safe zone) sebelum merender.
3. **Preview Visual + Pemeriksaan Facebook Safe Zone (WAJIB)**:
   - Jalankan `node engine/doc_agent.mjs preview "<slug>" --guide`.
   - Buka gambar still yang dihasilkan di `project/episodes/<slug>/qa/` (termasuk babak pembuka, babak wawancara/lower-third, dan layar kredit penutup).
   - Verifikasi secara visual:
     - **Tidak ada** judul, subtitle, lower-third, badge, atau teks kredit yang menyentuh kotak merah **Facebook UI Zone** (10% atas & 35% bawah pada 9:16).
     - Kontras teks terbaca jelas di layar ponsel.
     - Watermark kanal terlihat rapi dan tidak menabrak judul/badge.
     - Kontinuitas visual antar-babak terjaga.
4. **Render Final & QA Teknis**:
   - Jalankan `node engine/doc_agent.mjs render "<slug>"`.
   - Jalankan `node engine/doc_agent.mjs qa "<slug>"` untuk memeriksa keberadaan MP4, stream video + audio, durasi aktual (termasuk layar kredit), menghasilkan `description.txt`, dan memperbarui `project/index.csv`.
5. **Serah Terima ke Pengguna**:
   - Pastikan `project/output/<slug>/description.txt` memuat:
     - Judul & premis singkat
     - Satu ajakan komentar
     - Daftar sumber, kredit footage, dan lisensi memakai **URL lengkap `https://` dalam teks biasa** (tanpa hyperlink Markdown atau HTML).
   - Serahkan kepada pengguna:
     - Path MP4 final (`project/output/<slug>/<slug>.mp4`)
     - Durasi aktual
     - Path `description.txt` siap salin
     - Catatan kredit dan hal yang belum terverifikasi (jika ada)
   - Jangan mengunggah ke Facebook kecuali pengguna memintanya secara eksplisit.
