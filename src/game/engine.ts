import type { GreedyAnalysis, StackIndex, StackLevel, TraceStep } from './types';

export const MAX_N = 10000;
export const MAX_VAL = 100000;
const MAX_TRACE_STEPS = 450;

export function sumArray(arr: number[]): number {
  let total = 0;
  for (let idx = 0; idx < arr.length; idx++) {
    total += arr[idx];
  }
  return total;
}

export function getRemainingSums(
  stacks: [number[], number[], number[]],
  pointers: [number, number, number]
): [number, number, number] {
  const s1 = sumFrom(stacks[0], pointers[0]);
  const s2 = sumFrom(stacks[1], pointers[1]);
  const s3 = sumFrom(stacks[2], pointers[2]);
  return [s1, s2, s3];
}

function sumFrom(arr: number[], start: number): number {
  let s = 0;
  for (let idx = start; idx < arr.length; idx++) {
    s += arr[idx];
  }
  return s;
}

/**
 * Any stack whose current sum equals max(sum1, sum2, sum3) is strictly
 * valid under the greedy invariant: it cannot be part of a higher equal sum.
 */
export function getValidGreedyStacks(sums: [number, number, number]): StackIndex[] {
  const maxSum = Math.max(sums[0], sums[1], sums[2]);
  if (sums[0] === sums[1] && sums[1] === sums[2]) return [];
  const valid: StackIndex[] = [];
  if (sums[0] === maxSum) valid.push(0);
  if (sums[1] === maxSum) valid.push(1);
  if (sums[2] === maxSum) valid.push(2);
  return valid;
}

/**
 * Returns the exact stack chosen by the reference Java code's if / else-if / else order.
 */
export function getCanonicalGreedyStack(sums: [number, number, number]): StackIndex {
  if (sums[0] >= sums[1] && sums[0] >= sums[2]) return 0;
  if (sums[1] >= sums[0] && sums[1] >= sums[2]) return 1;
  return 2;
}

/**
 * Full O(n1 + n2 + n3) solver matching the provided Java Solution.java logic exactly.
 * Builds a synchronized trace for Algorithm Lab & post-round analysis.
 */
export function solveGreedy(stacks: [number[], number[], number[]]): GreedyAnalysis {
  const n1 = stacks[0].length;
  const n2 = stacks[1].length;
  const n3 = stacks[2].length;

  let sum1 = sumArray(stacks[0]);
  let sum2 = sumArray(stacks[1]);
  let sum3 = sumArray(stacks[2]);

  let i = 0;
  let j = 0;
  let k = 0;

  const trace: TraceStep[] = [
    {
      step: 0,
      pointers: [0, 0, 0],
      sums: [sum1, sum2, sum3],
      branch: 'init',
      activeLine: 44, // int i = 0;
      removedStack: null,
      removedValue: null,
      message: `Initialized sums: sum1=${formatNum(sum1)}, sum2=${formatNum(sum2)}, sum3=${formatNum(sum3)}.`,
      done: false,
    },
  ];

  let stepCount = 0;
  let truncated = false;

  while (true) {
    if (sum1 === sum2 && sum2 === sum3) {
      trace.push({
        step: stepCount + 1,
        pointers: [i, j, k],
        sums: [sum1, sum2, sum3],
        branch: 'equal',
        activeLine: 53, // System.out.println(sum1);
        removedStack: null,
        removedValue: null,
        message: `All three stacks equal ${formatNum(sum1)}. Maximum equal sum found!`,
        done: true,
        result: sum1,
      });
      return {
        optimalSum: sum1,
        optimalMoves: stepCount,
        finalPointers: [i, j, k],
        trace,
        truncated,
      };
    }

    if (i === n1 || j === n2 || k === n3) {
      trace.push({
        step: stepCount + 1,
        pointers: [i, j, k],
        sums: [sum1, sum2, sum3],
        branch: 'empty',
        activeLine: 61, // System.out.println(0);
        removedStack: null,
        removedValue: null,
        message: `A stack is now empty before sums matched. Maximum possible equal sum is 0.`,
        done: true,
        result: 0,
      });
      return {
        optimalSum: 0,
        optimalMoves: stepCount,
        finalPointers: [i, j, k],
        trace,
        truncated,
      };
    }

    stepCount++;
    let removedStack: StackIndex;
    let removedValue: number;
    let branch: TraceStep['branch'];
    let activeLine: number;
    let reason: string;

    if (sum1 >= sum2 && sum1 >= sum3) {
      removedStack = 0;
      removedValue = stacks[0][i++];
      const prev = sum1;
      sum1 -= removedValue;
      branch = 'pop1';
      activeLine = 69; // sum1 -= stack1[i++];
      reason = `sum1 (${formatNum(prev)}) is largest → popped ${formatNum(removedValue)} from Stack 1 (now ${formatNum(sum1)}).`;
    } else if (sum2 >= sum1 && sum2 >= sum3) {
      removedStack = 1;
      removedValue = stacks[1][j++];
      const prev = sum2;
      sum2 -= removedValue;
      branch = 'pop2';
      activeLine = 74; // sum2 -= stack2[j++];
      reason = `sum2 (${formatNum(prev)}) is largest → popped ${formatNum(removedValue)} from Stack 2 (now ${formatNum(sum2)}).`;
    } else {
      removedStack = 2;
      removedValue = stacks[2][k++];
      const prev = sum3;
      sum3 -= removedValue;
      branch = 'pop3';
      activeLine = 78; // sum3 -= stack3[k++];
      reason = `sum3 (${formatNum(prev)}) is largest → popped ${formatNum(removedValue)} from Stack 3 (now ${formatNum(sum3)}).`;
    }

    if (trace.length < MAX_TRACE_STEPS) {
      trace.push({
        step: stepCount,
        pointers: [i, j, k],
        sums: [sum1, sum2, sum3],
        branch,
        activeLine,
        removedStack,
        removedValue,
        message: reason,
        done: false,
      });
    } else {
      truncated = true;
    }
  }
}

export function formatNum(n: number): string {
  return n.toLocaleString('en-US');
}

/**
 * Parses either:
 * 1. Exact 6-line stdin format:
 *      n1
 *      a1 a2 ... an1
 *      n2
 *      b1 b2 ... bn2
 *      n3
 *      c1 c2 ... cn3
 * 2. Quick 3-line array format:
 *      3 2 1 1 1
 *      4 3 2
 *      1 1 4 1
 */
export function parseCustomInput(
  raw: string
): { ok: true; stacks: [number[], number[], number[]]; format: 'stdin' | 'compact' } | { ok: false; error: string } {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return { ok: false, error: 'Paste 6 lines (stdin format) or 3 lines (one stack per line).' };
  }

  const parseInts = (line: string, label: string): number[] | string => {
    const tokens = line.split(/[\s,]+/).filter(Boolean);
    if (tokens.length === 0) return `${label} cannot be empty.`;
    const out: number[] = [];
    for (const tok of tokens) {
      if (!/^\d+$/.test(tok)) return `${label} contains non-positive or invalid integer "${tok}".`;
      const val = Number(tok);
      if (!Number.isSafeInteger(val) || val < 1 || val > MAX_VAL) {
        return `${label} values must satisfy 1 ≤ arr[i] ≤ 100,000 (found ${tok}).`;
      }
      out.push(val);
    }
    return out;
  };

  if (lines.length === 6) {
    const parsedStacks: number[][] = [];
    for (let s = 0; s < 3; s++) {
      const nLine = lines[s * 2];
      if (!/^\d+$/.test(nLine)) {
        return { ok: false, error: `Line ${s * 2 + 1} must be stack ${s + 1} length (integer).` };
      }
      const n = Number(nLine);
      if (n < 1 || n > MAX_N) {
        return { ok: false, error: `Stack ${s + 1} size must satisfy 1 ≤ n${s + 1} ≤ 10,000 (found ${n}).` };
      }
      const arr = parseInts(lines[s * 2 + 1], `Stack ${s + 1}`);
      if (typeof arr === 'string') return { ok: false, error: arr };
      if (arr.length !== n) {
        return {
          ok: false,
          error: `Stack ${s + 1} declares n${s + 1}=${n}, but line ${s * 2 + 2} has ${arr.length} numbers.`,
        };
      }
      parsedStacks.push(arr);
    }
    return { ok: true, stacks: [parsedStacks[0], parsedStacks[1], parsedStacks[2]], format: 'stdin' };
  }

  if (lines.length === 3) {
    const parsedStacks: number[][] = [];
    for (let s = 0; s < 3; s++) {
      const arr = parseInts(lines[s], `Stack ${s + 1}`);
      if (typeof arr === 'string') return { ok: false, error: arr };
      if (arr.length < 1 || arr.length > MAX_N) {
        return { ok: false, error: `Stack ${s + 1} size must be between 1 and 10,000.` };
      }
      parsedStacks.push(arr);
    }
    return { ok: true, stacks: [parsedStacks[0], parsedStacks[1], parsedStacks[2]], format: 'compact' };
  }

  return {
    ok: false,
    error: `Expected 6 lines (stdin format) or 3 lines (stack arrays), found ${lines.length} non-empty lines.`,
  };
}

/**
 * Generates an engaging procedural puzzle for Arcade Rush.
 * Most rounds guarantee a positive equal sum target; ~20% are zero-sum edge cases after round 2.
 */
export function generateArcadePuzzle(round: number): StackLevel {
  const randInt = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  const isZeroCase = round >= 3 && Math.random() < 0.18;
  const maxBoxVal = Math.min(24, 5 + Math.floor(round * 1.4));
  const topCountMin = Math.min(3, 1 + Math.floor(round / 4));
  const topCountMax = Math.min(5, 2 + Math.floor(round / 2));

  let s1: number[] = [];
  let s2: number[] = [];
  let s3: number[] = [];

  if (isZeroCase) {
    // Guarantee non-trivial zero sum by testing up to 20 random draws
    for (let attempt = 0; attempt < 25; attempt++) {
      const c1 = Array.from({ length: randInt(2, 4) }, () => randInt(2, maxBoxVal));
      const c2 = Array.from({ length: randInt(2, 4) }, () => randInt(2, maxBoxVal));
      const c3 = Array.from({ length: randInt(2, 4) }, () => randInt(2, maxBoxVal));
      const res = solveGreedy([c1, c2, c3]);
      if (res.optimalSum === 0 && res.optimalMoves >= 3) {
        s1 = c1;
        s2 = c2;
        s3 = c3;
        break;
      }
    }
    if (s1.length === 0) {
      s1 = [3, 10];
      s2 = [4, 5];
      s3 = [2, 1];
    }
  } else {
    // Build a shared target base sum for each stack, then prepend random removable tops
    const targetSum = randInt(5 + round * 2, 12 + round * 5);
    const buildBase = (target: number): number[] => {
      const base: number[] = [];
      let rem = target;
      while (rem > 0 && base.length < 4) {
        const take = rem <= 3 ? rem : randInt(1, Math.min(rem - 1, Math.max(4, Math.ceil(target / 2))));
        base.push(take);
        rem -= take;
      }
      if (rem > 0) base.push(rem);
      return base;
    };
    const buildTop = (): number[] =>
      Array.from({ length: randInt(topCountMin, topCountMax) }, () => randInt(1, maxBoxVal));

    s1 = [...buildTop(), ...buildBase(targetSum)];
    s2 = [...buildTop(), ...buildBase(targetSum)];
    s3 = [...buildTop(), ...buildBase(targetSum)];
  }

  const analysis = solveGreedy([s1, s2, s3]);
  const difficulty: StackLevel['difficulty'] =
    round <= 2 ? 'Warmup' : round <= 5 ? 'Standard' : round <= 8 ? 'Tricky' : 'Expert';

  return {
    id: `arcade-${round}-${Date.now()}`,
    number: round,
    title: `Wave ${round}`,
    subtitle: isZeroCase
      ? 'Watch closely for a hidden zero-sum outcome.'
      : 'Pop from the heaviest stack before the clock runs dry.',
    difficulty,
    stacks: [s1, s2, s3],
    optimalSum: analysis.optimalSum,
    optimalMoves: analysis.optimalMoves,
    parMoves: analysis.optimalMoves,
    tip: 'Keep your eyes on the tallest total sum, not the most boxes.',
  };
}

export function buildCustomLevel(
  stacks: [number[], number[], number[]],
  title = 'Custom Test Case'
): StackLevel {
  const analysis = solveGreedy(stacks);
  return {
    id: `custom-${Date.now()}`,
    number: 0,
    title,
    subtitle: `Loaded ${formatNum(stacks[0].length)} / ${formatNum(stacks[1].length)} / ${formatNum(stacks[2].length)} boxes.`,
    difficulty: 'Standard',
    tag: 'Custom',
    stacks,
    optimalSum: analysis.optimalSum,
    optimalMoves: analysis.optimalMoves,
    parMoves: analysis.optimalMoves,
    tip: 'Inspect the synchronized Java trace in Algorithm Lab.',
  };
}

export function generateStressTestStacks(sizePerStack: number): [number[], number[], number[]] {
  const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
  const sharedBase = Array.from({ length: Math.max(2, Math.floor(sizePerStack * 0.6)) }, () =>
    rand(100, 950)
  );
  const makeStack = () => [
    ...Array.from({ length: sizePerStack - sharedBase.length }, () => rand(100, 1200)),
    ...sharedBase,
  ];
  return [makeStack(), makeStack(), makeStack()];
}

export function stacksToStdin(stacks: [number[], number[], number[]]): string {
  return [
    String(stacks[0].length),
    stacks[0].join(' '),
    String(stacks[1].length),
    stacks[1].join(' '),
    String(stacks[2].length),
    stacks[2].join(' '),
  ].join('\n');
}
