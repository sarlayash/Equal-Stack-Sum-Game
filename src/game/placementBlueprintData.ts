export type PlatformName = 'GeeksforGeeks' | 'HackerRank' | 'LeetCode';

export interface CompanyQuestionEntry {
  id: string;
  company: string;
  round: string;
  timeframe: string;
  recordType: 'Verified Benchmark' | 'OA / Interview Pattern';
  problemTitle: string;
  statement: string;
  variationAsked: string;
  expectedComplexity: string;
  sourceNote: string;
}

export interface SimilarProblem {
  id: string;
  platform: PlatformName;
  title: string;
  code?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  pattern: string;
  whySimilar: string;
  url: string;
}

export interface ApproachRow {
  approach: string;
  timeComplexity: string;
  spaceComplexity: string;
  handlesNegatives: string;
  verdict: string;
}

export interface FlowchartStepSample {
  id: 'sample0' | 'sample1';
  label: string;
  stacks: [number[], number[], number[]];
  expectedOutput: number;
}

export const PLACEMENT_IMPORTANCE_POINTS: ReadonlyArray<{
  num: string;
  title: string;
  summary: string;
  dsaSkills: string;
}> = [
  {
    num: '01',
    title: 'Tests greedy choice correctness, not memorization',
    summary:
      'Many candidates jump straight to Dynamic Programming or nested loops when they hear "maximum equal sum." Interviewers use this problem to see if you notice the monotonicity property—every pop strictly reduces a positive sum—making the greedy choice provably optimal.',
    dsaSkills: 'Greedy proofs · Exchange argument · Loop invariants',
  },
  {
    num: '02',
    title: 'Evaluates clean multi-pointer simulation',
    summary:
      'Instead of mutating arrays or calling remove(0) in O(n) per step, strong solutions track three read-only indices (i, j, k). That single insight drops runtime from quadratic to linear and eliminates auxiliary heap allocations.',
    dsaSkills: 'Multi-pointer technique · Index discipline · O(1) extra space',
  },
  {
    num: '03',
    title: 'Exposes boundary and overflow blind spots',
    summary:
      'With constraints up to 10^5 boxes of weight 10^5, sums reach 10^10 and silently overflow a signed 32-bit int in Java or C++. The empty-stack guard (|| instead of &&) and equality-before-pop check reveal whether you test edge cases systematically.',
    dsaSkills: '64-bit arithmetic · Early termination · Defensive guards',
  },
  {
    num: '04',
    title: 'Bridges into harder FAANG follow-ups',
    summary:
      'Once you solve the 3-stack version in five minutes, interviewers pivot: generalize to K stacks with a max-heap, allow zero weights, allow negative weights (switching to suffix-sum HashSets), or allow popping from both ends.',
    dsaSkills: 'Priority queues · Suffix-sum hashing · Problem generalization',
  },
];

export const WHY_COMPANIES_ASK_POINTS: ReadonlyArray<{
  num: string;
  angle: string;
  detail: string;
}> = [
  {
    num: '01',
    angle: 'Low barrier, high signal',
    detail:
      'The problem takes 60 seconds to read yet separates brute-force coders from engineers who optimize both time and memory under pressure.',
  },
  {
    num: '02',
    angle: 'Easy to probe trade-offs verbally',
    detail:
      'Hiring panels can compare your 3-pointer O(1) space solution against a HashSet or binary-search alternative to evaluate systems thinking and GC/cache awareness.',
  },
  {
    num: '03',
    angle: 'Direct tie to production balancing',
    detail:
      'Trimming the heaviest queue, shard, or ledger stream to reach a safe common watermark mirrors real backend load-balancing and streaming sync problems.',
  },
  {
    num: '04',
    angle: 'Fast automated grading in OAs',
    detail:
      'With unambiguous integer output, large test cases up to 10^5 elements immediately filter out O(n²) remove(0) implementations via Time Limit Exceeded.',
  },
];

export const APPROACH_COMPARISON: ReadonlyArray<ApproachRow> = [
  {
    approach: 'Brute-force nested removals / ArrayList.remove(0)',
    timeComplexity: 'O((n₁+n₂+n₃)²)',
    spaceComplexity: 'O(n₁+n₂+n₃)',
    handlesNegatives: 'No (shifts + misses)',
    verdict: 'Times out on large OA inputs',
  },
  {
    approach: 'Reversed prefix arrays + binary search',
    timeComplexity: 'O(n₁ · (log n₂ + log n₃))',
    spaceComplexity: 'O(n₁+n₂+n₃)',
    handlesNegatives: 'No (requires sorted sums)',
    verdict: 'Good intermediate step',
  },
  {
    approach: 'Three suffix-sum HashSets (intersection)',
    timeComplexity: 'O(n₁+n₂+n₃) expected',
    spaceComplexity: 'O(n₁+n₂+n₃)',
    handlesNegatives: 'Yes (checks all suffix sums)',
    verdict: 'Best when weights can be negative',
  },
  {
    approach: 'Greedy three-pointer running sum (Optimal)',
    timeComplexity: 'O(n₁+n₂+n₃) worst-case',
    spaceComplexity: 'O(1) auxiliary',
    handlesNegatives: 'No (requires weights ≥ 0)',
    verdict: 'Recommended interview solution',
  },
];

// Transparent archive: distinguishes publicly verified benchmark dates from recurring company OA/interview patterns.
export const COMPANY_QUESTIONS_ARCHIVE: ReadonlyArray<CompanyQuestionEntry> = [
  {
    id: 'gfg-potd-2023',
    company: 'GeeksforGeeks (Public POTD)',
    round: 'Problem of the Day',
    timeframe: 'June 3, 2023',
    recordType: 'Verified Benchmark',
    problemTitle: 'Find Maximum Equal sum of Three Stacks',
    statement:
      'Given three arrays S1, S2, and S3 representing stacks (index 0 is the top) of sizes N1, N2, and N3, remove zero or more elements from the top of any stack so all three remaining sums are equal and maximized. Return 0 if no positive equal sum exists.',
    variationAsked: 'Exact canonical 3-stack positive-weight formulation; expects O(N1+N2+N3) time and O(1) auxiliary space.',
    expectedComplexity: 'O(N1 + N2 + N3) time · O(1) space',
    sourceNote: 'Publicly documented GeeksforGeeks Problem of the Day archive.',
  },
  {
    id: 'hr-stacks-track',
    company: 'HackerRank (Stacks Benchmark)',
    round: 'Data Structures Track · OA Bank',
    timeframe: 'Ongoing (2023–2026 cycles)',
    recordType: 'Verified Benchmark',
    problemTitle: 'Equal Stacks',
    statement:
      'You have three stacks of cylinders where each cylinder has the same diameter but varying height. Remove cylinders from the top of stacks until all three stacks have the same maximum possible height, or return 0 if only empty stacks match.',
    variationAsked: 'Classic 3-stack height equalization used across HackerRank-powered campus and lateral assessments.',
    expectedComplexity: 'O(n1 + n2 + n3) time · O(1) space',
    sourceNote: 'Publicly hosted at hackerrank.com/challenges/equal-stacks/problem.',
  },
  {
    id: 'amazon-pattern',
    company: 'Amazon',
    round: 'SDE-1 / OA & Technical Round',
    timeframe: 'Aug–Oct & Jan–Mar drives (2022–2026)',
    recordType: 'OA / Interview Pattern',
    problemTitle: 'Maximum Equal Height of Three Inventory Stacks',
    statement:
      'Three fulfillment stacks hold parcels of positive weights (top at index 0). You may pop parcels only from the top. Find the maximum equal total weight achievable across all three stacks, or 0 if impossible.',
    variationAsked:
      'Often paired with follow-ups: (a) generalize to K stacks via a max-heap, (b) prevent integer overflow with 64-bit sums.',
    expectedComplexity: 'O(N1 + N2 + N3) · K-stack: O(N log K)',
    sourceNote: 'Aggregated from GeeksforGeeks problem-tag & community interview reports (no single fixed leak date claimed).',
  },
  {
    id: 'microsoft-pattern',
    company: 'Microsoft',
    round: 'Technical Screen & DSA Round',
    timeframe: 'Autumn & Spring cycles (2022–2026)',
    recordType: 'OA / Interview Pattern',
    problemTitle: 'Equal Sum Across Three Stacks + Invariant Proof',
    statement:
      'Given three non-empty arrays representing top-to-bottom stacks of positive integers, compute the largest common remaining sum obtainable via top removals. Formally justify why removing from the largest sum is always safe.',
    variationAsked:
      'Heavy focus on loop invariant proof, cache-friendly primitive arrays vs Stack<Integer>, and thread-safety of pure helpers.',
    expectedComplexity: 'O(N1 + N2 + N3) time · O(1) space',
    sourceNote: 'Aggregated from GeeksforGeeks company-tag & interview preparation archives.',
  },
  {
    id: 'adobe-vmware',
    company: 'Adobe / VMware',
    round: 'Online Coding Assessment',
    timeframe: 'Campus cycles (2023–2026)',
    recordType: 'OA / Interview Pattern',
    problemTitle: 'Balance Three Token Piles (Top-Only Pops)',
    statement:
      'Three piles contain positive integer tokens ordered from top to bottom. Remove tokens strictly from the top until all three piles share the highest possible identical sum; return 0 if they must all become empty.',
    variationAsked:
      'Tests bottom-to-top input variant (starting pointers at n-1) and fast input parsing (BufferedReader / StringTokenizer).',
    expectedComplexity: 'O(N1 + N2 + N3) time · O(1) space',
    sourceNote: 'Aggregated from standard campus OA & GFG archive topic tags.',
  },
  {
    id: 'goldman-flipkart',
    company: 'Goldman Sachs / Flipkart',
    round: 'HackerRank OA & Screening',
    timeframe: 'Aug–Nov & Feb–Apr drives (2023–2026)',
    recordType: 'OA / Interview Pattern',
    problemTitle: 'Three-Stream Cumulative Sum Equalization',
    statement:
      'Given three ledger/task streams whose latest entries sit at index 0, discard prefixes until the remaining sums equalize at the maximum possible value. Discuss what changes if negative adjustments are allowed.',
    variationAsked:
      'Follow-up asks for suffix-sum HashSet intersection when negative weights break monotonicity.',
    expectedComplexity: 'O(N) time · O(1) positive / O(N) negative',
    sourceNote: 'Reflects commonly reported OA problem patterns on HackerRank-based hiring tracks.',
  },
  {
    id: 'tcs-infosys',
    company: 'TCS Digital / Infosys SP',
    round: 'Advanced Coding Round',
    timeframe: '2024–2026 placement seasons',
    recordType: 'OA / Interview Pattern',
    problemTitle: 'Equal Stack Sum (6-Line Stdin Format)',
    statement:
      'Read n1, stack1[], n2, stack2[], n3, stack3[] across 6 lines of standard input. Print the maximum equal sum achievable by removing elements only from the top of any stack, or 0 if no positive match exists.',
    variationAsked:
      'Strict stdin/stdout formatting, Sample 0 (output 5) and Sample 1 (output 0), plus single-element edge cases.',
    expectedComplexity: 'O(n1 + n2 + n3) time · O(1) extra space',
    sourceNote: 'Representative pattern for TCS Digital & Infosys Specialist Programmer coding rounds.',
  },
];

export const SIMILAR_PROBLEMS: ReadonlyArray<SimilarProblem> = [
  // GeeksforGeeks
  {
    id: 'gfg-exact',
    platform: 'GeeksforGeeks',
    title: 'Find Maximum Equal sum of Three Stacks',
    difficulty: 'Easy',
    pattern: 'Greedy · Three Pointers',
    whySimilar: 'Exact canonical problem statement featured in GFG POTD (June 3, 2023).',
    url: 'https://www.geeksforgeeks.org/problems/find-maximum-equal-sum-of-three-stacks/1',
  },
  {
    id: 'gfg-knapsack',
    platform: 'GeeksforGeeks',
    title: 'Fractional Knapsack',
    difficulty: 'Easy',
    pattern: 'Greedy · Sorting',
    whySimilar: 'Builds greedy exchange-argument intuition for maximizing a target sum.',
    url: 'https://practice.geeksforgeeks.org/problems/fractional-knapsack-1587115620/1',
  },
  // HackerRank
  {
    id: 'hr-equal',
    platform: 'HackerRank',
    title: 'Equal Stacks',
    difficulty: 'Easy',
    pattern: 'Stacks · Greedy · Prefix Sum',
    whySimilar: 'The exact cylinder-stack equalization benchmark used in HackerRank OAs.',
    url: 'https://www.hackerrank.com/challenges/equal-stacks/problem',
  },
  {
    id: 'hr-balanced',
    platform: 'HackerRank',
    title: 'Balanced Brackets',
    difficulty: 'Medium',
    pattern: 'Stack Invariant',
    whySimilar: 'Classic companion stack problem checking top-only LIFO state consistency.',
    url: 'https://www.hackerrank.com/challenges/balanced-brackets/problem',
  },
  {
    id: 'hr-rect',
    platform: 'HackerRank',
    title: 'Largest Rectangle',
    difficulty: 'Medium',
    pattern: 'Monotonic Stack · Heights',
    whySimilar: 'Moves from greedy stack sums to height-boundary tracking with stacks.',
    url: 'https://www.hackerrank.com/challenges/largest-rectangle/problem',
  },
  {
    id: 'hr-editor',
    platform: 'HackerRank',
    title: 'Simple Text Editor',
    difficulty: 'Medium',
    pattern: 'Stack State · Undo History',
    whySimilar: 'Practices pointer/state rollback operations similar to undo in Equilibrium.',
    url: 'https://www.hackerrank.com/challenges/simple-text-editor/problem',
  },
  // LeetCode
  {
    id: 'lc-1775',
    platform: 'LeetCode',
    code: 'LC 1775',
    title: 'Equal Sum Arrays With Minimum Number of Operations',
    difficulty: 'Medium',
    pattern: 'Greedy · Sum Equalization',
    whySimilar: 'Closest LeetCode cousin—always apply the largest greedy step to equalize two sums.',
    url: 'https://leetcode.com/problems/equal-sum-arrays-with-minimum-number-of-operations/',
  },
  {
    id: 'lc-1658',
    platform: 'LeetCode',
    code: 'LC 1658',
    title: 'Minimum Operations to Reduce X to Zero',
    difficulty: 'Medium',
    pattern: 'Prefix / Suffix Sum · Sliding Window',
    whySimilar: 'Models removing elements from array ends to hit an exact remaining sum target.',
    url: 'https://leetcode.com/problems/minimum-operations-to-reduce-x-to-zero/',
  },
  {
    id: 'lc-1423',
    platform: 'LeetCode',
    code: 'LC 1423',
    title: 'Maximum Points You Can Obtain from Cards',
    difficulty: 'Medium',
    pattern: 'Prefix / Suffix Window',
    whySimilar: 'Teaches dual-end removal sums (matches the Hard Mock deque follow-up).',
    url: 'https://leetcode.com/problems/maximum-points-you-can-obtain-from-cards/',
  },
  {
    id: 'lc-2270',
    platform: 'LeetCode',
    code: 'LC 2270',
    title: 'Number of Ways to Split Array',
    difficulty: 'Medium',
    pattern: 'Prefix / Suffix Balance',
    whySimilar: 'Reinforces O(n) running-sum comparisons without overflow (requires 64-bit long).',
    url: 'https://leetcode.com/problems/number-of-ways-to-split-array/',
  },
  {
    id: 'lc-1262',
    platform: 'LeetCode',
    code: 'LC 1262',
    title: 'Greatest Sum Divisible by Three',
    difficulty: 'Medium',
    pattern: 'Greedy / DP · Max Sum',
    whySimilar: 'Sharpens decision-making when dropping minimal elements to satisfy a sum condition.',
    url: 'https://leetcode.com/problems/greatest-sum-divisible-by-three/',
  },
  {
    id: 'lc-416',
    platform: 'LeetCode',
    code: 'LC 416',
    title: 'Partition Equal Subset Sum',
    difficulty: 'Medium',
    pattern: 'DP · Equal Sum Follow-Up',
    whySimilar: 'Direct follow-up when removals are allowed from ANY position instead of top-only.',
    url: 'https://leetcode.com/problems/partition-equal-subset-sum/',
  },
  {
    id: 'lc-1402',
    platform: 'LeetCode',
    code: 'LC 1402',
    title: 'Reducing Dishes',
    difficulty: 'Hard',
    pattern: 'Greedy · Suffix Accumulation',
    whySimilar: 'Iteratively keeps or drops items using a running suffix sum invariant.',
    url: 'https://leetcode.com/problems/reducing-dishes/',
  },
  {
    id: 'lc-402',
    platform: 'LeetCode',
    code: 'LC 402',
    title: 'Remove K Digits',
    difficulty: 'Medium',
    pattern: 'Greedy · Monotonic Stack',
    whySimilar: 'Combines top-of-stack popping with greedy optimality.',
    url: 'https://leetcode.com/problems/remove-k-digits/',
  },
  {
    id: 'lc-1029',
    platform: 'LeetCode',
    code: 'LC 1029',
    title: 'Two City Scheduling',
    difficulty: 'Medium',
    pattern: 'Greedy · Exchange Proof',
    whySimilar: 'Reinforces the exact exchange-argument proof style interviewers expect.',
    url: 'https://leetcode.com/problems/two-city-scheduling/',
  },
  {
    id: 'lc-84',
    platform: 'LeetCode',
    code: 'LC 84',
    title: 'Largest Rectangle in Histogram',
    difficulty: 'Hard',
    pattern: 'Monotonic Stack · Heights',
    whySimilar: 'Advanced stack mastery frequently paired after Easy/Medium stack questions.',
    url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/',
  },
];

export const PSEUDOCODE_LINES: ReadonlyArray<{
  line: number;
  text: string;
  flowNode: 'start' | 'init' | 'checkEqual' | 'checkEmpty' | 'pop1' | 'pop2' | 'pop3' | 'returnAns' | 'returnZero';
}> = [
  { line: 1, text: 'FUNCTION maxEqualSum(stack1[0..n1-1], stack2[0..n2-1], stack3[0..n3-1]):', flowNode: 'start' },
  { line: 2, text: '  sum1 ← sum(stack1);  sum2 ← sum(stack2);  sum3 ← sum(stack3)   // 64-bit long', flowNode: 'init' },
  { line: 3, text: '  i ← 0;  j ← 0;  k ← 0                                           // top pointers', flowNode: 'init' },
  { line: 4, text: '  WHILE true:', flowNode: 'checkEqual' },
  { line: 5, text: '    IF sum1 == sum2 AND sum2 == sum3:', flowNode: 'checkEqual' },
  { line: 6, text: '      RETURN sum1                                                 // max equal sum!', flowNode: 'returnAns' },
  { line: 7, text: '    IF i == n1 OR j == n2 OR k == n3:', flowNode: 'checkEmpty' },
  { line: 8, text: '      RETURN 0                                                    // stack emptied', flowNode: 'returnZero' },
  { line: 9, text: '    IF sum1 >= sum2 AND sum1 >= sum3:', flowNode: 'pop1' },
  { line: 10, text: '      sum1 ← sum1 - stack1[i];  i ← i + 1                         // pop Stack 1', flowNode: 'pop1' },
  { line: 11, text: '    ELSE IF sum2 >= sum1 AND sum2 >= sum3:', flowNode: 'pop2' },
  { line: 12, text: '      sum2 ← sum2 - stack2[j];  j ← j + 1                         // pop Stack 2', flowNode: 'pop2' },
  { line: 13, text: '    ELSE:', flowNode: 'pop3' },
  { line: 14, text: '      sum3 ← sum3 - stack3[k];  k ← k + 1                         // pop Stack 3', flowNode: 'pop3' },
  { line: 15, text: 'END FUNCTION', flowNode: 'returnAns' },
];

export const FLOWCHART_SAMPLES: ReadonlyArray<FlowchartStepSample> = [
  {
    id: 'sample0',
    label: 'Sample 0 (Output 5)',
    stacks: [
      [3, 2, 1, 1, 1],
      [4, 3, 2],
      [1, 1, 4, 1],
    ],
    expectedOutput: 5,
  },
  {
    id: 'sample1',
    label: 'Sample 1 (Output 0)',
    stacks: [
      [3, 10],
      [4, 5],
      [2, 1],
    ],
    expectedOutput: 0,
  },
];

export interface FlowchartTraceFrame {
  node: 'init' | 'checkEqual' | 'checkEmpty' | 'pop1' | 'pop2' | 'pop3' | 'returnAns' | 'returnZero';
  sums: [number, number, number];
  pointers: [number, number, number];
  note: string;
}

export function buildFlowchartTrace(stacks: [number[], number[], number[]]): FlowchartTraceFrame[] {
  const n1 = stacks[0].length;
  const n2 = stacks[1].length;
  const n3 = stacks[2].length;
  let sum1 = stacks[0].reduce((a, b) => a + b, 0);
  let sum2 = stacks[1].reduce((a, b) => a + b, 0);
  let sum3 = stacks[2].reduce((a, b) => a + b, 0);
  let i = 0;
  let j = 0;
  let k = 0;

  const frames: FlowchartTraceFrame[] = [
    {
      node: 'init',
      sums: [sum1, sum2, sum3],
      pointers: [i, j, k],
      note: `Initialize sums = (${sum1}, ${sum2}, ${sum3}) and pointers (i=0, j=0, k=0).`,
    },
  ];

  const maxSteps = n1 + n2 + n3 + 4;
  for (let step = 0; step < maxSteps; step++) {
    if (sum1 === sum2 && sum2 === sum3) {
      frames.push({
        node: 'returnAns',
        sums: [sum1, sum2, sum3],
        pointers: [i, j, k],
        note: `All three sums equal ${sum1}! Return ${sum1} immediately.`,
      });
      return frames;
    }

    frames.push({
      node: 'checkEqual',
      sums: [sum1, sum2, sum3],
      pointers: [i, j, k],
      note: `Check equality: (${sum1}, ${sum2}, ${sum3}) are not all equal → proceed to empty check.`,
    });

    if (i === n1 || j === n2 || k === n3) {
      frames.push({
        node: 'returnZero',
        sums: [sum1, sum2, sum3],
        pointers: [i, j, k],
        note: `A stack is empty (i=${i}/${n1}, j=${j}/${n2}, k=${k}/${n3}) while sums differ → return 0.`,
      });
      return frames;
    }

    frames.push({
      node: 'checkEmpty',
      sums: [sum1, sum2, sum3],
      pointers: [i, j, k],
      note: `Empty check false (all stacks non-empty) → select stack with largest sum.`,
    });

    if (sum1 >= sum2 && sum1 >= sum3) {
      const removed = stacks[0][i];
      sum1 -= removed;
      i += 1;
      frames.push({
        node: 'pop1',
        sums: [sum1, sum2, sum3],
        pointers: [i, j, k],
        note: `Stack 1 was largest → pop ${removed}, advance i to ${i}, new sums (${sum1}, ${sum2}, ${sum3}).`,
      });
    } else if (sum2 >= sum1 && sum2 >= sum3) {
      const removed = stacks[1][j];
      sum2 -= removed;
      j += 1;
      frames.push({
        node: 'pop2',
        sums: [sum1, sum2, sum3],
        pointers: [i, j, k],
        note: `Stack 2 was largest → pop ${removed}, advance j to ${j}, new sums (${sum1}, ${sum2}, ${sum3}).`,
      });
    } else {
      const removed = stacks[2][k];
      sum3 -= removed;
      k += 1;
      frames.push({
        node: 'pop3',
        sums: [sum1, sum2, sum3],
        pointers: [i, j, k],
        note: `Stack 3 was largest → pop ${removed}, advance k to ${k}, new sums (${sum1}, ${sum2}, ${sum3}).`,
      });
    }
  }

  return frames;
}
