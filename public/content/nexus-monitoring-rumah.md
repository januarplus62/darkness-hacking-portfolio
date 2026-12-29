# NEXUS — Network Monitoring & Multi Remote Access

NEXUS adalah sistem pemantauan jaringan lokal yang berjalan di satu server Ubuntu. Isinya:

- pemantauan perangkat, Wi-Fi, traffic, ping, CCTV dan deteksi orang;
- notifikasi Telegram;
- laporan PDF/Excel/CSV;
- berita Indonesia, lokasi dan cuaca BMKG.

Dashboard-nya real-time dan bisa dibuka dari HP atau laptop di mana saja. Jalur jarak jauh utamanya Tailscale, dengan
ZeroTier, WireGuard, Cloudflare Tunnel dan HTTPS langsung sebagai alternatif. Monitoring lokal tetap berjalan walau
internet atau VPN mati.

**Teknologi:** Python 3.12+ · FastAPI/uvicorn · SQLite (WAL) · dashboard vanilla JS (tanpa build step, bisa dipasang
sebagai aplikasi/PWA) · systemd.

> Semua gambar di README ini diambil dari **instalasi demo dengan data fiktif** (perangkat 192.168.10.x, MAC
> 02:00:…, lokasi "Kantor Pusat (demo)"). Berita dan cuaca pada gambar adalah data publik saat gambar diambil.

---

## Daftar isi
1. [Fitur utama](#fitur-utama)
2. [Tampilan & penjelasan gambar](#tampilan--penjelasan-gambar)
3. [Kebutuhan sistem](#kebutuhan-sistem)
4. [TUTORIAL PENGINSTALAN & MENJALANKANNYA](#tutorial-penginstalan--menjalankannya)
5. [Tutorial penggunaan pertama](#tutorial-penggunaan-pertama)
6. [Panduan menu](#panduan-menu)
7. [Konfigurasi](#konfigurasi)
8. [Operasional harian](#operasional-harian)
9. [Keamanan & privasi](#keamanan--privasi)
10. [Struktur proyek](#struktur-proyek)
11. [Pengujian](#pengujian)
12. [Dokumentasi lanjutan](#dokumentasi-lanjutan)
13. [Keterbatasan](#keterbatasan)
14. [Laporan uji & bantuan](#laporan-uji--bantuan)
15. [Lisensi](#lisensi)

---

## Fitur utama

| Area | Yang dilakukan NEXUS |
|---|---|
| **Jaringan** | Scan otomatis perangkat di LAN (ARP + ping + TCP), vendor dari MAC, kategori, status online/offline, latensi, ping gateway |
| **Topologi** | Peta jaringan interaktif Cyber Flow di Overview: Internet, router dan perangkat online, detail per perangkat |
| **Perangkat** | Daftar, cari, beri nama, kategori, tandai "dikenal", rapikan daftar, export CSV, riwayat uptime per perangkat |
| **Wi-Fi** | Sinyal, kanal, bitrate koneksi server dan daftar jaringan di sekitar |
| **CCTV** | ONVIF/RTSP (H.264 & H.265), kredensial massal terenkripsi, live view lewat server, Video Wall, mode NOC/TV |
| **Deteksi & Alarm Orang** | YOLOX-tiny di CPU server: kotak di sekitar orang, dan alarm + album foto ke Telegram pada jam yang diatur |
| **Notifikasi** | Notification Center, aturan per kategori, kanal Telegram, webhook dan e-mail (SMTP), bot Telegram dengan perintah (/laporan, /speedtest, /wifi, …) |
| **Laporan** | PDF / Excel / CSV dari riwayat database, laporan otomatis harian/mingguan ke Telegram |
| **Berita Indonesia** | Agregator RSS 15 portal berita, kategori otomatis, breaking news ticker, pemantauan sumber |
| **Lokasi & Cuaca** | Cuaca real-time (Open-Meteo), prakiraan BMKG per desa, peringatan dini BMKG, peta Leaflet/OSM |
| **Remote Access** | Tailscale (utama), ZeroTier, WireGuard, Cloudflare Tunnel, HTTPS langsung, dengan pemeriksaan kesehatan tiap jalur |
| **Keamanan** | Argon2id, sesi + CSRF, peran/hak akses, 2FA TOTP, rate limit, audit log, secret AES-256-GCM, Firewall Management |
| **Keamanan Server** | Pantau SSH (brute-force, login root, IP baru), port terbuka, port scan, UFW, Fail2ban, koneksi, proses berat, integritas file, user/sudo, auditd/AIDE, checklist hardening — hanya memantau |
| **Operasional** | systemd + watchdog, auto recovery, backup terverifikasi, System Health, logout otomatis setelah 30 menit tidak aktif |

---

## Tampilan & penjelasan gambar

### 1. Halaman login
![Login](docs/images/01-login.png)

- Setiap akses wajib login NEXUS. Berada di LAN atau VPN **tidak** otomatis memberi hak apa pun.
- Password disimpan sebagai hash Argon2id.
- Setelah beberapa kali gagal, akun dikunci sementara (rate limit).
- Tombol **Musik** memutar musik latar opsional untuk sapaan.

### 2. Sapaan setelah login
![Sapaan](docs/images/02-welcome.png)

Setelah login pertama, NEXUS menanyakan nama untuk sapaan. Nama ini hanya disimpan di browser itu. Popup sapaan juga
muncul saat keluar.

### 3. Overview (halaman utama)
![Overview dengan Network Topology](docs/images/03-overview.png)

**Network Topology** menampilkan jaringan secara langsung: Internet → router → semua perangkat yang sedang online.

- **Garis bergerak** menandakan perangkat online, bukan jumlah data yang lewat.
- **Warna ikon** menunjukkan sejak kapan perangkat dikenal: biru 0–3 hari, cyan >3–7 hari, hijau >7 hari.
- **Klik atau ketuk ikon** untuk membuka detail perangkat. **Geser ikon**, dan ikon kembali sendiri ke tempatnya.
- **Perangkat offline** dikelompokkan dan bisa ditampilkan lewat tombol di kanan bawah.
- **Animasi** bisa diringankan atau dimatikan, dan kecepatannya bisa diatur.

![Detail perangkat di Network Topology](docs/images/17-topology-detail.png)

Data yang tidak diketahui ditulis **Unknown** atau **Not Available**, tidak pernah dikarang. Panduan lengkap:
[docs/TOPOLOGY.md](docs/TOPOLOGY.md).

Di bawah topologi ada kesehatan server, cuaca, traffic, remote access, ringkasan dan aktivitas live:

![Bagian bawah Overview](docs/images/18-overview-status.png)

| Bagian | Penjelasan |
|---|---|
| Bar atas | Jam, sisa waktu sesi (logout otomatis setelah 30 menit tidak aktif), musik, indikator **Live** (WebSocket tersambung), lonceng notifikasi, akun |
| **Breaking News ticker** | Judul berita terbaru dari portal Indonesia, ditambah chip cuaca lokasi NEXUS. Bisa disembunyikan dengan ✕ |
| CPU / Memori / Disk / Uptime / Kondisi server | Kesehatan server NEXUS secara real-time |
| **NEXUS Environment Status** | Suhu, kondisi, peluang hujan dan waktu pembaruan di lokasi NEXUS. Label **STALE DATA** muncul bila data tidak segar |
| Traffic interface server | Kecepatan download/upload tiap interface jaringan server |
| Remote access | Status setiap jalur akses jarak jauh |
| Ringkasan | Jumlah perangkat dan CCTV online/offline, ping gateway, dan sinyal Wi-Fi |
| Aktivitas live | Kejadian terbaru sistem |

### 4. Network Monitoring
![Network Monitoring](docs/images/04-network.png)

- Status scan jaringan: interval, durasi, subnet, dan bukti per metode deteksi.
- Ping gateway: RTT, packet loss dan grafik RTT.
- **Scan sekarang** menjalankan pemindaian manual.

### 5. Device Management
![Device Management](docs/images/05-devices.png)

- Daftar semua perangkat yang pernah terlihat: nama, IP, MAC, vendor, kategori, status, latensi dan waktu terakhir
  terlihat.
- Filter tersedia per status, kategori, waktu, "dikenal" dan "bernama".
- Perangkat yang juga terdaftar sebagai kamera diberi label `kamera: …`.
- **Rapikan daftar** membantu menghapus atau menggabungkan entri lama.
- **Tandai halaman ini dikenal** menandai perangkat yang sudah diverifikasi.
- **Export CSV** mengunduh daftarnya.

### 6. CCTV Monitoring
![CCTV Monitoring](docs/images/06-cctv.png)

- Setiap kartu menampilkan status online/offline, IP, lokasi, waktu respon, hasil uji RTSP/ONVIF dan status
  kredensial.
- Tombol **Snapshot**, **Live** dan **Detail** ada di setiap kartu.
- Video ditarik oleh server NEXUS. Port RTSP kamera tidak pernah dibuka ke internet.
- Tombol di bagian atas:
  - **Cari kamera (ONVIF)** mencari kamera otomatis;
  - **Impor dari perangkat** mengambil kamera dari Device Management;
  - **Kredensial massal** menyimpan user/password untuk semua kamera sekaligus.

### 7. Lokasi & Cuaca
![Lokasi & Cuaca](docs/images/07-weather.png)

- **Lokasi NEXUS** berisi:
  - desa/kelurahan, kecamatan, kota/kabupaten, provinsi, negara dan koordinat;
  - kode wilayah BMKG, yang bisa diganti dengan tombol **Ganti**.
- **Cuaca Saat Ini** (Open-Meteo) berisi suhu, suhu terasa, kelembapan, angin, tekanan, awan, curah hujan, UV, jarak
  pandang, matahari terbit/terbenam dan peluang hujan.
- **Peringatan Dini Cuaca BMKG** menunjukkan apakah ada peringatan yang wilayahnya mencakup lokasi ini. Peringatan
  untuk wilayah lain bisa dibuka di bawahnya.
- Di bawah gambar ini (gulir) ada:
  - prakiraan 24 jam beserta grafik;
  - prakiraan 7 hari;
  - prakiraan resmi BMKG per desa;
  - peta interaktif;
  - status koneksi API.
- Tombol di bagian atas:
  - **Detect My Location** memakai lokasi browser, dan selalu minta persetujuan dulu;
  - **Refresh Location** memperbarui data;
  - **Open Google Maps** membuka koordinat di Google Maps;
  - **Manual Location** mencari nama tempat atau mengisi koordinat.

### 8. Berita Indonesia
![Berita Indonesia](docs/images/08-news.png)

- Ringkasan berisi jumlah berita tersimpan, breaking news, sumber online dan waktu pembaruan terakhir.
- Berita bisa difilter per kategori: Nasional, Politik, Ekonomi, Bisnis, Teknologi, Kriminal, Hukum, Internasional,
  Olahraga, Hiburan, Kesehatan, Pendidikan dan Lingkungan.
- Tersedia pencarian dan filter per sumber.
- Setiap kartu menampilkan sumber dan tautan **Baca selengkapnya** ke situs aslinya. NEXUS hanya menyimpan judul dan
  ringkasan RSS.
- Tab **Pemantauan Sumber** menampilkan status setiap portal: online/offline, waktu respon dan error terakhir.

### 9. Notification Center
![Notification Center](docs/images/09-notifications.png)

- Semua notifikasi diurutkan dari yang terbaru, dengan tingkat **kritis / peringatan / info**.
- Notifikasi bisa difilter dan ditandai sudah dibaca.
- Tab **Aturan & kanal** mengatur kategori mana yang dikirim ke Telegram/webhook dengan masa jeda untuk kejadian
  berulang dan batas kesehatan server.
- Tab **Log pengiriman** mencatat setiap pengiriman, berhasil maupun gagal.

### 10. Reports
![Reports](docs/images/10-reports.png)

- Pilih periode (sampai 92 hari) dan bagian laporan, lalu tekan **Export PDF / Excel / CSV**.
- **Laporan otomatis ke Telegram** bisa dikirim harian atau mingguan pada jam tertentu, dalam format PDF/Excel/CSV.
  **Kirim sekarang** mengirimnya langsung.

### 11. Remote Access Center
![Remote Access Center](docs/images/11-remote.png)

- Memantau dan mengatur jalur akses jarak jauh: Tailscale, ZeroTier, WireGuard, Cloudflare Tunnel dan HTTPS langsung.
- Status setiap jalur: CONNECTED / DEGRADED / NOT CONFIGURED, beserta latensi dan error terakhir.
- Tombol per jalur:
  - **Periksa** menjalankan pemeriksaan;
  - **Panduan** membuka langkah pemasangan;
  - **Aktifkan** menyalakan jalur;
  - **Kelola** mengatur konfigurasinya.
- **Prioritas** menentukan jalur mana yang dipakai lebih dulu.

### 12. Security Center
![Security Center](docs/images/12-security.png)

- Ringkasan pengguna, sesi aktif, akun terkunci dan login gagal.
- Kelola pengguna: tambah, ubah peran, kunci/buka, reset 2FA.
- **Audit log** mencatat siapa melakukan apa, kapan dan dari IP mana, dan bisa diekspor ke CSV.
- **Riwayat login** semua pengguna.

### 13. Mode NOC / TV
![Mode NOC](docs/images/13-noc.png)

Tampilan layar penuh untuk monitor kantor atau TV:

- status keseluruhan, misalnya **PERLU PERHATIAN** atau **SEMUA NORMAL**;
- kartu gateway, perangkat, CCTV, alert, traffic, server dan remote access;
- rotasi gambar kamera;
- daftar "Butuh perhatian" dan kejadian terbaru.

Tekan **F** untuk layar penuh. Layar dijaga tetap menyala.

### 14. Riwayat Uptime
![Riwayat Uptime](docs/images/14-uptime.png)

- Uptime per perangkat atau kamera dalam 24 jam, 7, 30 atau 90 hari.
- Setiap kotak adalah satu rentang waktu: hijau online, merah offline.
- Ditampilkan juga jumlah kejadian offline, lama offline dan cakupan data. Bisa diekspor ke CSV.

### 15. Tampilan HP
| Overview | Lokasi & Cuaca |
|---|---|
| ![HP Overview](docs/images/15-mobile-overview.png) | ![HP Cuaca](docs/images/16-mobile-weather.png) |

Dashboard menyesuaikan diri dengan layar HP. Menu dibuka lewat tombol ☰, dan dashboard bisa dipasang ke layar utama
Android sebagai aplikasi (PWA).

---

## Kebutuhan sistem

| Komponen | Kebutuhan |
|---|---|
| OS | Ubuntu Server/Desktop **26.04 LTS** (versi lain hanya dengan `--force-os`) |
| CPU / RAM | 2 core / 2 GB minimum. Disarankan 4 core / 4 GB+ bila memakai deteksi orang dan banyak kamera |
| Disk | ±1 GB untuk aplikasi + database (riwayat 90 hari) |
| Python | 3.12 atau lebih baru |
| Paket wajib | `python3 python3-venv iproute2 iputils-ping curl ca-certificates` |
| Paket disarankan | `ffmpeg` (CCTV), `iw` + `network-manager` (Wi-Fi), `arp-scan` (database vendor MAC) |
| Paket opsional | `nmap`, `sqlite3` |
| Jaringan | Server terhubung ke LAN yang ingin dipantau. Internet hanya untuk Telegram, berita, cuaca dan remote access |

Paket Python ada di [`requirements.txt`](requirements.txt): FastAPI, uvicorn, argon2-cffi, cryptography, httpx,
PyYAML, OpenCV (deteksi orang), reportlab dan xlsxwriter (laporan). Semuanya dipasang otomatis oleh installer.

---

## TUTORIAL PENGINSTALAN & MENJALANKANNYA

Satu perintah, `sudo bash setup.sh`, mengerjakan semuanya di Ubuntu 26.04: memeriksa server, menyalin NEXUS ke
`/opt/nexus-network/nexus`, memasang paket, membuat database dan akun admin, lalu menyalakan NEXUS. Anda hanya menjawab
`y` dan mengetik password admin.

### Langkah 1 — Ambil kode NEXUS
Pilih salah satu. Kode boleh ditaruh di folder mana saja, termasuk folder home.

**A. Dengan Git** (disarankan, supaya mudah diperbarui). Repository ini publik, jadi tidak perlu akun GitHub:
```bash
sudo apt update && sudo apt install -y git
git clone https://github.com/januarplus62/Nexus-Monitoring-Rumah.git nexus
cd nexus
```

**B. Dengan ZIP atau flashdisk.** Di GitHub tekan **Code → Download ZIP**, salin ke server, lalu:
```bash
sudo apt update && sudo apt install -y unzip
unzip Nexus-Monitoring-Rumah-main.zip
cd Nexus-Monitoring-Rumah-main
```

### Langkah 2 — Lihat rencananya dulu (opsional)
```bash
bash setup.sh --dry-run
```
Hanya memeriksa server dan menampilkan rencana. Tidak ada yang diubah.

### Langkah 3 — Pasang
```bash
sudo bash setup.sh
```
1. Jawab `y` saat ditanya **Lanjutkan?**
2. Ketik password untuk akun `admin` dua kali, minimal 12 karakter. Password tidak tampil saat diketik.
3. Tunggu sampai muncul **NEXUS SIAP DIPAKAI**. Lamanya tergantung kecepatan internet.

| Opsi | Kegunaan |
|---|---|
| `--admin NAMA` | username administrator selain `admin` |
| `--target DIR` | folder pemasangan lain (bukan di `/home`) |
| `--yes` | tanpa pertanyaan konfirmasi |
| `--force-os` | lanjutkan di Ubuntu selain 26.04 (belum diuji) |

`setup.sh` tidak mengubah firewall, router atau VPN, tidak menimpa NEXUS yang sudah ada, dan tidak menghapus data. Bila
terhenti di tengah jalan, perbaiki penyebab yang ditampilkan lalu jalankan lagi.

### Langkah 4 — Buka dashboard
Demi keamanan, dashboard hanya bisa dibuka dari server itu sendiri sampai Anda mengatur akses lain.

| Dari | Cara |
|---|---|
| Server itu sendiri | buka `http://127.0.0.1:8000/` |
| Laptop di jaringan yang sama | jalankan `ssh -L 8000:127.0.0.1:8000 user@IP-SERVER`, biarkan terbuka, lalu buka `http://127.0.0.1:8000/` di laptop |
| HP, atau dari mana saja | pasang Tailscale, lihat bagian opsional di bawah |

Login dengan akun dari langkah 3, lalu ikuti [Tutorial penggunaan pertama](#tutorial-penggunaan-pertama).

### Menjalankan NEXUS
NEXUS langsung berjalan setelah dipasang dan **menyala otomatis setiap server dihidupkan**.

| Keperluan | Perintah |
|---|---|
| Melihat status | `systemctl status nexus` |
| Menyalakan | `sudo systemctl start nexus` |
| Mematikan | `sudo systemctl stop nexus` |
| Memulai ulang | `sudo systemctl restart nexus` |
| Melihat log langsung | `journalctl -u nexus -f` (keluar: Ctrl+C) |
| Mengecek kesehatan | `/opt/nexus-network/nexus/scripts/health_check.sh` |

### Bila ada masalah
| Gejala | Solusi |
|---|---|
| `tidak bisa menghubungi pypi.org` | periksa internet server, lalu ulangi |
| `NEXUS sudah terpasang` atau `sudah berisi file` | jalankan `sudo bash /opt/nexus-network/nexus/setup.sh` |
| `port 8000 is already in use` | hentikan program yang memakainya; cari dengan `sudo ss -ltnp 'sport = :8000'` |
| Dashboard tidak terbuka | lihat penyebabnya: `journalctl -u nexus -n 50` |
| Lupa password admin | `cd /opt/nexus-network/nexus && sudo -u nexus .venv/bin/python -m security.manage reset-password admin` |

Masalah lain: [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) atau [laporkan kepada pembuatnya](#laporan-uji--bantuan). Rincian teknis: [docs/INSTALLATION.md](docs/INSTALLATION.md).

> **Privasi:** setiap pemasangan berdiri sendiri, dengan database, akun dan kunci enkripsi baru. NEXUS di server lain tidak
> bisa melihat server, perangkat, CCTV atau Wi-Fi Anda. Jangan membagikan folder `data/`, karena isinya database dan kunci Anda.

> Perintah di bagian opsional berikut dijalankan dari folder NEXUS: `cd /opt/nexus-network/nexus`

### Opsional (disarankan) — Akses dari HP/laptop lewat Tailscale
```bash
sudo scripts/install_tailscale.sh --userspace   # Tailscale khusus NEXUS (terpisah dari Tailscale sistem)
sudo scripts/check_tailscale.sh                 # cek status (read-only)
```
1. Login ke akun Tailscale Anda saat diminta.
2. Pasang aplikasi **Tailscale** di HP (Play Store / App Store) dan login ke tailnet yang sama.
3. Buka `https://nexus-server.<tailnet-anda>.ts.net/` di browser HP. Sertifikatnya HTTPS asli dari Let's Encrypt.
4. Di Chrome Android: menu ⋮ → **Tambahkan ke layar utama**, supaya NEXUS tampil seperti aplikasi.

Detail ACL dan pemecahan masalah ada di [docs/TAILSCALE.md](docs/TAILSCALE.md) dan [docs/DASHBOARD.md](docs/DASHBOARD.md).

### Opsional — Firewall Management
```bash
sudo scripts/install-firewall-helper.sh
```
Perintah ini memasang helper root kecil (`nexus-fw`) agar NEXUS bisa memblokir perangkat dari server. Penjelasan
lengkapnya ada di [docs/FIREWALL.md](docs/FIREWALL.md).

### Opsional — Keamanan Server
```bash
sudo scripts/install-security-helper.sh          # helper baca-saja nexus-sec (log SSH, UFW, Fail2ban, port)
scripts/install-auditd-aide.sh --plan            # lihat rencana auditd + AIDE, lalu: sudo … --apply
```
Keduanya tidak mengubah sshd, UFW atau Fail2ban. Penjelasan lengkap ada di
[docs/SERVER_SECURITY.md](docs/SERVER_SECURITY.md).

---

## Tutorial penggunaan pertama

Urutan yang disarankan setelah login pertama:

1. **Ganti password dan aktifkan 2FA**: menu **Settings & Akun** → *Two-factor authentication*. Pindai QR dengan
   Google Authenticator atau aplikasi sejenis, lalu simpan 10 kode cadangan.
2. **Tunggu scan jaringan pertama** (±1 menit), lalu buka **Device Management**:
   - beri nama perangkat penting (Router Utama, NVR, PC Admin, …);
   - perbaiki kategori bila keliru;
   - pilih perangkat yang sudah Anda kenali, lalu tekan **Tandai halaman ini dikenal**. Perangkat baru yang belum
     dikenal akan menimbulkan notifikasi.
3. **Tambahkan kamera CCTV** lewat menu **CCTV Monitoring**:
   - tekan **Cari kamera (ONVIF)** atau **Impor dari perangkat**; untuk kamera tertentu pakai **Tambah kamera** (IP,
     port, dan channel DVR bila ada);
   - tekan **Kredensial massal**, lalu isi user/password kamera sekali untuk semua kamera. Kredensial disimpan
     terenkripsi, dan NEXUS otomatis membaca profil stream lewat ONVIF serta menguji login RTSP;
   - isi kolom **Lokasi** setiap kamera (Gerbang, Gudang, …) agar Video Wall bisa difilter per grup.
4. **Hubungkan Telegram** lewat **Notification Center** → **Aturan & kanal**:
   - buat bot lewat @BotFather, salin tokennya, lalu isi token dan chat ID Anda;
   - tekan **Kirim tes**;
   - pilih kategori yang dikirim, misalnya perangkat offline, kamera mati, peringatan dini BMKG dan alarm orang;
   - perintah bot (/laporan, /speedtest, /wifi, /album, /alarm, /restart) hanya menjawab chat yang terdaftar.
5. **Atur lokasi NEXUS** lewat menu **Lokasi & Cuaca**:
   - tekan **Detect My Location** (perlu HTTPS) atau **Manual Location**;
   - periksa wilayah BMKG, lalu tekan **Jadikan lokasi NEXUS**. Setelah itu cuaca tampil di Overview dan ticker, dan
     peringatan dini BMKG untuk lokasi tersebut dikirim sebagai notifikasi.
6. **Jadwalkan laporan otomatis** lewat **Reports** → *Laporan otomatis ke Telegram* (misalnya harian jam 07.00,
   format PDF).
7. **(Opsional) Alarm Orang** lewat menu **Alarm Orang**: pilih kamera dan jam aktif (misalnya 22.00–05.00). Bila ada
   orang terdeteksi, foto dikirim ke Telegram.
8. **(Opsional) Monitor kantor**: buka **Mode NOC / TV** atau **Video Wall** di layar besar, lalu tekan **F** untuk
   layar penuh.

---

## Panduan menu

| Menu | Kegunaan | Dokumentasi |
|---|---|---|
| Overview | Topologi jaringan interaktif Cyber Flow ([docs/TOPOLOGY.md](docs/TOPOLOGY.md)), kesehatan server, cuaca, traffic, remote, perangkat, CCTV | — |
| Network Monitoring | Status scan, ping gateway, interface | — |
| Device Management | Daftar dan pengelolaan perangkat | — |
| Wi-Fi Monitoring | Sinyal dan jaringan Wi-Fi di sekitar server | — |
| CCTV Monitoring | Kamera, snapshot, live view, kredensial | bagian [CCTV](#cctv-lebih-lanjut) |
| Riwayat Uptime | Uptime perangkat dan kamera per periode | — |
| Mode NOC / TV | Tampilan layar penuh untuk monitor kantor | — |
| Video Wall | Banyak kamera sekaligus (2×2 … 5×4) dengan deteksi orang | bagian [CCTV](#cctv-lebih-lanjut) |
| Alarm Orang | Alarm + foto ke Telegram bila ada orang pada jam tertentu | [ALARM](docs/ALARM.md) |
| Lokasi & Cuaca | Lokasi, cuaca, prakiraan BMKG, peringatan dini, peta | [WEATHER](docs/WEATHER.md) |
| Berita Indonesia | Agregator berita dan pemantauan sumber | [NEWS](docs/NEWS.md) |
| Traffic Monitoring | Grafik traffic interface server | — |
| Remote Access Center | Jalur akses jarak jauh dan pemeriksaannya | [REMOTE_ACCESS](docs/REMOTE_ACCESS.md) |
| Security Center | Pengguna, audit log, riwayat login | [SECURITY](docs/SECURITY.md) |
| Keamanan Server | SSH, port, port scan, UFW/Fail2ban, koneksi, integritas, hardening (hanya memantau) | [SERVER_SECURITY](docs/SERVER_SECURITY.md) |
| Firewall Management | Blokir perangkat ke/dari server (dengan konfirmasi otomatis-batal) | [FIREWALL](docs/FIREWALL.md) |
| Notification Center | Notifikasi, aturan, kanal Telegram/webhook/e-mail | [NOTIFICATIONS](docs/NOTIFICATIONS.md) |
| Reports | Export PDF/Excel/CSV, laporan otomatis | [REPORTS](docs/REPORTS.md) |
| Settings & Akun | Password, 2FA, preferensi | [SECURITY](docs/SECURITY.md) |
| System Health | CPU, memori, disk, modul, database, auto recovery | [TROUBLESHOOTING](docs/TROUBLESHOOTING.md) |

**Peran pengguna:** `admin` bisa semua; `operator` mengelola perangkat, kamera dan notifikasi; `viewer` hanya
melihat. Hak tambahan seperti `cameras.live` dan `audit.view` diatur per peran.

### CCTV lebih lanjut
- **Kamera tanpa ONVIF**:
  - buka Detail kamera → **Deteksi RTSP**;
  - NEXUS mencoba 23 format URL RTSP umum (Hikvision, Dahua, Uniview, Reolink, TP-Link, XMEye, Tiandy, Axis, …)
    hanya dengan DESCRIBE;
  - pencarian berhenti pada login pertama yang ditolak, sehingga akun kamera tidak terkunci.
- **H.265 dan H.264** didukung. Live view dan snapshot di-transcode FFmpeg ke JPEG, sehingga tampil di semua browser.
- **Kamera lewat DVR/NVR**:
  - Tambah kamera → isi IP = IP DVR dan **Channel DVR/NVR** = nomor channel;
  - lalu jalankan **Kredensial massal**. NEXUS memilih profil stream milik channel itu.
- **Video Wall**:
  - tata letak 2×2 / 3×3 / 4×4 / 5×4, filter **Grup** berdasarkan lokasi kamera, dan pindah halaman otomatis;
  - pengakses jarak jauh dibatasi minimal 5 detik per pembaruan agar hemat kuota.
- **Deteksi orang**:
  - warna kotak: **hijau** untuk gambar berwarna, **magenta** untuk mode malam/infrared; kotak tebal berdenyut berarti
    orangnya bergerak;
  - batas beban CPU diatur dengan `cameras.detect_per_second` (bawaan 3), dan seluruh fitur dimatikan dengan
    `cameras.person_detection: 0`.

---

## Konfigurasi

File utama: [`config/nexus.yaml`](config/nexus.yaml). Isinya interval scan, ping, Wi-Fi dan kamera; keamanan sesi;
listener proxy; berita; dan cuaca. Setelah mengubahnya, jalankan `sudo systemctl restart nexus`.

Setiap nilai bisa ditimpa dengan environment variable `NEXUS_<KEY>`, atau lewat file `.env`. Salin
[`.env.example`](.env.example) menjadi `.env` untuk itu. File `.env` **tidak** boleh di-commit karena sudah ada di
`.gitignore`.

**Secret tidak pernah ditaruh di file konfigurasi.** Ini termasuk password kamera, token Telegram, Cloudflare dan
ZeroTier, kunci WireGuard dan secret webhook. Semuanya dimasukkan lewat dashboard dan disimpan terenkripsi AES-256-GCM
di database. Kunci induknya ada di `data/secrets/master.key`, atau di `NEXUS_MASTER_KEY` bila diisi.

Contoh pengaturan cuaca dan berita:
```yaml
weather:
  enabled: 1
  interval_minutes: 10   # Open-Meteo (10-15)
  bmkg_minutes: 60       # prakiraan BMKG (30-720)
  alerts_minutes: 10     # peringatan dini BMKG (5-60)
```

---

## Operasional harian
```bash
sudo systemctl start nexus        # menjalankan (otomatis saat boot)
sudo systemctl stop nexus         # menghentikan
sudo systemctl restart nexus      # restart (setelah update kode/konfigurasi)
systemctl status nexus            # status
journalctl -u nexus -f            # log langsung
scripts/health_check.sh           # cek API sehat
scripts/check_updates.sh          # cek script, versi requirements, paket Ubuntu & service (baca-saja)
sudo scripts/check_tailscale.sh   # status remote Tailscale

# akun (jalankan di folder nexus)
sudo -u nexus .venv/bin/python -m security.manage list-users
sudo -u nexus .venv/bin/python -m security.manage reset-password <username>
sudo -u nexus .venv/bin/python -m security.manage unlock <username>
sudo -u nexus .venv/bin/python -m security.manage reset-2fa <username>

# backup database (terverifikasi) & pemulihan
sudo -u nexus .venv/bin/python -m database.manage backup
sudo -u nexus .venv/bin/python -m database.manage check
```
NEXUS juga membuat backup database otomatis setiap hari (bawaan disimpan 7). Detail pemulihan ada di
[docs/BACKUP_RECOVERY.md](docs/BACKUP_RECOVERY.md).

**Pengecekan versi & sistem** — `scripts/check_updates.sh` hanya memeriksa dan mencetak perintah yang disarankan; tidak
memasang atau me-restart apa pun dan tidak butuh sudo. Opsi: `--offline`, `--with-tests` (ikut menjalankan pytest),
`--output FILE`, `--strict`. Exit code 1 bila ada FAIL. Jalankan langsung di terminal.

**Update ke versi baru:**
```bash
cd /opt/nexus-network/nexus && git pull
sudo scripts/install.sh          # memasang dependensi baru dan migrasi database bila ada
sudo systemctl restart nexus     # lalu tekan Ctrl+F5 di browser
```

**Dependabot** ([.github/dependabot.yml](.github/dependabot.yml)) memeriksa dependensi Python setiap Senin pukul 08.00 WIB dan membuat
pull request otomatis; perbaikan kerentanan dibuat kapan saja. GitHub Actions ([tests.yml](.github/workflows/tests.yml)) menjalankan
pytest di setiap pull request: merge hanya bila centang hijau, lalu jalankan langkah update di atas:
merge di GitHub tidak mengubah server.

---

## Keamanan & privasi
- **Login dan sesi:**
  - login wajib di semua akses; password di-hash dengan Argon2id;
  - sesi memakai cookie HttpOnly dan token CSRF;
  - rate limit dan penguncian akun;
  - 2FA TOTP opsional.
- **Peran dan audit:** hak akses per peran (RBAC), dan semua tindakan penting tercatat di **audit log**.
- **Header keamanan:** CSP ketat (`'self'`, tanpa CDN) dan `Permissions-Policy` (kamera/mikrofon mati, geolokasi
  hanya untuk halaman NEXUS sendiri).
- **Log:** password, token, `rtsp://user:pass@` dan auth key otomatis disamarkan.
- **CCTV:** port RTSP kamera tidak pernah dibuka ke internet; video selalu lewat server NEXUS yang sudah login.
- **Lokasi browser:** hanya diambil setelah persetujuan pengguna, tidak disimpan di server dan tidak dicatat di log.
- **Berita:** hanya judul dan ringkasan RSS, ditampilkan dengan tautan ke sumber aslinya.

Detail lengkap ada di [docs/SECURITY.md](docs/SECURITY.md).

---

## Struktur proyek
```
nexus/
├── app.py                  aplikasi FastAPI, merangkai semua modul
├── config.py, config/      konfigurasi (tanpa secret)
├── core/                   engine, scheduler, event bus, system health, auto recovery, command runner
├── database/               koneksi SQLite, migrasi 001–016, repository, CLI (migrate/backup/restore/check)
├── monitoring/             network discovery, klasifikasi, device manager, ping, Wi-Fi, traffic, uptime, OUI
├── cameras/                CCTV: RTSP, ONVIF, discovery, live stream (FFmpeg → MJPEG), deteksi orang, alarm
├── nexus_remote/           Remote Access Manager + Tailscale/ZeroTier/WireGuard/Cloudflare/HTTPS
├── security/               Argon2id, sesi, CSRF, RBAC, 2FA, rate limit, audit, secret store AES-256-GCM
├── notifications/          aturan notifikasi, kanal Telegram/webhook, bot Telegram, antrean pengiriman
├── news/                   agregator berita RSS Indonesia
├── weather/                lokasi & cuaca (Open-Meteo, BMKG, Nominatim/OSM), data kode wilayah
├── firewall/               Firewall Management + helper root nexus-fw (nftables)
├── reports/                laporan PDF/Excel/CSV + jadwal Telegram
├── api/                    REST API + WebSocket
├── static/                 web dashboard (vanilla JS, CSS, PWA, Leaflet)
├── models/                 model deteksi orang YOLOX-tiny (Apache-2.0)
├── acceptance/             acceptance test runner
├── scripts/                installer, backup, health check, unit systemd
├── tests/                  pytest (unit & integrasi, tanpa akses jaringan nyata)
└── docs/                   dokumentasi + docs/images (gambar README)
```
`data/` (database, kunci master, state Tailscale, backup) dan `logs/` dibuat saat instalasi. Keduanya milik user
`nexus` (izin 0700) dan **tidak** termasuk dalam repository.

---

## Pengujian
```bash
.venv/bin/python -m pip install -r requirements-dev.txt
.venv/bin/python -m pytest -q                       # unit & integrasi (±3 menit)
sudo -u nexus .venv/bin/python -m acceptance.runner --out /tmp/nexus-acceptance --record data/nexus.db
```
Hasil terakhir: **487 passed, 2 skipped**. Tes tidak menyentuh jaringan nyata, karena layanan luar diganti respons
tiruan. Panduan lengkapnya ada di [docs/TESTING.md](docs/TESTING.md).

---

## Dokumentasi lanjutan
[INSTALLATION](docs/INSTALLATION.md) · [DASHBOARD & Android](docs/DASHBOARD.md) · [TAILSCALE](docs/TAILSCALE.md) ·
[REMOTE_ACCESS](docs/REMOTE_ACCESS.md) · [SECURITY](docs/SECURITY.md) · [SERVER_SECURITY](docs/SERVER_SECURITY.md) · [FIREWALL](docs/FIREWALL.md) ·
[NOTIFICATIONS](docs/NOTIFICATIONS.md) · [REPORTS](docs/REPORTS.md) · [ALARM](docs/ALARM.md) · [NEWS](docs/NEWS.md) ·
[WEATHER](docs/WEATHER.md) · [BACKUP_RECOVERY](docs/BACKUP_RECOVERY.md) · [TROUBLESHOOTING](docs/TROUBLESHOOTING.md) ·
[TESTING](docs/TESTING.md)

---

## Keterbatasan
- **Traffic per perangkat** tidak bisa diukur, karena server bukan gateway LAN. Yang diukur hanya traffic interface
  server.
- **Firewall Management** hanya mengatur akses perangkat ke/dari server NEXUS. Untuk memutus internet perangkat,
  gunakan MAC filter di router.
- **Deteksi orang dan Alarm Orang:**
  - bukan pengenalan wajah, dan tidak merekam video;
  - orang yang kecil, jauh atau tertutup bisa terlewat.
- **Video Wall** mengirim JPEG asli kamera, ±90 KB per kotak per pembaruan. Di HP pakai 2×2 dengan interval 10
  detik bila kuota terbatas.
- **Laporan:** periode maksimal 92 hari, dibatasi retensi riwayat (bawaan 90 hari). Laporan otomatis hanya dikirim ke
  Telegram.
- **2FA** opsional per pengguna, dan belum bisa diwajibkan per peran.
- **Cuaca dan geolokasi:**
  - geolokasi browser hanya bisa lewat HTTPS atau localhost;
  - prakiraan BMKG hanya untuk wilayah Indonesia;
  - kode desa BMKG dicocokkan berdasarkan nama, jadi periksa dan ganti bila keliru.
- **Berita:** situs yang menolak permintaan otomatis (HTTP 403) ditandai offline dan tidak dipaksa.
- **Subnet routing** (akses langsung ke LAN dari tailnet) sengaja tidak diaktifkan.
- **Database:** SQLite tidak dienkripsi penuh. Yang dienkripsi per kolom adalah secret-nya.
- **Keamanan Server** hanya memantau: tidak mengubah sshd/UFW/Fail2ban dan tidak memblokir IP. Tanpa helper
  `nexus-sec`, brute-force dan port scan tidak terdeteksi oleh NEXUS (lihat [SERVER_SECURITY](docs/SERVER_SECURITY.md)).

---

## Laporan uji & bantuan
Sudah mencoba NEXUS di server Anda? Hasil berhasil maupun gagal sama-sama membantu.

| Keperluan | Lewat |
|---|---|
| Melaporkan hasil uji, error atau kerusakan | [**Isi formulir laporan uji**](https://github.com/januarplus62/Nexus-Monitoring-Rumah/issues/new?template=laporan-uji.yml) (perlu akun GitHub) |
| Tidak punya akun GitHub, atau laporannya memuat hal rahasia atau celah keamanan | Email [admin](mailto:admin@mynexusdigital.my.id) |

Sertakan versi Ubuntu, langkah yang dilakukan, dan hasil `journalctl -u nexus -n 50 --no-pager`. Laporan di GitHub bisa
dibaca semua orang, jadi hapus dulu password, token, IP publik dan data pribadi lainnya.

NEXUS tidak mengirim data pemakaian apa pun kepada pembuatnya, jadi kerusakan hanya diketahui bila Anda melaporkannya.

---

## Lisensi
NEXUS memakai [lisensi MIT](LICENSE), Copyright (c) 2026 Dani. Anda bebas memakai, mengubah dan membagikannya, asalkan
pemberitahuan hak cipta dan lisensi tetap disertakan. Perangkat lunak ini diberikan tanpa jaminan.

Komponen pihak ketiga di repository ini tetap memakai lisensinya sendiri:

| Komponen | Lisensi |
|---|---|
| Leaflet (`static/vendor/leaflet`) | [BSD-2-Clause](static/vendor/leaflet/LICENSE) |
| Model YOLOX-tiny, Megvii (`models`) | [Apache-2.0](models/LICENSE) |
| Kode wilayah Indonesia, Cahya DSN (`weather/data`) | [MIT](weather/data/LICENSE) |

---
```
**Perancangan System By Dani**
**Code By Claude Opus 5.5**
```
