import type { AchievementDef, PlayerProgress } from '@/types';

export function calculateLevelFromXp(xp: number): number {
  if (xp < 100) return 1;
  return Math.floor(Math.sqrt(xp / 50)) + 1;
}

export function xpForNextLevel(currentLevel: number): number {
  return Math.pow(currentLevel, 2) * 50;
}

export const AREA_UNLOCK_MAP: Record<number, string[]> = {
  1: ['networking-village', 'computer-laboratory'],
  2: ['ip-address-city'],
  3: ['server-district'],
  4: ['noc', 'router-switching-center'],
  5: ['cyber-security-center', 'isp-center'],
};

export function computeUnlockedAreas(completedMissions: string[]): string[] {
  const unlocked = new Set<string>(AREA_UNLOCK_MAP[1]);
  if (completedMissions.includes('M1-VILLAGE-DEVICES')) {
    AREA_UNLOCK_MAP[2].forEach((a) => unlocked.add(a));
  }
  if (completedMissions.includes('M2-IP-CITY')) {
    AREA_UNLOCK_MAP[3].forEach((a) => unlocked.add(a));
  }
  if (completedMissions.includes('M3-SERVER-DISTRICT')) {
    AREA_UNLOCK_MAP[4].forEach((a) => unlocked.add(a));
  }
  if (completedMissions.includes('M4-NOC-ROUTING')) {
    AREA_UNLOCK_MAP[5].forEach((a) => unlocked.add(a));
  }
  return Array.from(unlocked);
}

export function evaluateNewAchievements(
  progress: PlayerProgress,
  achievements: AchievementDef[],
  alreadyUnlockedCodes: string[],
  context: { simType?: string; scorePercent?: number }
): AchievementDef[] {
  const newlyUnlocked: AchievementDef[] = [];

  for (const ach of achievements) {
    if (alreadyUnlockedCodes.includes(ach.code)) continue;

    let met = false;
    if (ach.criteriaType === 'missions_completed') {
      met = progress.completedMissions.length >= ach.criteriaValue;
    } else if (ach.criteriaType === 'ip_perfect') {
      met = context.simType === 'ip_config' && (context.scorePercent ?? 0) >= 90;
    } else if (ach.criteriaType === 'cli_solved') {
      met = context.simType === 'cli' && (context.scorePercent ?? 0) >= 80;
    }

    if (met) {
      newlyUnlocked.push(ach);
    }
  }

  return newlyUnlocked;
}
