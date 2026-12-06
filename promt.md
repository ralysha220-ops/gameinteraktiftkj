# MASTER PROMPT — NETWORK DETECTIVE
## Educational Adventure Game & Intelligent Learning Analytics for SMK TJKT

---

# 1. ROLE DAN IDENTITAS PROYEK

Bertindak sebagai Senior Full Stack Developer, Senior Game Developer, Game Designer, UI/UX Designer, Database Architect, Educational Technology Specialist, dan Learning Analytics Engineer.

Bangun aplikasi game edukasi berbasis web bernama:

**NETWORK DETECTIVE — The Digital City Adventure**

Aplikasi ini merupakan game petualangan edukasi untuk siswa SMK, khususnya kompetensi keahlian Teknik Jaringan Komputer dan Telekomunikasi (TJKT).

Game menggabungkan:
- 3D/2.5D Adventure Game.
- Educational Game-Based Learning.
- Network Troubleshooting Simulation.
- Mission-Based Learning.
- Gamification.
- Multiplayer Competition.
- Learning Analytics.
- Competency-Based Assessment.
- Personalized Learning Recommendation.

Tujuan utama bukan sekadar membuat game kuis, tetapi menciptakan lingkungan belajar virtual tempat siswa bermain sebagai teknisi jaringan, menyelesaikan masalah, melakukan investigasi, mempelajari jaringan komputer, dan mengembangkan kompetensinya.

Aplikasi harus benar-benar berfungsi, bukan sekadar desain UI atau prototype statis.

---

# 2. KONSEP DAN CERITA GAME

Nama game: NETWORK DETECTIVE.

Cerita:

Kota Digital mengalami gangguan jaringan besar.

Internet sekolah mati, server tidak dapat diakses, beberapa komputer kehilangan koneksi, dan layanan jaringan mengalami gangguan.

Pemain berperan sebagai Network Detective yang bertugas memperbaiki seluruh infrastruktur jaringan kota.

Untuk menyelesaikan permainan, pemain harus:
1. Menjelajahi kota virtual.
2. Menerima laporan gangguan.
3. Mengunjungi lokasi investigasi.
4. Berbicara dengan NPC.
5. Memeriksa perangkat jaringan.
6. Menganalisis penyebab gangguan.
7. Melakukan konfigurasi jaringan.
8. Menyelesaikan misi.
9. Mendapatkan XP dan reward.
10. Membuka wilayah dan level berikutnya.

Setiap misi harus memiliki tujuan pembelajaran yang jelas.

---

# 3. TEKNOLOGI YANG DIGUNAKAN

Gunakan arsitektur modern yang mudah dikembangkan.

Frontend:
- Next.js.
- TypeScript.
- React.
- Tailwind CSS.

Game Engine:
- Phaser 3 untuk game 2D/2.5D.
- Three.js atau React Three Fiber untuk lingkungan 3D apabila diperlukan.

Backend:
- Next.js API atau backend service yang terpisah jika diperlukan.
- Supabase.
- PostgreSQL.
- Supabase Auth.
- Supabase Realtime.

Visualisasi:
- Recharts.
- Chart.js.

Deployment:
- Ubuntu 24.04 VPS.
- Docker.
- Docker Compose.
- Nginx.
- HTTPS.

Prioritaskan performa browser dan kompatibilitas Chromebook dengan spesifikasi rendah.

Jangan menggunakan teknologi 3D berat jika tidak memberikan manfaat nyata terhadap gameplay.

---

# 4. DESAIN DUNIA GAME

Buat dunia virtual berbentuk kota digital dengan gaya low-poly cartoon yang menarik.

Lingkungan kota terdiri atas:

1. Networking Village.
2. Computer Laboratory.
3. IP Address City.
4. Router and Switching Center.
5. Server District.
6. Network Operations Center.
7. Cyber Security Center.
8. Internet Service Provider Center.

Setiap wilayah memiliki karakteristik visual dan misi berbeda.

Fitur lingkungan:
- Karakter pemain.
- NPC.
- Gedung interaktif.
- Jalan dan lingkungan kota.
- Peta virtual.
- Lokasi misi.
- Objek yang dapat diperiksa.
- Animasi karakter.
- Efek suara.
- Dialog NPC.
- Penanda lokasi misi.

Kontrol pemain:
- WASD.
- Arrow Keys.
- Interaksi menggunakan tombol E.
- Kamera mengikuti karakter.
- Kontrol alternatif untuk perangkat touchscreen.

Sediakan sistem penyimpanan posisi dan progres permainan.

---

# 5. SISTEM LEVEL DAN PETUALANGAN

Buat lima wilayah utama.

## LEVEL 1 — NETWORKING VILLAGE

Materi:
- Pengertian jaringan komputer.
- Fungsi jaringan.
- LAN, MAN, WAN, PAN.
- Internet dan intranet.
- Topologi jaringan.
- Media transmisi.

Misi:
- Mengenali jenis jaringan.
- Memilih topologi yang tepat.
- Memeriksa kabel jaringan.
- Mengidentifikasi perangkat.

## LEVEL 2 — IP ADDRESS CITY

Materi:
- IPv4.
- Public dan Private IP.
- Subnet Mask.
- Network ID.
- Host ID.
- CIDR.
- Subnetting.
- Default Gateway.

Misi:
- Menentukan alamat IP.
- Mengidentifikasi kesalahan IP.
- Menghitung subnet.
- Membagi jaringan untuk beberapa ruangan.

## LEVEL 3 — SERVER DISTRICT

Materi:
- Server dan client.
- DHCP.
- DNS.
- Web Server.
- FTP.
- SSH.
- HTTP dan HTTPS.

Misi:
- Memperbaiki DHCP.
- Mengatasi DNS tidak berfungsi.
- Mengaktifkan web server.
- Menguji koneksi layanan.

## LEVEL 4 — NETWORK OPERATIONS CENTER

Materi:
- Switching.
- Routing.
- VLAN.
- Static Routing.
- Dynamic Routing dasar.
- Network Monitoring.
- Troubleshooting.

Misi:
- Menghubungkan beberapa jaringan.
- Mengatur VLAN.
- Memperbaiki routing.
- Memeriksa konektivitas.
- Mengidentifikasi gangguan jaringan.

## LEVEL 5 — CYBER SECURITY CITY

Materi:
- Dasar keamanan jaringan.
- Firewall.
- Access Control.
- Keamanan perangkat jaringan.
- Network Monitoring.
- Dasar investigasi insiden.

Misi:
- Mengidentifikasi konfigurasi tidak aman.
- Memeriksa aturan firewall.
- Menganalisis aktivitas jaringan.
- Melindungi infrastruktur kota.

Setiap level harus memiliki:
- Learning objectives.
- Materi singkat.
- NPC pemberi misi.
- Cerita.
- Tantangan.
- Simulasi.
- Evaluasi.
- Reward.
- Pembahasan.

---

# 6. GAMEPLAY DAN NETWORK SIMULATION

Jangan menjadikan seluruh permainan sebagai soal pilihan ganda.

Buat variasi gameplay berikut.

## A. Device Identification

Pemain harus mengenali:
- Router.
- Switch.
- Hub.
- Access Point.
- Modem.
- Server.
- NIC.
- Kabel UTP.
- Fiber Optic.

## B. Network Assembly

Pemain memasang perangkat jaringan secara virtual.

Contoh:
- Menghubungkan PC ke switch.
- Menghubungkan switch ke router.
- Menghubungkan router ke internet.
- Memilih kabel yang sesuai.
- Menentukan topologi.

## C. IP Configuration

Buat antarmuka simulasi konfigurasi komputer.

Siswa harus memasukkan:
- IP Address.
- Subnet Mask.
- Default Gateway.
- DNS Server.

Sistem harus memvalidasi konfigurasi dan menjelaskan kesalahan.

## D. Network Troubleshooting

Buat simulasi jaringan yang mengalami gangguan.

Contoh kasus:
- IP Address conflict.
- Salah subnet mask.
- Default gateway salah.
- DNS tidak merespons.
- Kabel terputus.
- Router tidak aktif.
- VLAN salah konfigurasi.

Siswa harus menemukan penyebab dan menyelesaikan masalah.

## E. Command Line Mission

Sediakan terminal simulasi dengan perintah:
- ping.
- ipconfig.
- ifconfig.
- ip addr.
- traceroute.
- tracert.
- nslookup.
- netstat.

Terminal harus memiliki output simulasi yang realistis.

Jangan mengeksekusi perintah secara langsung pada server aplikasi.

## F. Network Topology Builder

Buat fitur drag-and-drop untuk:
- Menempatkan perangkat.
- Menghubungkan perangkat.
- Membuat topologi.
- Mengatur IP.
- Menguji koneksi.

Validasi berdasarkan konfigurasi yang dibuat pemain.

---

# 7. SISTEM AKUN DAN ROLE

Buat tiga role.

## SUPER ADMIN

- Mengelola sekolah.
- Mengelola akun guru.
- Mengelola seluruh pengguna.
- Melihat statistik global.
- Mengelola materi.
- Mengelola sistem.

## GURU

- Membuat kelas.
- Mengundang siswa.
- Membuat room permainan.
- Mengatur misi.
- Membuat soal.
- Mengatur tingkat kesulitan.
- Memantau aktivitas siswa.
- Melihat leaderboard.
- Melihat analitik pembelajaran.
- Mengunduh laporan.
- Menentukan materi remedial.

## SISWA

- Login.
- Memilih karakter.
- Menjelajahi kota.
- Mengikuti misi.
- Menyelesaikan simulasi.
- Mendapatkan XP.
- Mengumpulkan koin.
- Membuka badge.
- Melihat leaderboard.
- Melihat laporan kompetensi.
- Mendapatkan rekomendasi belajar.

Gunakan autentikasi yang aman dan role-based access control.

---

# 8. SISTEM GAMIFICATION

Implementasikan:

- XP.
- Coins.
- Level.
- Badge.
- Achievement.
- Daily Mission.
- Weekly Challenge.
- Streak.
- Unlockable Area.
- Character Customization.
- Equipment.
- Mission Completion.
- Reward System.

Pisahkan nilai permainan dari nilai akademik.

XP tidak boleh dianggap sebagai nilai penguasaan kompetensi.

Buat reward berdasarkan:
- Ketepatan jawaban.
- Penyelesaian simulasi.
- Pemecahan masalah.
- Keberhasilan investigasi.
- Konsistensi belajar.

---

# 9. LEADERBOARD SYSTEM

Buat leaderboard:

1. Top XP.
2. Best Detective.
3. Fastest Solver.
4. Most Consistent Student.
5. Network Master.
6. Best Class.

Filter:
- Harian.
- Mingguan.
- Bulanan.
- Semester.
- Kelas.
- Angkatan.
- Sekolah.

Leaderboard harus mendukung pembaruan real-time.

Buat dua kategori ranking yang berbeda:

A. Game Ranking:
Berdasarkan XP, achievement, dan progres permainan.

B. Competency Ranking:
Berdasarkan hasil penguasaan kompetensi.

Jangan menyamakan siswa yang sering bermain dengan siswa yang memiliki penguasaan materi tertinggi.

Sediakan opsi bagi guru untuk menyembunyikan leaderboard publik demi menjaga kenyamanan siswa.

---

# 10. INTELLIGENT LEARNING ANALYTICS

Ini merupakan fitur utama aplikasi.

Sistem harus mampu menganalisis kemampuan siswa berdasarkan aktivitas dan hasil evaluasi.

## A. COMPETENCY TRACKING

Buat kompetensi berikut:

- Fundamental Jaringan.
- Perangkat Jaringan.
- Topologi Jaringan.
- OSI dan TCP/IP.
- Media Transmisi.
- IP Addressing.
- Subnetting.
- Switching.
- Routing.
- VLAN.
- DHCP.
- DNS.
- Network Security.
- Network Troubleshooting.

Setiap kompetensi memiliki indikator pembelajaran.

## B. DATA YANG DIREKAM

Setiap aktivitas siswa harus menyimpan:

- Student ID.
- Class ID.
- Mission ID.
- Competency ID.
- Question ID.
- Jawaban siswa.
- Jawaban benar.
- Waktu pengerjaan.
- Jumlah percobaan.
- Tingkat kesulitan.
- Hasil simulasi.
- Kesalahan yang dilakukan.
- Tanggal aktivitas.

Simpan riwayat secara historis.

Jangan hanya menyimpan nilai akhir.

## C. COMPETENCY SCORE

Hitung tingkat penguasaan setiap kompetensi menggunakan hasil beberapa soal dan simulasi yang relevan.

Gunakan skala 0–100.

Kategori awal:
- 90–100: Sangat Menguasai.
- 80–89: Menguasai.
- 60–79: Berkembang.
- Di bawah 60: Perlu Bimbingan.

Kategori tersebut harus dapat diatur guru.

Jangan menetapkan status kompetensi dari satu pertanyaan saja.

Gunakan jumlah bukti penilaian yang memadai sebelum menentukan status akhir.

## D. STUDENT ANALYTICS

Buat halaman:

MY NETWORK COMPETENCY

Tampilkan:

1. Total penguasaan kompetensi.
2. Kompetensi yang dikuasai.
3. Kompetensi yang belum dikuasai.
4. Kelemahan berdasarkan indikator.
5. Riwayat perkembangan.
6. Misi yang telah diselesaikan.
7. Rekomendasi pembelajaran.

Visualisasi:
- Progress Bar.
- Radar Chart.
- Competency Heatmap.
- Learning Progress Chart.
- Strength and Weakness Analysis.

## E. INTELLIGENT RECOMMENDATION ENGINE

Buat recommendation engine berdasarkan aturan kompetensi dan hasil evaluasi.

Contoh:

Jika siswa:
- Menguasai IP Addressing.
- Belum menguasai Subnetting.
- Mengalami kesulitan menentukan jumlah host.

Maka rekomendasikan:
1. Network ID dan Host ID.
2. Subnet Mask.
3. CIDR.
4. Perhitungan jumlah host.
5. Simulasi subnetting.
6. Misi remedial.

Jika siswa mengalami kesulitan routing:

Rekomendasikan:
- Default Gateway.
- Routing Table.
- Static Routing.
- Simulasi komunikasi antarjaringan.

Jika siswa mengalami kesulitan troubleshooting:

Rekomendasikan:
- Analisis IP.
- Ping.
- Traceroute.
- DNS.
- Identifikasi gangguan jaringan.

Setiap rekomendasi harus disertai alasan berdasarkan bukti hasil permainan.

Jangan menggunakan AI untuk mengarang kemampuan siswa.

AI boleh digunakan untuk menjelaskan hasil analisis, tetapi data dan status kompetensi harus berasal dari hasil evaluasi yang tersimpan.

---

# 11. TEACHER ANALYTICS DASHBOARD

Buat dashboard guru yang profesional.

Informasi utama:

- Total siswa.
- Siswa aktif.
- Total misi.
- Rata-rata penguasaan.
- Kompetensi tertinggi.
- Kompetensi terendah.
- Siswa yang memerlukan remedial.
- Siswa yang siap pengayaan.

Buat visualisasi:

## CLASS COMPETENCY HEATMAP

Menampilkan kompetensi setiap siswa dalam bentuk tabel warna.

Guru dapat mengetahui siswa mana yang mengalami kesulitan pada materi tertentu.

## CLASS PERFORMANCE ANALYTICS

Contoh:
- 85% siswa menguasai perangkat jaringan.
- 70% siswa menguasai topologi.
- 45% siswa menguasai subnetting.
- 35% siswa menguasai routing.

Sistem memberikan rekomendasi:

"Prioritaskan pembelajaran subnetting dan routing karena sebagian besar siswa belum mencapai tingkat penguasaan yang ditetapkan."

## STUDENT DETAIL

Guru dapat membuka profil siswa untuk melihat:
- Kompetensi.
- Jawaban.
- Kesalahan.
- Riwayat percobaan.
- Grafik perkembangan.
- Rekomendasi remedial.

Sediakan ekspor laporan Excel dan PDF.

---

# 12. DATABASE DESIGN

Gunakan PostgreSQL melalui Supabase.

Buat tabel:

IDENTITY:
- schools
- profiles
- classes
- class_members

GAME:
- game_rooms
- game_sessions
- player_progress
- player_inventory
- player_rewards
- achievements
- leaderboard_snapshots

LEARNING:
- competencies
- learning_objectives
- learning_materials
- missions
- mission_clues
- assessments
- assessment_questions
- question_options
- student_answers
- simulation_attempts

ANALYTICS:
- competency_scores
- student_learning_history
- learning_recommendations
- class_analytics

Terapkan:
- Primary Key.
- Foreign Key.
- Indexing.
- Row Level Security.
- Database Constraints.
- Data Validation.

Pastikan siswa hanya dapat melihat data miliknya dan data leaderboard yang diizinkan.

Guru hanya dapat mengakses kelas yang menjadi tanggung jawabnya.

Jawaban benar harus divalidasi di server.

Jangan mengirimkan kunci jawaban ke browser sebelum siswa menjawab.

---

# 13. UI/UX DESIGN

Gunakan visual game yang menarik dan profesional.

Gaya:
- Low Poly Adventure.
- Modern Game Interface.
- Colorful Digital City.
- Futuristic Networking Environment.
- Cartoon 3D.
- Interactive Mission Panel.

Buat halaman:

1. Landing Page.
2. Login.
3. Character Selection.
4. Game World.
5. Mission Board.
6. NPC Dialog.
7. Network Simulation.
8. Quiz Interface.
9. Reward Screen.
10. Leaderboard.
11. Student Analytics.
12. Teacher Dashboard.
13. Super Admin Dashboard.

Pastikan:
- Responsive.
- Mobile-friendly.
- Chromebook-friendly.
- Loading state.
- Error state.
- Empty state.
- Accessible navigation.

Jangan menggunakan dashboard yang terlihat seperti template admin biasa untuk halaman permainan.

---

# 14. MULTIPLAYER

Buat fitur:

- Multiplayer Room.
- Room Code.
- Join Game.
- Player Presence.
- Real-time Leaderboard.
- Class Competition.
- Team Mission.
- Shared Challenge.

Siswa dapat bermain sendiri maupun berkompetisi dalam satu kelas.

Gunakan Supabase Realtime secara efisien.

Hindari pengiriman event berlebihan.

Sediakan mekanisme reconnect ketika koneksi internet terputus.

---

# 15. SECURITY DAN PERFORMANCE

Terapkan:

- Secure Authentication.
- Role-Based Authorization.
- Row Level Security.
- Server-side Answer Validation.
- Input Validation.
- Rate Limiting.
- Anti-cheat Basic Protection.
- Secure Environment Variables.
- Database Backup.
- Error Logging.

Optimasi game:
- Lazy Loading.
- Asset Compression.
- Sprite Atlas.
- Efficient Rendering.
- Limit Realtime Events.
- Pagination.
- Query Optimization.

Target awal:
- Dapat digunakan minimal 30–40 siswa dalam satu kelas.
- Arsitektur dapat ditingkatkan untuk ratusan pengguna bersamaan.
- Tidak membebani perangkat Chromebook.
- Memiliki pengujian performa sebelum meningkatkan kapasitas produksi.

Jangan mengklaim kapasitas tertentu tanpa melakukan load testing.

---

# 16. DEVELOPMENT ROADMAP

Jangan mengembangkan seluruh sistem sekaligus.

Gunakan tahapan berikut.

## PHASE 1 — FOUNDATION

- Setup Next.js.
- Setup TypeScript.
- Setup Tailwind.
- Setup Supabase.
- Database Schema.
- Authentication.
- Role Management.
- Dashboard dasar.

## PHASE 2 — GAME ENGINE

- Setup Phaser.
- Character Controller.
- Game World.
- Map.
- NPC.
- Collision.
- Mission Location.
- Dialog System.

## PHASE 3 — GAMEPLAY

- Mission Engine.
- Quiz Engine.
- Device Identification.
- Network Assembly.
- IP Configuration.
- Network Troubleshooting.
- Command Line Simulation.

## PHASE 4 — GAMIFICATION

- XP.
- Coins.
- Level.
- Achievement.
- Badge.
- Inventory.
- Unlock Area.

## PHASE 5 — LEADERBOARD

- Individual Ranking.
- Class Ranking.
- Real-time Updates.
- Achievement Ranking.
- Competency Ranking.

## PHASE 6 — LEARNING ANALYTICS

- Assessment Tracking.
- Competency Scoring.
- Learning History.
- Heatmap.
- Student Dashboard.
- Recommendation Engine.

## PHASE 7 — TEACHER DASHBOARD

- Class Analytics.
- Student Analytics.
- Competency Reports.
- Remedial Recommendations.
- Excel Export.
- PDF Export.

## PHASE 8 — MULTIPLAYER

- Game Rooms.
- Real-time Presence.
- Team Mission.
- Multiplayer Challenge.

## PHASE 9 — TESTING AND DEPLOYMENT

- Functional Testing.
- Security Testing.
- Database Testing.
- Load Testing.
- Chromebook Testing.
- Docker Deployment.
- VPS Deployment.
- HTTPS Configuration.

---

# 17. DEVELOPMENT RULES

Ikuti aturan berikut:

1. Jangan membuat seluruh aplikasi dalam satu file.
2. Gunakan struktur folder yang modular.
3. Gunakan TypeScript secara konsisten.
4. Jangan membuat tombol palsu.
5. Jangan membuat data statistik palsu di dashboard produksi.
6. Gunakan database nyata.
7. Pisahkan game engine dan business logic.
8. Buat reusable components.
9. Gunakan environment variables.
10. Sediakan README.md.
11. Sediakan dokumentasi instalasi.
12. Sediakan SQL migration.
13. Sediakan seed data untuk demo.
14. Sediakan automated tests.
15. Pastikan seluruh fitur dapat diuji.

Setiap fitur yang belum terhubung ke backend harus diberi label DEMO.

Jangan menyatakan fitur selesai jika belum berfungsi.

---

# 18. INITIAL TASK

Mulailah dengan menganalisis seluruh kebutuhan proyek.

Jangan langsung membuat semua fitur.

Kerjakan langkah berikut:

1. Buat Software Requirements Specification (SRS).
2. Buat System Architecture.
3. Buat ERD database.
4. Buat struktur folder proyek.
5. Buat desain UI awal.
6. Buat roadmap implementasi.
7. Buat database migration.
8. Implementasikan Phase 1.

Setelah setiap phase selesai:
- Jalankan aplikasi.
- Periksa error.
- Jalankan testing.
- Dokumentasikan hasil.
- Perbaiki masalah.
- Lanjutkan phase berikutnya.

Jangan menghapus fitur yang telah selesai ketika mengembangkan fitur baru.

---

# FINAL PROJECT OBJECTIVE

Hasil akhir harus menjadi platform game edukasi jaringan komputer untuk SMK yang memiliki:

1. Dunia petualangan virtual.
2. Karakter pemain.
3. NPC dan misi.
4. Simulasi perangkat jaringan.
5. Simulasi konfigurasi jaringan.
6. Network troubleshooting.
7. XP dan achievement.
8. Leaderboard.
9. Multiplayer.
10. Student Learning Analytics.
11. Competency Heatmap.
12. Intelligent Learning Recommendation.
13. Teacher Dashboard.
14. School Dashboard.

PRINSIP UTAMA:

"STUDENTS PLAY, EXPLORE, INVESTIGATE, SOLVE NETWORK PROBLEMS, AND LEARN.

TEACHERS MONITOR, ANALYZE, EVALUATE, AND IMPROVE STUDENT COMPETENCIES."

Bangun aplikasi yang menarik sebagai game, tetapi tetap valid sebagai alat pembelajaran dan evaluasi kompetensi siswa SMK TJKT.