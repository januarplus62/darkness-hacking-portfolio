# Deploy (hosting statis, gratis)

Situs live: https://mynexusdigital.my.id (GitHub Pages, repository `januarplus62/darkness-hacking-portfolio`).

## Cara kerja
- Workflow `.github/workflows/pages.yml` berjalan saat push ke `main` dan setiap hari (03:17 UTC).
- Saat build, `scripts/build-snapshot.mjs` mengambil data GitHub (profil, repository, README, kontribusi) dan menulis `public/data/snapshot.json`.
- Build `vite --mode static` menghasilkan situs statis tanpa backend. Browser membaca `data/snapshot.json`.
- Tombol REFRESH nonaktif di mode statis. Data diperbarui oleh jadwal harian, bukan real-time.
- Token GitHub: workflow memakai `GITHUB_TOKEN` bawaan Actions di sisi build saja. Token tidak masuk ke browser.

## DNS (dikelola di Hostinger)
- `@` A: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
- `www` CNAME: januarplus62.github.io
- Record email (MX, SPF, DKIM, DMARC) tidak diubah.

## Menjalankan lokal
```bash
npm install
npm run build:static   # ambil data GitHub lalu build statis ke dist/
npm run dev            # pengembangan dengan backend (npm run api di terminal lain)
```

## Catatan
- Server Express/Node di `server/` tetap ada untuk pengembangan atau hosting Node. Tidak dipakai di GitHub Pages.
- Foto Anonymous belum ada; situs memakai ilustrasi SVG (akan memunculkan 404 untuk `/images/anonymous.jpg`, ini diharapkan).
