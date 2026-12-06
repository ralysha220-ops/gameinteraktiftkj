# NETWORK DETECTIVE — The Digital City Adventure

Platform game edukasi petualangan & **Intelligent Learning Analytics** untuk siswa SMK kompetensi keahlian **Teknik Jaringan Komputer dan Telekomunikasi (TJKT)**.

> **"STUDENTS PLAY, EXPLORE, INVESTIGATE, SOLVE NETWORK PROBLEMS, AND LEARN.**
> **TEACHERS MONITOR, ANALYZE, EVALUATE, AND IMPROVE STUDENT COMPETENCIES."**

---

## Fitur Utama

- **Dunia Virtual 8 Zona & 5 Level (Phaser 3)**:
  - Networking Village, Computer Laboratory, IP Address City, Router & Switching Center, Server District, Network Operations Center (NOC), Cyber Security Center, dan ISP Core Center.
  - Kontrol `WASD` / `Arrow Keys`, interaksi `E`, kontrol layar sentuh untuk tablet/Chromebook, collision, posisi tersimpan, serta efek suara Web Audio ringan.
- **6 Mode Simulasi Jaringan + Evaluasi Server-Side**:
  1. Device Identification
  2. Network Assembly
  3. IP Configuration (+ Kalkulator Subnetting)
  4. Network Troubleshooting & Firewall Audit
  5. Command Line Mission (`ping`, `ipconfig`, `ifconfig`, `ip addr`, `traceroute`, `tracert`, `nslookup`, `netstat` — tersandbox aman tanpa eksekusi OS server)
  6. Network Topology Builder (Access/Trunk 802.1Q)
- **Gamifikasi & Leaderboard Terpisah**:
  - Memisahkan **Game Ranking** (`Top XP`, `Best Detective`, `Fastest Solver`, `Most Consistent`, `Best Class`) dari **Competency Ranking** (`Network Master`), serta kontrol privasi leaderboard oleh guru.
- **Intelligent Learning Analytics (`MY NETWORK COMPETENCY`)**:
  - Melacak **14 kompetensi inti TJKT** dengan aturan ambang bukti minimum (>= 3 bukti evaluasi), Radar Chart, Learning Progress Chart, Competency Heatmap, dan *Rule-Based Recommendation Engine* berbasis bukti.
- **Teacher & Super Admin Dashboard**:
  - KPI kelas, *Class Competency Heatmap*, *Class Performance Analytics*, detail profil siswa, penambahan soal evaluasi, serta ekspor laporan **Excel (CSV UTF-8)** dan **PDF (Print)**.
- **Multiplayer Room**:
  - Room Code, Player Presence, Competition / Team Mission / Shared Challenge, dan mekanisme reconnect.

---

## Dokumentasi Perancangan

- [SRS (Software Requirements Specification)](docs/01-SRS.md)
- [Arsitektur Sistem & Struktur Folder](docs/02-ARCHITECTURE.md)
- [ERD & Desain Database](docs/03-ERD.md)
- [Desain UI/UX Awal](docs/04-UI-DESIGN.md)
- [Roadmap Implementasi](docs/05-ROADMAP.md)

---

## 1. Instalasi & Menjalankan Secara Lokal

### Prasyarat
- Node.js `>= 20` dan npm `>= 10`
- Git

### Langkah Cepat
```bash
# 1. Salin file environment example
cp .env.example .env.local

# 2. Install seluruh dependencies
npm install

# 3. Jalankan mode development
npm run dev
```
Buka browser ke `http://localhost:3000`.

> **Catatan Mode DEMO DB vs Supabase**:
> Jika variabel `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY` di `.env.local` masih kosong, aplikasi berjalan memakai penyimpanan lokal persisten (`data/local-db.json` secara lokal atau `/tmp/network-detective-data` di serverless) dan menampilkan lencana `DEMO DB` pada navbar.

### Akun Seed Demo
Password seluruh akun seed: `DigitalCity2026!`
- **Siswa**: `raka.siswa@digitalcity.sch.id`, `nadia.siswa@digitalcity.sch.id`, `dimas.siswa@digitalcity.sch.id`
- **Guru**: `guru.tjkt@digitalcity.sch.id`
- **Super Admin**: `admin@digitalcity.sch.id`

---

## 2. Konfigurasi Database di Supabase

Ikuti langkah berikut untuk menghubungkan aplikasi ke PostgreSQL Supabase:

### A. Buat Project Supabase
1. Buka [https://supabase.com](https://supabase.com) dan login.
2. Klik **New Project**, pilih Organization, isi nama project (misal `network-detective-tjkt`), buat **Database Password** yang kuat, dan pilih Region terdekat (misal `Singapore (ap-southeast-1)`).
3. Tunggu hingga provisioning database selesai.

### B. Jalankan SQL Migration & Seed Data
1. Di dashboard Supabase, buka menu **SQL Editor** -> **New query**.
2. Salin seluruh isi file [`supabase/migrations/0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql) -> klik **Run** (membuat 25 tabel domain Identity, Game, Learning, Analytics + index).
3. Buat query baru, salin seluruh isi [`supabase/migrations/0002_rls_policies.sql`](supabase/migrations/0002_rls_policies.sql) -> klik **Run** (mengaktifkan Row Level Security & mencegah siswa melihat kunci jawaban `is_correct`).
4. Buat query baru, salin seluruh isi [`supabase/seed.sql`](supabase/seed.sql) -> klik **Run** (mengisi sekolah demo, kelas `XI TJKT 1`, 14 kompetensi TJKT, dan achievement awal).
5. Periksa di menu **Table Editor** bahwa ke-25 tabel dan data awal sudah muncul.

### C. Ambil API Keys Supabase
1. Buka **Project Settings** (ikon gerigi) -> **API**.
2. Catat 3 nilai penting:
   - **Project URL** -> isi ke `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key -> isi ke `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** secret key -> isi ke `SUPABASE_SERVICE_ROLE_KEY` (JANGAN pernah diekspos ke browser/client!)

### D. Aktifkan Realtime (Opsional untuk Multiplayer)
1. Buka **Database** -> **Replication** (atau **Realtime**).
2. Aktifkan replikasi untuk tabel `game_rooms`, `game_sessions`, dan `leaderboard_snapshots`.

### E. Isi `.env.local` (untuk lokal)
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
AUTH_SESSION_SECRET=ganti-dengan-string-acak-minimal-32-karakter
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 3. Cara Upload Proyek ke GitHub

Pastikan file sensitif seperti `.env.local` dan `node_modules/` tidak ikut ter-upload (sudah diabaikan oleh `.gitignore`).

```bash
# 1. Inisialisasi Git di folder proyek
git init

# 2. Pastikan branch utama bernama main
git branch -M main

# 3. Cek file yang akan di-commit (pastikan .env.local TIDAK muncul)
git status

# 4. Tambahkan seluruh file dan buat commit pertama
git add .
git commit -m "feat: initial release Network Detective TJKT platform"
```

Selanjutnya di website GitHub:
1. Buka [https://github.com/new](https://github.com/new).
2. Buat repository baru, misalnya `network-detective-tjkt` (Private atau Public, **jangan** centang Initialize with README karena sudah ada).
3. Hubungkan dan push kode dari terminal:
```bash
git remote add origin https://github.com/USERNAME_ANDA/network-detective-tjkt.git
git push -u origin main
```

---

## 4. Konfigurasi & Deploy ke Vercel

### A. Import Project dari GitHub
1. Buka [https://vercel.com](https://vercel.com) dan login menggunakan akun GitHub.
2. Klik **Add New...** -> **Project**.
3. Pilih repository `network-detective-tjkt` -> klik **Import**.
4. Pada **Framework Preset**, pastikan terpilih **Next.js** (otomatis terdeteksi).
5. **Build & Output Settings** biarkan default:
   - Build Command: `npm run build`
   - Install Command: `npm install`

### B. Tambahkan Environment Variables di Vercel
Sebelum menekan **Deploy**, buka bagian **Environment Variables** dan masukkan satu per satu:

| Key | Value | Environment |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL Project Supabase Anda | Production, Preview |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon Key Supabase Anda | Production, Preview |
| `SUPABASE_SERVICE_ROLE_KEY` | Service Role Key Supabase Anda | Production, Preview |
| `AUTH_SESSION_SECRET` | Random secret minimal 32 karakter (mis. `openssl rand -hex 32`) | Production, Preview |
| `NEXT_PUBLIC_APP_URL` | `https://nama-app-anda.vercel.app` | Production |

> **Catatan Penting Vercel**: Jika Anda deploy ke Vercel tanpa mengisi variabel Supabase (hanya untuk uji coba DEMO), aplikasi tetap dapat berjalan dengan fallback `/tmp` sementara, tetapi data reset saat serverless function tidur. Untuk penggunaan kelas/sekolah nyata di Vercel, **wajib** menghubungkan Supabase di atas.

### C. Deploy & Verifikasi
1. Klik **Deploy** dan tunggu proses build Next.js selesai (~1–2 menit).
2. Setelah sukses, buka URL Vercel Anda (misal `https://network-detective-tjkt.vercel.app`).
3. Uji login, jalankan simulator di `/simulate`, cek `/game`, `/analytics`, dan `/teacher`.
4. (Opsional) Jika menambah custom domain sekolah (misal `detektif.smkn1.sch.id`), atur di Vercel **Project Settings -> Domains**, lalu perbarui `NEXT_PUBLIC_APP_URL` dan **Site URL / Redirect URLs** di dashboard Supabase Authentication.

---

## 5. Pengujian & Alternatif Deploy VPS (Ubuntu 24.04 + Docker + Nginx)

### Pengujian Otomatis & Build Check
```bash
npm run typecheck
npm test
npm run build
```

### Deploy VPS Ubuntu 24.04 dengan Docker Compose & Nginx HTTPS
```bash
cp .env.example .env.local
# Edit .env.local dengan kredensial produksi
docker compose up -d --build
```
Pastikan sertifikat SSL Let's Encrypt sudah terpasang di `/etc/letsencrypt/live/digitalcity.sch.id/` atau sesuaikan domain di [`nginx/nginx.conf`](nginx/nginx.conf).
