# Template Layout & Facebook Safe Zone

Semua template di `documenter_agent` dirancang untuk **video dokumenter Facebook** dengan perlindungan **Facebook Safe Zone** bawaan pada format `9:16` (`1080 × 1920`).

## Zona Aman Facebook (9:16)

| Area Layar (9:16) | Koordinat Y (`1080×1920`) | Tertutup Oleh UI Facebook | Aturan Template |
| :--- | :--- | :--- | :--- |
| **Atas 0% – 10%** | `0 – 192 px` | Status bar, tombol kembali, kamera/search | Kosong dari teks penting |
| **Zona Aman 10% – 65%** | `192 – 1248 px` | **Bebas penuh** (sisi kanan 15% di bagian bawah tetap dijaga) | Watermark, judul babak, visual utama, lower-third, **subtitle**, dan isi kredit penutup |
| **Bawah 65% – 100%** | `1248 – 1920 px` | Nama halaman, tombol Ikuti, deskripsi 2–3 baris, pill audio, tab navigasi | **Dilarang ada subtitle atau teks penting** (hanya latar gelap / kelanjutan visual) |

## 4 Preset Template

| Template | Karakter Visual | Cocok Untuk | Preview (dengan panduan Safe Zone) |
| :--- | :--- | :--- | :--- |
| `arsip` | Hangat, tekstur film grain, judul serif, stage berbingkai, subtitle di atas garis 65% | Sejarah, profil tokoh, kisah jalanan, dokumenter arsip | ![arsip](arsip.png) |
| `sinema` | Visual layar penuh (*full-bleed*) + gradasi gelap, lower-third narasumber, subtitle boxed di atas 65% | Kisah dengan stok video asli/wawancara kuat | ![sinema](sinema.png) |
| `babak` | Strip lokasi & tahun di atas, progres babak, frame rapi di tengah, subtitle aman di atas 65% | Kronologi, perjalanan, perubahan zaman, evergreen explainer | ![babak](babak.png) |
| `editorial` | Latar krem terang, kartu visual membulat, tipografi tebal kontras tinggi | Kisah inspiratif modern, fakta unik, profil komunitas | ![editorial](editorial.png) |

## Cara Mencoba di Proyek Lokal

```powershell
node engine/doc_agent.mjs theme template sinema
node engine/doc_agent.mjs theme preview --guide
```

File hasil preview disimpan di `project/branding/theme-preview.png`. Opsi `--guide` menampilkan kotak merah transparan pada area UI Facebook agar posisi teks bisa diperiksa sebelum render episode.
