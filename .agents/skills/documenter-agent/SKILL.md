---
name: documenter-agent
description: Router utama /documenter-agent untuk onboarding kanal, riset kisah nyata atau evergreen, penulisan naskah dokumenter, produksi Remotion, dan QA Facebook Safe Zone. Gunakan saat pengguna memanggil /documenter-agent atau meminta membuat video dokumenter Facebook.
---

# /documenter-agent

Entry point untuk seluruh alur kerja produksi video dokumenter di workspace `documenter_agent`.

## Routing Perintah

1. **`help` atau tanpa argumen**: jalankan `node engine/doc_agent.mjs help` dan tampilkan hasilnya. Jangan memulai onboarding atau produksi.
2. **`setup` atau proyek belum siap (`ready: false`)**:
   - Jalankan `node engine/doc_agent.mjs project`.
   - Lengkapi yang masih kurang saja: nama kanal (`init`), persona & niche (`pref`), logo/bio (`brand`), dan template layout (`theme`: `arsip` | `sinema` | `babak` | `editorial`).
   - Jalankan `node engine/doc_agent.mjs theme preview --guide`, buka `project/branding/theme-preview.png`, dan konfirmasi posisi teks terhadap batas UI Facebook bersama pengguna.
3. **`riset <topik>` atau ide cerita baru**:
   - Muat dan ikuti `.agents/skills/doc-research/SKILL.md`.
   - Jika diminta riset saja, berhenti setelah menyerahkan sudut cerita, 5W1H, status fakta, dan audit ketersediaan footage.
4. **`buat <topik>` atau menyusun naskah**:
   - Selesaikan tahap riset (`doc-research`), lalu muat dan ikuti `.agents/skills/doc-script/SKILL.md`.
   - **Berhenti di gerbang persetujuan** dan tunggu konfirmasi eksplisit (mis. `ok go`) sebelum membuat VO, aset final, atau render.
5. **Setelah persetujuan (`ok go`)**:
   - Catat persetujuan dengan `node engine/doc_agent.mjs episode approve <slug>`.
   - Muat `.agents/skills/doc-visual-continuity/SKILL.md` untuk menyusun storyboard & kontinuitas.
   - Lanjutkan ke `.agents/skills/doc-production-qa/SKILL.md` untuk VO, render Remotion, QA visual (cek Facebook Safe Zone), dan serah terima.
6. **`status`**: jalankan `node engine/doc_agent.mjs episode list` dan laporkan status tiap episode.

## Aturan Penjaga

- Baca [AGENTS.md](../../../AGENTS.md) dan [TOOLS.md](../../../TOOLS.md) untuk sintaks CLI.
- Jangan pernah melewati gerbang persetujuan naskah (`ok go`).
- Jangan mengubah file engine atau skill saat menjalankan produksi episode.
