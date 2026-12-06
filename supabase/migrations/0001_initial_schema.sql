-- NETWORK DETECTIVE — Initial PostgreSQL / Supabase Schema
-- Covers Identity, Game, Learning, and Analytics domains (25 tables)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. IDENTITY DOMAIN
-- ============================================================================

CREATE TABLE IF NOT EXISTS schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  npsn TEXT UNIQUE,
  city TEXT NOT NULL,
  province TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES schools(id) ON DELETE SET NULL,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'guru', 'siswa')),
  avatar_id TEXT NOT NULL DEFAULT 'scout',
  avatar_config JSONB NOT NULL DEFAULT '{"jacketColor":"#06b6d4","visor":"cyber"}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  grade_level TEXT NOT NULL CHECK (grade_level IN ('X', 'XI', 'XII')),
  academic_year TEXT NOT NULL DEFAULT '2026/2027',
  leaderboard_visible BOOLEAN NOT NULL DEFAULT TRUE,
  competency_thresholds JSONB NOT NULL DEFAULT '{"very_high":90,"high":80,"developing":60}'::jsonb,
  invite_code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS class_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (class_id, student_id)
);

-- ============================================================================
-- 2. LEARNING DOMAIN (defined before game_rooms FK to missions)
-- ============================================================================

CREATE TABLE IF NOT EXISTS competencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS learning_objectives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS learning_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
  level_number INT NOT NULL CHECK (level_number BETWEEN 1 AND 5),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  content_markdown TEXT NOT NULL,
  key_points JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  level_number INT NOT NULL CHECK (level_number BETWEEN 1 AND 5),
  area_slug TEXT NOT NULL,
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  story_intro TEXT NOT NULL,
  npc_name TEXT NOT NULL,
  npc_role TEXT NOT NULL,
  pos_x INT NOT NULL DEFAULT 200,
  pos_y INT NOT NULL DEFAULT 200,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'normal', 'hard')) DEFAULT 'normal',
  simulation_type TEXT NOT NULL CHECK (simulation_type IN ('device_id', 'assembly', 'ip_config', 'troubleshooting', 'cli', 'topology')),
  simulation_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  xp_reward INT NOT NULL DEFAULT 100 CHECK (xp_reward >= 0),
  coin_reward INT NOT NULL DEFAULT 50 CHECK (coin_reward >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mission_clues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id UUID NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  clue_order INT NOT NULL,
  speaker TEXT NOT NULL,
  dialog_text TEXT NOT NULL,
  hint_text TEXT
);

CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id UUID NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  passing_score INT NOT NULL DEFAULT 70 CHECK (passing_score BETWEEN 0 AND 100),
  time_limit_sec INT NOT NULL DEFAULT 300 CHECK (time_limit_sec > 0)
);

CREATE TABLE IF NOT EXISTS assessment_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE RESTRICT,
  indicator_code TEXT NOT NULL,
  question_text TEXT NOT NULL,
  explanation TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'normal', 'hard')) DEFAULT 'normal',
  points INT NOT NULL DEFAULT 25 CHECK (points > 0)
);

CREATE TABLE IF NOT EXISTS question_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
  option_key TEXT NOT NULL CHECK (option_key IN ('A', 'B', 'C', 'D')),
  option_text TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS student_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
  mission_id UUID NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
  selected_option_id UUID REFERENCES question_options(id) ON DELETE SET NULL,
  is_correct BOOLEAN NOT NULL,
  time_spent_sec INT NOT NULL DEFAULT 0 CHECK (time_spent_sec >= 0),
  attempt_number INT NOT NULL DEFAULT 1 CHECK (attempt_number >= 1),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'normal', 'hard')),
  error_tag TEXT,
  answered_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS simulation_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
  mission_id UUID NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
  simulation_type TEXT NOT NULL,
  submitted_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_success BOOLEAN NOT NULL,
  score_percent INT NOT NULL CHECK (score_percent BETWEEN 0 AND 100),
  time_spent_sec INT NOT NULL DEFAULT 0 CHECK (time_spent_sec >= 0),
  attempt_number INT NOT NULL DEFAULT 1 CHECK (attempt_number >= 1),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'normal', 'hard')),
  errors_detected JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 3. GAME DOMAIN
-- ============================================================================

CREATE TABLE IF NOT EXISTS game_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  host_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  room_code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('competition', 'team_mission', 'shared_challenge')) DEFAULT 'competition',
  mission_id UUID REFERENCES missions(id) ON DELETE SET NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'normal', 'hard')) DEFAULT 'normal',
  status TEXT NOT NULL CHECK (status IN ('waiting', 'active', 'finished')) DEFAULT 'waiting',
  max_players INT NOT NULL DEFAULT 40 CHECK (max_players BETWEEN 2 AND 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS game_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES game_rooms(id) ON DELETE SET NULL,
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('online', 'playing', 'disconnected', 'completed')) DEFAULT 'online',
  score INT NOT NULL DEFAULT 0,
  last_ping_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS player_progress (
  student_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  xp INT NOT NULL DEFAULT 0 CHECK (xp >= 0),
  coins INT NOT NULL DEFAULT 0 CHECK (coins >= 0),
  level INT NOT NULL DEFAULT 1 CHECK (level >= 1),
  streak_days INT NOT NULL DEFAULT 1 CHECK (streak_days >= 0),
  last_active_date DATE NOT NULL DEFAULT CURRENT_DATE,
  current_area TEXT NOT NULL DEFAULT 'networking-village',
  pos_x INT NOT NULL DEFAULT 320,
  pos_y INT NOT NULL DEFAULT 260,
  unlocked_areas TEXT[] NOT NULL DEFAULT ARRAY['networking-village', 'computer-laboratory'],
  completed_missions TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  daily_mission_state JSONB NOT NULL DEFAULT '{}'::jsonb,
  weekly_challenge_state JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  criteria_type TEXT NOT NULL,
  criteria_value INT NOT NULL DEFAULT 1,
  xp_bonus INT NOT NULL DEFAULT 50,
  coins_bonus INT NOT NULL DEFAULT 25
);

CREATE TABLE IF NOT EXISTS player_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  item_code TEXT NOT NULL,
  item_name TEXT NOT NULL,
  item_type TEXT NOT NULL CHECK (item_type IN ('badge', 'equipment', 'avatar_skin')),
  equipped BOOLEAN NOT NULL DEFAULT FALSE,
  acquired_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, item_code)
);

CREATE TABLE IF NOT EXISTS player_rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  achievement_id UUID REFERENCES achievements(id) ON DELETE SET NULL,
  reward_type TEXT NOT NULL,
  xp_awarded INT NOT NULL DEFAULT 0,
  coins_awarded INT NOT NULL DEFAULT 0,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leaderboard_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  period TEXT NOT NULL CHECK (period IN ('daily', 'weekly', 'monthly', 'semester')),
  category TEXT NOT NULL CHECK (category IN ('top_xp', 'best_detective', 'fastest_solver', 'most_consistent', 'network_master', 'best_class')),
  rankings JSONB NOT NULL DEFAULT '[]'::jsonb,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 4. ANALYTICS DOMAIN
-- ============================================================================

CREATE TABLE IF NOT EXISTS competency_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
  score INT NOT NULL CHECK (score BETWEEN 0 AND 100),
  evidence_count INT NOT NULL DEFAULT 0 CHECK (evidence_count >= 0),
  status TEXT NOT NULL CHECK (status IN ('Sangat Menguasai', 'Menguasai', 'Berkembang', 'Perlu Bimbingan', 'Belum Cukup Bukti')),
  weak_indicators JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, competency_id)
);

CREATE TABLE IF NOT EXISTS student_learning_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
  mission_id UUID REFERENCES missions(id) ON DELETE SET NULL,
  competency_id UUID REFERENCES competencies(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  score_delta INT NOT NULL DEFAULT 0,
  summary TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS learning_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
  priority TEXT NOT NULL CHECK (priority IN ('high', 'medium', 'low')),
  recommended_topics JSONB NOT NULL DEFAULT '[]'::jsonb,
  recommended_mission_id UUID REFERENCES missions(id) ON DELETE SET NULL,
  evidence_reason TEXT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS class_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
  mastery_rate INT NOT NULL CHECK (mastery_rate BETWEEN 0 AND 100),
  avg_score INT NOT NULL CHECK (avg_score BETWEEN 0 AND 100),
  remedial_count INT NOT NULL DEFAULT 0,
  enrichment_count INT NOT NULL DEFAULT 0,
  recommendation_text TEXT NOT NULL,
  computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (class_id, competency_id)
);

-- ============================================================================
-- 5. INDEXING FOR QUERY PERFORMANCE (30-40+ concurrent students per class)
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_profiles_school_role ON profiles(school_id, role);
CREATE INDEX IF NOT EXISTS idx_class_members_student ON class_members(student_id);
CREATE INDEX IF NOT EXISTS idx_missions_level_area ON missions(level_number, area_slug);
CREATE INDEX IF NOT EXISTS idx_student_answers_student_comp ON student_answers(student_id, competency_id, answered_at DESC);
CREATE INDEX IF NOT EXISTS idx_student_answers_class ON student_answers(class_id, competency_id);
CREATE INDEX IF NOT EXISTS idx_sim_attempts_student_comp ON simulation_attempts(student_id, competency_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comp_scores_student ON competency_scores(student_id);
CREATE INDEX IF NOT EXISTS idx_learning_history_student ON student_learning_history(student_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_game_sessions_room ON game_sessions(room_id, status);
CREATE INDEX IF NOT EXISTS idx_leaderboard_snapshots_lookup ON leaderboard_snapshots(school_id, period, category);
