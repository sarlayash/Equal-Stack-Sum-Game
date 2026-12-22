export type GameMode = 'campaign' | 'arcade' | 'lab';

export type GameScreen = 'TITLE' | 'LEVELS' | 'PLAYING' | 'ASSESSMENT' | 'MOCKS' | 'BLUEPRINT' | 'IDE';

export type RoundStatus = 'ACTIVE' | 'ROUND_SUMMARY' | 'GAME_OVER';

export type GameVariant = 'top' | 'bottom' | 'christmas';

export type StackIndex = 0 | 1 | 2;

export interface StackLevel {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  difficulty: 'Warmup' | 'Standard' | 'Tricky' | 'Expert' | 'Master';
  tag?: 'Sample 0' | 'Sample 1' | 'Custom' | 'Chute' | 'Christmas';
  variant?: GameVariant;
  stacks: [number[], number[], number[]];
  optimalSum: number;
  optimalMoves: number;
  parMoves: number;
  tip: string;
}

export interface MoveRecord {
  stackIndex: StackIndex;
  value: number;
  wasGreedy: boolean;
  prevSums: [number, number, number];
  nextSums: [number, number, number];
}

export type TraceBranch = 'init' | 'equal' | 'empty' | 'pop1' | 'pop2' | 'pop3';

export interface TraceStep {
  step: number;
  pointers: [number, number, number]; // i, j, k
  sums: [number, number, number];
  branch: TraceBranch;
  activeLine: number; // 1-indexed line in Solution.java
  removedStack: StackIndex | null;
  removedValue: number | null;
  message: string;
  done: boolean;
  result?: number;
}

export interface GreedyAnalysis {
  optimalSum: number;
  optimalMoves: number;
  finalPointers: [number, number, number];
  trace: TraceStep[];
  truncated: boolean;
}

export interface LevelProgress {
  stars: number; // 1-3
  bestScore: number;
  bestAccuracy: number; // 0-100
  bestSum: number;
  completed: boolean;
}

export interface SavedStats {
  levelProgress: Record<string, LevelProgress>;
  arcadeHighScore: number;
  arcadeBestStreak: number;
  arcadeBestRound: number;
  totalBoxesRemoved: number;
  totalPuzzlesSolved: number;
  bestCombo: number;
  soundEnabled: boolean;
  showGuideLine: boolean;
}

export interface FloatingFeedback {
  id: number;
  stackIndex: StackIndex;
  label: string;
  tone: 'neutral' | 'good' | 'warn' | 'equal';
}

export interface EjectingCrate {
  id: number;
  stackIndex: StackIndex;
  value: number;
  topOffsetPx: number;
  heightPx: number;
}

export const STACK_META: ReadonlyArray<{
  index: StackIndex;
  letter: 'A' | 'B' | 'C';
  name: string;
  keyHint: '1' | '2' | '3';
  pointerVar: 'i' | 'j' | 'k';
  sumVar: 'sum1' | 'sum2' | 'sum3';
  crateClass: string;
  accentHex: string;
  softBg: string;
  borderClass: string;
  textClass: string;
}> = [
  {
    index: 0,
    letter: 'A',
    name: 'Stack 1',
    keyHint: '1',
    pointerVar: 'i',
    sumVar: 'sum1',
    crateClass: 'crate-cobalt',
    accentHex: '#1D4ED8',
    softBg: 'bg-blue-50',
    borderClass: 'border-blue-600/30',
    textClass: 'text-blue-700',
  },
  {
    index: 1,
    letter: 'B',
    name: 'Stack 2',
    keyHint: '2',
    pointerVar: 'j',
    sumVar: 'sum2',
    crateClass: 'crate-amber',
    accentHex: '#B45309',
    softBg: 'bg-amber-50',
    borderClass: 'border-amber-600/30',
    textClass: 'text-amber-800',
  },
  {
    index: 2,
    letter: 'C',
    name: 'Stack 3',
    keyHint: '3',
    pointerVar: 'k',
    sumVar: 'sum3',
    crateClass: 'crate-teal',
    accentHex: '#0F766E',
    softBg: 'bg-teal-50',
    borderClass: 'border-teal-700/30',
    textClass: 'text-teal-800',
  },
];
