# TOOLS.md — Referensi CLI `documenter_agent`

Gunakan awalan `node engine/doc_agent.mjs` dari root repo. Semua output terstruktur dalam format JSON atau ringkasan teks yang mudah dibaca agent.

## 1. Identitas Kanal & Preferensi

```powershell
node engine/doc_agent.mjs help
node engine/doc_agent.mjs doctor
node engine/doc_agent.mjs init "Nama Kanal" "Tagline Kanal" "#Tagar"
node engine/doc_agent.mjs project
node engine/doc_agent.mjs brand name "Nama Baru"
node engine/doc_agent.mjs brand title "Judul Layar"
node engine/doc_agent.mjs brand bio "Deskripsi singkat kanal dokumenter."
node engine/doc_agent.mjs brand logo "C:\Media\logo.png"
node engine/doc_agent.mjs brand cover "C:\Media\sampul.jpg"
node engine/doc_agent.mjs pref persona "obrolan santai dan hangat"
node engine/doc_agent.mjs pref niche "kisah jalanan dan sejarah lokal"
node engine/doc_agent.mjs pref voice "id-ID-ArdiNeural"
node engine/doc_agent.mjs pref platform "facebook-reels"
node engine/doc_agent.mjs pref subtitle "normal"
```

Nilai `pref`:
- `voice`: `id-ID-ArdiNeural` (pria) atau `id-ID-GadisNeural` (wanita)
- `subtitle`: `normal` | `large`
- `platform`: `facebook-reels` (9:16 + safezone Facebook) | `facebook-feed` (4:5)

## 2. Tema Layout & Facebook Safe Zone

```powershell
node engine/doc_agent.mjs theme
node engine/doc_agent.mjs theme template arsip
node engine/doc_agent.mjs theme format 9:16
node engine/doc_agent.mjs theme color accent "#D99B5E"
node engine/doc_agent.mjs theme font heading "Merriweather"
node engine/doc_agent.mjs theme font body "Inter"
node engine/doc_agent.mjs theme watermark kiri-atas 0.9
node engine/doc_agent.mjs theme safezone facebook
node engine/doc_agent.mjs theme reset
node engine/doc_agent.mjs theme preview --guide
```

- **Template**: `arsip` (bawaan), `sinema`, `babak`, `editorial`
- **Format**: `9:16` (1080×1920), `4:5` (1080×1350), `1:1` (1080×1080), `16:9` (1920×1080)
- **Safe Zone**:
  - `facebook` (bawaan untuk `9:16`): mengunci seluruh judul, subtitle, lower-third, dan kredit di atas garis `65%` tinggi layar (`y ≤ 1248px` pada `1080×1920`) dan di bawah `10%` atas (`y ≥ 192px`), sehingga **tidak tertutupi** nama halaman, deskripsi, audio bar, dan navigasi Facebook.
  - `off`: menonaktifkan batas zona aman (mis. untuk arsip non-Reels).
- `theme preview --guide` merender `project/branding/theme-preview.png` lengkap dengan garis merah batas UI Facebook serta melaporkan peringatan kontras WCAG AA.

## 3. Kamus Pelafalan (`lexicon`)

```powershell
node engine/doc_agent.mjs lexicon
node engine/doc_agent.mjs lexicon "GPS" "je pe es"
node engine/doc_agent.mjs lexicon "HP-nya" "hape nya"
node engine/doc_agent.mjs lexicon "GPS" off
node engine/doc_agent.mjs lexicon test "Pak Mul cek GPS di HP-nya."
```

Ejaan fonetis hanya dikirim ke TTS; subtitle dan teks layar tetap memakai ejaan asli yang disetujui.

## 4. Produksi Episode

```powershell
node engine/doc_agent.mjs episode list
node engine/doc_agent.mjs episode new "pak-mul-001" "Dari Pangkalan Blok M ke Nomor 001"
node engine/doc_agent.mjs episode show "pak-mul-001"
node engine/doc_agent.mjs episode approve "pak-mul-001"
node engine/doc_agent.mjs claim add "pak-mul-001" "Mulai narik sejak 2010 di Jakarta" "https://contoh.id/artikel"
node engine/doc_agent.mjs asset add "pak-mul-001" "media/wawancara.mp4" "arsip" "Arsip wawancara 2019" "https://contoh.id/video" "Tribun Video"
node engine/doc_agent.mjs scene set "pak-mul-001" 1 "Tujuh tahun mangkal" "KEBAYORAN BARU · 2010" "Teks VO babak satu..." "media/wawancara.mp4" "video" "ARSIP · 2019"
node engine/doc_agent.mjs vo "pak-mul-001"
node engine/doc_agent.mjs validate "pak-mul-001"
node engine/doc_agent.mjs preview "pak-mul-001" --guide
node engine/doc_agent.mjs render "pak-mul-001"
node engine/doc_agent.mjs qa "pak-mul-001"
```

### Catatan Gerbang Persetujuan
`vo` dan `render` akan **menolak berjalan** jika status episode belum `approved` (lewat `episode approve <slug>` setelah pengguna memberi lampu hijau seperti `ok go`).

### Lokasi File Lokal (Ter-gitignore)
- `project/project.json` — identitas kanal, persona, dan tema layout
- `project/lexicon.json` — kamus pelafalan proyek
- `project/branding/` — logo, sampul, dan `theme-preview.png`
- `project/episodes/<slug>/` — `NASKAH.md`, `PRODUKSI.md`, `episode.json`, `assets/`, `qa/`
- `project/output/<slug>/` — `<slug>.mp4` dan `description.txt` siap unggah ke Facebook
- `project/index.csv` — indeks riwayat seluruh episode
