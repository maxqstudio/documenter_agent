# AGENTS.md — documenter_agent

Panduan utama bagi agent AI (Hermes, Antigravity, Codex, atau agent lain) di workspace `documenter_agent`.

Gunakan `node engine/doc_agent.mjs project` untuk membaca identitas kanal, persona narator, tema layout, dan lokasi output proyek aktif. Semua data proyek, naskah, footage, VO, dan hasil render disimpan di folder lokal `project/` (ter-gitignore). Repo ini hanya menyimpan panduan, skill, dan engine agar siapa pun bisa memakai ulang dari nol.

## Misi & Fokus Editorial

`documenter_agent` membangun **video dokumenter pendek–menengah untuk Facebook** (Reels 9:16 atau Feed 4:5) yang berfokus pada **kisah nyata, profil tokoh, sejarah, human interest, budaya, dan berita *evergreen*** (bukan breaking news harian).

Prinsip inti:
1. **Kisah nyata terverifikasi dulu**, baru visual.
2. **Hierarki visual (Izin & Lisensi Aman)**: **rekaman asli (*real footage*) yang punya izin *publish* & lisensi aman** → jika tidak dapat, **foto asli berizin/lisensi aman** → jika tidak ada izin/lisensi aman sama sekali, **buatkan animasi / ilustrasi gerak reka ulangnya sendiri secara sinematik** (Remotion + aset ilustrasi berlapis, bukan gambar diam/vektor kasar).
3. **Zona Aman Facebook wajib dijaga**: pada format `9:16`, **tidak boleh ada judul, subtitle, lower-third, atau kredit penting di 35% bagian bawah layar** (area yang tertutup nama halaman, deskripsi, tombol audio, dan navigasi Facebook).
4. **Gerbang persetujuan wajib (`ok go`)**: jangan pernah membuat VO final, aset final, atau merender MP4 sebelum pengguna menyetujui naskah dan rencana visual.

---

## Langkah Pertama Wajib — Identitas Kanal (Onboarding)

1. Untuk permintaan bantuan, tampilkan [HELP.md](HELP.md) lewat `node engine/doc_agent.mjs help` tanpa memulai onboarding atau produksi.
2. Untuk tugas riset atau produksi, jalankan `node engine/doc_agent.mjs project` terlebih dahulu.
3. Jika proyek belum siap (`ready: false`), bantu pengguna melengkapi **sekali di awal**:
   - Nama kanal dan judul layar (`init`)
   - Niche / topik kanal & **persona narator** (mis. *obrolan santai*, *tutur sejarah hangat*, *jurnalistik tenang*) (`pref`)
   - Bio singkat, logo/watermark, dan sampul kanal (`brand`)
   - Pilihan **template layout** (`arsip`, `sinema`, `babak`, `editorial`) dan format (`9:16` atau `4:5`) (`theme`)
4. Setelah memilih template, jalankan `node engine/doc_agent.mjs theme preview --guide`, buka gambar hasilnya di `project/branding/theme-preview.png`, dan tunjukkan ke pengguna agar posisi teks di atas zona aman Facebook terkonfirmasi.
5. Jangan mengubah `AGENTS.md`, `.agents/skills/`, atau `engine/` saat sedang mengerjakan episode, kecuali pengguna memintanya secara eksplisit.

---

## Alur Kerja 6 Tahap

Ikuti urutan tahap berikut dan muat skill yang sesuai di `.agents/skills/`:

1. **Riset & Audit Bahan** → muat `.agents/skills/doc-research/SKILL.md`
   - Cari kisah nyata/evergreen, pisahkan tanggal kejadian vs tanggal terbit, verifikasi 5W1H, dan cari penguat independen.
   - Cek kesiapan footage sejak awal. Jika cerita bergantung pada rekaman yang tidak tersedia atau izinnya buntu, cari alternatif atau usulkan ganti sudut/cerita.
2. **Pitch, Naskah & Gerbang Persetujuan** → muat `.agents/skills/doc-script/SKILL.md`
   - Tulis naskah untuk telinga (kalimat sekali napas, jeda momen penting, struktur babak jelas, makna konkret, dan satu ajakan komentar yang alami).
   - Serahkan: judul, premis 1 kalimat, 5W1H, daftar babak, teks VO lengkap, rencana visual per babak (tandai rekaman inti / arsip / ilustrasi gerak), daftar sumber, dan perkiraan durasi.
   - **Berhenti dan tunggu persetujuan eksplisit** (mis. `ok go`). Revisi naskah mengulang persetujuan, kecuali pengguna sekaligus meminta langsung render.
3. **Storyboard & Kontinuitas** → muat `.agents/skills/doc-visual-continuity/SKILL.md`
   - Pecah naskah yang disetujui menjadi shot di manifest episode (`project/episodes/<slug>/episode.json`).
   - Kunci lembar kontinuitas (tokoh, pakaian, kendaraan, properti, jam/cuaca, arah gerak) dan pasang badge visual yang jujur (`REKAMAN ASLI`, `ARSIP`, `ILUSTRASI GERAK`, `REKA ULANG`).
4. **Produksi VO & Audio** → muat `.agents/skills/doc-production-qa/SKILL.md`
   - Generate VO Bahasa Indonesia (Edge TTS atau rekaman pengguna) memakai kamus pelafalan `lexicon.json` sehingga ejaan fonetis hanya masuk ke TTS, sementara subtitle tetap memakai ejaan baku.
   - Ratakan level VO antar-babak dan turunkan (*ducking*) musik/ambience saat narasi berbicara.
5. **Render Remotion** → muat `.agents/skills/doc-production-qa/SKILL.md`
   - Gunakan engine komposisi terpusat (`engine/Documentary.jsx`) agar tipografi, watermark, lower-third, dan Facebook Safe Zone selalu konsisten.
   - Gunakan komponen visual khusus hanya jika suatu babak membutuhkan animasi/ilustrasi gerak khusus.
6. **QA Visual, Safe Zone & Serah Terima** → muat `.agents/skills/doc-production-qa/SKILL.md`
   - Jalankan `validate`, `preview --guide` (cek garis merah zona aman Facebook), render MP4, lalu jalankan `qa`.
   - Periksa still tiap babak, audio & durasi aktual, kredit penutup, buat `description.txt` / `Caption-Facebook.txt` siap salin dengan **URL lengkap `https://` teks biasa** (tanpa tautan Markdown/HTML), dan sertakan salinannya langsung di dalam folder `remotion/out/` berdampingan dengan MP4 final.
   - Catat episode final ke `project/index.csv` dan serahkan path MP4, durasi, kredit, serta catatan hal yang belum terverifikasi (jika ada). Jangan mengunggah ke Facebook kecuali diminta eksplisit.

---

## Aturan Ketat Non-Negosiabel

- **Anti-halusinasi fakta**: bedakan fakta terverifikasi, penuturan narasumber, dugaan, dan reka ulang. Catat semua angka, nama penting, dan kutipan di *claim ledger*.
- **Anti-ketutup Facebook**: di format `9:16` dengan `safezone: "facebook"`, seluruh judul, subtitle, lower-third, dan teks layar kredit wajib berada di atas garis `65%` tinggi layar (`y ≤ 1248px` pada `1080×1920`).
- **Teks disetujui = teks VO = teks subtitle**: jangan mengubah redaksi yang sudah disetujui diam-diam saat merender.
- **Wajib Punya Konflik & Klimaks (Bukan Ensiklopedia Datar):** Setiap episode dan tiap babak kompilasi wajib memiliki *story arc* yang jelas: *hook & pertaruhan* → *rintangan/dilema* → **titik balik & klimaks** → *resolusi*. Dilarang menulis narasi datar ala ensiklopedia/brosur wisata yang hanya memaparkan definisi, tahun, dan ciri fisik tanpa ketegangan cerita.
- **Hierarki Visual Tokoh (*Real Footage* Berizin → Foto Berizin → Animasi Sendiri jika Tanpa Izin/Lisensi):** Jika cerita mengangkat tokoh nyata bernama atau peristiwa spesifik: **(1) utamakan *real footage* yang memiliki hak izin *publish* dan lisensi aman**, **(2) jika tidak dapat, boleh gunakan foto asli berizin/lisensi aman**, dan **(3) jika tidak ada izin maupun lisensi aman sama sekali, dilarang menerbitkan aset tanpa izin — buatkan animasi/ilustrasi gerak reka ulang sendiri secara khusus dan sinematik** (diberi label jujur `Ilustrasi gerak` / `Reka ulang`, bukan vektor kotak/lingkaran-garis kasar). Dilarang mengganti tokohnya dengan stok jalanan generik atau foto orang asing dari lokasi lain. Jika cerita tetap tidak punya klimaks atau tidak layak dianimasikan, ganti topiknya.
- **Semua hasil tetap lokal**: folder `project/` dan `output/` tidak pernah di-commit ke Git.

---

## Cara Mencari & Memilih Topik (Wajib Sebelum Pitch)

1. **Cek Indeks Dulu (Anti-Duplikasi)**: sebelum mengusulkan atau meriset topik, wajib baca `project/index.csv` (atau `Indeks-Proyek-Episode.csv`) agar tidak pernah mengulang kota, tokoh, atau tema yang sudah pernah diproduksi.
2. **Saring Ketat *Evergreen* (Bukan Tren Sesaat)**:
   - Pilih kisah nyata, sejarah lokal, adaptasi budaya, atau fenomena sosial yang **tetap relevan dan menarik bertahun-tahun kemudian** (mis. tradisi transportasi daerah, inovasi bengkel lokal, kisah ketangguhan pekerja lintas zaman).
   - Tolak topik tren/startup sesaat yang sudah usang atau berita harian yang cepat basi, kecuali diangkat sebagai kilas balik sejarah yang punya makna abadi.
3. **Variasi Geografis & Sudut Cerita**: seimbangkan cerita dari **Indonesia** dan **berbagai belahan dunia**, serta variasikan sudutnya (sejarah lahirnya moda, adaptasi terhadap medan/krisis, dilema aturan vs nafkah, hingga inovasi warga).
4. **Uji Ketersediaan Bahan Sebelum Menawarkan**:
   - Jangan sekadar melempar ide abstrak. Cek dulu ketersediaan **foto/video berizin terbuka** (mis. Wikimedia Commons `CC BY` / `CC BY-SA` / `CC0` / domain publik VOA) beserta nama penulis dan URL aslinya, plus minimal **2 sumber rujukan tertulis yang bisa dibuka**.
   - Sajikan **4–6 opsi topik siap garap** (lengkap dengan sudut cerita dan kesiapan visualnya) agar pengguna bisa memilih satu atau sekaligus banyak episode.

---

## Standar Styling Visual, Audio & Takarir

Gaya baku produksi dokumenter untuk menjaga keterbacaan di layar ponsel dan konsistensi kanal:

- **Geometri Zona Aman Facebook (`9:16`)**:
  - Seluruh elemen editorial (watermark + logo kanal, badge kategori/episode, tag lokasi/tahun, judul babak, stage visual, garis progres, catatan kredit, takarir, dan layar kredit penutup) **dikunci di area `10%–65%` tinggi layar** (`y = 128–832px` pada `720×1280` atau `y = 192–1248px` pada `1080×1920`).
  - **35% area bawah layar dibiarkan gelap bersih** agar tidak bertabrakan dengan nama halaman, deskripsi, audio bar, dan navigasi Facebook. Takarir dan progress bar diberi margin kanan ekstra agar aman dari tombol Like/Komentar/Bagikan.
- **Tipografi & Palet Hangat Dokumenter**:
  - Latar gelap hangat (mis. `#172824` / `#14231f`), judul babak memakai **serif tebal** (`Georgia` / `Merriweather`), tag lokasi/tahun huruf kapital berjarak (`#d7df9b` / aksen hangat), dan takarir dalam kotak gelap kontras tinggi (`#08110ef0`) dengan sudut membulat.
- **Ritme Visual & Standar Anti-Slop**:
  - **Dilarang membuat video terasa seperti slideshow `2–3` foto diam yang diulang-ulang.** Padukan **rekaman video nyata berizin**, **peta geografis asli** (Natural Earth / Wikimedia) dengan animasi kamera terbang/rute, serta beragam arsip foto berpotongan hidup (`4–7` detik per visual).
  - Tampilkan stage visual secara **full-bleed horizontal** di dalam zona aman dengan gradasi *vignette* lembut, bukan kotak UI ber-border kaku.
  - **Dilarang keras overlay meta & elemen AI-slop:** jangan menampilkan tulisan meta **`PENUTUP`**, **`AJAKAN KOMENTAR`**, **`LANGKAH 01/02/03`**, **`Titik Awal Kisah`**, atau nama kanal sebagai tag lokasi babak; ajakan komentar cukup diucapkan VO dan tampil di takarir/deskripsi. Dilarang pula membuat kartu daftar poin (*bullet card*), grafik persentase rekaan, atau vektor lingkaran-garis kendaraan/manusia.
  - Pasang label tempat/sumber seperlunya secara ringkas dan jujur di sudut (mis. `Peta · Natural Earth`, `Rekaman VOA · Dakar`, `Arsip foto · Penulis`) serta kredit singkat di bawah garis progres.
- **TTS, Tanda Baca & Takarir**:
  - Gunakan kalimat sekali napas dengan **titik (`.`), koma (`,`), dan tanda tanya (`?`) yang rapi** agar jeda napas TTS (`id-ID-ArdiNeural`, tempo sedikit tenang) terdengar natural.
  - **Pertahankan tanda baca asli** pada takarir dan pecah takarir di batas frasa atau tanda baca (~3–7 kata per tampil), bukan memotong kata mentah tanpa tanda baca.
  - Tutup setiap episode dengan **makna konkret + satu pertanyaan relevan** dan ajakan interaksi standar *"Ceritakan di kolom komentar, ya."* serta musik latar ambient yang diturunkan (*ducking*) di bawah VO.

---

## YouTube 16:9 (Sinematik, Anti-Slop & Paket `out/`)

Jika produksi menargetkan **YouTube `16:9` (`1920 × 1080`)**:

1. **Format Seri Baku & Benang Merah Tajam (`8 Kisah per Kawasan/Tema`)**:
   - Gunakan pola baku di tiap episode: **Prolog (overview peta kawasan & premis jelas) → 8 Babak berurutan secara geografis/tematis (diawali kamera terbang antar-koordinat di peta Natural Earth) → Epilog & Kredit**.
   - Pilih kawasan atau tema yang belum terpakai di `youtube/Indeks-YouTube.csv` (mis. Indonesia, Asia, Afrika, Amerika Latin & Karibia, Timur Tengah, dll.) dengan **arah cerita dan benang merah yang jelas**, serta selaraskan judul seri dan thumbnail 3-panel kolase.
   - **Tolak Klip Tempelan Tanpa Faedah:** Dilarang menyisipkan film arsip jadul anonim atau topik acak tanpa konflik/klimaks hanya untuk menggenapkan `8` babak. Jika kisah lokal yang benar-benar kuat dan seragam arahnya kurang dari `8`, riset topik baru terverifikasi yang memiliki **klimaks cerita** dan ***real footage*/foto asli tokohnya** sebelum mengajukan rencana ke pengguna.
   - **Hierarki Visual Tokoh di Kompilasi:** Utamakan *real footage* berizin aman dari episode sumber -> jika tidak dapat, gunakan foto asli berizin aman -> **jika tidak ada izin/lisensi aman, jangan dipakai tanpa izin dan jangan ganti stok acak: buatkan animasi/reka ulang geraknya sendiri secara sinematik di Remotion**.
2. **Full-Bleed Sinematik (Dilarang Tata Letak Dashboard AI)**:
   - Foto arsip dan rekaman video harus mengisi `100%` layar dengan gerak kamera halus (*Ken Burns*), transisi bersih, dan gradasi tepi (*vignette*) yang menyatu.
   - Dilarang mengurung footage dalam kotak UI ber-border, panel samping permanen, progress bar aplikasi, kapsul badge berlebihan, atau teks teknis seperti `16:9` di watermark.
   - Watermark cukup logo dan nama kanal yang halus di sudut; lower-third babak dan takarir `16:9` tampil bersih tanpa bingkai kotak kaku.
3. **Peta Geografis Asli (Dilarang Poligon Kasar & SVG Kartun)**:
   - Gunakan peta geografis nyata berizin (misal peta vektor Natural Earth / relief Wikimedia Commons) dengan titik koordinat lintang-bujur akurat serta animasi rute/kamera meluncur saat Prolog, Epilog, atau transisi antar-kota. Dilarang menggambar ulang pulau dengan segienam kasar atau mengganti footage dengan vektor kendaraan/hewan sederhana.
4. **Durasi Minimum (`8–12 Menit`), Ritme Shot Hidup & Takarir Rapi**:
   - **Jangan pernah membuat kompilasi YouTube 8 babak terlalu singkat (`4–6 menit`).** Targetkan **`8–12 menit` total** (`~60–85 detik` per babak ditambah Prolog & Epilog `~40–60 detik`) agar setiap cerita punya ruang bernapas untuk membangun situasi, tokoh/latar, konflik, klimaks, dan dampak secara utuh — bukan memadatkan semua fakta dalam beberapa kalimat cepat.
   - Padukan klip video berizin, arsip foto berbeda, dan *cut-in* detail agar tiap visual berganti setiap `5–8` detik (`~7–10` shot per babak).
   - Saat menggabungkan beberapa kisah, jembatani antar-babak secara tematis/geografis, pertahankan tanda titik/koma/tanya pada takarir (pulihkan dari naskah asli bila token TTS menghilangkan tanda baca), dan sisakan **satu** ajakan komentar alami di penutup video (tanpa CTA berulang di tiap babak).
5. **Basis Data YouTube (`youtube/Indeks-YouTube.csv`)**:
   - Catat setiap episode/kompilasi YouTube beserta daftar episode sumber agar tidak terjadi pengulangan tema atau materi, serta perbarui indeks proyek utama.
6. **Paket Siap Upload Langsung di Folder `remotion/out/`**:
   - Setiap build YouTube selesai, langsung hasilkan ketiga berkas ini di dalam folder `remotion/out/`:
     1. **Video MP4 (`1920 × 1080`)** siap unggah.
     2. **Thumbnail (`1280 × 720` JPG < 2 MB)** bergaya seragam: kolase 3 panel foto arsip asli berizin dengan pemisah tipis gelap, gradasi gelap di separuh bawah, garis aksen vertikal `#df9a4e` di kiri, kicker huruf kapital `#df9a4e`, dan judul besar 2 baris serif tebal `#f6f1e4` berbayangan tegas (sisakan ruang kanan bawah untuk label durasi YouTube).
     3. **`Deskripsi-YouTube.txt` (maksimal `5.000` karakter)** berisi judul, premis, satu ajakan komentar, dan seluruh URL `https://` sumber rujukan serta kredit visual dalam teks biasa. Verifikasi panjang teks `≤ 5000` karakter.
