# Software Requirements Specification (SRS)
## NETWORK DETECTIVE — The Digital City Adventure

---

## 1. Pendahuluan

### 1.1 Tujuan Proyek
Membangun platform game edukasi berbasis web (**NETWORK DETECTIVE — The Digital City Adventure**) untuk siswa SMK kompetensi keahlian **Teknik Jaringan Komputer dan Telekomunikasi (TJKT)**. Platform ini menggabungkan eksplorasi kota virtual 2D/2.5D, simulasi perangkat dan konfigurasi jaringan, investigasi masalah (troubleshooting), gamifikasi, kompetisi multiplayer, serta **Intelligent Learning Analytics** dan **Competency-Based Assessment** bagi siswa, guru, dan super admin.

### 1.2 Ruang Lingkup
- **Target Pengguna**:
  - **Siswa SMK TJKT**: Menjelajahi kota digital, menyelesaikan misi jaringan, mengikuti simulasi & evaluasi, memantau penguasaan kompetensi (`My Network Competency`), dan berkompetisi di kelas.
  - **Guru TJKT**: Mengelola kelas, membuat room multiplayer, mengatur tingkat kesulitan & ambang kompetensi, memantau *Class Competency Heatmap*, melihat detail progres siswa, serta mengekspor laporan Excel (CSV/XLSX-ready) dan PDF.
  - **Super Admin**: Mengelola sekolah, akun guru, seluruh pengguna, materi global, dan statistik sistem.
- **Target Perangkat**: Browser modern di Chromebook spesifikasi rendah (RAM 4GB), laptop, desktop, serta dukungan kontrol layar sentuh untuk tablet/mobile.

---

## 2. Kebutuhan Fungsional

### 2.1 Autentikasi & Role-Based Access Control (FR-AUTH)
- **FR-AUTH-01**: Sistem mendukung login aman menggunakan email & password serta manajemen sesi berbasis cookie/JWT (Supabase Auth / local session adapter).
- **FR-AUTH-02**: Tiga role terpisah: `super_admin`, `guru`, `siswa` dengan otorisasi berbasis role di API dan Row Level Security (RLS) di PostgreSQL.
- **FR-AUTH-03**: Pemilihan dan kustomisasi karakter (`Character Selection`) untuk siswa (avatar, warna jaket detektif, perlengkapan/equipment).

### 2.2 Dunia Game Virtual & Navigasi (FR-WORLD)
- **FR-WORLD-01**: Peta Digital City dengan 8 area tematik dan 5 level progresif utama:
  1. Level 1: Networking Village (termasuk area Computer Laboratory)
  2. Level 2: IP Address City
  3. Level 3: Server District
  4. Level 4: Network Operations Center (Router & Switching Center)
  5. Level 5: Cyber Security City (termasuk ISP Center)
- **FR-WORLD-02**: Kontrol karakter dengan `WASD` / `Arrow Keys`, tombol `E` untuk interaksi NPC/gedung/perangkat, kamera mengikuti pemain, serta virtual D-pad + tombol interaksi untuk touchscreen.
- **FR-WORLD-03**: Sistem penyimpanan koordinat posisi pemain, area terbuka (*unlockable area*), progres misi, dan log dialog NPC.

### 2.3 Gameplay & Simulasi Jaringan (FR-SIM)
- **FR-SIM-01 (Device Identification)**: Mengidentifikasi perangkat jaringan (Router, Switch, Hub, Access Point, Modem, Server, NIC, Kabel UTP, Fiber Optic) beserta fungsi dan portnya.
- **FR-SIM-02 (Network Assembly)**: Merakit koneksi fisik antar perangkat (PC -> Switch -> Router -> Internet/ISP) dengan pemilihan kabel & topologi yang valid.
- **FR-SIM-03 (IP Configuration)**: Antarmuka konfigurasi IPv4 (`IP Address`, `Subnet Mask`, `Default Gateway`, `DNS Server`) dengan validasi network ID, broadcast, conflict, dan penjelasan kesalahan.
- **FR-SIM-04 (Network Troubleshooting)**: Investigasi gangguan nyata (IP conflict, salah subnet mask, salah gateway, DNS gagal, kabel putus, router mati, salah VLAN).
- **FR-SIM-05 (Command Line Mission)**: Terminal simulasi aman (sandboxed, tidak mengeksekusi perintah OS server) yang mendukung `ping`, `ipconfig`, `ifconfig`, `ip addr`, `traceroute`, `tracert`, `nslookup`, dan `netstat`.
- **FR-SIM-06 (Network Topology Builder)**: Kanvas drag-and-drop untuk menempatkan perangkat, menghubungkan kabel, mengatur IP, dan menguji koneksi end-to-end.
- **FR-SIM-07 (Server-Side Quiz Evaluation)**: Kunci jawaban tidak pernah dikirim ke browser sebelum siswa menjawab; validasi dilakukan di server (`POST /api/assessments/submit`).

### 2.4 Gamifikasi & Leaderboard (FR-GAME)
- **FR-GAME-01**: Memisahkan **Game Ranking** (XP, Koin, Level, Streak, Achievement, Badge, Equipment) dari **Competency Ranking** (skor penguasaan kompetensi 0–100).
- **FR-GAME-02**: Misi harian (*Daily Mission*), tantangan mingguan (*Weekly Challenge*), dan *Unlockable Area* berdasarkan penyelesaian misi.
- **FR-GAME-03**: 6 kategori Leaderboard (`Top XP`, `Best Detective`, `Fastest Solver`, `Most Consistent Student`, `Network Master`, `Best Class`) dengan filter waktu (`Harian`, `Mingguan`, `Bulanan`, `Semester`) dan cakupan (`Kelas`, `Angkatan`, `Sekolah`).
- **FR-GAME-04**: Guru dapat menyembunyikan leaderboard publik per kelas demi kenyamanan belajar siswa.

### 2.5 Intelligent Learning Analytics & Teacher Dashboard (FR-ANALYTICS)
- **FR-ANALYTICS-01**: Melacak 14 kompetensi inti TJKT: Fundamental Jaringan, Perangkat Jaringan, Topologi Jaringan, OSI dan TCP/IP, Media Transmisi, IP Addressing, Subnetting, Switching, Routing, VLAN, DHCP, DNS, Network Security, Network Troubleshooting.
- **FR-ANALYTICS-02**: Menyimpan setiap jawaban & percobaan simulasi secara historis (`student_answers`, `simulation_attempts`, `student_learning_history`) lengkap dengan waktu pengerjaan, jumlah percobaan, tingkat kesulitan, dan jenis kesalahan.
- **FR-ANALYTICS-03**: Menghitung skor kompetensi 0–100 hanya jika bukti penilaian memadai (minimum evidence threshold, default >= 3 bukti dari soal/simulasi relevan; bukan dari 1 soal saja). Kategori default (`90-100` Sangat Menguasai, `80-89` Menguasai, `60-79` Berkembang, `<60` Perlu Bimbingan) dapat disesuaikan oleh guru.
- **FR-ANALYTICS-04**: Rule-based **Intelligent Recommendation Engine** yang menghasilkan rekomendasi topik, simulasi, dan misi remedial disertai alasan berbasis bukti data evaluasi.
- **FR-ANALYTICS-05**: Teacher Dashboard dengan KPI kelas, *Class Competency Heatmap*, *Class Performance Analytics* + rekomendasi pengajaran otomatis, detail siswa, manajemen kelas/misi/soal, serta ekspor Excel (CSV/SpreadsheetML) & PDF.

### 2.6 Multiplayer (FR-MULTI)
- **FR-MULTI-01**: Guru atau siswa dapat membuat/bergabung ke **Multiplayer Room** menggunakan `Room Code`.
- **FR-MULTI-02**: Mendukung *Player Presence*, *Real-time Leaderboard*, *Class Competition*, dan *Team Mission / Shared Challenge* dengan pembatasan event (*throttling*) dan *reconnect*.

---

## 3. Kebutuhan Non-Fungsional

- **NFR-PERF-01**: Ringan untuk Chromebook (Phaser 3 Canvas/WebGL adaptif, aset prosedural/sprite ringkas tanpa beban 3D berat, lazy loading modul).
- **NFR-SEC-01**: Validasi input (Zod), server-side answer validation, proteksi anti-cheat dasar (rate limiting, minimum solve sanity check, no answer leakage), RBAC, dan RLS PostgreSQL.
- **NFR-REL-01**: Mendukung koneksi Supabase PostgreSQL + Realtime untuk produksi, serta adaptor database lokal persisten berlabel `DEMO` saat variabel lingkungan Supabase belum dikonfigurasi.
- **NFR-UX-01**: Seluruh halaman memiliki *loading state*, *error state*, *empty state*, navigasi aksesibel, dan responsif.
