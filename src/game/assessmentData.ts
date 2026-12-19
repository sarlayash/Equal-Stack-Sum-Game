export type McqCategory =
  | 'Core Rules'
  | 'Dry Run'
  | 'Greedy Proof'
  | 'Complexity'
  | 'Java Code'
  | 'Edge Cases'
  | 'System Design';

export type McqDifficulty = 'Foundation' | 'Intermediate' | 'Advanced';

export interface McqQuestion {
  id: number;
  category: McqCategory;
  difficulty: McqDifficulty;
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface BadgeTier {
  id: 'grandmaster' | 'strategist' | 'architect' | 'explorer';
  title: string;
  subtitle: string;
  minPercent: number;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  certificateEligible: boolean;
}

export interface BonusBadge {
  id: string;
  title: string;
  description: string;
  accentHex: string;
}

export interface AssessmentRecord {
  id: string;
  learnerName: string;
  learnerOrg?: string;
  score: number;
  total: number;
  percent: number;
  durationSec: number;
  issuedAtIso: string;
  badgeTierId: BadgeTier['id'];
  bonusBadgeIds: string[];
  categoryScores: Record<McqCategory, { correct: number; total: number }>;
  isDemo?: boolean;
}

export const PASS_PERCENT = 60;

export const BADGE_TIERS: BadgeTier[] = [
  {
    id: 'grandmaster',
    title: 'Equilibrium Grandmaster',
    subtitle: 'Elite mastery of greedy invariants, traces, and production Java analysis.',
    minPercent: 92,
    primaryHex: '#047857',
    secondaryHex: '#065F46',
    accentHex: '#F59E0B',
    certificateEligible: true,
  },
  {
    id: 'strategist',
    title: 'Greedy Strategist',
    subtitle: 'Strong command of optimal stack balancing and complexity tradeoffs.',
    minPercent: 80,
    primaryHex: '#1D4ED8',
    secondaryHex: '#1E3A8A',
    accentHex: '#60A5FA',
    certificateEligible: true,
  },
  {
    id: 'architect',
    title: 'Stack Architect',
    subtitle: 'Solid verified proficiency in the Equal Stack Sum algorithm.',
    minPercent: 60,
    primaryHex: '#0F766E',
    secondaryHex: '#115E59',
    accentHex: '#2DD4BF',
    certificateEligible: true,
  },
  {
    id: 'explorer',
    title: 'Algorithm Explorer',
    subtitle: 'Assessment completed. Review explanations and score 60%+ to unlock your certificate.',
    minPercent: 0,
    primaryHex: '#475569',
    secondaryHex: '#334155',
    accentHex: '#94A3B8',
    certificateEligible: false,
  },
];

export function getBadgeTier(percent: number): BadgeTier {
  for (const tier of BADGE_TIERS) {
    if (percent >= tier.minPercent) return tier;
  }
  return BADGE_TIERS[BADGE_TIERS.length - 1];
}

export const BONUS_BADGES: BonusBadge[] = [
  {
    id: 'dry-run-ace',
    title: 'Trace Specialist',
    description: '100% accuracy on Dry Run trace questions.',
    accentHex: '#1D4ED8',
  },
  {
    id: 'java-precision',
    title: 'Java Precision',
    description: '100% accuracy on Java implementation & overflow questions.',
    accentHex: '#B45309',
  },
  {
    id: 'speed-solver',
    title: 'Rapid Analyst',
    description: 'Scored 80%+ while completing all 25 MCQs in under 10 minutes.',
    accentHex: '#0F766E',
  },
  {
    id: 'perfect-score',
    title: 'Flawless 25/25',
    description: 'Answered every single assessment question correctly.',
    accentHex: '#047857',
  },
];

export function computeBonusBadges(
  score: number,
  total: number,
  durationSec: number,
  categoryScores: Record<McqCategory, { correct: number; total: number }>
): string[] {
  const earned: string[] = [];
  if (categoryScores['Dry Run'].total > 0 && categoryScores['Dry Run'].correct === categoryScores['Dry Run'].total) {
    earned.push('dry-run-ace');
  }
  if (categoryScores['Java Code'].total > 0 && categoryScores['Java Code'].correct === categoryScores['Java Code'].total) {
    earned.push('java-precision');
  }
  if ((score / total) * 100 >= 80 && durationSec <= 600) {
    earned.push('speed-solver');
  }
  if (score === total) {
    earned.push('perfect-score');
  }
  return earned;
}

export function generateCredentialId(name: string, score: number, issuedAtIso: string): string {
  const input = `${name.trim().toUpperCase()}|${score}|${issuedAtIso}|KAPIL`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 6);
  const year = new Date(issuedAtIso).getFullYear();
  return `EQ-${year}-${hex}`;
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString(undefined, {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export const FOUNDER_NAME = 'Kapil';
export const FOUNDER_TITLE = 'Founder & Program Director · Powered By Kapil';

export const FOUNDER_NOTE_LANDING =
  'Great engineers do not memorize solutions—they build intuition for invariants, complexity, and edge cases. I designed Equilibrium to turn the classic Equal Stack Sum greedy problem into a rigorous, hands-on engineering studio backed by real Java traces, industry-standard evaluation, and transparent credentials.';

export const FOUNDER_NOTE_CERTIFICATE =
  '“Mastery of algorithmic invariants reflects disciplined problem-solving. Congratulations on proving your skill with clarity and rigor.” — Kapil';

export interface CategoryStrength {
  category: McqCategory;
  correct: number;
  total: number;
  percent: number;
  insight: string;
}

const CATEGORY_INSIGHTS: Record<McqCategory, string> = {
  'Core Rules': 'clear grasp of stack-top constraints and invariant boundaries',
  'Dry Run': 'accurate step-by-step state tracing across multi-stack transitions',
  'Greedy Proof': 'strong mathematical reasoning behind monotonic optimality',
  Complexity: 'solid command of O(n1+n2+n3) runtime and O(1) auxiliary space tradeoffs',
  'Java Code': 'production-aware Java implementation including overflow-safe `long` handling',
  'Edge Cases': 'defensive validation of empty-stack termination and boundary limits',
  'System Design': 'sound architectural thinking for scaling to K-stacks and high-throughput backends',
};

export function extractKeyStrengths(
  categoryScores: Record<McqCategory, { correct: number; total: number }>,
  maxCount = 4
): { strengths: CategoryStrength[]; growthAreas: CategoryStrength[] } {
  const ranked: CategoryStrength[] = (Object.entries(categoryScores) as Array<
    [McqCategory, { correct: number; total: number }]
  >)
    .filter(([, stat]) => stat.total > 0)
    .map(([category, stat]) => ({
      category,
      correct: stat.correct,
      total: stat.total,
      percent: Math.round((stat.correct / stat.total) * 100),
      insight: CATEGORY_INSIGHTS[category],
    }))
    .sort((a, b) => b.percent - a.percent || b.correct - a.correct);

  const strengths = ranked.filter((r) => r.percent >= 60).slice(0, maxCount);
  if (strengths.length === 0 && ranked.length > 0) {
    strengths.push(ranked[0]);
  }
  const growthAreas = ranked
    .filter((r) => r.percent < 75 && !strengths.slice(0, 2).some((s) => s.category === r.category))
    .slice(-2)
    .reverse();

  return { strengths, growthAreas };
}

export const ASSESSMENT_QUESTIONS: McqQuestion[] = [
  // --- Core Rules (3) ---
  {
    id: 1,
    category: 'Core Rules',
    difficulty: 'Foundation',
    prompt:
      'In the Equal Stack Sum problem, which element of an input array represents the top of its stack?',
    options: [
      'The first element (index 0)',
      'The last element (index n - 1)',
      'The maximum element in the array',
      'The median element in the array',
    ],
    correctIndex: 0,
    explanation:
      'The specification explicitly states the stacks are represented as arrays where the first element (index 0) is the top of the stack, which is why pointers i, j, k start at 0.',
  },
  {
    id: 2,
    category: 'Core Rules',
    difficulty: 'Foundation',
    prompt: 'Which operation is strictly allowed when trying to equalize the three stack sums?',
    options: [
      'Reordering boxes inside a stack to match sums faster',
      'Moving a removed top box from one stack onto another stack',
      'Removing zero or more boxes from the top of any stack',
      'Removing a box from the bottom of the tallest stack',
    ],
    correctIndex: 2,
    explanation:
      'You may only remove zero or more boxes from the top of each stack (including all boxes). Rearranging or reinserting elements is forbidden.',
  },
  {
    id: 3,
    category: 'Core Rules',
    difficulty: 'Foundation',
    prompt:
      'If no positive common sum exists across all three stacks, what must the algorithm output?',
    options: ['-1', '0', 'The smallest initial stack sum', 'The last popped box weight'],
    correctIndex: 1,
    explanation:
      'Because removing all elements from every stack is allowed, an empty set of boxes always yields an equal sum of 0 across all three stacks.',
  },

  // --- Dry Run (5) ---
  {
    id: 4,
    category: 'Dry Run',
    difficulty: 'Foundation',
    prompt:
      'For Sample Input 0: stack1 = [3, 2, 1, 1, 1], stack2 = [4, 3, 2], stack3 = [1, 1, 4, 1]. Which stack is popped FIRST by the greedy algorithm?',
    options: [
      'Stack 1 (initial sum = 8)',
      'Stack 2 (initial sum = 9)',
      'Stack 3 (initial sum = 7)',
      'Any stack with the fewest elements',
    ],
    correctIndex: 1,
    explanation:
      'Initial sums are sum1 = 8, sum2 = 9, and sum3 = 7. Since sum2 (9) is the largest, the greedy rule pops 4 from Stack 2 first.',
  },
  {
    id: 5,
    category: 'Dry Run',
    difficulty: 'Foundation',
    prompt:
      'For Sample Input 0, how many total boxes are removed before all three stacks reach the maximum equal sum of 5?',
    options: ['3 boxes', '4 boxes', '5 boxes', '6 boxes'],
    correctIndex: 1,
    explanation:
      'Pop 4 from Stack 2 (sums 8,5,7), pop 3 from Stack 1 (5,5,7), pop 1 from Stack 3 (5,5,6), pop 1 from Stack 3 (5,5,5). Total = 4 boxes removed.',
  },
  {
    id: 6,
    category: 'Dry Run',
    difficulty: 'Foundation',
    prompt:
      'For Sample Input 1: stack1 = [3, 10], stack2 = [4, 5], stack3 = [2, 1]. Why does the algorithm terminate returning 0?',
    options: [
      'Stack 3 runs out of boxes after two pops',
      'Stack 1 drops from 13 to 10 and then to 0, hitting i == n1',
      'Stack 2 drops to 0 before Stack 1 changes',
      'All three stacks tie at 1 first, then drop to 0',
    ],
    correctIndex: 1,
    explanation:
      'Initial sums are (13, 9, 3). Stack 1 pops 3 → (10, 9, 3), then pops 10 → (0, 9, 3). Since i == n1 while sums are unequal, the algorithm prints 0 and breaks.',
  },
  {
    id: 7,
    category: 'Dry Run',
    difficulty: 'Intermediate',
    prompt:
      'What is the output for stack1 = [4, 2, 3, 3], stack2 = [6, 1, 2, 3], stack3 = [2, 3, 3]?',
    options: ['8', '6', '5', '0'],
    correctIndex: 1,
    explanation:
      'Initial sums are (12, 12, 8). Pop 4 from Stack 1 → (8,12,8); pop 6 from Stack 2 → (8,6,8); pop 2 from Stack 1 → (6,6,8); pop 2 from Stack 3 → (6,6,6). Output = 6.',
  },
  {
    id: 8,
    category: 'Dry Run',
    difficulty: 'Intermediate',
    prompt:
      'What is the maximum equal sum for stack1 = [1, 1, 1], stack2 = [2, 1], stack3 = [3]?',
    options: ['1', '2', '3', '0'],
    correctIndex: 2,
    explanation:
      'All three stacks already sum to 3 initially (1+1+1 = 2+1 = 3). The very first equality check succeeds with 0 removals and returns 3.',
  },

  // --- Greedy Proof (4) ---
  {
    id: 9,
    category: 'Greedy Proof',
    difficulty: 'Intermediate',
    prompt:
      'Why is removing the top box from the stack with the largest current sum mathematically guaranteed to be safe?',
    options: [
      'Because stack elements are sorted in descending order',
      'Because positive weights mean sums only decrease, so the largest stack cannot stay above the minimum sum',
      'Because the largest stack always contains the smallest top element',
      'Because removing from the tallest count minimizes array shifts',
    ],
    correctIndex: 1,
    explanation:
      'Every box weight is positive (arr[i] ≥ 1). No valid equal sum can exceed min(sum1, sum2, sum3), so any stack strictly larger than the minimum MUST lose its top box in every valid solution.',
  },
  {
    id: 10,
    category: 'Greedy Proof',
    difficulty: 'Intermediate',
    prompt:
      'When two stacks are tied for the largest sum (sum1 == sum2 > sum3), does it matter which tied stack you pop first?',
    options: [
      'Yes, you must always pop the stack with more elements remaining',
      'Yes, you must always pop the stack with the smaller top element',
      'No, both tied stacks must decrease to match a sum ≤ sum3',
      'Yes, popping the wrong tied stack always causes output 0',
    ],
    correctIndex: 2,
    explanation:
      'Since both tied stacks exceed sum3, neither can remain at its current sum in any valid equal-sum solution. Both will be popped eventually, so breaking ties arbitrarily preserves optimality.',
  },
  {
    id: 11,
    category: 'Greedy Proof',
    difficulty: 'Advanced',
    prompt:
      'What could go wrong if you instead popped a box from a stack that does NOT have the largest sum?',
    options: [
      'The loop becomes infinite',
      'You may permanently drop below the true maximum equal sum',
      'Pointer indices become negative',
      'The space complexity jumps to O(n²)',
    ],
    correctIndex: 1,
    explanation:
      'Popping from a smaller stack can discard the very element needed to form the highest common sum across all three stacks, yielding a suboptimal answer (or even 0).',
  },
  {
    id: 12,
    category: 'Greedy Proof',
    difficulty: 'Advanced',
    prompt:
      'Would the exact same greedy algorithm remain correct if boxes were allowed to have NEGATIVE weights?',
    options: [
      'Yes, because largest-sum popping always works for any integers',
      'Yes, if you use BigInteger instead of long',
      'No, because removing a negative box increases the stack sum, breaking monotonicity',
      'No, unless you sort the stacks first',
    ],
    correctIndex: 2,
    explanation:
      'The greedy invariant relies on monotonic decrease: popping a positive box strictly reduces the sum. Negative weights let sums increase when popped, invalidating the proof.',
  },

  // --- Complexity (3) ---
  {
    id: 13,
    category: 'Complexity',
    difficulty: 'Foundation',
    prompt:
      'What is the worst-case time complexity of the three-pointer greedy Equal Stack Sum algorithm?',
    options: [
      'O(n1 × n2 × n3)',
      'O((n1 + n2 + n3) log(n1 + n2 + n3))',
      'O(n1 + n2 + n3)',
      'O(max(n1, n2, n3)²)',
    ],
    correctIndex: 2,
    explanation:
      'Reading inputs takes O(n1 + n2 + n3). In the while loop, each iteration increments exactly one of i, j, or k, so at most n1 + n2 + n3 iterations occur.',
  },
  {
    id: 14,
    category: 'Complexity',
    difficulty: 'Intermediate',
    prompt:
      'Excluding the three input arrays themselves, what is the auxiliary space complexity of the Java Solution?',
    options: ['O(1)', 'O(log n)', 'O(n1 + n2 + n3)', 'O(n1 × n2)'],
    correctIndex: 0,
    explanation:
      'The greedy loop maintains only three integer pointers (i, j, k) and three long running sums (sum1, sum2, sum3), which uses constant O(1) auxiliary space.',
  },
  {
    id: 15,
    category: 'Complexity',
    difficulty: 'Intermediate',
    prompt:
      'How does the greedy approach compare to checking every suffix-sum triple (i, j, k) via nested loops?',
    options: [
      'Greedy is slower because it recomputes sums on each iteration',
      'Greedy avoids the cubic O(n1 × n2 × n3) search by advancing one pointer at a time in O(n1 + n2 + n3)',
      'Both have identical O(n²) complexity',
      'Nested loops always use less memory and less time',
    ],
    correctIndex: 1,
    explanation:
      'With n ≤ 10⁴, cubic search requires up to 10¹² operations (guaranteed Time Limit Exceeded), whereas the greedy linear scan runs at most 3 × 10⁴ steps.',
  },

  // --- Java Code (4) ---
  {
    id: 16,
    category: 'Java Code',
    difficulty: 'Foundation',
    prompt:
      'Why does Solution.java declare sum1, sum2, and sum3 as `long` instead of `int`?',
    options: [
      'Java arrays only accept long indices',
      'To follow industry defensive practice against potential integer overflow when summing large values',
      'Because Scanner.nextInt() returns a long',
      'To allow decimal box weights',
    ],
    correctIndex: 1,
    explanation:
      'Although 10⁴ × 10⁵ = 10⁹ fits inside signed 32-bit int (~2.14 × 10⁹), using 64-bit `long` safely prevents overflow if constraints grow slightly or multiple stacks are combined.',
  },
  {
    id: 17,
    category: 'Java Code',
    difficulty: 'Foundation',
    prompt:
      'What does the expression `sum1 -= stack1[i++];` accomplish in Java?',
    options: [
      'Increments i first, then subtracts stack1[i] from sum1',
      'Subtracts the current top box stack1[i] from sum1, then advances pointer i by 1',
      'Subtracts i from sum1 and stores it in stack1',
      'Removes the element from memory and shrinks the array length',
    ],
    correctIndex: 1,
    explanation:
      'Post-increment (`i++`) evaluates to the current index before incrementing, so stack1[i] is subtracted from sum1 and then i moves to the next box below.',
  },
  {
    id: 18,
    category: 'Java Code',
    difficulty: 'Intermediate',
    prompt:
      'Why is `BufferedInputStream` wrapped inside `new Scanner(new BufferedInputStream(System.in))`?',
    options: [
      'To sort the input automatically',
      'To reduce low-level I/O read overhead when reading up to 30,000 integers',
      'To prevent NullPointerException on empty lines',
      'To convert integers into stacks natively',
    ],
    correctIndex: 1,
    explanation:
      'Buffering System.in reads larger byte chunks at once instead of issuing frequent unbuffered reads, improving input throughput for competitive and production CLI workloads.',
  },
  {
    id: 19,
    category: 'Java Code',
    difficulty: 'Intermediate',
    prompt:
      'Inside the while loop, why must the equality check `if (sum1 == sum2 && sum2 == sum3)` run BEFORE the empty-stack check `if (i == n1 || j == n2 || k == n3)`?',
    options: [
      'Because checking emptiness first would cause an ArrayIndexOutOfBoundsException',
      'Both checks give the exact same result when all three equal 0, and checking equality first immediately returns sum1 whether positive or 0',
      'Java forbids checking `==` against n1 before comparing longs',
      'Because sum1 could be negative when i == n1',
    ],
    correctIndex: 1,
    explanation:
      'If all three stacks reach 0 simultaneously, `sum1 == sum2 && sum2 == sum3` prints 0 cleanly on the first branch; if only one reaches 0 while others remain positive, the second branch exits returning 0.',
  },

  // --- Edge Cases (3) ---
  {
    id: 20,
    category: 'Edge Cases',
    difficulty: 'Intermediate',
    prompt:
      'Suppose all three stacks have length 1: stack1 = [7], stack2 = [3], stack3 = [7]. What is the output?',
    options: ['7', '3', '1', '0'],
    correctIndex: 3,
    explanation:
      'Sums are (7, 3, 7). Pop 7 from Stack 1 → (0, 3, 7). Now i == n1 (1 == 1) while sums are unequal, so no positive equal sum exists and output is 0.',
  },
  {
    id: 21,
    category: 'Edge Cases',
    difficulty: 'Intermediate',
    prompt:
      'If the constraints allowed n = 10⁴ boxes all weighing 10⁵ in each stack, what is the maximum possible single-stack sum?',
    options: ['10⁶', '10⁸', '10⁹', '10¹²'],
    correctIndex: 2,
    explanation:
      '10⁴ × 10⁵ = 10⁹ (one billion). That fits in Java `int`, and using `long` (max ~9.22 × 10¹⁸) gives nine orders of magnitude of safety headroom.',
  },
  {
    id: 22,
    category: 'Edge Cases',
    difficulty: 'Advanced',
    prompt:
      'In the greedy loop, why is there NO risk of `ArrayIndexOutOfBoundsException` when accessing `stack1[i++]`, `stack2[j++]`, or `stack3[k++]`?',
    options: [
      'Java automatically wraps array indices back to 0',
      'The guard `if (i == n1 || j == n2 || k == n3)` breaks the loop before any pop executes if any stack is exhausted',
      'Because stack1 is always guaranteed longer than n1',
      'Scanner validates the pointer bounds inside the loop',
    ],
    correctIndex: 1,
    explanation:
      'The empty guard ensures strictly `i < n1`, `j < n2`, and `k < n3` before reaching the `if / else if / else` pop statements.',
  },

  // --- System Design (3) ---
  {
    id: 23,
    category: 'System Design',
    difficulty: 'Advanced',
    prompt:
      'If you had to generalize this algorithm to K stacks instead of 3 (with total N boxes across all K stacks), which data structure keeps per-pop selection fastest?',
    options: [
      'A max-heap (PriorityQueue) keyed by each stack’s current sum',
      'A recursive depth-first search without memoization',
      'Re-sorting all elements inside every stack on each step',
      'A doubly linked list of all box pairs',
    ],
    correctIndex: 0,
    explanation:
      'Tracking K stacks in a max-heap lets you pick the largest-sum stack in O(log K) per pop, achieving O(N log K) total while tracking `minSum` to detect equality in O(1).',
  },
  {
    id: 24,
    category: 'System Design',
    difficulty: 'Advanced',
    prompt:
      'Which alternative linear-time approach also solves Equal Stack Sum accurately without popping interactively?',
    options: [
      'Compute suffix-sum HashSets for each stack (from bottom to top) and return the largest common value (or 0)',
      'Run binary search on the individual box weights',
      'Compute the average weight of each stack and multiply by n1',
      'Merge all three arrays and take the mode',
    ],
    correctIndex: 0,
    explanation:
      'Each valid remaining stack sum is a suffix sum. Intersecting the three suffix-sum sets finds the exact max common sum in O(n1+n2+n3) time, though it costs O(n1+n2+n3) extra hash-set space.',
  },
  {
    id: 25,
    category: 'System Design',
    difficulty: 'Advanced',
    prompt:
      'In a real production backend processing 10⁵ requests/sec with this logic, which improvement gives the cleanest balance of safety and performance?',
    options: [
      'Replace Scanner with a fast streaming parser or typed integer array input, keep O(1) extra space, and add unit tests for Sample 0, Sample 1, all-equal, and overflow bounds',
      'Convert all arrays to Strings and parse them inside the while loop',
      'Remove the empty-stack check to save one branch instruction',
      'Run the loop recursively so the JVM stack tracks pointers',
    ],
    correctIndex: 0,
    explanation:
      'Avoiding regex overhead from Scanner, avoiding recursion depth limits (StackOverflowError on n = 10⁴+), keeping O(1) auxiliary space, and covering core boundary tests meet industry standards.',
  },
];

export function buildDemoRecords(learnerName?: string, learnerOrg?: string): AssessmentRecord[] {
  const name = learnerName?.trim() || 'Demo Learner';
  const org = learnerOrg?.trim() || 'Sample Preview · Industry Track';
  const issuedAtIso = new Date().toISOString();

  return [
    {
      id: 'DEMO-GM-2026',
      learnerName: name,
      learnerOrg: org,
      score: 25,
      total: 25,
      percent: 100,
      durationSec: 465,
      issuedAtIso,
      badgeTierId: 'grandmaster',
      bonusBadgeIds: ['dry-run-ace', 'java-precision', 'speed-solver', 'perfect-score'],
      categoryScores: {
        'Core Rules': { correct: 3, total: 3 },
        'Dry Run': { correct: 5, total: 5 },
        'Greedy Proof': { correct: 4, total: 4 },
        Complexity: { correct: 3, total: 3 },
        'Java Code': { correct: 4, total: 4 },
        'Edge Cases': { correct: 3, total: 3 },
        'System Design': { correct: 3, total: 3 },
      },
      isDemo: true,
    },
    {
      id: 'DEMO-ST-2026',
      learnerName: name,
      learnerOrg: org,
      score: 21,
      total: 25,
      percent: 84,
      durationSec: 540,
      issuedAtIso,
      badgeTierId: 'strategist',
      bonusBadgeIds: ['dry-run-ace', 'speed-solver'],
      categoryScores: {
        'Core Rules': { correct: 3, total: 3 },
        'Dry Run': { correct: 5, total: 5 },
        'Greedy Proof': { correct: 3, total: 4 },
        Complexity: { correct: 3, total: 3 },
        'Java Code': { correct: 3, total: 4 },
        'Edge Cases': { correct: 2, total: 3 },
        'System Design': { correct: 2, total: 3 },
      },
      isDemo: true,
    },
    {
      id: 'DEMO-AR-2026',
      learnerName: name,
      learnerOrg: org,
      score: 17,
      total: 25,
      percent: 68,
      durationSec: 690,
      issuedAtIso,
      badgeTierId: 'architect',
      bonusBadgeIds: ['java-precision'],
      categoryScores: {
        'Core Rules': { correct: 3, total: 3 },
        'Dry Run': { correct: 3, total: 5 },
        'Greedy Proof': { correct: 2, total: 4 },
        Complexity: { correct: 2, total: 3 },
        'Java Code': { correct: 4, total: 4 },
        'Edge Cases': { correct: 2, total: 3 },
        'System Design': { correct: 1, total: 3 },
      },
      isDemo: true,
    },
    {
      id: 'DEMO-EX-2026',
      learnerName: name,
      learnerOrg: org,
      score: 12,
      total: 25,
      percent: 48,
      durationSec: 780,
      issuedAtIso,
      badgeTierId: 'explorer',
      bonusBadgeIds: [],
      categoryScores: {
        'Core Rules': { correct: 3, total: 3 },
        'Dry Run': { correct: 3, total: 5 },
        'Greedy Proof': { correct: 1, total: 4 },
        Complexity: { correct: 2, total: 3 },
        'Java Code': { correct: 2, total: 4 },
        'Edge Cases': { correct: 1, total: 3 },
        'System Design': { correct: 0, total: 3 },
      },
      isDemo: true,
    },
  ];
}
