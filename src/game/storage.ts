import type { AssessmentRecord } from './assessmentData';
import type { MockAttemptRecord } from './mockExamsData';
import type { LevelProgress, SavedStats } from './types';

const STORAGE_KEY = 'equilibrium_greedy_game_v1';
const ASSESSMENT_KEY = 'equilibrium_assessments_v1';
const PROFILE_KEY = 'equilibrium_learner_profile_v1';
const MOCK_HISTORY_KEY = 'equilibrium_mock_history_v1';

export interface LearnerProfile {
  name: string;
  org?: string;
  signedInAtIso: string;
  uid?: string;
  email?: string;
  photoURL?: string;
  provider?: 'google' | 'guest';
}

const DEFAULT_STATS: SavedStats = {
  levelProgress: {},
  arcadeHighScore: 0,
  arcadeBestStreak: 0,
  arcadeBestRound: 0,
  totalBoxesRemoved: 0,
  totalPuzzlesSolved: 0,
  bestCombo: 0,
  soundEnabled: true,
  showGuideLine: true,
};

export function loadStats(): SavedStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw) as Partial<SavedStats>;
    return {
      ...DEFAULT_STATS,
      ...parsed,
      levelProgress: parsed.levelProgress ?? {},
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function saveStats(stats: SavedStats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function recordLevelCompletion(
  stats: SavedStats,
  levelId: string,
  stars: number,
  score: number,
  accuracy: number,
  achievedSum: number,
  boxesRemoved: number
): SavedStats {
  const prev: LevelProgress | undefined = stats.levelProgress[levelId];
  const nextProgress: LevelProgress = {
    completed: true,
    stars: Math.max(prev?.stars ?? 0, stars),
    bestScore: Math.max(prev?.bestScore ?? 0, score),
    bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
    bestSum: Math.max(prev?.bestSum ?? -1, achievedSum),
  };

  const next: SavedStats = {
    ...stats,
    levelProgress: {
      ...stats.levelProgress,
      [levelId]: nextProgress,
    },
    totalBoxesRemoved: stats.totalBoxesRemoved + boxesRemoved,
    totalPuzzlesSolved: stats.totalPuzzlesSolved + 1,
  };
  saveStats(next);
  return next;
}

export function loadAssessmentHistory(): AssessmentRecord[] {
  try {
    const raw = localStorage.getItem(ASSESSMENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AssessmentRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveAssessmentRecord(record: AssessmentRecord): AssessmentRecord[] {
  const prev = loadAssessmentHistory();
  const next = [record, ...prev].slice(0, 20);
  try {
    localStorage.setItem(ASSESSMENT_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next;
}

export function loadLearnerProfile(): LearnerProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LearnerProfile>;
    if (!parsed || typeof parsed.name !== 'string' || parsed.name.trim().length < 2) {
      return null;
    }
    return {
      name: parsed.name.trim(),
      org: typeof parsed.org === 'string' && parsed.org.trim() ? parsed.org.trim() : undefined,
      signedInAtIso:
        typeof parsed.signedInAtIso === 'string' ? parsed.signedInAtIso : new Date().toISOString(),
      uid: typeof parsed.uid === 'string' && parsed.uid ? parsed.uid : undefined,
      email: typeof parsed.email === 'string' && parsed.email ? parsed.email : undefined,
      photoURL: typeof parsed.photoURL === 'string' && parsed.photoURL ? parsed.photoURL : undefined,
      provider: parsed.provider === 'google' || parsed.provider === 'guest' ? parsed.provider : undefined,
    };
  } catch {
    return null;
  }
}

export function saveLearnerProfile(profile: LearnerProfile): LearnerProfile {
  const clean: LearnerProfile = {
    name: profile.name.trim(),
    org: profile.org?.trim() || undefined,
    signedInAtIso: profile.signedInAtIso || new Date().toISOString(),
    uid: profile.uid || undefined,
    email: profile.email || undefined,
    photoURL: profile.photoURL || undefined,
    provider: profile.provider || (profile.uid ? 'google' : 'guest'),
  };
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return clean;
}

export function clearLearnerProfile(): void {
  try {
    localStorage.removeItem(PROFILE_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}

export function loadMockHistory(): MockAttemptRecord[] {
  try {
    const raw = localStorage.getItem(MOCK_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MockAttemptRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveMockAttempt(attempt: MockAttemptRecord): MockAttemptRecord[] {
  const prev = loadMockHistory();
  const next = [attempt, ...prev].slice(0, 30);
  try {
    localStorage.setItem(MOCK_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next;
}

export function resetAllProfileData(): SavedStats {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ASSESSMENT_KEY);
    localStorage.removeItem(PROFILE_KEY);
    localStorage.removeItem(MOCK_HISTORY_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
  return { ...DEFAULT_STATS, levelProgress: {} };
}
