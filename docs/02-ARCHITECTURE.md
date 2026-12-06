# System Architecture & Project Structure
## NETWORK DETECTIVE — The Digital City Adventure

---

## 1. Arsitektur Tingkat Tinggi

```
+-------------------------------------------------------------------------+
|                          CLIENT (Next.js App)                           |
|                                                                         |
|  +---------------------------+    +----------------------------------+  |
|  | Game Layer (Phaser 3)     |    | Web UI & Dashboards (React/TW)   |  |
|  | - DigitalCityScene        |    | - Auth & Character Selection     |  |
|  | - PlayerController        |    | - Mission Board & NPC Dialog     |  |
|  | - NPC & Building Triggers |    | - 6 Network Simulators + CLI     |  |
|  | - Procedural Low-Poly Art |    | - My Network Competency (Charts) |  |
|  +-------------+-------------+    | - Teacher & Super Admin Panels   |  |
|                |                  | - Multiplayer Lobby & Room       |  |
|                +--------+---------+----------------------------------+  |
|                         | HTTP / JSON / Realtime WebSocket              |
+-------------------------+-----------------------------------------------+
                          |
                          v
+-------------------------------------------------------------------------+
|                    NEXT.JS SERVER / API LAYER                           |
|                                                                         |
|  - Auth & RBAC Guard (super_admin, guru, siswa)                         |
|  - Rate Limiter & Input Validation (Zod)                                |
|  - Server-Side Assessment & Simulation Evaluators                       |
|  - Network Command & Topology Engine (Pure TS Simulation Logic)         |
|  - Competency Scoring Engine (Multi-evidence weighted mastery 0-100)    |
|  - Intelligent Recommendation Engine (Rule-based evidence reasoning)    |
|  - Report Exporter (Excel/CSV & Print-ready PDF)                        |
+-------------------------+-----------------------------------------------+
                          |
            +-------------+-------------+
            |                           |
            v                           v
+-----------------------+   +---------------------------------------------+
| SUPABASE (Production) |   | LOCAL PERSISTENT ADAPTER (DEMO MODE)        |
| - PostgreSQL + RLS    |   | - File-backed JSON store (`data/db.json`)   |
| - Supabase Auth       |   | - Identical repository interface & rules    |
| - Supabase Realtime   |   | - Explicit `DEMO` badge in UI when active   |
+-----------------------+   +---------------------------------------------+
```

### Prinsip Pemisahan Kode
1. **Game Engine (`src/game/`)**: Mengelola rendering Phaser 3, animasi karakter, collision, kamera, dan input keyboard/touchscreen. Tidak berisi business logic penilaian atau query database.
2. **Simulation & Network Domain (`src/lib/network/`)**: Pure TypeScript engine untuk validasi IPv4/CIDR/subnetting, simulasi topologi, simulasi CLI terminal aman (`ping`, `ipconfig`, `traceroute`, `nslookup`, `netstat`), dan skenario troubleshooting.
3. **Analytics & Recommendation (`src/lib/analytics/`)**: Engine murni untuk menghitung `competency_scores` (0–100 dengan ambang bukti minimum), agregasi kelas/heatmap, dan rekomendasi pembelajaran berbasis bukti.
4. **Data & Security Layer (`src/lib/db/`, `src/lib/auth/`)**: Abstraksi repositori yang bekerja dengan Supabase PostgreSQL/Auth di produksi dan persistent local store berlabel `DEMO` bila Supabase belum terhubung.

---

## 2. Struktur Folder Proyek

```
game3d/
├── docs/                           # SRS, Architecture, ERD, UI Design, Roadmap
├── nginx/
│   └── nginx.conf                  # Reverse proxy HTTPS untuk VPS Ubuntu 24.04
├── supabase/
│   ├── migrations/
│   │   ├── 0001_initial_schema.sql # Seluruh tabel Identity, Game, Learning, Analytics
│   │   └── 0002_rls_policies.sql   # Row Level Security & helper functions
│   └── seed.sql                    # Seed data SMK TJKT (sekolah, kelas, 5 level, 14 kompetensi, misi, soal)
├── src/
│   ├── app/                        # Next.js App Router
│   │   ├── page.tsx                # Landing Page
│   │   ├── login/page.tsx          # Login & Demo Quick Access
│   │   ├── character/page.tsx      # Character Selection & Equipment
│   │   ├── game/page.tsx           # Game World (Phaser 3) + HUD + NPC Dialog + Mission Drawer
│   │   ├── missions/page.tsx       # Mission Board & Level Progression
│   │   ├── simulate/page.tsx       # Network Simulation Suite (6 modes + CLI)
│   │   ├── leaderboard/page.tsx    # 6 Leaderboard Categories & Filters
│   │   ├── analytics/page.tsx      # My Network Competency (Student Analytics)
│   │   ├── multiplayer/page.tsx    # Multiplayer Rooms, Presence & Team Challenge
│   │   ├── teacher/page.tsx        # Teacher Analytics Dashboard, Heatmap & Export
│   │   ├── admin/page.tsx          # Super Admin Dashboard
│   │   └── api/                    # Server-side API Routes (Auth, Missions, Assessments, Simulations, Analytics, Rooms, Teacher, Admin, Export)
│   ├── components/
│   │   ├── ui/                     # Reusable UI primitives (Card, Badge, Modal, Button, State views)
│   │   ├── layout/                 # Navbar, RoleShell, DemoBanner, SoundToggle
│   │   ├── game/                   # PhaserContainer, TouchControls, NpcDialogModal, RewardModal
│   │   ├── simulations/            # DeviceIdSim, AssemblySim, IpConfigSim, TroubleshootSim, CliTerminalSim, TopologyBuilderSim, QuizEngine
│   │   ├── analytics/              # CompetencyRadar, CompetencyHeatmap, ProgressChart, RecommendationList
│   │   └── teacher/                # ClassHeatmapTable, StudentDetailDrawer, ExportControls
│   ├── game/                       # Phaser 3 Engine (terpisah dari React/Business Logic)
│   │   ├── config.ts
│   │   ├── scenes/DigitalCityScene.ts
│   │   ├── entities/Player.ts
│   │   ├── data/cityMapData.ts     # 8 zona kota, gedung, NPC, marker misi
│   │   └── audio/soundFx.ts        # Web Audio API synth SFX ringan (zero external MP3 bloat)
│   ├── lib/
│   │   ├── auth/                   # Session cookie HMAC/Supabase Auth + RBAC helpers
│   │   ├── db/                     # Repository interface, Supabase client, Local persistent store
│   │   ├── network/                # IPv4/Subnetting engine, CLI simulator, Topology validator
│   │   ├── analytics/              # Competency scoring, Heatmap generator, Recommendation engine
│   │   ├── gamification/           # XP, Level curve, Coins, Badges, Streak, Daily/Weekly missions
│   │   ├── validation/             # Zod schemas & Rate limiting
│   │   └── seed/                   # Seed dataset TypeScript untuk sinkronisasi & inisialisasi
│   └── types/                      # Shared TypeScript interfaces
├── tests/                          # Automated unit & integration tests (Vitest)
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```
