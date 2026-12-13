---
name: doc-script
description: Penulisan naskah video dokumenter Facebook yang ditulis untuk telinga, terstruktur per babak, sesuai persona kanal, dan diakhiri gerbang persetujuan wajib (ok go) sebelum produksi VO dan render.
---

# Penulisan Naskah & Gerbang Persetujuan (`doc-script`)

Gunakan skill ini setelah riset (`doc-research`) selesai dan fakta serta ketersediaan visual sudah terpetakan.

## Input

- Hasil riset 5W1H, *claim ledger*, dan peta visual dari `doc-research`
- Persona narator, gaya bahasa, dan durasi target dari `project/project.json`

## Struktur Naskah Dokumenter

1. **Hook / Inti Cerita (1 kalimat pembuka)**: langsung membawa penonton ke inti konflik, keunikan, atau momen penentu tanpa basa-basi klise.
2. **Pengenalan Tokoh & Konteks**: kenalkan siapa tokohnya, pekerjaannya, lokasi, dan waktunya saat pertama muncul. Terangkan istilah lokal/teknis lewat kejadian konkret.
3. **Babak Perkembangan (2–5 babak)**: rangkai situasi → keputusan tokoh → tindakan → akibat secara kronologis atau tematik. Beri jembatan transisi yang mulus antar-babak.
4. **Penutup & Makna Konkret**: simpulkan dampak nyata dari kisah tanpa mengulang pesan atau memaksakan drama/kesedihan.
5. **Satu Ajakan Komentar Alami**: ajukan satu pertanyaan yang mudah dijawab dari pengalaman pribadi penonton (relevan dengan topik, bukan "jangan lupa like dan subscribe"), dan tutup dengan ajakan interaksi seperti *"Ceritakan di kolom komentar ya."*

## Prinsip Penulisan untuk Telinga

- Gunakan **kalimat sekali napas** (pendek–sedang, ritme lisan, bukan gaya artikel koran).
- **Atur titik (`.`), koma (`,`), dan tanda tanya (`?`) dengan rapi untuk TTS**: pecah kalimat panjang menjadi klausa yang jelas agar suara TTS bernapas dan memberi jeda alami, bukan terbaca datar tanpa jeda.
- Sesuaikan diksi dan sapaan dengan **persona kanal** di `project/project.json`.
- Sisakan jeda pada momen penting agar visual, kutipan, atau suasana sempat "bernapas".
- Atribusikan secara eksplisit jika suatu detail berasal dari penuturan narasumber tunggal atau belum terkonfirmasi penuh.
- Simpan draf naskah lengkap di `project/episodes/<slug>/NASKAH.md`.

## Gerbang Persetujuan Wajib (`ok go`)

Sebelum keluar dari tahap ini, serahkan paket persetujuan kepada pengguna berisi:
1. **Judul episode** & **premis 1 kalimat**
2. **Ringkasan 5W1H**
3. **Teks VO lengkap per babak** (beserta penutup dan ajakan komentar)
4. **Rencana visual per babak** (tandai jelas: `REKAMAN ASLI`, `ARSIP`, `ILUSTRASI GERAK`, atau `REKA ULANG`)
5. **Perkiraan durasi** & **daftar sumber**

**BERHENTI di sini.** Tunggu persetujuan eksplisit dari pengguna (mis. `ok go`).
- Jika pengguna mengoreksi naskah, tampilkan bagian yang berubah lalu tunggu persetujuan ulang (kecuali pengguna sekaligus meminta langsung produksi).
- Setelah disetujui, jalankan `node engine/doc_agent.mjs episode approve "<slug>"` dan pertahankan redaksi yang disetujui secara persis di VO dan subtitle.
