# DARKNESS HACKING – Personal Portfolio Januar

Website portfolio personal bertema cyberpunk/underground hacker. Data repository dan kontribusi GitHub diambil dari GitHub API yang nyata; tidak ada statistik yang dikarang.

- Domain: `https://mynexusdigital.my.id`
- GitHub: https://github.com/januarplus62/
- Repository: [Nexus-Monitoring-Rumah](https://github.com/januarplus62/Nexus-Monitoring-Rumah), [nexus-security](https://github.com/januarplus62/nexus-security)

## 1. Struktur folder

```
src/
  components/   Navbar, Hero, Terminal, Anonymous, MatrixRain, Lightning, Glitch, Keyboard,
                Profile, RepositoryCard, ContributionGraph, Contact, Footer, Sound
  hooks/        useGithub, useMediaQueries (reduced motion, performance tier, visibility), useActiveSection
  services/github/  client ke backend (browser tidak memegang token)
  types/        tipe data GitHub
  utils/        format, sound engine (Web Audio), random, daftar kalimat terminal
  styles/       Tailwind + efek CSS (glitch, scanline, RGB keyboard)
server/
  config.mjs    konfigurasi dari environment variable
  routes/       /api/github/snapshot, /api/github/refresh
  services/     github.mjs (cache), contributions.mjs (GraphQL/halaman publik), readme.mjs (parser README)
  middleware/   header keamanan, rate limit refresh
  data/         cache snapshot (dibuat otomatis, di-ignore git)
public/         favicon, images/, sounds/
tests/          unit test (vitest)
docs/           dokumentasi tambahan
```

## 2. Instalasi

Membutuhkan Node.js 20.19 atau lebih baru.

```bash
cd darkness-hacking-portfolio
npm install
cp .env.example .env        # opsional, isi GITHUB_TOKEN bila ada
```

## 3. Konfigurasi environment

| Variabel | Wajib | Keterangan |
|---|---|---|
| `GITHUB_TOKEN` | tidak | Personal access token (fine-grained, read-only, tanpa scope tambahan). Hanya dibaca backend. Jika kosong, kalender kontribusi diambil dari halaman kontribusi publik. |
| `GITHUB_USERNAME` | tidak | Default `januarplus62`. |
| `PORT` / `HOST` | tidak | Default `8787` / `127.0.0.1`. |
| `GITHUB_CACHE_TTL_MS` | tidak | Lama cache sebelum sinkronisasi ulang. Default 15 menit. |
| `GITHUB_REFRESH_COOLDOWN_MS` | tidak | Jeda minimum antar refresh manual. Default 60 detik. |
| `SITE_URL` | tidak | Domain publik untuk referensi deploy: `https://mynexusdigital.my.id`. |

Token tidak pernah dikirim ke browser, tidak ditulis di kode, dan tidak muncul di respons API (`meta.authenticated` hanya berupa boolean).

## 4. Konfigurasi GitHub API

- Data profil, repository, commit terbaru, dan README memakai GitHub REST API (tanpa token pun berfungsi untuk repository publik, dengan batas laju yang lebih rendah).
- Kalender kontribusi:
  - **Dengan `GITHUB_TOKEN`**: GitHub GraphQL API (`contributionCalendar`). Ini cara yang direkomendasikan.
  - **Tanpa token**: membaca halaman kontribusi publik `github.com/users/<user>/contributions`. Data yang ditampilkan sama, dan UI menandai sumbernya ("public page").
- Cache disimpan di `server/data/snapshot.json`. Jika API gagal, data terakhir yang tersimpan tetap ditampilkan dengan status yang jelas (`PARTIAL` / `CACHED` / `OFFLINE`).

## 5. Perintah

| Perintah | Fungsi |
|---|---|
| `npm run api` | Jalankan backend API di `127.0.0.1:8787` |
| `npm run dev` | Frontend development di `http://127.0.0.1:5173` (proxy `/api` ke backend) |
| `npm run typecheck` | Pemeriksaan TypeScript |
| `npm run lint` | ESLint |
| `npm test` | Unit test (vitest) |
| `npm run build` | Typecheck + build produksi ke `dist/` |
| `npm start` | Jalankan backend, sekaligus melayani `dist/` (produksi) |

Development: jalankan `npm run api` dan `npm run dev` di dua terminal.

## 6. Deploy ke mynexusdigital.my.id

1. `npm ci && npm run build`
2. Set environment (`GITHUB_TOKEN` opsional, `HOST=127.0.0.1`, `PORT=8787`).
3. Jalankan `npm start` sebagai service (mis. systemd), lalu arahkan reverse proxy (Nginx/Caddy) dari `mynexusdigital.my.id` ke `127.0.0.1:8787`. Backend ini melayani `dist/` dan `/api/*` sekaligus.
4. Pasang HTTPS di reverse proxy. Header keamanan (CSP, X-Frame-Options, nosniff) sudah diset backend.

Catatan: langkah DNS dan sertifikat dilakukan di sisi domain/server; repositori ini tidak mengubah DNS.

## 7. Gambar Anonymous

Karakter hooded anonymous memakai ilustrasi SVG bawaan. Untuk memakai foto berkualitas tinggi, letakkan file di `public/images/anonymous.jpg` (PNG/JPG). Komponen otomatis memakai file tersebut bila ada.

## 8. Troubleshooting

- **"Build belum ada"**: jalankan `npm run build` sebelum `npm start`.
- **Kontribusi `OFFLINE` / data tidak muncul**: cek koneksi server ke `github.com` dan `api.github.com`; jalankan `curl localhost:8787/api/github/snapshot` dan lihat field `errors`.
- **`WAIT xxs` pada tombol REFRESH**: cooldown anti-spam aktif. Tunggu hitungan mundur.
- **Rate limit GitHub (HTTP 403)**: pasang `GITHUB_TOKEN`.
- **Animasi terasa berat**: perangkat dengan CPU/RAM rendah otomatis masuk mode ringan (FPS dan kepadatan matrix dikurangi). Pengaturan OS "reduce motion" menonaktifkan animasi berat.
- **Suara tidak berbunyi**: suara default OFF; nyalakan lewat tombol speaker di navbar.

## 9. Keamanan

- Token GitHub hanya di backend melalui environment variable.
- Tidak ada hardcoded credential. Tidak ada email atau nomor telepon yang ditampilkan karena tidak tersedia.
- Header keamanan: Content-Security-Policy, X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy.
- Penyajian file statis mencegah path traversal.
- Refresh manual dibatasi cooldown agar GitHub API tidak dipanggil berlebihan.
- Teks README ditampilkan lewat renderer aman (tanpa HTML mentah).

## 10. Laporan pengujian

Yang sudah dijalankan pada lingkungan ini (Node 26.15.1, Linux):

| Pemeriksaan | Hasil |
|---|---|
| `tsc -b` (TypeScript) | Lulus, tanpa error |
| `eslint .` | Lulus, tanpa error atau warning |
| `vitest run` (unit test) | 10 dari 10 lulus (3 berkas: kalimat terminal sesuai spesifikasi, format, parser README, parser kontribusi, cooldown refresh) |
| `vite build` | Lulus. Output: JS sekitar 54 kB (gzip 18 kB), motion 161 kB, react 209 kB, CSS 39 kB |
| Backend terhadap GitHub API nyata | 2 repository, profil, commit terbaru, README (overview/fitur/instalasi), kontribusi 60 dalam setahun |
| Cooldown refresh | Permintaan kedua dalam 60 detik ditolak dengan 429 dan `Retry-After` |
| Keamanan penyajian statis | Path traversal tidak membocorkan berkas di luar `dist/`; metode POST pada halaman ditolak 405 |
| Browser headless (Chromium) | Tidak ada error konsol atau page error; hero, proyek, dan kontribusi tampil; overflow horizontal mobile 0px |
| Interaksi browser | Klik kartu membuka modal dengan data README; Esc menutup modal; tombol COPY GIT CLONE menyalin perintah yang benar; animasi mengetik selesai menampilkan SYSTEM ONLINE dan REPLAY TERMINAL; REPLAY berjalan ulang |

Yang belum diuji:
- Token GitHub dan jalur GraphQL (tidak ada token di lingkungan ini; jalur ini belum dijalankan terhadap API).
- Pengujian di perangkat fisik, Safari/Firefox, dan pembacaan layar (screen reader).
- Pengukuran performa animasi (Lighthouse / profiler FPS) dan pengujian beban.
- Efek suara: disintesis dengan Web Audio dan belum didengarkan pada perangkat nyata.
- Foto Anonymous: belum tersedia, yang tampil ilustrasi SVG.

## 11. Lisensi dan kredit

Konten dan desain milik Januar. Data repository berasal dari repository MIT milik akun yang sama.
