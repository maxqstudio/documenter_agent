# documenter_agent

Starter kit dan engine produksi **video dokumenter Facebook** berbasis AI Agent + Remotion. Dirancang khusus untuk kisah nyata, profil tokoh, sejarah, human interest, dan cerita *evergreen* — bukan berita cepat harian.

Repo ini hanya menyimpan panduan (`AGENTS.md`), skill modular (`.agents/skills/`), dan engine Remotion/CLI (`engine/`). Seluruh data proyek, naskah, footage, dan MP4 disimpan di folder lokal `project/` yang diabaikan Git (`.gitignore`), sehingga siapa pun bisa melakukan `git clone` dan membangun kanal dokumenter dari nol.

## Fitur Utama

- **Facebook Safe Zone Built-in**: pada format `9:16` (1080×1920), seluruh judul babak, subtitle, lower-third narasumber, dan layar kredit otomatis terkunci di atas garis `65%` tinggi layar (`y ≤ 1248px`) dan di bawah `10%` atas (`y ≥ 192px`) agar **tidak tertutupi** nama halaman, deskripsi, dan tombol UI Facebook.
- **4 Template Layout Siap Pakai**: `arsip`, `sinema`, `babak`, dan `editorial` (mendukung `9:16`, `4:5`, `1:1`, `16:9`) lengkap dengan cek kontras WCAG AA dan mode preview `--guide` (garis batas UI Facebook).
- **Alur Kerja Dokumenter 6 Tahap + Gerbang Persetujuan (`ok go`)**: riset 5W1H & audit footage → pitch & naskah → **tunggu persetujuan pengguna** → storyboard & kontinuitas → VO (`lexicon.json`) & render → QA visual & caption Facebook.
- **Modular Agent Skills**: terpecah menjadi `documenter-agent`, `doc-research`, `doc-script`, `doc-visual-continuity`, dan `doc-production-qa` agar konteks agent tetap tajam dan konsisten.

## Mulai di Windows

Siapkan Git dan Node.js (disarankan v20+ / v24+).

```powershell
git clone https://github.com/maxqstudio/documenter_agent.git
cd documenter_agent
.\setup.ps1 -Name "Nama Kanalmu" -Title "Tagline Kanal"
```

Setelah instalasi selesai, buka folder ini di agent AI pilihanmu (Hermes, Antigravity, Codex, dsb.) dan mulai dengan:

```text
/documenter-agent setup
```

Atau langsung jalankan preview layout untuk melihat zona aman Facebook:

```powershell
node engine/doc_agent.mjs theme template arsip
node engine/doc_agent.mjs theme preview --guide
```

## Struktur Repo

| Lokasi | Masuk Git? | Fungsi |
| :--- | :---: | :--- |
| `AGENTS.md` | Ya | Panduan induk & aturan non-negosiabel agent |
| `WORKFLOW.md` | Ya | Alur produksi 6 tahap & gerbang persetujuan |
| `TOOLS.md` | Ya | Referensi perintah CLI `engine/doc_agent.mjs` |
| `.agents/skills/` | Ya | 5 skill modular (riset, naskah, kontinuitas, produksi & QA) |
| `engine/` | Ya | CLI orchestrator, `theme.mjs`, komposisi Remotion `Documentary.jsx` |
| `docs/layouts/` | Ya | Dokumentasi & gambar contoh 4 template layout + zona aman FB |
| `project/` | **Tidak** | Data lokal kanal, branding, episode, footage, VO, MP4, `index.csv` |

## Pindah PC

Clone repo bersih di PC baru, salin folder `project/` dari PC lama, lalu jalankan `.\setup.ps1` tanpa parameter untuk memasang dependensi `engine/node_modules`.

Lihat [WORKFLOW.md](WORKFLOW.md) · [TOOLS.md](TOOLS.md) · [docs/layouts/README.md](docs/layouts/README.md) · [HELP.md](HELP.md)
