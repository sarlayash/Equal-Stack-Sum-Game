import React from 'react';
import { ArrowRight, CheckCircle2, Code2, RotateCcw, Star, Trophy, AlertTriangle } from 'lucide-react';
import { formatNum } from '../game/engine';
import type { GameMode, StackLevel } from '../game/types';

interface RoundSummaryOverlayProps {
  mode: GameMode;
  level: StackLevel;
  achievedSum: number;
  movesTaken: number;
  greedyMoves: number;
  mistakes: number;
  score: number;
  starsEarned: number;
  isOptimal: boolean;
  isArcadeGameOver?: boolean;
  arcadeWave?: number;
  arcadeBestScore?: number;
  hasNextLevel: boolean;
  onNext: () => void;
  onReplay: () => void;
  onOpenLevels: () => void;
  onInspectLab: () => void;
}

export const RoundSummaryOverlay: React.FC<RoundSummaryOverlayProps> = ({
  mode,
  level,
  achievedSum,
  movesTaken,
  greedyMoves,
  mistakes,
  score,
  starsEarned,
  isOptimal,
  isArcadeGameOver = false,
  arcadeWave = 1,
  arcadeBestScore = 0,
  hasNextLevel,
  onNext,
  onReplay,
  onOpenLevels,
  onInspectLab,
}) => {
  const accuracy = movesTaken === 0 ? 100 : Math.round((greedyMoves / movesTaken) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        {/* Top Accent Header */}
        <div
          className={`px-6 py-5 border-b ${
            isArcadeGameOver
              ? 'bg-slate-900 border-slate-800 text-white'
              : isOptimal
              ? 'bg-emerald-50 border-emerald-200/80 text-emerald-950'
              : 'bg-amber-50 border-amber-200/80 text-amber-950'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold">
                {isArcadeGameOver ? (
                  <>
                    <Trophy className="w-4 h-4 text-amber-400" />
                    <span className="text-amber-300">Arcade Run Complete</span>
                  </>
                ) : isOptimal ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span className="text-emerald-800">
                      {level.optimalSum === 0 ? 'Zero-Sum Verified' : 'Maximum Equal Sum Achieved'}
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-amber-700" />
                    <span className="text-amber-800">Balanced, Below Optimal</span>
                  </>
                )}
              </div>

              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">
                {isArcadeGameOver
                  ? `Reached Wave ${arcadeWave}`
                  : level.title}
              </h2>
            </div>

            {/* Stars for Campaign */}
            {mode === 'campaign' && (
              <div className="flex items-center gap-1 shrink-0 pt-1">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`w-6 h-6 transition-transform ${
                      n <= starsEarned
                        ? 'text-amber-500 fill-amber-400'
                        : 'text-slate-300 fill-slate-100'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Body Metrics */}
        <div className="p-6 space-y-5">
          {!isOptimal && !isArcadeGameOver && (
            <p className="text-sm text-slate-700 leading-relaxed">
              You locked all three stacks at{' '}
              <strong className="font-mono tabular-nums">{formatNum(achievedSum)}</strong>, but the
              greedy algorithm finds a higher equal sum of{' '}
              <strong className="font-mono tabular-nums text-emerald-700">
                {formatNum(level.optimalSum)}
              </strong>{' '}
              in {level.optimalMoves} moves. Try popping only from the stack with the largest sum.
            </p>
          )}

          {isOptimal && !isArcadeGameOver && (
            <p className="text-sm text-slate-600 leading-relaxed">
              {level.optimalSum === 0
                ? 'No positive common sum exists across all three stacks — removing down to 0 is the exact optimal answer.'
                : `All three scales locked cleanly at ${formatNum(achievedSum)} with ${mistakes === 0 ? 'zero non-greedy slips' : `${mistakes} non-greedy step${mistakes === 1 ? '' : 's'}`}.`}
            </p>
          )}

          {/* Clean 4-Metric Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <div className="text-[11px] text-slate-500 font-medium">
                {isArcadeGameOver ? 'Final Score' : 'Your Sum'}
              </div>
              <div className="mt-0.5 font-mono text-lg font-bold text-slate-950 tabular-nums">
                {isArcadeGameOver ? formatNum(score) : formatNum(achievedSum)}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <div className="text-[11px] text-slate-500 font-medium">
                {isArcadeGameOver ? 'Best Score' : 'Optimal Sum'}
              </div>
              <div className="mt-0.5 font-mono text-lg font-bold text-emerald-700 tabular-nums">
                {isArcadeGameOver ? formatNum(arcadeBestScore) : formatNum(level.optimalSum)}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <div className="text-[11px] text-slate-500 font-medium">Greedy Rate</div>
              <div className="mt-0.5 font-mono text-lg font-bold text-slate-950 tabular-nums">
                {accuracy}%
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <div className="text-[11px] text-slate-500 font-medium">Moves / Par</div>
              <div className="mt-0.5 font-mono text-lg font-bold text-slate-950 tabular-nums">
                {movesTaken}/{level.optimalMoves}
              </div>
            </div>
          </div>

          {!isArcadeGameOver && mode === 'campaign' && (
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span>Round Score: <strong className="font-mono text-slate-900 tabular-nums">{formatNum(score)}</strong></span>
              <span>Non-greedy slips: <strong className="font-mono text-slate-900 tabular-nums">{mistakes}</strong></span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {isArcadeGameOver ? (
              <button
                type="button"
                onClick={onReplay}
                className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-600 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
            ) : (
              <>
                {hasNextLevel && (
                  <button
                    type="button"
                    onClick={onNext}
                    className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-600 transition-colors cursor-pointer"
                  >
                    <span>{mode === 'arcade' ? 'Next Wave' : 'Next Level'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onReplay}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Replay</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onInspectLab}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-sm font-semibold hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Code2 className="w-4 h-4" />
              <span>Trace</span>
            </button>

            {mode === 'campaign' && (
              <button
                type="button"
                onClick={onOpenLevels}
                className="w-full sm:w-auto px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-950 cursor-pointer"
              >
                All Levels
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
