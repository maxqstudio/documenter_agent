# Panduan Cepat `/documenter-agent`

Ketik satu permintaan yang jelas di chat agent, atau jalankan perintah CLI dari root repo.

## Contoh Perintah Chat

- `/documenter-agent help` — tampilkan panduan ini.
- `/documenter-agent setup` — lengkapi nama kanal, persona narator, logo, dan pilih template layout.
- `/documenter-agent riset "kisah ojek perahu di Kalimantan"` — riset 5W1H, sumber, dan ketersediaan footage.
- `/documenter-agent buat "Pak Mul pengemudi ojol nomor 001"` — mulai riset dan susun naskah untuk disetujui.
- `ok go` — setujui naskah aktif agar agent lanjut ke VO, storyboard, render, dan QA.
- `/documenter-agent status` — lihat daftar episode dan tahapnya.

## Perintah CLI Utama (`node engine/doc_agent.mjs ...`)

```text
help                                    Tampilkan panduan ini
doctor                                  Cek Node, Remotion, yt-dlp, FFmpeg, dan status proyek
init "Nama Kanal" "Tagline"             Inisialisasi proyek lokal di project/
project                                 Tampilkan ringkasan konfigurasi proyek
brand logo "C:\path\logo.png"           Pasang logo/watermark kanal
pref persona "tutur sejarah hangat"     Atur persona narator, suara, format, dsb.
theme template arsip                    Pilih template: arsip | sinema | babak | editorial
theme preview --guide                   Render preview layout + garis zona aman Facebook
episode new "slug" "Judul Episode"      Buat folder kerja episode baru
episode approve "slug"                  Tandai naskah episode sudah disetujui ("ok go")
validate "slug"                         Validasi manifest, klaim, kredit, dan batas safe zone
preview "slug" --guide                  Ekspor still per babak dengan overlay zona aman FB
render "slug"                           Render MP4 final ke project/output/<slug>/
qa "slug"                               Periksa MP4, audio, durasi, dan buat description.txt
```

Lihat [TOOLS.md](TOOLS.md) untuk daftar lengkap parameter CLI dan [docs/layouts/README.md](docs/layouts/README.md) untuk contoh 4 template layout.
