# Initial UI/UX Design
## NETWORK DETECTIVE — The Digital City Adventure

---

## 1. Bahasa Visual & Tema
- **Gaya**: Low-Poly Cartoon Digital City & Cyber Detective HUD.
- **Palet Warna**:
  - Background Utama (Night/Cyber City): `#0B1120` (Deep Slate) & `#111C33` (Midnight Navy)
  - Aksen Primer (Network Cyan): `#06B6D4` / `#22D3EE`
  - Aksen Sekunder (Detective Amber): `#F59E0B`
  - Status Sehat/Online: `#10B981` (Emerald)
  - Status Gangguan/Alert: `#F43F5E` (Rose)
  - Surface Card: `rgba(15, 23, 42, 0.85)` dengan border subtle `#1E293B` dan glow ringan (tanpa animasi berat demi performa Chromebook).
- **Tipografi**: `Plus Jakarta Sans` / system sans untuk keterbacaan tinggi, `JetBrains Mono` / monospace untuk IP Address, CIDR, dan Terminal CLI.

---

## 2. Daftar 13 Halaman & Tata Letak Utama

1. **Landing Page (`/`)**: Hero Digital City interaktif, alur cerita gangguan kota, preview 5 level & 6 tipe simulasi, pemisahan jelas fitur Siswa vs Guru, tombol Masuk / Mulai Investigasi.
2. **Login (`/login`)**: Form autentikasi email & password + panel **Demo Quick-Login** (Siswa, Guru, Super Admin) saat dalam mode DEMO agar penguji dapat langsung mencoba seluruh role.
3. **Character Selection (`/character`)**: Pilihan 4 karakter Detektif Jaringan (Scout, Architect, NetOps, CyberGuard), kustomisasi warna jaket & equipment yang dimiliki, simpan ke profil.
4. **Game World (`/game`)**: Kanvas Phaser 3 fullscreen-friendly berisi 8 zona kota Digital City, minimap, HUD XP/Coins/Level/Streak, tombol interaksi `E` + D-pad touchscreen, NPC dialog overlay, dan tombol cepat menuju simulasi misi.
5. **Mission Board (`/missions`)**: Peta progres 5 Level (Networking Village -> IP Address City -> Server District -> NOC -> Cyber Security City), status terkunci/terbuka, materi singkat per level, Daily Mission & Weekly Challenge.
6. **NPC Dialog (Modal/Overlay di `/game`)**: Potret karakter NPC, dialog investigasi kasus gangguan jaringan, petunjuk teknis (*mission clues*), dan tombol mulai simulasi/evaluasi.
7. **Network Simulation (`/simulate`)**: Workspace tab/switcher untuk 6 simulator interaktif:
   - Device Identification
   - Network Assembly
   - IP Configuration
   - Network Troubleshooting
   - Command Line Mission (Terminal)
   - Network Topology Builder (Drag & Drop)
8. **Quiz Interface (Terintegrasi di misi & `/simulate`)**: Soal terstruktur pasca-simulasi dengan timer pencatat durasi, validasi server-side, dan pembahasan langsung setelah submit.
9. **Reward Screen (Modal & riwayat di `/missions`)**: Animasi perolehan XP, Koin, kenaikan Level, Badge baru, serta pembukaan area berikutnya.
10. **Leaderboard (`/leaderboard`)**: Tab terpisah antara **Game Ranking** (`Top XP`, `Best Detective`, `Fastest Solver`, `Most Consistent`, `Best Class`) dan **Competency Ranking** (`Network Master`), lengkap dengan filter waktu & lingkup serta badge status visibilitas guru.
11. **Student Analytics — MY NETWORK COMPETENCY (`/analytics`)**: Ringkasan total penguasaan, daftar kompetensi dikuasai vs belum, kelemahan indikator, Radar Chart, Competency Heatmap pribadi, Learning Progress Chart, dan panel *Intelligent Recommendations* lengkap dengan alasan berbasis bukti.
12. **Teacher Dashboard (`/teacher`)**: KPI kelas, *Class Competency Heatmap*, *Class Performance Analytics* + rekomendasi pengajaran otomatis, daftar siswa dengan drawer detail jawaban/kesalahan/riwayat, kontrol visibilitas leaderboard & ambang kompetensi, manajemen kelas/room/misi/soal, serta ekspor Excel (CSV) & PDF.
13. **Super Admin Dashboard (`/admin`)**: Statistik global platform, manajemen sekolah, manajemen akun guru & siswa, serta pengelolaan katalog materi/kompetensi.
