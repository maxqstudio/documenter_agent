# WORKFLOW.md — Alur Produksi Dokumenter

Dokumen ini merangkum perjalanan satu episode dokumenter dari ide hingga file MP4 + caption Facebook yang siap unggah.

```text
[0. Onboarding Kanal]  (sekali per proyek)
          │
          ▼
[1. Riset & Audit Bahan]  ──► 5W1H, verifikasi sumber, cek ketersediaan footage
          │
          ▼
[2. Pitch & Naskah]       ──► Judul, premis, babak, teks VO, rencana visual
          │
     ⛔ GERBANG PERSETUJUAN (tunggu "ok go" dari pengguna)
          │
          ▼
[3. Storyboard & Kontinuitas] ──► Manifest episode.json, lembar kontinuitas, badge jujur
          │
          ▼
[4. Produksi VO & Aset]   ──► TTS + lexicon.json, normalisasi audio, klip/ilustrasi
          │
          ▼
[5. Preview & Safe Zone]  ──► Render still per babak + overlay batas UI Facebook
          │
          ▼
[6. Render, QA & Serah Terima] ──► MP4, ffprobe/validasi, description.txt, project/index.csv
```

## Prinsip Setiap Tahap

1. **Onboarding Kanal (`init`, `brand`, `pref`, `theme`)**
   - Menentukan identitas kanal, persona narator, gaya bahasa, suara VO, format (`9:16` / `4:5`), dan template layout (`arsip`, `sinema`, `babak`, `editorial`).
   - Menghasilkan `project/branding/theme-preview.png` agar pengguna melihat sendiri posisi teks terhadap zona aman Facebook sebelum episode pertama dibuat.

2. **Riset & Audit Bahan (`episode new`, `claim`, `asset`)**
   - Fokus pada kisah nyata, profil tokoh, sejarah, human interest, atau berita *evergreen*.
   - Memisahkan **tanggal kejadian** dan **tanggal terbit**.
   - Menyaring kisah berdasarkan ketersediaan visual: *rekaman asli berizin → arsip beratribusi → ilustrasi gerak → gambar diam*.

3. **Pitch & Gerbang Persetujuan**
   - Agent menyajikan naskah lengkap + rencana visual per babak, lalu **berhenti**.
   - Setelah pengguna menyetujui (mis. `ok go`), agent mencatat status `approved` pada episode dan melanjutkan produksi.

4. **Storyboard & Kontinuitas**
   - Setiap babak memiliki visual yang selaras dengan VO dan label jujur (`REKAMAN ASLI`, `ARSIP`, `ILUSTRASI GERAK`, `REKA ULANG`).
   - Ciri tokoh, pakaian, kendaraan, properti, dan suasana dijaga konsisten lintas babak.

5. **Produksi VO, Render & Safe Zone Check**
   - `lexicon.json` menerjemahkan singkatan/istilah asing hanya untuk pengucapan TTS; subtitle tetap memakai ejaan baku.
   - `theme.mjs` dan `Documentary.jsx` mengunci seluruh teks penting di atas garis `65%` pada format `9:16` agar bebas dari nama halaman, caption, dan tombol Facebook.

6. **QA & Serah Terima**
   - `validate` memeriksa kelengkapan manifest, kredit, sumber, dan *claim ledger*.
   - `preview --guide` mengekspor still dengan garis batas UI Facebook untuk pemeriksaan visual.
   - `render` dan `qa` menghasilkan `project/output/<slug>/<slug>.mp4` + `description.txt` (dengan URL `https://` teks biasa) serta memperbarui `project/index.csv`.
