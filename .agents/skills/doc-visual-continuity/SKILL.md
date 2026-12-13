---
name: doc-visual-continuity
description: Penyusunan storyboard per babak, pelacakan kontinuitas antar-shot (tokoh, pakaian, kendaraan, properti, waktu, cuaca), dan pelabelan visual jujur (REKAMAN ASLI, ARSIP, ILUSTRASI GERAK, REKA ULANG) untuk dokumenter Remotion.
---

# Storyboard & Kontinuitas Visual (`doc-visual-continuity`)

Gunakan skill ini setelah naskah disetujui (`episode approve`) untuk menerjemahkan naskah menjadi daftar adegan yang rapi, jujur, dan konsisten.

## Input

- `project/episodes/<slug>/NASKAH.md` yang sudah disetujui
- Daftar aset & kredit di `project/episodes/<slug>/episode.json`
- Tema layout aktif di `project/project.json`

## Langkah Kerja

1. **Pecah Naskah Menjadi Babak/Shot**:
   - Cocokkan setiap kalimat VO dengan visual spesifik (variasikan lokasi, aksi, detail, perjalanan, dan reaksi).
   - Jangan mengulang shot yang sama kecuali untuk fungsi cerita yang jelas (mis. perbandingan sebelum/sesudah).
   - Untuk arsip foto diam, tambahkan gerak halus (*Ken Burns* / pan-zoom) dan tetap beri label arsip/ilustrasi yang jujur.
2. **Kunci Lembar Kontinuitas** (catat di `project/episodes/<slug>/PRODUKSI.md`):
   - **Tokoh**: wajah, rentang usia, postur, rambut/peci/helm, ekspresi.
   - **Pakaian & Alas Kaki**: warna jaket/kemeja, celana, sepatu/sandal — tidak boleh berubah tiba-tiba di adegan yang sama.
   - **Kendaraan & Properti**: jenis motor/sepeda/alat kerja, posisi lampu/roda, serta **perpindahan properti** (mis. karung diikat di rak belakang → diturunkan → di shot berikutnya rak harus terlihat kosong).
   - **Ruang & Waktu**: jam kejadian, pencahayaan, cuaca, dan arah gerak antar-shot.
   - Jika ditemukan ketidakkonsistenan di satu shot, perbaiki juga shot sebelum dan sesudahnya.
3. **Pasang Label Visual Jujur & Kontekstual**:
   - `REKAMAN ASLI · [LOKASI, TAHUN]` — rekaman langsung peristiwa yang diceritakan.
   - `ARSIP · [SUMBER, TAHUN]` — rekaman wawancara atau arsip pendukung yang bukan momen kejadian asli (tambahkan catatan konteks bila perlu).
   - `ILUSTRASI GERAK` — animasi Remotion/SVG atau video generatif.
   - `REKA ULANG` — visual reka ulang adegan.
4. **Isi Manifest `episode.json`**:
   - Gunakan `node engine/doc_agent.mjs scene set ...` atau perbarui `scenes[]` di `episode.json`:
     - `title` (judul babak singkat ≤45 karakter)
     - `tag` (lokasi/tahun singkat ≤40 karakter)
     - `narration` (teks VO persis sesuai naskah disetujui)
     - `asset`, `kind` (`video` | `image` | `illustration`), `inSeconds`, `fit` (`cover` | `contain`)
     - `badge` (label visual jujur)
     - `visualNote` (catatan konteks singkat ≤120 karakter, opsional)
     - `speaker` (`{ name, role, start, seconds }` untuk lower-third wawancara, opsional)
     - `credit` (kredit singkat sumber visual)

## Aturan Facebook Safe Zone pada Visual

- Pastikan subjek utama (wajah narasumber, teks di dalam footage, objek kunci) berada di **65% bagian atas frame** (terutama pada template `sinema` full-bleed), karena 35% bawah pada Facebook Reels 9:16 tertutup UI Facebook.
- Untuk footage wawancara vertikal/potret, gunakan `objectPosition` atas-tengah agar kepala tidak terpotong dan wajah tidak turun ke area subtitle.
