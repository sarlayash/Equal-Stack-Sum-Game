import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Eye,
  EyeOff,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  Undo2,
  Upload,
  User,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { AssessmentView } from './components/AssessmentView';
import { BrandLogo } from './components/BrandLogo';
import { CodingIdeView } from './components/CodingIdeView';
import { CredentialVerifyModal } from './components/CredentialVerifyModal';
import { CustomCaseModal } from './components/CustomCaseModal';
import { DemoCredentialsModal } from './components/DemoCredentialsSection';
import { GoogleSignInButton } from './components/GoogleSignInButton';
import { IntroTeaserModal } from './components/IntroTeaserModal';
import { JavaCodeTrace } from './components/JavaCodeTrace';
import { LevelSelectView } from './components/LevelSelectView';
import { MockExamsView } from './components/MockExamsView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PlacementBlueprintView } from './components/PlacementBlueprintView';
import { ProblemBriefModal } from './components/ProblemBriefModal';
import { ProfileControlsModal } from './components/ProfileControlsModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RoundSummaryOverlay } from './components/RoundSummaryOverlay';
import { StackStage } from './components/StackStage';
import { TitleScreen } from './components/TitleScreen';
import { VoiceAssistantWidget } from './components/VoiceAssistantWidget';
import { formatDateTime, type AssessmentRecord } from './game/assessmentData';
import type { MockAttemptRecord } from './game/mockExamsData';
import { extractVerifyTokenFromInput } from './game/verification';
import { soundEngine } from './game/audio';
import {
  consumeGoogleRedirectResult,
  deleteCloudUserData,
  formatAuthError,
  loadCredentialsFromCloud,
  saveCredentialToCloud,
  saveMockToCloud,
  signInWithGoogle,
  signOutGoogle,
  subscribeAuthState,
  syncUserProfileToCloud,
  userToLearnerProfile,
} from './game/firebase';
import {
  buildCustomLevel,
  formatNum,
  generateArcadePuzzle,
  getCanonicalGreedyStack,
  getRemainingSums,
  getValidGreedyStacks,
  solveGreedy,
} from './game/engine';
import {
  CAMPAIGN_LEVELS,
  CAMPAIGN_TRACKS,
  CHRISTMAS_LEVEL,
  getCampaignLevels,
  type StandardCampaignVariant,
} from './game/levels';
import {
  clearLearnerProfile,
  loadAssessmentHistory,
  loadLearnerProfile,
  loadMockHistory,
  loadStats,
  recordLevelCompletion,
  resetAllProfileData,
  saveAssessmentRecord,
  saveLearnerProfile,
  saveMockAttempt,
  saveStats,
  type LearnerProfile,
} from './game/storage';
import {
  STACK_META,
  type EjectingCrate,
  type FloatingFeedback,
  type GameMode,
  type GameScreen,
  type GameVariant,
  type MoveRecord,
  type RoundStatus,
  type SavedStats,
  type StackIndex,
  type StackLevel,
} from './game/types';

const ARCADE_START_TIME = 45;
const ARCADE_MAX_TIME = 75;

export default function App() {
  const [stats, setStats] = useState<SavedStats>(() => {
    const loaded = loadStats();
    soundEngine.setEnabled(loaded.soundEnabled);
    return loaded;
  });

  const [screen, setScreen] = useState<GameScreen>('TITLE');
  const [mode, setMode] = useState<GameMode>('campaign');
  const [selectedVariant, setSelectedVariant] = useState<StandardCampaignVariant>('top');
  const [roundStatus, setRoundStatus] = useState<RoundStatus>('ACTIVE');

  const [currentLevel, setCurrentLevel] = useState<StackLevel>(CAMPAIGN_LEVELS[0]);
  const [pointers, setPointers] = useState<[number, number, number]>([0, 0, 0]);
  const [moveHistory, setMoveHistory] = useState<MoveRecord[]>([]);

  // Feedback, scoring & streak
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hintStack, setHintStack] = useState<StackIndex | null>(null);
  const [coachMessage, setCoachMessage] = useState<string>(CAMPAIGN_LEVELS[0].tip);
  const [coachTone, setCoachTone] = useState<'neutral' | 'good' | 'warn' | 'equal'>('neutral');

  // Arcade state
  const [arcadeWave, setArcadeWave] = useState(1);
  const [arcadeTime, setArcadeTime] = useState(ARCADE_START_TIME);

  // Algorithm Lab playback state
  const [labStepIdx, setLabStepIdx] = useState(0);
  const [labPlaying, setLabPlaying] = useState(false);
  const [labSpeedMs, setLabSpeedMs] = useState(650);

  // Physics / FX transient state
  const [craneColumn, setCraneColumn] = useState<StackIndex>(1);
  const [lastPoppedStack, setLastPoppedStack] = useState<StackIndex | null>(null);
  const [settledColumn, setSettledColumn] = useState<StackIndex | null>(null);
  const [shakenColumn, setShakenColumn] = useState<StackIndex | null>(null);
  const [ejectingCrates, setEjectingCrates] = useState<EjectingCrate[]>([]);
  const [feedbacks, setFeedbacks] = useState<FloatingFeedback[]>([]);

  // Learner Profile & Credentials State
  const [profile, setProfile] = useState<LearnerProfile | null>(() => loadLearnerProfile());
  const [assessmentHistory, setAssessmentHistory] = useState<AssessmentRecord[]>(() =>
    loadAssessmentHistory()
  );
  const [mockHistory, setMockHistory] = useState<MockAttemptRecord[]>(() => loadMockHistory());
  const [profileResetToken, setProfileResetToken] = useState(0);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Modals & Live Clock
  const [problemOpen, setProblemOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [teaserOpen, setTeaserOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyToken, setVerifyToken] = useState<string | null>(null);
  const [liveDateTime, setLiveDateTime] = useState(() => formatDateTime(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setLiveDateTime(formatDateTime(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Unlock Web Audio on first tap/click for iPhone, iPad, and MacBook Safari
  useEffect(() => {
    const handleFirstGesture = () => {
      soundEngine.unlock();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true, passive: true });
    window.addEventListener('touchstart', handleFirstGesture, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
    };
  }, []);

  // Automatically open authentic credential verifier when a QR code (#verify=...) is scanned
  useEffect(() => {
    const checkHashForVerification = () => {
      if (window.location.hash && window.location.hash.includes('#verify=')) {
        const extracted = extractVerifyTokenFromInput(window.location.hash);
        if (extracted) {
          setVerifyToken(extracted);
          setVerifyOpen(true);
        }
      }
    };
    checkHashForVerification();
    window.addEventListener('hashchange', checkHashForVerification);
    return () => window.removeEventListener('hashchange', checkHashForVerification);
  }, []);

  const fxIdRef = useRef(1);
  const timeoutsRef = useRef<number[]>([]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const analysis = useMemo(() => solveGreedy(currentLevel.stacks), [currentLevel]);

  const currentSums = useMemo(
    () => getRemainingSums(currentLevel.stacks, pointers),
    [currentLevel.stacks, pointers]
  );

  const isBalanced =
    currentSums[0] === currentSums[1] && currentSums[1] === currentSums[2];

  const activeLabStep = analysis.trace[Math.min(labStepIdx, analysis.trace.length - 1)] ?? null;

  const displayedPointers: [number, number, number] =
    mode === 'lab' && activeLabStep ? activeLabStep.pointers : pointers;

  const displayedSums: [number, number, number] =
    mode === 'lab' && activeLabStep ? activeLabStep.sums : currentSums;

  const displayedBalanced =
    displayedSums[0] === displayedSums[1] && displayedSums[1] === displayedSums[2];

  const greedyMovesCount = useMemo(
    () => moveHistory.filter((m) => m.wasGreedy).length,
    [moveHistory]
  );

  const pushFeedback = useCallback(
    (stackIndex: StackIndex, label: string, tone: FloatingFeedback['tone']) => {
      const id = fxIdRef.current++;
      setFeedbacks((prev) => [...prev, { id, stackIndex, label, tone }]);
      schedule(() => {
        setFeedbacks((prev) => prev.filter((f) => f.id !== id));
      }, 860);
    },
    [schedule]
  );

  const triggerEject = useCallback(
    (stackIndex: StackIndex, value: number) => {
      const id = fxIdRef.current++;
      setEjectingCrates((prev) => [
        ...prev,
        { id, stackIndex, value, topOffsetPx: 200, heightPx: 42 },
      ]);
      schedule(() => {
        setEjectingCrates((prev) => prev.filter((c) => c.id !== id));
      }, 450);
    },
    [schedule]
  );

  const resetRoundState = useCallback((level: StackLevel, nextMode: GameMode) => {
    setCurrentLevel(level);
    setMode(nextMode);
    setPointers([0, 0, 0]);
    setMoveHistory([]);
    setMistakes(0);
    setHintStack(null);
    setLastPoppedStack(null);
    setRoundStatus('ACTIVE');
    setLabStepIdx(0);
    setLabPlaying(false);
    setCoachMessage(level.tip);
    setCoachTone('neutral');
    const initialSums = getRemainingSums(level.stacks, [0, 0, 0]);
    setCraneColumn(getCanonicalGreedyStack(initialSums));
    if (nextMode === 'campaign') {
      setScore(0);
      setCombo(0);
    }
    if (nextMode === 'lab') {
      setCoachMessage('Use Step, Play, or Space to trace the exact Java greedy loop.');
    }
  }, []);

  const startCampaignLevel = useCallback(
    (level: StackLevel) => {
      if (level.variant === 'top' || level.variant === 'bottom') {
        setSelectedVariant(level.variant);
      }
      setScreen('PLAYING');
      resetRoundState(level, 'campaign');
    },
    [resetRoundState]
  );

  const startVariantCampaign = useCallback(
    (variant: GameVariant) => {
      const levels = getCampaignLevels(variant);
      if (variant === 'top' || variant === 'bottom') {
        setSelectedVariant(variant);
      }
      const nextUnfinished =
        levels.find((lvl) => !stats.levelProgress[lvl.id]?.completed) ?? levels[0];
      startCampaignLevel(nextUnfinished);
    },
    [stats.levelProgress, startCampaignLevel]
  );

  const startChristmasLevel = useCallback(() => {
    startCampaignLevel(CHRISTMAS_LEVEL);
  }, [startCampaignLevel]);

  const startContinueCampaign = useCallback(() => {
    startVariantCampaign(selectedVariant);
  }, [selectedVariant, startVariantCampaign]);

  const startArcade = useCallback(() => {
    const first = generateArcadePuzzle(1);
    setArcadeWave(1);
    setArcadeTime(ARCADE_START_TIME);
    setScore(0);
    setCombo(0);
    setScreen('PLAYING');
    resetRoundState(first, 'arcade');
  }, [resetRoundState]);

  const openLabWithLevel = useCallback(
    (level: StackLevel) => {
      setScreen('PLAYING');
      resetRoundState(level, 'lab');
    },
    [resetRoundState]
  );

  const handlePlaySample = useCallback(
    (sampleIndex: 0 | 1) => {
      startCampaignLevel(CAMPAIGN_LEVELS[sampleIndex]);
    },
    [startCampaignLevel]
  );

  const handleLoadCustom = useCallback(
    (stacks: [number[], number[], number[]], title: string) => {
      const level = buildCustomLevel(stacks, title);
      setScreen('PLAYING');
      if (stacks[0].length > 25 || stacks[1].length > 25 || stacks[2].length > 25) {
        resetRoundState(level, 'lab');
      } else {
        resetRoundState(level, mode === 'lab' ? 'lab' : 'campaign');
      }
    },
    [mode, resetRoundState]
  );

  const finishRound = useCallback(
    (
      finalSum: number,
      totalMoves: number,
      totalGreedy: number,
      totalMistakes: number,
      finalScore: number
    ) => {
      const isOptimal = finalSum === currentLevel.optimalSum;
      soundEngine.playSuccess(isOptimal && finalSum === 0);
      if (!isOptimal) {
        soundEngine.playMissedOptimal();
      }

      if (mode === 'campaign') {
        const accuracy = totalMoves === 0 ? 100 : Math.round((totalGreedy / totalMoves) * 100);
        let stars = 0;
        if (isOptimal) {
          stars = totalMistakes === 0 ? 3 : totalMistakes <= 2 ? 2 : 1;
        } else {
          stars = 1;
        }
        const bonus = isOptimal ? (totalMistakes === 0 ? 500 : 250) : 0;
        const roundTotal = finalScore + bonus;
        setScore(roundTotal);
        if (currentLevel.tag !== 'Custom') {
          setStats((prev) =>
            recordLevelCompletion(
              prev,
              currentLevel.id,
              stars,
              roundTotal,
              accuracy,
              finalSum,
              totalMoves
            )
          );
        }
      } else if (mode === 'arcade') {
        const waveBonus = isOptimal ? 200 + arcadeWave * 50 : 0;
        const nextScore = finalScore + waveBonus;
        setScore(nextScore);
        setArcadeTime((t) => Math.min(ARCADE_MAX_TIME, t + (isOptimal ? 9 : 2)));
        setStats((prev) => {
          const next: SavedStats = {
            ...prev,
            arcadeHighScore: Math.max(prev.arcadeHighScore, nextScore),
            arcadeBestRound: Math.max(prev.arcadeBestRound, arcadeWave),
            totalBoxesRemoved: prev.totalBoxesRemoved + totalMoves,
            totalPuzzlesSolved: prev.totalPuzzlesSolved + 1,
          };
          saveStats(next);
          return next;
        });
      }

      schedule(() => {
        setRoundStatus('ROUND_SUMMARY');
      }, 480);
    },
    [arcadeWave, currentLevel, mode, schedule]
  );

  // Check if initial level is already equal (edge case for custom input!)
  useEffect(() => {
    if (
      screen === 'PLAYING' &&
      mode !== 'lab' &&
      roundStatus === 'ACTIVE' &&
      moveHistory.length === 0 &&
      isBalanced
    ) {
      finishRound(currentSums[0], 0, 0, 0, score);
    }
  }, [screen, mode, roundStatus, moveHistory.length, isBalanced, currentSums, score, finishRound]);

  // Arcade Countdown Timer
  useEffect(() => {
    if (screen !== 'PLAYING' || mode !== 'arcade' || roundStatus !== 'ACTIVE' || isBalanced) {
      return;
    }
    const timer = window.setInterval(() => {
      setArcadeTime((prev) => {
        if (prev <= 1) {
          setRoundStatus('GAME_OVER');
          soundEngine.playMissedOptimal();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screen, mode, roundStatus, isBalanced]);

  // Algorithm Lab Auto-Playback
  useEffect(() => {
    if (!labPlaying || mode !== 'lab' || screen !== 'PLAYING') return;
    if (labStepIdx >= analysis.trace.length - 1) {
      setLabPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const nextStep = analysis.trace[labStepIdx + 1];
      if (nextStep) {
        if (nextStep.removedStack !== null && nextStep.removedValue !== null) {
          setCraneColumn(nextStep.removedStack);
          setLastPoppedStack(nextStep.removedStack);
          triggerEject(nextStep.removedStack, nextStep.removedValue);
          pushFeedback(nextStep.removedStack, `−${formatNum(nextStep.removedValue)}`, 'good');
          soundEngine.playPop(nextStep.removedValue, labStepIdx + 1, true);
        } else if (nextStep.done) {
          soundEngine.playSuccess(nextStep.result === 0);
        }
      }
      setLabStepIdx((i) => Math.min(i + 1, analysis.trace.length - 1));
    }, labSpeedMs);
    return () => window.clearTimeout(timer);
  }, [
    labPlaying,
    mode,
    screen,
    labStepIdx,
    analysis.trace,
    labSpeedMs,
    triggerEject,
    pushFeedback,
  ]);

  const handlePopStack = useCallback(
    (stackIndex: StackIndex) => {
      if (screen !== 'PLAYING' || mode === 'lab' || roundStatus !== 'ACTIVE' || isBalanced) return;
      const arr = currentLevel.stacks[stackIndex];
      const ptr = pointers[stackIndex];
      if (ptr >= arr.length) return;

      const value = arr[ptr];
      const validGreedy = getValidGreedyStacks(currentSums);
      const wasGreedy = validGreedy.includes(stackIndex);

      const nextPointers: [number, number, number] = [...pointers];
      nextPointers[stackIndex] = ptr + 1;
      const nextSums = getRemainingSums(currentLevel.stacks, nextPointers);

      const nextMove: MoveRecord = {
        stackIndex,
        value,
        wasGreedy,
        prevSums: currentSums,
        nextSums,
      };
      const nextHistory = [...moveHistory, nextMove];
      const nextCombo = wasGreedy ? combo + 1 : 0;
      const nextMistakes = wasGreedy ? mistakes : mistakes + 1;
      const deltaScore = wasGreedy ? 100 + Math.min(nextCombo, 8) * 15 : -25;
      const nextScore = Math.max(0, score + deltaScore);

      setCraneColumn(stackIndex);
      setLastPoppedStack(stackIndex);
      setHintStack(null);
      setPointers(nextPointers);
      setMoveHistory(nextHistory);
      setCombo(nextCombo);
      setMistakes(nextMistakes);
      setScore(nextScore);

      triggerEject(stackIndex, value);
      setSettledColumn(stackIndex);
      schedule(() => setSettledColumn(null), 260);

      soundEngine.playPop(value, nextCombo, wasGreedy);

      if (wasGreedy) {
        pushFeedback(stackIndex, `−${formatNum(value)}`, 'good');
        if (nextCombo > stats.bestCombo) {
          setStats((prev) => {
            const updated = { ...prev, bestCombo: nextCombo };
            saveStats(updated);
            return updated;
          });
        }
        if (mode === 'arcade') {
          setArcadeTime((t) => Math.min(ARCADE_MAX_TIME, t + 1));
        }
        setCoachTone('good');
        setCoachMessage(
          `Greedy move: ${STACK_META[stackIndex].name} (${formatNum(currentSums[stackIndex])}) held the max sum → popped ${formatNum(value)} (now ${formatNum(nextSums[stackIndex])}).`
        );
      } else {
        setShakenColumn(stackIndex);
        schedule(() => setShakenColumn(null), 280);
        pushFeedback(stackIndex, `−${formatNum(value)} · non-max`, 'warn');
        const leader = getCanonicalGreedyStack(currentSums);
        setCoachTone('warn');
        setCoachMessage(
          `Non-greedy pop: ${STACK_META[leader].name} (${formatNum(currentSums[leader])}) was larger than ${STACK_META[stackIndex].name} (${formatNum(currentSums[stackIndex])}). Use Undo [Z] to protect the optimal sum.`
        );
      }

      const nowBalanced = nextSums[0] === nextSums[1] && nextSums[1] === nextSums[2];
      const anyEmpty =
        nextPointers[0] === currentLevel.stacks[0].length ||
        nextPointers[1] === currentLevel.stacks[1].length ||
        nextPointers[2] === currentLevel.stacks[2].length;

      if (nowBalanced) {
        setCoachTone('equal');
        setCoachMessage(
          nextSums[0] === currentLevel.optimalSum
            ? `Equilibrium locked at ${formatNum(nextSums[0])} — optimal answer achieved!`
            : `Equal sum ${formatNum(nextSums[0])} reached, though ${formatNum(currentLevel.optimalSum)} was possible with greedy pops.`
        );
        finishRound(
          nextSums[0],
          nextHistory.length,
          nextHistory.filter((m) => m.wasGreedy).length,
          nextMistakes,
          nextScore
        );
      } else if (anyEmpty) {
        // One stack hit 0 while sums are still unequal: inform player clearly
        setCoachTone('warn');
        setCoachMessage(
          `A stack is now empty before sums matched! Keep popping remaining stacks to 0 to confirm the zero-sum outcome.`
        );
      }
    },
    [
      screen,
      mode,
      roundStatus,
      isBalanced,
      currentLevel,
      pointers,
      currentSums,
      moveHistory,
      combo,
      mistakes,
      score,
      stats.bestCombo,
      triggerEject,
      schedule,
      pushFeedback,
      finishRound,
    ]
  );

  const handleUndo = useCallback(() => {
    if (mode === 'lab' || moveHistory.length === 0 || roundStatus !== 'ACTIVE') return;
    const last = moveHistory[moveHistory.length - 1];
    setPointers((prev) => {
      const next: [number, number, number] = [...prev];
      next[last.stackIndex] = Math.max(0, next[last.stackIndex] - 1);
      return next;
    });
    setMoveHistory((prev) => prev.slice(0, -1));
    setMistakes((m) => (last.wasGreedy ? m : Math.max(0, m - 1)));
    setCombo(0);
    setHintStack(null);
    setCraneColumn(last.stackIndex);
    setCoachTone('neutral');
    setCoachMessage(`Restored ${formatNum(last.value)} onto ${STACK_META[last.stackIndex].name}.`);
    soundEngine.playUndo();
  }, [mode, moveHistory, roundStatus]);

  const handleHint = useCallback(() => {
    if (mode === 'lab' || isBalanced || roundStatus !== 'ACTIVE') return;
    const target = getCanonicalGreedyStack(currentSums);
    setHintStack(target);
    setCraneColumn(target);
    setCoachTone('neutral');
    setCoachMessage(
      `Greedy hint: pop from ${STACK_META[target].name} [${STACK_META[target].keyHint}] because sum${target + 1} = ${formatNum(currentSums[target])} is largest.`
    );
    soundEngine.playHint();
  }, [mode, isBalanced, roundStatus, currentSums]);

  const handleAutoStepPlay = useCallback(() => {
    if (isBalanced || roundStatus !== 'ACTIVE') return;
    const target = getCanonicalGreedyStack(currentSums);
    handlePopStack(target);
  }, [isBalanced, roundStatus, currentSums, handlePopStack]);

  const handleLabStepForward = useCallback(() => {
    if (labStepIdx >= analysis.trace.length - 1) return;
    const nextIdx = labStepIdx + 1;
    const nextStep = analysis.trace[nextIdx];
    if (nextStep?.removedStack !== null && nextStep.removedValue !== null) {
      setCraneColumn(nextStep.removedStack);
      setLastPoppedStack(nextStep.removedStack);
      triggerEject(nextStep.removedStack, nextStep.removedValue);
      pushFeedback(nextStep.removedStack, `−${formatNum(nextStep.removedValue)}`, 'good');
      soundEngine.playPop(nextStep.removedValue, nextIdx, true);
    } else if (nextStep?.done) {
      soundEngine.playSuccess(nextStep.result === 0);
    }
    setLabStepIdx(nextIdx);
  }, [labStepIdx, analysis.trace, triggerEject, pushFeedback]);

  const handleLabStepBack = useCallback(() => {
    if (labStepIdx <= 0) return;
    setLabPlaying(false);
    setLabStepIdx((i) => Math.max(0, i - 1));
    soundEngine.playUndo();
  }, [labStepIdx]);

  const handleToggleSound = () => {
    setStats((prev) => {
      const next = { ...prev, soundEnabled: !prev.soundEnabled };
      soundEngine.setEnabled(next.soundEnabled);
      saveStats(next);
      if (next.soundEnabled) soundEngine.playTick();
      return next;
    });
  };

  const handleToggleGuideLine = () => {
    setStats((prev) => {
      const next = { ...prev, showGuideLine: !prev.showGuideLine };
      saveStats(next);
      return next;
    });
  };

  const handleNextAfterSummary = () => {
    if (mode === 'arcade') {
      const nextWave = arcadeWave + 1;
      setArcadeWave(nextWave);
      resetRoundState(generateArcadePuzzle(nextWave), 'arcade');
    } else {
      const activeVariant: GameVariant = currentLevel.variant ?? selectedVariant;
      const trackLevels = getCampaignLevels(activeVariant);
      const idx = trackLevels.findIndex((l) => l.id === currentLevel.id);
      if (idx >= 0 && idx < trackLevels.length - 1) {
        startCampaignLevel(trackLevels[idx + 1]);
      } else {
        if (activeVariant === 'top' || activeVariant === 'bottom') {
          setSelectedVariant(activeVariant);
        }
        setScreen('LEVELS');
      }
    }
  };

  const handleReplay = () => {
    if (roundStatus === 'GAME_OVER' && mode === 'arcade') {
      startArcade();
    } else {
      resetRoundState(currentLevel, mode);
    }
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        setProblemOpen(false);
        setCustomOpen(false);
        setTeaserOpen(false);
        setDemoOpen(false);
        setProfileOpen(false);
        setVerifyOpen(false);
        return;
      }

      if (problemOpen || customOpen || teaserOpen || demoOpen || profileOpen || verifyOpen || screen !== 'PLAYING') return;

      if (mode === 'lab') {
        if (e.key === 'ArrowRight' || e.key === ' ') {
          e.preventDefault();
          handleLabStepForward();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleLabStepBack();
        } else if (e.key.toLowerCase() === 'r') {
          setLabPlaying(false);
          setLabStepIdx(0);
        }
        return;
      }

      if (e.key === '1') handlePopStack(0);
      else if (e.key === '2') handlePopStack(1);
      else if (e.key === '3') handlePopStack(2);
      else if (e.key.toLowerCase() === 'z') handleUndo();
      else if (e.key.toLowerCase() === 'h') handleHint();
      else if (e.key.toLowerCase() === 'r') resetRoundState(currentLevel, mode);
      else if (e.key === ' ') {
        e.preventDefault();
        handleAutoStepPlay();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    problemOpen,
    customOpen,
    teaserOpen,
    demoOpen,
    profileOpen,
    verifyOpen,
    screen,
    mode,
    handlePopStack,
    handleUndo,
    handleHint,
    handleAutoStepPlay,
    handleLabStepForward,
    handleLabStepBack,
    resetRoundState,
    currentLevel,
  ]);

  const showNotice = useCallback(
    (msg: string) => {
      setStatusNotice(msg);
      schedule(() => {
        setStatusNotice((curr) => (curr === msg ? null : curr));
      }, 4200);
    },
    [schedule]
  );

  const handleSaveProfile = useCallback(
    (name: string, org?: string) => {
      setProfile((prev) => {
        if (!prev || prev.provider !== 'google' || !prev.uid) {
          showNotice('Only Google Sign-In is supported. Please sign in with Google first.');
          return prev;
        }
        const saved = saveLearnerProfile({
          ...prev,
          name,
          org,
          signedInAtIso: prev.signedInAtIso || new Date().toISOString(),
          uid: prev.uid,
          provider: 'google',
        });
        void syncUserProfileToCloud(saved);
        showNotice(`Profile saved for ${saved.name}.`);
        return saved;
      });
    },
    [showNotice]
  );

  const hydrateFromGoogleUser = useCallback(
    async (user: import('firebase/auth').User, announce = false) => {
      const existing = loadLearnerProfile();
      const merged = saveLearnerProfile(userToLearnerProfile(user, existing));
      setProfile(merged);
      setAuthError(null);
      void syncUserProfileToCloud(merged);

      const cloudCreds = await loadCredentialsFromCloud(user.uid);
      if (cloudCreds.length > 0) {
        setAssessmentHistory((local) => {
          const seen = new Set(local.map((r) => `${r.id}_${r.issuedAtIso}`));
          const combined = [...local];
          for (const rec of cloudCreds) {
            const key = `${rec.id}_${rec.issuedAtIso}`;
            if (!seen.has(key)) {
              seen.add(key);
              combined.push({ ...rec, isDemo: false });
            }
          }
          combined.sort((a, b) => b.issuedAtIso.localeCompare(a.issuedAtIso));
          return combined.slice(0, 20);
        });
      }
      if (announce) {
        showNotice(`Signed in with Google as ${merged.name}.`);
      }
    },
    [showNotice]
  );

  useEffect(() => {
    let active = true;
    consumeGoogleRedirectResult().then((redirectUser) => {
      if (active && redirectUser) {
        void hydrateFromGoogleUser(redirectUser, true);
      }
    });
    const unsubscribe = subscribeAuthState((user) => {
      if (!active) return;
      if (!user) {
        clearLearnerProfile();
        setProfile(null);
        return;
      }
      void hydrateFromGoogleUser(user, false);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [hydrateFromGoogleUser]);

  const handleGoogleSignIn = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const user = await signInWithGoogle();
      if (user) {
        await hydrateFromGoogleUser(user, true);
      }
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }, [hydrateFromGoogleUser]);

  const handleRecordCreated = useCallback(
    (record: AssessmentRecord) => {
      const cleanRecord: AssessmentRecord = { ...record, isDemo: false };
      const nextHistory = saveAssessmentRecord(cleanRecord);
      setAssessmentHistory(nextHistory);
      if (profile?.uid) {
        void saveCredentialToCloud(profile.uid, cleanRecord);
      }
    },
    [profile?.uid]
  );

  const handleRecordMockAttempt = useCallback(
    (attempt: MockAttemptRecord) => {
      const nextHistory = saveMockAttempt(attempt);
      setMockHistory(nextHistory);
      if (profile?.uid) {
        void saveMockToCloud(profile.uid, attempt);
      }
    },
    [profile?.uid]
  );

  const handleLogOff = useCallback(() => {
    void signOutGoogle();
    clearLearnerProfile();
    setProfile(null);
    setAuthError(null);
    setLabPlaying(false);
    setScreen('TITLE');
    showNotice('Logged off. Your scores and saved certificates remain on this device.');
  }, [showNotice]);

  const handleResetProfile = useCallback(() => {
    const uidToClear = profile?.uid;
    if (uidToClear) {
      void deleteCloudUserData(uidToClear);
    }
    void signOutGoogle();
    const fresh = resetAllProfileData();
    soundEngine.setEnabled(fresh.soundEnabled);
    setStats(fresh);
    setProfile(null);
    setAuthError(null);
    setAssessmentHistory([]);
    setMockHistory([]);
    setProfileResetToken((t) => t + 1);
    setLabPlaying(false);
    setScore(0);
    setCombo(0);
    setMistakes(0);
    setMoveHistory([]);
    setPointers([0, 0, 0]);
    setSelectedVariant('top');
    setCurrentLevel(CAMPAIGN_LEVELS[0]);
    setRoundStatus('ACTIVE');
    setScreen('TITLE');
    showNotice('Profile reset complete. All progress and credentials have been cleared.');
  }, [profile?.uid, showNotice]);

  const activeTrackVariant: GameVariant = currentLevel.variant ?? 'top';
  const activeTrackLevels = getCampaignLevels(activeTrackVariant);
  const currentCampaignIdx = activeTrackLevels.findIndex((l) => l.id === currentLevel.id);
  const hasNextLevel =
    mode === 'arcade' || (currentCampaignIdx >= 0 && currentCampaignIdx < activeTrackLevels.length - 1);

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F4F6] text-[#14181F]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Brand mark + wordmark */}
          <button
            type="button"
            onClick={() => {
              setLabPlaying(false);
              setScreen('TITLE');
            }}
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrandLogo size="sm" />
            <span>Equilibrium</span>
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={startContinueCampaign}
              className={`hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'PLAYING' && mode === 'campaign' ? 'text-slate-950 font-semibold' : ''
              }`}
            >
              Campaign
            </button>
            <button
              type="button"
              onClick={() => {
                setLabPlaying(false);
                setScreen('LEVELS');
              }}
              className={`hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'LEVELS' ? 'text-slate-950 font-semibold' : ''
              }`}
            >
              Levels
            </button>
            <button
              type="button"
              onClick={startArcade}
              className={`hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'PLAYING' && mode === 'arcade' ? 'text-slate-950 font-semibold' : ''
              }`}
            >
              Arcade
            </button>
            <button
              type="button"
              onClick={() => openLabWithLevel(currentLevel)}
              className={`hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'PLAYING' && mode === 'lab' ? 'text-slate-950 font-semibold' : ''
              }`}
            >
              Lab
            </button>
            <button
              type="button"
              onClick={() => {
                setLabPlaying(false);
                setScreen('IDE');
              }}
              className={`hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'IDE' ? 'text-slate-950 font-semibold' : ''
              }`}
            >
              IDE
            </button>
            <button
              type="button"
              onClick={() => {
                setLabPlaying(false);
                setScreen('BLUEPRINT');
              }}
              className={`hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'BLUEPRINT' ? 'text-slate-950 font-semibold' : ''
              }`}
            >
              Blueprint
            </button>
            <button
              type="button"
              onClick={() => {
                setLabPlaying(false);
                setScreen('MOCKS');
              }}
              className={`hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'MOCKS' ? 'text-slate-950 font-semibold' : ''
              }`}
            >
              Mocks
            </button>
            <button
              type="button"
              onClick={() => {
                setLabPlaying(false);
                setScreen('ASSESSMENT');
              }}
              className={`hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'ASSESSMENT' ? 'text-slate-950 font-semibold' : ''
              }`}
            >
              Assessment
            </button>
            <button
              type="button"
              onClick={() => setProblemOpen(true)}
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Problem
            </button>
          </nav>

          {/* Zone 3: Google Sign-In / Profile + Primary action */}
          <div className="flex items-center gap-2 shrink-0">
            {profile?.provider === 'google' ? (
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                aria-label="Open Google profile, log off, or reset"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {profile.photoURL ? (
                  <img
                    src={profile.photoURL}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    className="w-4 h-4 rounded-full object-cover border border-slate-300"
                  />
                ) : (
                  <User className="w-3.5 h-3.5 text-slate-600" />
                )}
                <span className="hidden sm:inline max-w-[120px] truncate">{profile.name}</span>
              </button>
            ) : (
              <GoogleSignInButton
                variant="compact"
                label="Google Sign In"
                onClick={handleGoogleSignIn}
                loading={authBusy}
              />
            )}
            <button
              type="button"
              onClick={() => (screen === 'PLAYING' ? setCustomOpen(true) : startContinueCampaign())}
              className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {screen === 'PLAYING' ? 'Custom Input' : 'Play Now'}
            </button>
          </div>
        </div>
      </header>

      {/* Inline Session Notice Banner (Log Off / Sign In / Reset) */}
      {statusNotice && (
        <div
          role="status"
          aria-live="polite"
          className="bg-emerald-700 text-white text-xs font-medium px-4 py-2 flex items-center justify-center gap-3"
        >
          <span>{statusNotice}</span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="underline font-semibold hover:text-emerald-100 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Compact Mobile Navigation Row (< md) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden bg-white border-b border-slate-200 px-3 py-2 flex items-center gap-1.5 overflow-x-auto text-xs font-semibold"
      >
        <button
          type="button"
          onClick={startContinueCampaign}
          className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
            screen === 'PLAYING' && mode === 'campaign'
              ? 'bg-slate-950 text-white'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          Campaign
        </button>
        <button
          type="button"
          onClick={() => {
            setLabPlaying(false);
            setScreen('LEVELS');
          }}
          className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
            screen === 'LEVELS' ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          Levels
        </button>
        <button
          type="button"
          onClick={startArcade}
          className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
            screen === 'PLAYING' && mode === 'arcade'
              ? 'bg-slate-950 text-white'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          Arcade
        </button>
        <button
          type="button"
          onClick={() => openLabWithLevel(currentLevel)}
          className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
            screen === 'PLAYING' && mode === 'lab'
              ? 'bg-slate-950 text-white'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          Lab
        </button>
        <button
          type="button"
          onClick={() => {
            setLabPlaying(false);
            setScreen('IDE');
          }}
          className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
            screen === 'IDE' ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          IDE (4 Langs)
        </button>
        <button
          type="button"
          onClick={() => {
            setLabPlaying(false);
            setScreen('BLUEPRINT');
          }}
          className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
            screen === 'BLUEPRINT' ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          Blueprint
        </button>
        <button
          type="button"
          onClick={() => {
            setLabPlaying(false);
            setScreen('MOCKS');
          }}
          className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
            screen === 'MOCKS' ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          Mocks
        </button>
        <button
          type="button"
          onClick={() => {
            setLabPlaying(false);
            setScreen('ASSESSMENT');
          }}
          className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
            screen === 'ASSESSMENT' ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          Assessment
        </button>
        <button
          type="button"
          onClick={() => setProblemOpen(true)}
          className="px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 bg-slate-100 text-slate-700 cursor-pointer"
        >
          Problem
        </button>
        <button
          type="button"
          onClick={() => setDemoOpen(true)}
          className="px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 bg-emerald-50 text-emerald-900 border border-emerald-200 cursor-pointer"
        >
          Preview Certs
        </button>
        <button
          type="button"
          onClick={() => setProfileOpen(true)}
          className="px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 bg-slate-100 text-slate-700 cursor-pointer"
        >
          {profile ? 'Log Off / Reset' : 'Profile'}
        </button>
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        {screen === 'TITLE' && (
          <TitleScreen
            stats={stats}
            profile={profile}
            liveDateTime={liveDateTime}
            onGoogleSignIn={handleGoogleSignIn}
            authBusy={authBusy}
            authError={authError}
            onStartCampaign={startContinueCampaign}
            onStartVariant={startVariantCampaign}
            onStartChristmas={startChristmasLevel}
            onStartArcade={startArcade}
            onOpenLab={() => openLabWithLevel(CAMPAIGN_LEVELS[0])}
            onOpenIde={() => setScreen('IDE')}
            onOpenLevels={() => setScreen('LEVELS')}
            onOpenProblem={() => setProblemOpen(true)}
            onOpenBlueprint={() => setScreen('BLUEPRINT')}
            onOpenMocks={() => setScreen('MOCKS')}
            onOpenAssessment={() => setScreen('ASSESSMENT')}
            onOpenDemoCredentials={() => setDemoOpen(true)}
            onOpenProfile={() => setProfileOpen(true)}
            onOpenTeaser={() => setTeaserOpen(true)}
            onPlaySample={handlePlaySample}
          />
        )}

        {screen === 'LEVELS' && (
          <LevelSelectView
            stats={stats}
            selectedVariant={selectedVariant}
            onSelectVariant={setSelectedVariant}
            onSelectLevel={startCampaignLevel}
            onOpenCustom={() => setCustomOpen(true)}
          />
        )}

        {screen === 'IDE' && (
          <CodingIdeView
            onPlaySample={handlePlaySample}
            onOpenBlueprint={() => setScreen('BLUEPRINT')}
          />
        )}

        {screen === 'BLUEPRINT' && (
          <PlacementBlueprintView
            onOpenLab={() => openLabWithLevel(currentLevel)}
            onOpenMocks={() => setScreen('MOCKS')}
            onOpenAssessment={() => setScreen('ASSESSMENT')}
          />
        )}

        {screen === 'MOCKS' && (
          <MockExamsView
            history={mockHistory}
            onRecordAttempt={handleRecordMockAttempt}
            onOpenAssessment={() => setScreen('ASSESSMENT')}
          />
        )}

        {screen === 'ASSESSMENT' && (
          <AssessmentView
            profile={profile}
            history={assessmentHistory}
            onGoogleSignIn={handleGoogleSignIn}
            authBusy={authBusy}
            authError={authError}
            onSaveProfile={handleSaveProfile}
            onRecordCreated={handleRecordCreated}
            onLogOff={handleLogOff}
            onOpenProfileControls={() => setProfileOpen(true)}
            profileResetToken={profileResetToken}
          />
        )}

        {screen === 'PLAYING' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
            {/* Compact Workspace Header & Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">
                    {mode === 'arcade'
                      ? `Arcade Wave ${arcadeWave}`
                      : mode === 'lab'
                      ? 'Algorithm Lab'
                      : currentLevel.number > 0
                      ? currentLevel.variant === 'christmas'
                        ? 'Christmas Special'
                        : `${currentLevel.variant === 'bottom' ? 'Chute' : 'Level'} ${currentLevel.number}`
                      : 'Custom Bay'}
                  </span>
                  {mode === 'campaign' && currentLevel.number > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          activeTrackVariant === 'christmas'
                            ? 'text-red-700'
                            : activeTrackVariant === 'bottom'
                            ? 'text-emerald-700'
                            : 'text-blue-700'
                        }`}
                      >
                        {activeTrackVariant === 'christmas'
                          ? 'Unwrap top gift'
                          : CAMPAIGN_TRACKS[activeTrackVariant].ruleLabel}
                      </span>
                    </>
                  )}
                  {currentLevel.tag && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{currentLevel.tag}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {mode === 'lab'
                      ? `Optimal sum ${formatNum(analysis.optimalSum)} in ${formatNum(analysis.optimalMoves)} steps`
                      : `Moves ${moveHistory.length} / Par ${currentLevel.optimalMoves}`}
                  </span>
                </div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 truncate">
                  {currentLevel.title}
                </h1>
              </div>

              {/* Mode Segmented Control + Audio/Guide */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center p-1 rounded-lg bg-slate-200/80 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => resetRoundState(currentLevel, 'campaign')}
                    className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      mode === 'campaign'
                        ? 'bg-white text-slate-950 shadow-sm'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    Play
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLabStepIdx(0);
                      setLabPlaying(false);
                      setMode('lab');
                      setRoundStatus('ACTIVE');
                    }}
                    className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      mode === 'lab'
                        ? 'bg-white text-slate-950 shadow-sm'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    Lab Trace
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleToggleGuideLine}
                  title={stats.showGuideLine ? 'Hide baseline guide' : 'Show baseline guide'}
                  className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
                  aria-label="Toggle equilibrium guide line"
                >
                  {stats.showGuideLine ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={handleToggleSound}
                  title={stats.soundEnabled ? 'Mute sound' : 'Enable sound'}
                  className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
                  aria-label="Toggle sound effects"
                >
                  {stats.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Active HUD Strip (Arcade timer or Campaign score/streak) */}
            {mode !== 'lab' ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">Score</span>
                  <span className="font-mono text-base font-bold text-slate-950 tabular-nums">
                    {formatNum(score)}
                  </span>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">Greedy Streak</span>
                  <span className="font-mono text-base font-bold text-blue-700 tabular-nums">
                    {combo}x
                  </span>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">Spread</span>
                  <span className="font-mono text-base font-bold text-slate-950 tabular-nums">
                    {formatNum(Math.max(...currentSums) - Math.min(...currentSums))}
                  </span>
                </div>
                <div
                  className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between ${
                    mode === 'arcade' && arcadeTime <= 10
                      ? 'bg-rose-50 border-rose-300 text-rose-800'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <span className="text-xs font-medium flex items-center gap-1">
                    {mode === 'arcade' ? (
                      <>
                        <Zap className="w-3.5 h-3.5 text-amber-600" />
                        <span>Time Left</span>
                      </>
                    ) : (
                      <span className="text-slate-500">Min Sum</span>
                    )}
                  </span>
                  <span className="font-mono text-base font-bold tabular-nums">
                    {mode === 'arcade' ? `${arcadeTime}s` : formatNum(Math.min(...currentSums))}
                  </span>
                </div>
              </div>
            ) : null}

            {/* Primary Play Area: Full Stage in Play/Arcade, Split Stage + Java Trace in Lab */}
            <div className={mode === 'lab' ? 'grid grid-cols-1 xl:grid-cols-12 gap-5 items-start' : 'space-y-4'}>
              <div className={mode === 'lab' ? 'xl:col-span-7 space-y-3' : 'space-y-3'}>
                <StackStage
                  stacks={currentLevel.stacks}
                  pointers={displayedPointers}
                  sums={displayedSums}
                  craneColumn={craneColumn}
                  activeHintStack={mode === 'lab' ? null : hintStack}
                  showGuideLine={stats.showGuideLine}
                  isBalanced={displayedBalanced}
                  isInteractive={mode !== 'lab' && roundStatus === 'ACTIVE'}
                  settledColumn={settledColumn}
                  shakenColumn={shakenColumn}
                  ejectingCrates={ejectingCrates}
                  feedbacks={feedbacks}
                  lastPoppedStack={lastPoppedStack}
                  onPopStack={handlePopStack}
                  onHoverStack={setCraneColumn}
                  compact={mode === 'lab'}
                  variant={mode === 'campaign' || mode === 'lab' ? currentLevel.variant ?? 'top' : 'top'}
                />

                {/* Coaching / Live Step Narrative Line */}
                <div
                  className={`rounded-xl border px-4 py-2.5 text-xs sm:text-sm flex items-center justify-between gap-3 ${
                    mode === 'lab'
                      ? activeLabStep?.branch === 'equal'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                        : activeLabStep?.branch === 'empty'
                        ? 'bg-rose-50 border-rose-200 text-rose-950'
                        : 'bg-white border-slate-200 text-slate-800'
                      : coachTone === 'good'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : coachTone === 'warn'
                      ? 'bg-rose-50 border-rose-200 text-rose-950'
                      : coachTone === 'equal'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <span className="leading-snug">
                    {mode === 'lab'
                      ? activeLabStep?.message ?? 'Ready to step through the greedy algorithm.'
                      : coachMessage}
                  </span>
                  {mode !== 'lab' &&
                    roundStatus === 'ACTIVE' &&
                    !isBalanced &&
                    (pointers[0] === currentLevel.stacks[0].length ||
                      pointers[1] === currentLevel.stacks[1].length ||
                      pointers[2] === currentLevel.stacks[2].length) && (
                      <button
                        type="button"
                        onClick={() => {
                          setPointers([
                            currentLevel.stacks[0].length,
                            currentLevel.stacks[1].length,
                            currentLevel.stacks[2].length,
                          ]);
                          finishRound(0, moveHistory.length, greedyMovesCount, mistakes, score);
                        }}
                        className="shrink-0 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Confirm 0
                      </button>
                    )}
                  {mode === 'lab' && (
                    <span className="shrink-0 font-mono text-xs font-semibold text-slate-600 tabular-nums">
                      Step {labStepIdx}/{analysis.trace.length - 1}
                    </span>
                  )}
                </div>

                {/* Action Toolbar */}
                {mode !== 'lab' ? (
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={moveHistory.length === 0 || roundStatus !== 'ACTIVE'}
                        onClick={handleUndo}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        <Undo2 className="w-3.5 h-3.5" />
                        <span>Undo</span>
                        <kbd className="text-[10px] font-mono text-slate-400">Z</kbd>
                      </button>

                      <button
                        type="button"
                        disabled={isBalanced || roundStatus !== 'ACTIVE'}
                        onClick={handleHint}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                        <span>Hint</span>
                        <kbd className="text-[10px] font-mono text-slate-400">H</kbd>
                      </button>

                      <button
                        type="button"
                        disabled={isBalanced || roundStatus !== 'ACTIVE'}
                        onClick={handleAutoStepPlay}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        <StepForward className="w-3.5 h-3.5 text-blue-700" />
                        <span>Auto-Step</span>
                        <kbd className="text-[10px] font-mono text-slate-400">Space</kbd>
                      </button>

                      <button
                        type="button"
                        onClick={() => resetRoundState(currentLevel, mode)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                        <kbd className="text-[10px] font-mono text-slate-400">R</kbd>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setCustomOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-200/70 font-medium cursor-pointer whitespace-nowrap"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Load Stdin</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setProblemOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-200/70 font-medium cursor-pointer whitespace-nowrap"
                      >
                        <Crosshair className="w-3.5 h-3.5" />
                        <span>Problem Brief</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Algorithm Lab Playback Controls */
                  <div className="rounded-xl bg-white border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setLabPlaying(false);
                          setLabStepIdx(0);
                        }}
                        aria-label="Reset trace"
                        className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={labStepIdx <= 0}
                        onClick={handleLabStepBack}
                        aria-label="Step back"
                        className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (labStepIdx >= analysis.trace.length - 1) {
                            setLabStepIdx(0);
                          }
                          setLabPlaying((p) => !p);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                      >
                        {labPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                        <span>{labPlaying ? 'Pause' : labStepIdx >= analysis.trace.length - 1 ? 'Replay' : 'Play'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={labStepIdx >= analysis.trace.length - 1}
                        onClick={handleLabStepForward}
                        aria-label="Step forward"
                        className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <label htmlFor="lab-speed" className="text-slate-500 font-medium whitespace-nowrap">
                        Speed: {Math.round(1000 / labSpeedMs * 10) / 10}x
                      </label>
                      <input
                        id="lab-speed"
                        type="range"
                        min={180}
                        max={1200}
                        step={60}
                        value={1380 - labSpeedMs}
                        onChange={(e) => setLabSpeedMs(1380 - Number(e.target.value))}
                        className="w-24 accent-blue-700 cursor-pointer"
                      />
                    </div>
                  </div>
                )}

                {/* Quick Sample / Truncated Notice in Lab */}
                {mode === 'lab' && analysis.truncated && (
                  <p className="text-xs text-slate-500 px-1">
                    Showing the first {analysis.trace.length - 1} micro-steps plus final optimal result{' '}
                    <strong className="font-mono text-slate-900">{formatNum(analysis.optimalSum)}</strong>{' '}
                    computed in {formatNum(analysis.optimalMoves)} total greedy iterations.
                  </p>
                )}
              </div>

              {/* Right Panel in Lab: Synchronized Java Code Trace */}
              {mode === 'lab' && (
                <div className="xl:col-span-5 space-y-3">
                  <JavaCodeTrace
                    currentStep={activeLabStep}
                    sums={displayedSums}
                    pointers={displayedPointers}
                    lengths={[
                      currentLevel.stacks[0].length,
                      currentLevel.stacks[1].length,
                      currentLevel.stacks[2].length,
                    ]}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openLabWithLevel(CAMPAIGN_LEVELS[0])}
                        className="px-2.5 py-1.5 rounded-md bg-white border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 cursor-pointer"
                      >
                        Sample 0
                      </button>
                      <button
                        type="button"
                        onClick={() => openLabWithLevel(CAMPAIGN_LEVELS[1])}
                        className="px-2.5 py-1.5 rounded-md bg-white border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 cursor-pointer"
                      >
                        Sample 1
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCustomOpen(true)}
                      className="px-2.5 py-1.5 rounded-md bg-blue-50 border border-blue-200 text-blue-800 font-semibold hover:bg-blue-100 cursor-pointer"
                    >
                      Load Custom Stdin
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Round Summary / Arcade Game Over Overlay */}
      {screen === 'PLAYING' && (roundStatus === 'ROUND_SUMMARY' || roundStatus === 'GAME_OVER') && (
        <RoundSummaryOverlay
          mode={mode}
          level={currentLevel}
          achievedSum={currentSums[0]}
          movesTaken={moveHistory.length}
          greedyMoves={greedyMovesCount}
          mistakes={mistakes}
          score={score}
          starsEarned={
            currentSums[0] === currentLevel.optimalSum
              ? mistakes === 0
                ? 3
                : mistakes <= 2
                ? 2
                : 1
              : 1
          }
          isOptimal={currentSums[0] === currentLevel.optimalSum}
          isArcadeGameOver={roundStatus === 'GAME_OVER'}
          arcadeWave={arcadeWave}
          arcadeBestScore={stats.arcadeHighScore}
          hasNextLevel={hasNextLevel}
          onNext={handleNextAfterSummary}
          onReplay={handleReplay}
          onOpenLevels={() => {
            setRoundStatus('ACTIVE');
            setScreen('LEVELS');
          }}
          onInspectLab={() => {
            setRoundStatus('ACTIVE');
            setLabStepIdx(0);
            setLabPlaying(false);
            setMode('lab');
          }}
        />
      )}

      {/* Problem Brief & Java Source Modal */}
      <ProblemBriefModal
        open={problemOpen}
        onClose={() => setProblemOpen(false)}
        onPlaySample={handlePlaySample}
        onOpenIde={() => setScreen('IDE')}
      />

      {/* Global Footer with Powered By Kapil branding & Live Date/Time */}
      <footer className="mt-8 border-t border-slate-200 bg-white pb-[max(4.5rem,calc(env(safe-area-inset-bottom)+4rem))] sm:pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-2.5">
            <BrandLogo size="sm" />
            <span className="font-display font-bold text-slate-950">Powered By Kapil</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Equilibrium — Greedy Equal Stack Sum</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <PWAInstallButton variant="compact" forceGuideLabel="iPhone / Mac Guide" />
            <button
              type="button"
              onClick={() => setTeaserOpen(true)}
              className="hover:text-slate-950 font-medium cursor-pointer"
            >
              Intro (1:24)
            </button>
            <button
              type="button"
              onClick={() => {
                setLabPlaying(false);
                setScreen('IDE');
              }}
              className="hover:text-slate-950 font-medium cursor-pointer"
            >
              4-Lang IDE
            </button>
            <button
              type="button"
              onClick={() => {
                setLabPlaying(false);
                setScreen('BLUEPRINT');
              }}
              className="hover:text-slate-950 font-medium cursor-pointer"
            >
              Placement Blueprint
            </button>
            <button
              type="button"
              onClick={() => {
                setLabPlaying(false);
                setScreen('MOCKS');
              }}
              className="hover:text-slate-950 font-medium cursor-pointer"
            >
              Mock Exams
            </button>
            <button
              type="button"
              onClick={() => setScreen('ASSESSMENT')}
              className="hover:text-slate-950 font-medium cursor-pointer"
            >
              25-MCQ Assessment
            </button>
            <button
              type="button"
              onClick={() => setDemoOpen(true)}
              className="hover:text-slate-950 font-medium cursor-pointer"
            >
              Preview Badges
            </button>
            <button
              type="button"
              onClick={() => {
                setVerifyToken(null);
                setVerifyOpen(true);
              }}
              className="hover:text-slate-950 font-medium cursor-pointer"
            >
              Verify QR
            </button>
            <button
              type="button"
              onClick={() => setProblemOpen(true)}
              className="hover:text-slate-950 font-medium cursor-pointer"
            >
              Problem Brief
            </button>
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="hover:text-slate-950 font-medium cursor-pointer"
            >
              {profile ? 'Log Off / Reset' : 'Profile / Reset'}
            </button>
            <span className="font-mono text-[11px] text-slate-500 tabular-nums">
              {liveDateTime}
            </span>
          </div>
        </div>
      </footer>

      {/* 84s (1:24) Bilingual Intro Teaser Modal (English & Hindi) */}
      <IntroTeaserModal
        open={teaserOpen}
        onClose={() => setTeaserOpen(false)}
        onStartPlay={startContinueCampaign}
        onStartAssessment={() => setScreen('ASSESSMENT')}
      />

      {/* Custom Stdin Test Case Loader */}
      <CustomCaseModal
        open={customOpen}
        initialStacks={currentLevel.stacks}
        onClose={() => setCustomOpen(false)}
        onLoad={handleLoadCustom}
      />

      {/* Badges, Certificates & LOR Format Preview Modal */}
      <DemoCredentialsModal
        open={demoOpen}
        onClose={() => setDemoOpen(false)}
        defaultName={profile?.name}
        defaultOrg={profile?.org}
        onGoogleSignIn={handleGoogleSignIn}
        isGoogleSignedIn={profile?.provider === 'google'}
        authBusy={authBusy}
        authError={authError}
        onStartAssessment={() => setScreen('ASSESSMENT')}
      />

      {/* Learner Profile, Log Off & Reset Modal */}
      <ProfileControlsModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={profile}
        stats={stats}
        assessmentCount={assessmentHistory.length}
        liveDateTime={liveDateTime}
        onGoogleSignIn={handleGoogleSignIn}
        authBusy={authBusy}
        authError={authError}
        onSaveProfile={handleSaveProfile}
        onLogOff={handleLogOff}
        onResetProfile={handleResetProfile}
      />

      {/* Authentic QR Credential Verifier Modal */}
      <CredentialVerifyModal
        open={verifyOpen}
        initialToken={verifyToken}
        onClose={() => {
          setVerifyOpen(false);
          if (window.location.hash.includes('#verify=')) {
            window.history.replaceState(
              null,
              '',
              window.location.pathname + window.location.search
            );
          }
        }}
      />

      {/* Offline Status Indicator */}
      <OfflineIndicator />

      {/* Bilingual Voice Assistant (English & Hindi) */}
      <VoiceAssistantWidget
        context={{
          sums: displayedSums,
          optimalSum: analysis.optimalSum,
          levelTitle: currentLevel.title,
          screen,
        }}
        onStartPlay={startContinueCampaign}
        onOpenLab={() => openLabWithLevel(currentLevel)}
        onOpenAssessment={() => setScreen('ASSESSMENT')}
        onOpenTeaser={() => setTeaserOpen(true)}
      />
    </div>
  );
}
