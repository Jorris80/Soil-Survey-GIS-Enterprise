# Database Soil Survey & GIS Sync (rebuild vanilla-JS)

Aplikasi survei tanah (titik bor + horizon) satu file, **tanpa build step**. Front-end
`index.html` bisa dibuka langsung di Apps Script (HtmlService) maupun di GitHub Pages (PWA offline).
Backend `Code.gs` (Google Sheets) tetap sama.

## Isi (5 berkas PWA + backend)
```
index.html      # Aplikasi (vanilla JS, kode terbaca — INI sumbernya)
sw.js           # Service worker (VERSI distempel OTOMATIS oleh workflow)
manifest.json
icon-192.png
icon-512.png
Code.gs         # Backend Apps Script (tempel ke editor)
.github/workflows/deploy.yml   # CI: auto-stamp versi + publish ke Pages
```

## Yang baru di rebuild ini
- **Field tekstur & pH topsoil/subsoil dikembalikan** di formulir titik bor
  (Tekstur Topsoil/Subsoil, pH H₂O Top/Sub, pH H₂O₂ Top/Sub, EC & TDS Top/Sub).
- **Combo-box (kosong / manual / dropdown CSV)** untuk:
  - Form bor: Fisiografi, Topografi, Drainase, Tekstur Topsoil, Tekstur Subsoil
  - Tabel horizon: Warna Hue, Value, Chroma, Tekstur, Konsistensi
  Semua boleh dikosongkan, diketik bebas, atau dipilih dari daftar CSV.
- **Laporan PDF** sudah menampilkan tabel Topsoil/Subsoil + tabel horizon lengkap.
- Kode **bukan minified** → tak akan hilang lagi seperti sebelumnya.

## Pakai di Apps Script
1. Tempel `Code.gs` ke project Apps Script.
2. Buat file HTML bernama **`Index`**, tempel isi `index.html`.
   (Biarkan `window.__API_URL__` kosong — otomatis pakai `google.script.run`.)
3. Deploy → Web app → Execute as **User accessing** → Anyone with Google account.

## Pakai sebagai PWA (GitHub Pages, offline)
1. Deploy `Code.gs`, salin URL `/exec`.
2. Di `index.html`, ubah `window.__API_URL__ = ... || ""` → isi URL `/exec`.
3. Push ke `main`. Workflow **otomatis menstempel versi** ke `sw.js` lalu publish.
   Aktifkan Settings → Pages → Source: **GitHub Actions**.
4. Buka di HP (online sekali) → Tambahkan ke Layar Utama → siap offline.

## Auto-versi (tidak perlu naikkan manual)
`sw.js` memakai placeholder `__VERSI__`. Setiap push, workflow menggantinya dengan
`soilsurvey-<tanggal>-<run>-<commit>` yang unik → cache lama otomatis diganti.
Ini menyelesaikan masalah "cache lama tidak ter-update" tanpa perlu edit manual.
