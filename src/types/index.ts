export type UserRole = 'super_admin' | 'guru' | 'siswa';

export type Difficulty = 'easy' | 'normal' | 'hard';

export type SimulationType =
  | 'device_id'
  | 'assembly'
  | 'ip_config'
  | 'troubleshooting'
  | 'cli'
  | 'topology';

export type MasteryStatus =
  | 'Sangat Menguasai'
  | 'Menguasai'
  | 'Berkembang'
  | 'Perlu Bimbingan'
  | 'Belum Cukup Bukti';

export interface School {
  id: string;
  name: string;
  npsn: string;
  city: string;
  province: string;
}

export interface AvatarConfig {
  jacketColor: string;
  visor: 'cyber' | 'classic' | 'tactical';
  badgeSlot?: string;
}

export interface UserProfile {
  id: string;
  schoolId: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarId: 'scout' | 'architect' | 'netops' | 'cyberguard';
  avatarConfig: AvatarConfig;
  isActive: boolean;
  createdAt: string;
}

export interface CompetencyThresholds {
  veryHigh: number; // default 90
  high: number; // default 80
  developing: number; // default 60
}

export interface ClassRoom {
  id: string;
  schoolId: string;
  teacherId: string;
  name: string;
  gradeLevel: 'X' | 'XI' | 'XII';
  academicYear: string;
  leaderboardVisible: boolean;
  competencyThresholds: CompetencyThresholds;
  inviteCode: string;
}

export interface ClassMember {
  classId: string;
  studentId: string;
  joinedAt: string;
}

export interface Competency {
  id: string;
  code: string;
  name: string;
  description: string;
  category: string;
  sortOrder: number;
  objectives: { code: string; description: string }[];
}

export interface LearningMaterial {
  id: string;
  competencyId: string;
  levelNumber: number;
  title: string;
  summary: string;
  contentMarkdown: string;
  keyPoints: string[];
}

export interface MissionClue {
  clueOrder: number;
  speaker: string;
  dialogText: string;
  hintText: string;
}

export interface Mission {
  id: string;
  code: string;
  levelNumber: 1 | 2 | 3 | 4 | 5;
  areaSlug: string;
  areaName: string;
  competencyId: string;
  title: string;
  storyIntro: string;
  learningObjectives: string[];
  npcName: string;
  npcRole: string;
  posX: number;
  posY: number;
  difficulty: Difficulty;
  simulationType: SimulationType;
  simulationConfig: Record<string, unknown>;
  xpReward: number;
  coinReward: number;
  clues: MissionClue[];
  explanation: string;
  isActive: boolean;
}

export interface PublicQuestionOption {
  id: string;
  optionKey: 'A' | 'B' | 'C' | 'D';
  optionText: string;
}

export interface ServerQuestionOption extends PublicQuestionOption {
  isCorrect: boolean;
}

export interface AssessmentQuestion {
  id: string;
  missionId: string;
  competencyId: string;
  indicatorCode: string;
  questionText: string;
  explanation: string;
  difficulty: Difficulty;
  points: number;
  options: ServerQuestionOption[];
}

export interface PublicAssessmentQuestion {
  id: string;
  missionId: string;
  competencyId: string;
  indicatorCode: string;
  questionText: string;
  difficulty: Difficulty;
  points: number;
  options: PublicQuestionOption[];
}

export interface StudentAnswerRecord {
  id: string;
  studentId: string;
  classId: string | null;
  missionId: string;
  competencyId: string;
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
  timeSpentSec: number;
  attemptNumber: number;
  difficulty: Difficulty;
  errorTag: string | null;
  answeredAt: string;
}

export interface SimulationAttemptRecord {
  id: string;
  studentId: string;
  classId: string | null;
  missionId: string;
  competencyId: string;
  simulationType: SimulationType;
  submittedPayload: Record<string, unknown>;
  isSuccess: boolean;
  scorePercent: number;
  timeSpentSec: number;
  attemptNumber: number;
  difficulty: Difficulty;
  errorsDetected: string[];
  createdAt: string;
}

export interface PlayerProgress {
  studentId: string;
  xp: number;
  coins: number;
  level: number;
  streakDays: number;
  lastActiveDate: string;
  currentArea: string;
  posX: number;
  posY: number;
  unlockedAreas: string[];
  completedMissions: string[];
  dailyMissionCompleted: boolean;
  weeklyChallengeProgress: number;
  updatedAt: string;
}

export interface InventoryItem {
  id: string;
  studentId: string;
  itemCode: string;
  itemName: string;
  itemType: 'badge' | 'equipment' | 'avatar_skin';
  equipped: boolean;
  acquiredAt: string;
}

export interface AchievementDef {
  code: string;
  title: string;
  description: string;
  icon: string;
  criteriaType: 'missions_completed' | 'ip_perfect' | 'cli_solved' | 'streak_days' | 'competency_master';
  criteriaValue: number;
  xpBonus: number;
  coinsBonus: number;
}

export interface CompetencyScore {
  studentId: string;
  competencyId: string;
  competencyCode: string;
  competencyName: string;
  score: number;
  evidenceCount: number;
  status: MasteryStatus;
  weakIndicators: string[];
  updatedAt: string;
}

export interface LearningHistoryEntry {
  id: string;
  studentId: string;
  missionId: string | null;
  competencyId: string | null;
  eventType: 'quiz_answer' | 'simulation_run' | 'mission_complete' | 'remedial_assigned';
  scoreDelta: number;
  summary: string;
  recordedAt: string;
}

export interface LearningRecommendation {
  id: string;
  studentId: string;
  competencyId: string;
  competencyName: string;
  priority: 'high' | 'medium' | 'low';
  recommendedTopics: string[];
  recommendedMissionId: string | null;
  recommendedMissionTitle: string | null;
  evidenceReason: string;
  isCompleted: boolean;
  createdAt: string;
}

export interface GameRoom {
  id: string;
  classId: string;
  hostId: string;
  roomCode: string;
  title: string;
  mode: 'competition' | 'team_mission' | 'shared_challenge';
  missionId: string | null;
  difficulty: Difficulty;
  status: 'waiting' | 'active' | 'finished';
  maxPlayers: number;
  createdAt: string;
}

export interface RoomParticipant {
  roomId: string;
  studentId: string;
  studentName: string;
  avatarId: string;
  status: 'online' | 'playing' | 'disconnected' | 'completed';
  score: number;
  lastPingAt: string;
}

export interface LocalDatabaseState {
  schools: School[];
  profiles: (UserProfile & { passwordHash: string })[];
  classes: ClassRoom[];
  classMembers: ClassMember[];
  competencies: Competency[];
  materials: LearningMaterial[];
  missions: Mission[];
  questions: AssessmentQuestion[];
  studentAnswers: StudentAnswerRecord[];
  simulationAttempts: SimulationAttemptRecord[];
  playerProgress: PlayerProgress[];
  inventory: InventoryItem[];
  achievements: AchievementDef[];
  unlockedAchievements: { studentId: string; code: string; unlockedAt: string }[];
  learningHistory: LearningHistoryEntry[];
  gameRooms: GameRoom[];
  roomParticipants: RoomParticipant[];
}
