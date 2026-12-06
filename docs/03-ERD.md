# Entity Relationship Diagram (ERD) & Database Design
## NETWORK DETECTIVE — PostgreSQL (Supabase)

---

## 1. Diagram ERD

```mermaid
erDiagram
    schools ||--o{ profiles : employs_or_enrolls
    schools ||--o{ classes : owns
    classes ||--o{ class_members : has
    profiles ||--o{ class_members : joins
    classes ||--o{ game_rooms : hosts

    profiles ||--o{ game_sessions : plays
    game_rooms ||--o{ game_sessions : groups
    profiles ||--|| player_progress : tracks
    profiles ||--o{ player_inventory : owns
    profiles ||--o{ player_rewards : earns
    achievements ||--o{ player_rewards : grants
    classes ||--o{ leaderboard_snapshots : ranks

    competencies ||--o{ learning_objectives : defines
    competencies ||--o{ learning_materials : teaches
    competencies ||--o{ missions : targets
    missions ||--o{ mission_clues : contains
    missions ||--o{ assessments : includes
    assessments ||--o{ assessment_questions : contains
    assessment_questions ||--o{ question_options : has

    profiles ||--o{ student_answers : submits
    assessment_questions ||--o{ student_answers : evaluates
    profiles ||--o{ simulation_attempts : executes
    missions ||--o{ simulation_attempts : contains

    profiles ||--o{ competency_scores : achieves
    competencies ||--o{ competency_scores : measures
    profiles ||--o{ student_learning_history : logs
    profiles ||--o{ learning_recommendations : receives
    competencies ||--o{ learning_recommendations : targets
    classes ||--o{ class_analytics : summarizes
```

---

## 2. Daftar Tabel Berdasarkan Domain

### A. IDENTITY
1. `schools`: `id`, `name`, `npsn`, `city`, `province`, `created_at`
2. `profiles`: `id` (PK), `school_id` (FK), `email` (UNIQUE), `full_name`, `role` (`super_admin` | `guru` | `siswa`), `avatar_id`, `avatar_config` (JSONB), `password_hash` (untuk mode non-Supabase/auth lokal), `is_active`, `created_at`
3. `classes`: `id`, `school_id` (FK), `teacher_id` (FK -> profiles), `name`, `grade_level` (`X` | `XI` | `XII`), `academic_year`, `leaderboard_visible` (BOOLEAN), `competency_thresholds` (JSONB: very_high, high, developing), `invite_code` (UNIQUE)
4. `class_members`: `id`, `class_id` (FK), `student_id` (FK), `joined_at`, UNIQUE(`class_id`, `student_id`)

### B. GAME
5. `game_rooms`: `id`, `class_id` (FK), `host_id` (FK), `room_code` (UNIQUE), `title`, `mode` (`competition` | `team_mission` | `shared_challenge`), `mission_id` (FK nullable), `difficulty` (`easy` | `normal` | `hard`), `status` (`waiting` | `active` | `finished`), `max_players`, `created_at`
6. `game_sessions`: `id`, `room_id` (FK nullable), `student_id` (FK), `status`, `score`, `last_ping_at`, `started_at`, `ended_at`
7. `player_progress`: `student_id` (PK/FK), `xp`, `coins`, `level`, `streak_days`, `last_active_date`, `current_area`, `pos_x`, `pos_y`, `unlocked_areas` (TEXT[]), `completed_missions` (TEXT[]), `daily_mission_state` (JSONB), `weekly_challenge_state` (JSONB), `updated_at`
8. `player_inventory`: `id`, `student_id` (FK), `item_code`, `item_name`, `item_type` (`badge` | `equipment` | `avatar_skin`), `equipped` (BOOLEAN), `acquired_at`
9. `player_rewards`: `id`, `student_id` (FK), `achievement_id` (FK nullable), `reward_type`, `xp_awarded`, `coins_awarded`, `reason`, `created_at`
10. `achievements`: `id`, `code` (UNIQUE), `title`, `description`, `icon`, `criteria_type`, `criteria_value`, `xp_bonus`, `coins_bonus`
11. `leaderboard_snapshots`: `id`, `class_id` (FK nullable), `school_id` (FK), `period` (`daily` | `weekly` | `monthly` | `semester`), `category` (`top_xp` | `best_detective` | `fastest_solver` | `most_consistent` | `network_master` | `best_class`), `rankings` (JSONB), `captured_at`

### C. LEARNING
12. `competencies`: `id`, `code` (UNIQUE), `name`, `description`, `category`, `sort_order`
13. `learning_objectives`: `id`, `competency_id` (FK), `code`, `description`
14. `learning_materials`: `id`, `competency_id` (FK), `level_number`, `title`, `summary`, `content_markdown`, `key_points` (JSONB)
15. `missions`: `id`, `code` (UNIQUE), `level_number` (1..5), `area_slug`, `competency_id` (FK), `title`, `story_intro`, `npc_name`, `npc_role`, `pos_x`, `pos_y`, `difficulty`, `simulation_type` (`device_id` | `assembly` | `ip_config` | `troubleshooting` | `cli` | `topology`), `simulation_config` (JSONB), `xp_reward`, `coin_reward`, `is_active`
16. `mission_clues`: `id`, `mission_id` (FK), `clue_order`, `speaker`, `dialog_text`, `hint_text`
17. `assessments`: `id`, `mission_id` (FK), `title`, `passing_score`, `time_limit_sec`
18. `assessment_questions`: `id`, `assessment_id` (FK), `competency_id` (FK), `indicator_code`, `question_text`, `explanation`, `difficulty`, `points`
19. `question_options`: `id`, `question_id` (FK), `option_key`, `option_text`, `is_correct` (TIDAK PERNAH dikirim ke client sebelum siswa menjawab!)
20. `student_answers`: `id`, `student_id` (FK), `class_id` (FK nullable), `mission_id` (FK), `competency_id` (FK), `question_id` (FK), `selected_option_id`, `is_correct`, `time_spent_sec`, `attempt_number`, `difficulty`, `error_tag`, `answered_at`
21. `simulation_attempts`: `id`, `student_id` (FK), `class_id` (FK nullable), `mission_id` (FK), `competency_id` (FK), `simulation_type`, `submitted_payload` (JSONB), `is_success`, `score_percent`, `time_spent_sec`, `attempt_number`, `difficulty`, `errors_detected` (JSONB), `created_at`

### D. ANALYTICS
22. `competency_scores`: `id`, `student_id` (FK), `competency_id` (FK), `score` (0–100), `evidence_count`, `status` (`Sangat Menguasai` | `Menguasai` | `Berkembang` | `Perlu Bimbingan` | `Belum Cukup Bukti`), `weak_indicators` (JSONB), `updated_at`, UNIQUE(`student_id`, `competency_id`)
23. `student_learning_history`: `id`, `student_id` (FK), `class_id` (FK nullable), `mission_id` (FK nullable), `competency_id` (FK nullable), `event_type`, `score_delta`, `summary`, `metadata` (JSONB), `recorded_at`
24. `learning_recommendations`: `id`, `student_id` (FK), `competency_id` (FK), `priority` (`high` | `medium` | `low`), `recommended_topics` (JSONB), `recommended_mission_id` (FK nullable), `evidence_reason`, `is_completed`, `created_at`
25. `class_analytics`: `id`, `class_id` (FK), `competency_id` (FK), `mastery_rate` (0–100), `avg_score`, `remedial_count`, `enrichment_count`, `recommendation_text`, `computed_at`

---

## 3. Kebijakan Keamanan Database
- **Row Level Security (RLS)** aktif di seluruh tabel.
- **Siswa**: hanya dapat membaca/memperbarui data dirinya, melihat materi/misi aktif, dan melihat leaderboard jika `classes.leaderboard_visible = true`. Tidak memiliki akses SELECT ke `question_options.is_correct`.
- **Guru**: hanya dapat mengakses data siswa pada kelas yang `classes.teacher_id = auth.uid()`.
- **Super Admin**: akses penuh manajemen sekolah, pengguna, dan materi.
