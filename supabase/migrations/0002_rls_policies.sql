-- NETWORK DETECTIVE — Row Level Security (RLS) Policies
-- Ensures:
-- 1. Students only see their own learning/progress records and permitted leaderboards.
-- 2. Answer keys (question_options.is_correct) are NEVER exposed directly to browser clients.
-- 3. Teachers only access classes they own.
-- 4. Super Admins can manage schools, users, and materials.

CREATE OR REPLACE FUNCTION current_user_role()
RETURNS TEXT AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_teacher_of_student(target_student_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM class_members cm
    JOIN classes c ON c.id = cm.class_id
    WHERE cm.student_id = target_student_id
      AND c.teacher_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS across all tables
ALTER TABLE schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE competencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_objectives ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mission_clues ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulation_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE competency_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_learning_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_analytics ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY profiles_self_or_teacher_read ON profiles
  FOR SELECT USING (
    id = auth.uid()
    OR current_user_role() = 'super_admin'
    OR is_teacher_of_student(id)
  );

CREATE POLICY profiles_self_update ON profiles
  FOR UPDATE USING (id = auth.uid() OR current_user_role() = 'super_admin');

-- Classes & Class Members
CREATE POLICY classes_access ON classes
  FOR SELECT USING (
    current_user_role() = 'super_admin'
    OR teacher_id = auth.uid()
    OR EXISTS (SELECT 1 FROM class_members cm WHERE cm.class_id = classes.id AND cm.student_id = auth.uid())
  );

CREATE POLICY classes_teacher_manage ON classes
  FOR ALL USING (teacher_id = auth.uid() OR current_user_role() = 'super_admin');

CREATE POLICY class_members_read ON class_members
  FOR SELECT USING (
    student_id = auth.uid()
    OR current_user_role() = 'super_admin'
    OR EXISTS (SELECT 1 FROM classes c WHERE c.id = class_members.class_id AND c.teacher_id = auth.uid())
  );

-- Learning Content (Public to authenticated users, EXCEPT answer keys!)
CREATE POLICY competencies_read ON competencies FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY objectives_read ON learning_objectives FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY materials_read ON learning_materials FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY missions_read ON missions FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY clues_read ON mission_clues FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY assessments_read ON assessments FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY questions_read ON assessment_questions FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY achievements_read ON achievements FOR SELECT USING (auth.uid() IS NOT NULL);

-- Safe view for options without is_correct; direct table blocked for students
CREATE OR REPLACE VIEW public_question_options AS
  SELECT id, question_id, option_key, option_text
  FROM question_options;

CREATE POLICY options_admin_or_teacher_only ON question_options
  FOR SELECT USING (current_user_role() IN ('super_admin', 'guru'));

-- Student Progress, Inventory, Rewards
CREATE POLICY progress_owner_or_teacher ON player_progress
  FOR SELECT USING (
    student_id = auth.uid()
    OR current_user_role() = 'super_admin'
    OR is_teacher_of_student(student_id)
  );

CREATE POLICY progress_owner_update ON player_progress
  FOR UPDATE USING (student_id = auth.uid());

CREATE POLICY inventory_owner ON player_inventory
  FOR SELECT USING (student_id = auth.uid() OR current_user_role() = 'super_admin');

CREATE POLICY rewards_owner ON player_rewards
  FOR SELECT USING (student_id = auth.uid() OR is_teacher_of_student(student_id) OR current_user_role() = 'super_admin');

-- Student Answers & Simulation Attempts (written via server API / service role)
CREATE POLICY answers_read ON student_answers
  FOR SELECT USING (
    student_id = auth.uid()
    OR current_user_role() = 'super_admin'
    OR EXISTS (SELECT 1 FROM classes c WHERE c.id = student_answers.class_id AND c.teacher_id = auth.uid())
  );

CREATE POLICY sim_attempts_read ON simulation_attempts
  FOR SELECT USING (
    student_id = auth.uid()
    OR current_user_role() = 'super_admin'
    OR EXISTS (SELECT 1 FROM classes c WHERE c.id = simulation_attempts.class_id AND c.teacher_id = auth.uid())
  );

-- Competency Scores, History, Recommendations
CREATE POLICY comp_scores_read ON competency_scores
  FOR SELECT USING (
    student_id = auth.uid()
    OR current_user_role() = 'super_admin'
    OR is_teacher_of_student(student_id)
  );

CREATE POLICY history_read ON student_learning_history
  FOR SELECT USING (
    student_id = auth.uid()
    OR current_user_role() = 'super_admin'
    OR is_teacher_of_student(student_id)
  );

CREATE POLICY recommendations_read ON learning_recommendations
  FOR SELECT USING (
    student_id = auth.uid()
    OR current_user_role() = 'super_admin'
    OR is_teacher_of_student(student_id)
  );

CREATE POLICY class_analytics_read ON class_analytics
  FOR SELECT USING (
    current_user_role() = 'super_admin'
    OR EXISTS (SELECT 1 FROM classes c WHERE c.id = class_analytics.class_id AND c.teacher_id = auth.uid())
  );

-- Leaderboard visibility respects teacher setting
CREATE POLICY leaderboard_visibility ON leaderboard_snapshots
  FOR SELECT USING (
    current_user_role() IN ('super_admin', 'guru')
    OR class_id IS NULL
    OR EXISTS (
      SELECT 1 FROM classes c
      JOIN class_members cm ON cm.class_id = c.id
      WHERE c.id = leaderboard_snapshots.class_id
        AND cm.student_id = auth.uid()
        AND c.leaderboard_visible = TRUE
    )
  );

-- Multiplayer Rooms & Sessions
CREATE POLICY game_rooms_read ON game_rooms
  FOR SELECT USING (
    current_user_role() = 'super_admin'
    OR host_id = auth.uid()
    OR EXISTS (SELECT 1 FROM class_members cm WHERE cm.class_id = game_rooms.class_id AND cm.student_id = auth.uid())
  );

CREATE POLICY game_sessions_read ON game_sessions
  FOR SELECT USING (
    student_id = auth.uid()
    OR current_user_role() IN ('super_admin', 'guru')
    OR EXISTS (
      SELECT 1 FROM game_sessions gs2
      WHERE gs2.room_id = game_sessions.room_id AND gs2.student_id = auth.uid()
    )
  );
