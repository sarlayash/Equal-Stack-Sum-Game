import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Layers, Sparkles } from 'lucide-react';
import { formatNum, getValidGreedyStacks } from '../game/engine';
import {
  STACK_META,
  type EjectingCrate,
  type FloatingFeedback,
  type GameVariant,
  type StackIndex,
} from '../game/types';

interface StackStageProps {
  stacks: [number[], number[], number[]];
  pointers: [number, number, number];
  sums: [number, number, number];
  craneColumn: StackIndex;
  activeHintStack: StackIndex | null;
  showGuideLine: boolean;
  isBalanced: boolean;
  isInteractive: boolean;
  showPointers?: boolean;
  settledColumn: StackIndex | null;
  shakenColumn: StackIndex | null;
  ejectingCrates: EjectingCrate[];
  feedbacks: FloatingFeedback[];
  lastPoppedStack: StackIndex | null;
  onPopStack: (index: StackIndex) => void;
  onHoverStack?: (index: StackIndex) => void;
  compact?: boolean;
  variant?: GameVariant;
}

const MAX_VISIBLE_CRATES = 9;
const STAGE_HEIGHT_DESKTOP = 316;
const STAGE_HEIGHT_COMPACT = 272;

const SPARK_VECTORS = [
  { tx: -90, ty: -48, color: '#10B981' },
  { tx: -58, ty: -72, color: '#F59E0B' },
  { tx: -18, ty: -82, color: '#2563EB' },
  { tx: 22, ty: -78, color: '#0D9488' },
  { tx: 64, ty: -64, color: '#10B981' },
  { tx: 96, ty: -38, color: '#F59E0B' },
  { tx: -76, ty: 24, color: '#2563EB' },
  { tx: 78, ty: 28, color: '#0D9488' },
  { tx: 0, ty: -92, color: '#10B981' },
  { tx: -42, ty: 38, color: '#F59E0B' },
];

export const StackStage: React.FC<StackStageProps> = ({
  stacks,
  pointers,
  sums,
  craneColumn,
  activeHintStack,
  showGuideLine,
  isBalanced,
  isInteractive,
  showPointers = true,
  settledColumn,
  shakenColumn,
  ejectingCrates,
  feedbacks,
  lastPoppedStack,
  onPopStack,
  onHoverStack,
  compact = false,
  variant = 'top',
}) => {
  const [hoveredCol, setHoveredCol] = useState<StackIndex | null>(null);
  const isBottomDrain = variant === 'bottom';

  const stageHeight = compact ? STAGE_HEIGHT_COMPACT : STAGE_HEIGHT_DESKTOP;
  const maxSum = Math.max(sums[0], sums[1], sums[2], 1);
  const minSum = Math.min(sums[0], sums[1], sums[2]);
  const validGreedyStacks = useMemo(() => getValidGreedyStacks(sums), [sums]);

  // Compute global crate scaling so boxes look proportional to real weights while staying super readable
  const weightStats = useMemo(() => {
    let maxW = 1;
    let minW = Infinity;
    for (let s = 0; s < 3; s++) {
      const start = pointers[s];
      const end = Math.min(stacks[s].length, start + MAX_VISIBLE_CRATES);
      for (let i = start; i < end; i++) {
        const w = stacks[s][i];
        if (w > maxW) maxW = w;
        if (w < minW) minW = w;
      }
    }
    if (!Number.isFinite(minW)) minW = 1;
    return { maxW, minW };
  }, [stacks, pointers]);

  // Compute display height (px) for each crate in a stack, clamping gracefully to fit the stage
  const getCrateHeights = (remainingCount: number, startIdx: number, arr: number[]): {
    visibleItems: { val: number; idx: number; height: number }[];
    hiddenCount: number;
    hiddenSum: number;
    baseBlockHeight: number;
  } => {
    if (remainingCount === 0) {
      return { visibleItems: [], hiddenCount: 0, hiddenSum: 0, baseBlockHeight: 0 };
    }
    const visibleCount = Math.min(remainingCount, MAX_VISIBLE_CRATES);
    const hiddenCount = remainingCount - visibleCount;
    let hiddenSum = 0;
    if (hiddenCount > 0) {
      for (let k = startIdx + visibleCount; k < arr.length; k++) {
        hiddenSum += arr[k];
      }
    }

    const baseBlockHeight = hiddenCount > 0 ? 44 : 0;
    const gapTotal = Math.max(0, visibleCount - 1) * 4 + (hiddenCount > 0 ? 4 : 0);
    const usablePx = Math.max(100, stageHeight - 52 - baseBlockHeight - gapTotal);

    const rawWeights: number[] = [];
    for (let k = 0; k < visibleCount; k++) {
      const val = arr[startIdx + k];
      const norm =
        weightStats.maxW === weightStats.minW
          ? 0.5
          : Math.sqrt((val - weightStats.minW) / (weightStats.maxW - weightStats.minW));
      rawWeights.push(32 + norm * 24);
    }

    const rawSum = rawWeights.reduce((a, b) => a + b, 0);
    const scale = rawSum > usablePx ? usablePx / rawSum : 1;

    const visibleItems = rawWeights.map((rawH, k) => ({
      val: arr[startIdx + k],
      idx: startIdx + k,
      height: Math.max(24, Math.round(rawH * scale)),
    }));

    return { visibleItems, hiddenCount, hiddenSum, baseBlockHeight };
  };

  // Horizontal laser guide line tracks min(sum1, sum2, sum3) as a proportion of maxSum
  const guideHeightPx = useMemo(() => {
    if (isBalanced) {
      // Snap cleanly to the mid-stage baseline when equal
      return 6;
    }
    if (minSum === 0) return 0;
    const ratio = minSum / maxSum;
    return Math.round(Math.max(16, Math.min(stageHeight - 62, ratio * (stageHeight - 64))));
  }, [isBalanced, minSum, maxSum, stageHeight]);

  // Overhead gantry trolley snaps over hovered column when interactive, otherwise craneColumn
  const targetTrolleyCol = isInteractive && hoveredCol !== null ? hoveredCol : craneColumn;
  const trolleyLeftPct = targetTrolleyCol === 0 ? 16.666 : targetTrolleyCol === 1 ? 50 : 83.333;

  return (
    <div className="relative rounded-2xl border border-slate-200/90 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.06)] overflow-hidden select-none">
      {/* Top Dispatch Header (Overhead Gantry for Classic vs. Floor Chute indicator for Bottom-Drain) */}
      <div
        className={`relative h-14 border-b ${
          isBottomDrain
            ? 'bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 border-slate-700'
            : 'bg-gradient-to-b from-slate-200 via-slate-100 to-slate-200/80 border-slate-300/80'
        }`}
      >
        {/* Brushed steel track groove */}
        <div
          className={`absolute inset-x-6 top-1/2 -translate-y-1/2 h-2 rounded-full shadow-inner ${
            isBottomDrain ? 'bg-emerald-950/90 border border-emerald-500/30' : 'bg-slate-700/90'
          }`}
        />
        {!isBottomDrain && (
          <div className="absolute inset-x-6 top-[calc(50%-4px)] h-px bg-white/60" />
        )}

        {/* Column rail stop marks */}
        {[16.666, 50, 83.333].map((pct, idx) => (
          <div
            key={idx}
            style={{ left: `${pct}%` }}
            className={`absolute top-1.5 -translate-x-1/2 text-[10px] font-mono font-semibold tracking-wider whitespace-nowrap ${
              isBottomDrain ? 'text-emerald-300/80' : 'text-slate-500'
            }`}
          >
            {isBottomDrain ? `CHUTE ${STACK_META[idx].letter}` : `BAY ${STACK_META[idx].letter}`}
          </div>
        ))}

        {/* Moving Gantry Trolley / Floor Chute Selector */}
        <div
          style={{ left: `${trolleyLeftPct}%` }}
          className="absolute top-2 -translate-x-1/2 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none z-20"
        >
          <div className="flex flex-col items-center">
            <div
              className={`w-16 h-6 rounded-md border shadow-md flex items-center justify-center gap-1.5 ${
                isBottomDrain
                  ? 'bg-emerald-900 border-emerald-400/70'
                  : 'bg-slate-800 border-slate-600'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isBottomDrain ? 'bg-emerald-300' : 'bg-amber-400'
                }`}
              />
              <span className="text-[10px] font-mono font-semibold text-slate-100">
                {STACK_META[targetTrolleyCol].letter}
              </span>
            </div>
            {isBottomDrain ? (
              <div className="mt-0.5 text-[9px] font-mono font-semibold text-emerald-300 flex items-center gap-0.5 whitespace-nowrap">
                <ArrowDown className="w-2.5 h-2.5" />
                <span>DRAIN</span>
              </div>
            ) : (
              <>
                <div className="w-0.5 h-3.5 bg-slate-600" />
                <div className="w-5 h-2 rounded-b-sm bg-slate-700 border-x border-b border-slate-500" />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Freight Stage */}
      <div className="relative bay-grid px-3 sm:px-6 pt-8 pb-5">
        {/* Horizontal Target Equilibrium Laser Line (relative sum indicator) */}
        {showGuideLine && !isBalanced && (
          <div
            style={{ bottom: `${(isInteractive ? 136 : 86) + guideHeightPx}px` }}
            className="pointer-events-none absolute inset-x-4 sm:inset-x-6 flex items-center z-0 transition-all duration-300"
          >
            <div className="w-full border-t border-dashed border-emerald-600/45" />
            <span className="shrink-0 ml-2 text-[10px] font-mono font-semibold text-emerald-800 bg-emerald-50/95 px-1.5 py-0.5 rounded border border-emerald-200/80 tabular-nums">
              min {formatNum(minSum)}
            </span>
          </div>
        )}

        {/* Balanced Equilibrium Lock Beam */}
        {isBalanced && (
          <div
            style={{ bottom: `${isInteractive ? 148 : 98}px` }}
            className="pointer-events-none absolute inset-x-4 sm:inset-x-8 z-30 flex items-center justify-center"
          >
            <div className="anim-beam-lock w-full h-1.5 rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.55)]" />
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-700 text-white text-xs font-semibold shadow-md whitespace-nowrap">
              <Check className="w-3.5 h-3.5" />
              <span>Equal Sum Locked: {formatNum(sums[0])}</span>
            </div>
            {/* Spark particles */}
            {SPARK_VECTORS.map((vec, i) => (
              <span
                key={i}
                style={
                  {
                    '--tx': `${vec.tx}px`,
                    '--ty': `${vec.ty}px`,
                    backgroundColor: vec.color,
                  } as React.CSSProperties
                }
                className="anim-spark absolute left-1/2 top-0 w-2 h-2 rounded-full"
              />
            ))}
          </div>
        )}

        {/* Three Cargo Bays */}
        <div className="relative z-10 grid grid-cols-3 gap-3 sm:gap-6 items-end">
          {STACK_META.map((meta) => {
            const arr = stacks[meta.index];
            const ptr = pointers[meta.index];
            const remaining = Math.max(0, arr.length - ptr);
            const sum = sums[meta.index];
            const isMax = !isBalanced && validGreedyStacks.includes(meta.index);
            const isHinted = !isBalanced && activeHintStack === meta.index;
            const isSettled = settledColumn === meta.index;
            const isShaken = shakenColumn === meta.index;
            const isLastPopped = lastPoppedStack === meta.index;
            const { visibleItems, hiddenCount, hiddenSum, baseBlockHeight } = getCrateHeights(
              remaining,
              ptr,
              arr
            );
            const canPop = isInteractive && !isBalanced && remaining > 0;
            const colEjecting = ejectingCrates.filter((c) => c.stackIndex === meta.index);
            const colFeedbacks = feedbacks.filter((f) => f.stackIndex === meta.index);
            const sumDelta = sum - minSum;
            const fillPct = maxSum > 0 ? Math.max(0, Math.min(100, (sum / maxSum) * 100)) : 0;

            return (
              <div
                key={meta.index}
                onMouseEnter={() => {
                  setHoveredCol(meta.index);
                  onHoverStack?.(meta.index);
                }}
                onMouseLeave={() => setHoveredCol(null)}
                className={`relative flex flex-col items-center ${isShaken ? 'anim-shake-gentle' : ''}`}
              >
                {/* Floating Pop/Feedback Annotations */}
                {colFeedbacks.map((fb) => (
                  <div
                    key={fb.id}
                    className={`anim-delta-float pointer-events-none absolute left-1/2 top-2 z-40 px-2 py-0.5 rounded font-mono text-xs font-bold shadow-sm whitespace-nowrap ${
                      fb.tone === 'good'
                        ? 'bg-emerald-600 text-white'
                        : fb.tone === 'warn'
                        ? 'bg-rose-600 text-white'
                        : fb.tone === 'equal'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-800 text-white'
                    }`}
                  >
                    {fb.label}
                  </div>
                ))}

                {/* Stack Column Crate Viewport */}
                <button
                  type="button"
                  disabled={!canPop}
                  onClick={() => canPop && onPopStack(meta.index)}
                  aria-label={`${isBottomDrain ? 'Drain bottom box from' : 'Remove top box from'} ${meta.name}${remaining > 0 ? `, weight ${arr[ptr]}` : ', empty'}`}
                  style={{ height: `${stageHeight}px` }}
                  className={`group relative w-full flex flex-col justify-end items-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600 ${
                    canPop ? 'cursor-pointer hover:bg-slate-900/[0.025]' : 'cursor-default'
                  } ${isHinted ? 'bg-amber-400/10 ring-2 ring-amber-500/70' : ''} ${
                    isBalanced ? 'bg-emerald-500/[0.04]' : ''
                  }`}
                >
                  {/* Ejecting Crate Ghost Layer */}
                  {colEjecting.map((ej) => (
                    <div
                      key={ej.id}
                      style={{ height: `${ej.heightPx}px`, bottom: `${ej.topOffsetPx}px` }}
                      className={`anim-eject-${meta.index} ${meta.crateClass} pointer-events-none absolute w-[78%] max-w-[144px] rounded-lg flex items-center justify-center text-white font-mono font-bold text-sm sm:text-base z-40`}
                    >
                      {formatNum(ej.value)}
                    </div>
                  ))}

                  {/* Subtle Background Weight Fill Meter behind crates */}
                  <div
                    style={{ height: `${fillPct}%` }}
                    className={`pointer-events-none absolute bottom-0 inset-x-2 sm:inset-x-4 rounded-t-lg transition-all duration-300 ${
                      isBalanced
                        ? 'bg-emerald-500/10'
                        : meta.index === 0
                        ? 'bg-blue-600/[0.045]'
                        : meta.index === 1
                        ? 'bg-amber-500/[0.055]'
                        : 'bg-teal-600/[0.045]'
                    }`}
                  />

                  {/* Top status indicator (clean unboxed label + pointer index) */}
                  <div className="mb-1.5 h-5 flex items-center justify-center gap-1.5 text-[11px] font-mono">
                    {showPointers && (
                      <span className="text-slate-500 font-medium tabular-nums">
                        {meta.pointerVar}={ptr}/{arr.length}
                      </span>
                    )}
                    {isHinted && (
                      <span className="inline-flex items-center gap-0.5 text-amber-800 font-bold">
                        <Sparkles className="w-3 h-3" />
                        MAX
                      </span>
                    )}
                    {!isHinted && isLastPopped && !isBalanced && (
                      <span className="text-slate-500 font-semibold">•</span>
                    )}
                  </div>

                  {/* Stack of Weighted Crates */}
                  <div
                    className={`relative z-10 w-full flex flex-col items-center justify-end gap-1 px-1 sm:px-3 pb-1 ${
                      isSettled ? 'anim-scale-settle' : ''
                    }`}
                  >
                    {visibleItems.length === 0 ? (
                      <div className="w-[78%] max-w-[144px] h-14 rounded-lg border-2 border-dashed border-slate-300/90 bg-slate-100/70 flex flex-col items-center justify-center text-slate-500">
                        <span className="text-xs font-mono font-semibold">EMPTY</span>
                        <span className="text-[10px] font-mono">sum = 0</span>
                      </div>
                    ) : (
                      <>
                        {/* Overflow block sits ABOVE in Bottom-Drain mode */}
                        {isBottomDrain && hiddenCount > 0 && (
                          <div
                            style={{ height: `${baseBlockHeight}px` }}
                            className="w-[82%] max-w-[152px] rounded-md bg-slate-800 text-slate-100 border border-slate-700 flex flex-col items-center justify-center px-1.5 shadow-inner"
                          >
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-300">
                              <Layers className="w-3 h-3" />+{formatNum(hiddenCount)} above
                            </span>
                            <span className="text-[11px] font-mono font-semibold tabular-nums text-white">
                              sub-sum {formatNum(hiddenSum)}
                            </span>
                          </div>
                        )}

                        {(isBottomDrain ? [...visibleItems].reverse() : visibleItems).map((item) => {
                          const isActiveGate = item.idx === ptr;
                          return (
                            <div
                              key={`${meta.index}-${item.idx}`}
                              style={{ height: `${item.height}px` }}
                              className={`relative ${meta.crateClass} w-[78%] max-w-[144px] rounded-md flex items-center justify-center text-white transition-transform duration-150 ${
                                isActiveGate && canPop
                                  ? isBottomDrain
                                    ? 'group-hover:translate-y-1 ring-2 ring-emerald-300 shadow-md'
                                    : 'group-hover:-translate-y-1.5 ring-2 ring-white/70'
                                  : ''
                              } ${isActiveGate && isHinted ? 'ring-2 ring-amber-300 shadow-lg' : ''} ${
                                isActiveGate ? 'anim-crate-drop' : ''
                              }`}
                            >
                              {/* Corner rivets for industrial tactility */}
                              <span className="absolute left-1.5 top-1.5 w-1 h-1 rounded-full bg-white/40" />
                              <span className="absolute right-1.5 top-1.5 w-1 h-1 rounded-full bg-white/40" />
                              <span className="absolute left-1.5 bottom-1.5 w-1 h-1 rounded-full bg-black/25" />
                              <span className="absolute right-1.5 bottom-1.5 w-1 h-1 rounded-full bg-black/25" />

                              {/* Bottom gate label chip when active in chute mode */}
                              {isBottomDrain && isActiveGate && (
                                <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[9px] font-mono font-bold text-white/85 uppercase hidden sm:inline">
                                  GATE
                                </span>
                              )}

                              {/* Crate Weight Value */}
                              <span
                                className={`font-mono font-bold tabular-nums drop-shadow-sm ${
                                  item.val >= 10000
                                    ? 'text-xs'
                                    : item.val >= 1000
                                    ? 'text-xs sm:text-sm'
                                    : item.height >= 42
                                    ? 'text-base sm:text-lg'
                                    : 'text-sm sm:text-base'
                                }`}
                              >
                                {formatNum(item.val)}
                              </span>

                              {/* Small tactile direction arrow cue on hover */}
                              {isActiveGate && canPop && (
                                <span className="hidden sm:flex items-center justify-center absolute -right-6 opacity-0 group-hover:opacity-100 transition-opacity text-slate-600">
                                  {isBottomDrain ? (
                                    <ArrowDown className="w-4 h-4 text-emerald-700" />
                                  ) : (
                                    <ArrowUp className="w-4 h-4" />
                                  )}
                                </span>
                              )}
                            </div>
                          );
                        })}

                        {/* Overflow base block sits BELOW in Classic Top-Pop mode */}
                        {!isBottomDrain && hiddenCount > 0 && (
                          <div
                            style={{ height: `${baseBlockHeight}px` }}
                            className="w-[82%] max-w-[152px] rounded-md bg-slate-800 text-slate-100 border border-slate-700 flex flex-col items-center justify-center px-1.5 shadow-inner"
                          >
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-300">
                              <Layers className="w-3 h-3" />+{formatNum(hiddenCount)} below
                            </span>
                            <span className="text-[11px] font-mono font-semibold tabular-nums text-white">
                              sub-sum {formatNum(hiddenSum)}
                            </span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </button>

                {/* Digital Graphite Floor Scale */}
                <div
                  className={`w-full rounded-xl px-2.5 sm:px-3.5 py-2.5 border transition-colors shadow-sm ${
                    isBalanced
                      ? 'bg-emerald-950 border-emerald-500 text-emerald-50'
                      : isHinted
                      ? 'bg-slate-900 border-amber-400 text-white'
                      : 'bg-[#1B2129] border-slate-700/90 text-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-slate-400">
                    <span className="truncate">
                      {meta.name} · {meta.letter}
                    </span>
                    <span className={`shrink-0 ${isBalanced ? 'text-emerald-300' : 'text-slate-300'}`}>
                      {isBalanced ? 'EQUAL' : isMax ? 'HIGH' : `+${formatNum(sumDelta)}`}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-baseline justify-between gap-1">
                    <span className="text-xl sm:text-2xl font-mono font-semibold tracking-tight tabular-nums leading-tight">
                      {formatNum(sum)}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 tabular-nums shrink-0">
                      {remaining} left
                    </span>
                  </div>
                </div>

                {/* Tactile Pop Action Button */}
                {isInteractive && (
                  <button
                    type="button"
                    disabled={!canPop}
                    onClick={() => canPop && onPopStack(meta.index)}
                    className={`mt-2.5 w-full min-h-[42px] px-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600 ${
                      isHinted
                        ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-sm'
                        : meta.index === 0
                        ? 'bg-blue-700 text-white hover:bg-blue-600 active:translate-y-px'
                        : meta.index === 1
                        ? 'bg-amber-600 text-white hover:bg-amber-500 active:translate-y-px'
                        : 'bg-teal-700 text-white hover:bg-teal-600 active:translate-y-px'
                    }`}
                  >
                    <span>
                      {isBottomDrain ? 'Drain' : 'Pop'} {remaining > 0 ? formatNum(arr[ptr]) : '—'}
                    </span>
                    <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-black/20 text-[10px] font-mono font-medium">
                      {meta.keyHint}
                    </kbd>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
