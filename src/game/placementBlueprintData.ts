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
  hints: ReadonlyArray<string>;
  logicFlow: ReadonlyArray<string>;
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
  hints: ReadonlyArray<string>;
  logicFlow: ReadonlyArray<string>;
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
    hints: [
      'Avoid shifting elements from the front of arrays—track the current top with three read-only indices.',
      'Because every element is positive, a stack with a sum larger than the minimum cannot stay at that height.',
      'Check equality before checking whether any stack has become empty.',
    ],
    logicFlow: [
      'Precompute total sums of S1, S2, and S3 in one linear pass using 64-bit integers.',
      'Set top pointers i = 0, j = 0, k = 0.',
      'Loop: if all three sums match, immediately stop and output that sum.',
      'If any pointer equals its array length (one stack emptied while sums differ), output 0.',
      'Otherwise subtract the top element from whichever stack currently has the largest sum and advance only its pointer.',
    ],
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
    hints: [
      'Think of stack height as a suffix sum from the bottom upward—you do not need to build actual stack objects.',
      'The tallest cylinder stack is always forced to shrink until it matches or falls below the shortest.',
      'The very first moment all three heights agree is guaranteed to be the tallest valid match.',
    ],
    logicFlow: [
      'Calculate initial total height of each cylinder list.',
      'Maintain three front indices pointing to the topmost unremoved cylinder of each stack.',
      'While true: compare the three heights; if equal, return that height.',
      'If any stack has no cylinders left, return 0 since heights still disagree.',
      'Drop the top cylinder from the tallest stack by subtracting its height and moving its index forward.',
    ],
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
    hints: [
      'Solve the 3-stack case with O(1) space first, then ask yourself how you quickly find the tallest among K stacks.',
      'For K stacks, track the global minimum sum alongside a max-heap ordered by current stack sum.',
      'Guard parcel totals with 64-bit integers when n and weights can both reach 10^5.',
    ],
    logicFlow: [
      'Base 3-stack flow: sum each bay → loop checking equality, then empty guard, then pop from the heaviest bay.',
      'K-stack upgrade: store each stack as (currentSum, stackId, topIndex) inside a max-heap and track minSum.',
      'If heap.top().currentSum equals minSum, all K stacks are equal—return minSum.',
      'Pop the heaviest stack from the heap; if empty return 0, else subtract its top parcel, advance its pointer, update minSum, and push it back.',
    ],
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
    hints: [
      'State the upper-bound invariant explicitly: no future equal sum can exceed min(sum1, sum2, sum3).',
      'Use contradiction: could an optimal solution keep the top element of a stack strictly greater than the minimum?',
      'Mention CPU cache locality of primitive arrays and keeping all pointers local for lock-free thread safety.',
    ],
    logicFlow: [
      'Initialize sums and read-only indices inside the function scope (no shared mutable state).',
      'Establish invariant before loop: optimal answer ≤ current min sum and has not been popped yet.',
      'Check equality first → if matched, invariant guarantees it is the maximum possible.',
      'Check empty condition using OR; if violated, no positive match exists → return 0.',
      'Remove the top element from a maximum-sum stack—since it exceeds minSum, discarding it preserves the invariant.',
    ],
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
    hints: [
      'Verify input orientation carefully before coding: is the top at index 0 or at index n - 1?',
      'For bottom-to-top arrays, simply reverse your pointer direction instead of reversing the whole array.',
      'Use buffered I/O when total token counts exceed 10^5 to avoid input bottlenecks.',
    ],
    logicFlow: [
      'Parse arrays quickly and accumulate their initial sums in 64-bit variables.',
      'Place pointers at index 0 (top-to-bottom input) or index n - 1 (bottom-to-top input).',
      'Compare sums: return immediately when all three match.',
      'If any pointer crosses its boundary (== n or == -1) before sums match, return 0.',
      'Shrink the largest pile by subtracting its active top token and stepping its pointer inward.',
    ],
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
    hints: [
      'Ask the interviewer right away: are weights strictly positive, non-negative, or can they be negative?',
      'When negative values exist, removing an element can actually increase a stack sum—greedy breaks.',
      'Every reachable remaining state corresponds uniquely to a suffix sum from the bottom of the stream.',
    ],
    logicFlow: [
      'Case 1 (all entries ≥ 0): apply the standard O(1) space three-pointer greedy reduction.',
      'Case 2 (negatives allowed): walk each stream from bottom to top, inserting every cumulative suffix sum (plus 0) into its own HashSet.',
      'Iterate over the smallest HashSet and keep track of the maximum value present in both other sets.',
      'Return the largest common sum found (initialize to 0 if empty streams are permitted).',
    ],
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
    hints: [
      'Print only the single integer answer—no extra labels or debug text.',
      'Dry-run single-element unequal stacks like [7], [5], [2] to verify your empty-stack guard never reads out of bounds.',
      'Watch tie cases where two stacks share the largest sum; picking either preserves optimality.',
    ],
    logicFlow: [
      'Read n1 and the n1 weights of Stack 1; repeat for Stack 2 and Stack 3 (6 lines total).',
      'Compute running sums sum1, sum2, sum3 while reading each array.',
      'Start three top pointers at 0 and repeat equality check → empty check (OR) → pop largest.',
      'Output the resulting integer directly to stdout and close the input reader cleanly.',
    ],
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
    hints: [
      'Track top positions using three indices instead of mutating or reversing arrays.',
      'Any stack whose sum exceeds the current minimum must lose its top element.',
    ],
    logicFlow: [
      'Compute initial sums sum1, sum2, sum3 and set i = j = k = 0.',
      'If all three sums match, return sum1 immediately.',
      'If any pointer reaches its array length, return 0.',
      'Subtract the top element of the largest-sum stack and advance its pointer; repeat.',
    ],
  },
  {
    id: 'gfg-knapsack',
    platform: 'GeeksforGeeks',
    title: 'Fractional Knapsack',
    difficulty: 'Easy',
    pattern: 'Greedy · Sorting',
    whySimilar: 'Builds greedy exchange-argument intuition for maximizing a target sum.',
    url: 'https://practice.geeksforgeeks.org/problems/fractional-knapsack-1587115620/1',
    hints: [
      'Rank items by value gained per unit weight (value / weight), not by raw value or weight alone.',
      'Use floating-point division when sorting ratios and accumulating total value.',
    ],
    logicFlow: [
      'Pair each item’s value, weight, and ratio (value / weight).',
      'Sort items in descending order of ratio.',
      'Walk sorted items: if full weight fits in remaining capacity, take it all.',
      'Otherwise take only the fraction (remainingCapacity / weight) × value and break.',
    ],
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
    hints: [
      'Index 0 is the top cylinder—avoid calling remove(0) inside a loop.',
      'Shrink only the tallest stack at every step; equality check comes first.',
    ],
    logicFlow: [
      'Precompute total height of h1, h2, and h3.',
      'Maintain front indices i, j, k starting at 0.',
      'Return height as soon as all three match; return 0 if any stack empties first.',
      'Pop the top cylinder from the tallest stack and update its running height.',
    ],
  },
  {
    id: 'hr-balanced',
    platform: 'HackerRank',
    title: 'Balanced Brackets',
    difficulty: 'Medium',
    pattern: 'Stack Invariant',
    whySimilar: 'Classic companion stack problem checking top-only LIFO state consistency.',
    url: 'https://www.hackerrank.com/challenges/balanced-brackets/problem',
    hints: [
      'The most recently opened bracket must be the very first one closed (LIFO rule).',
      'An odd-length string can never be balanced—short-circuit early.',
    ],
    logicFlow: [
      'Scan the string character by character using a character stack.',
      'On an opening bracket (, [, or {, push it onto the stack.',
      'On a closing bracket, fail immediately if the stack is empty or its top does not match.',
      'Pop the matched opener and continue; at the end return YES only if the stack is completely empty.',
    ],
  },
  {
    id: 'hr-rect',
    platform: 'HackerRank',
    title: 'Largest Rectangle',
    difficulty: 'Medium',
    pattern: 'Monotonic Stack · Heights',
    whySimilar: 'Moves from greedy stack sums to height-boundary tracking with stacks.',
    url: 'https://www.hackerrank.com/challenges/largest-rectangle/problem',
    hints: [
      'Each building can expand left and right until it hits a strictly shorter building.',
      'Maintain a stack of indices whose heights are strictly increasing.',
    ],
    logicFlow: [
      'Traverse building heights from left to right (append a virtual height 0 sentinel at the end).',
      'While current height < height at stack top, pop the top index as the rectangle height.',
      'Width is currentIndex if stack becomes empty, else (currentIndex - newStackTop - 1).',
      'Track maximum height × width across all pops, then push currentIndex.',
    ],
  },
  {
    id: 'hr-editor',
    platform: 'HackerRank',
    title: 'Simple Text Editor',
    difficulty: 'Medium',
    pattern: 'Stack State · Undo History',
    whySimilar: 'Practices pointer/state rollback operations similar to undo in Equilibrium.',
    url: 'https://www.hackerrank.com/challenges/simple-text-editor/problem',
    hints: [
      'Store only the minimal inverse operation (or compact snapshot) needed to undo mutating commands.',
      'Print queries do not alter state, so do not push them onto the undo stack.',
    ],
    logicFlow: [
      'Maintain a mutable string buffer and an undo history stack.',
      'Append (1 W): record previous state or length delta, then append W.',
      'Delete (2 k): save the deleted suffix (or snapshot), then truncate the last k chars.',
      'Print (3 k): output char at index k - 1; Undo (4): pop the top history entry and revert.',
    ],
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
    hints: [
      'First check impossibility: each element lies in [1, 6], so compare min/max reachable sum ranges.',
      'Each element in the smaller array can gain up to (6 - x); each in the larger array can lose up to (x - 1).',
    ],
    logicFlow: [
      'Compute sums of both arrays; swap references so sumSmall ≤ sumLarge, and compute diff = sumLarge - sumSmall.',
      'Bucket all possible single-element gains (values 1 through 5) into a size-6 frequency array.',
      'Iteratively take the largest available gain g from 5 down to 1 to shrink diff in the fewest moves.',
      'Count operations used until diff ≤ 0; return -1 if all gains exhaust while diff > 0.',
    ],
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
    hints: [
      'Invert the question: removing ends summing to x is identical to keeping a middle subarray summing to (totalSum - x).',
      'Because values are positive, a variable-size sliding window finds the longest matching middle subarray in O(n).',
    ],
    logicFlow: [
      'Compute target = totalSum - x; if target < 0 return -1, if target == 0 return n.',
      'Expand a right pointer adding to windowSum.',
      'Whenever windowSum > target, advance left pointer subtracting elements until windowSum ≤ target.',
      'Track maxLen whenever windowSum == target; final answer is (n - maxLen) or -1 if never found.',
    ],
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
    hints: [
      'Picking k cards from the two ends always leaves a contiguous block of (n - k) unpicked cards.',
      'Alternatively, slide directly from taking k left cards to taking 0 left + k right cards.',
    ],
    logicFlow: [
      'Sum the first k elements as your initial left-only score.',
      'Loop i from 1 to k: subtract cardPoints[k - i] from the left side and add cardPoints[n - i] from the right side.',
      'Update bestScore = max(bestScore, currentScore) on every swap.',
      'Return bestScore after evaluating all k + 1 split combinations.',
    ],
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
    hints: [
      'You never need an extra prefix array—one running leftSum plus totalSum gives rightSum in O(1).',
      'Store sums in 64-bit long because values can reach ±10^5 across 10^5 elements.',
    ],
    logicFlow: [
      'Compute totalSum in a single pass using 64-bit integer type.',
      'Initialize leftSum = 0 and validCount = 0.',
      'Iterate index i from 0 to n - 2 (right part must stay non-empty).',
      'Add nums[i] to leftSum; if leftSum >= totalSum - leftSum, increment validCount.',
    ],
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
    hints: [
      'Every running sum has remainder 0, 1, or 2 modulo 3.',
      'Alternatively, sum everything and drop either the smallest matching element or two opposite-remainder elements.',
    ],
    logicFlow: [
      'Maintain a 3-slot DP state representing the best sum seen so far for remainders 0, 1, and 2.',
      'For each number num, snapshot the previous 3 states so updates do not interfere in the same step.',
      'Try adding num to each reachable previous sum and update slot ((prev + num) % 3) with the max.',
      'Return the final value stored in remainder-0 slot.',
    ],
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
    hints: [
      'If total sum is odd, splitting into two equal integer sums is immediately impossible.',
      'This reduces to 0/1 Knapsack: can any subset sum exactly to totalSum / 2?',
    ],
    logicFlow: [
      'Compute totalSum; if odd return false, else set target = totalSum / 2.',
      'Initialize a boolean array dp[0..target] with dp[0] = true (empty subset sums to 0).',
      'For each number x, sweep s backward from target down to x so each element is used at most once.',
      'Mark dp[s] = dp[s] OR dp[s - x]; return dp[target].',
    ],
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
    hints: [
      'Cook the highest-satisfaction dishes last so they receive the largest time multipliers.',
      'Adding a new dish on the front shifts every already-chosen dish forward by +1 time unit (adding their suffixSum).',
    ],
    logicFlow: [
      'Sort the satisfaction array in ascending order.',
      'Start from the largest dish and move backward, keeping suffixSum = 0 and total = 0.',
      'If (suffixSum + dish) > 0, including the dish strictly improves total—add it to suffixSum and add suffixSum to total.',
      'The moment (suffixSum + dish) ≤ 0, stop early and return total.',
    ],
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
    hints: [
      'Leftmost digits carry the highest place value—a smaller digit appearing later should replace a larger digit before it.',
      'Watch two edge cases: leftover k after ascending inputs, and leading zeros in the result.',
    ],
    logicFlow: [
      'Scan digits from left to right using a character stack.',
      'While k > 0, stack is non-empty, and stack.top > currentDigit: pop stack and decrement k.',
      'Push currentDigit; after the scan, pop any remaining k digits from the end (rightmost).',
      'Strip leading zeros and return "0" if the resulting string is empty.',
    ],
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
    hints: [
      'Rank people by opportunity cost: how much you save by picking City A over City B (costA - costB).',
      'Imagine sending everyone to City B first, then switching the best n refunds to City A.',
    ],
    logicFlow: [
      'Compute savings delta (costA - costB) for every candidate.',
      'Sort candidates ascending by (costA - costB).',
      'Assign the first n candidates to City A (lowest A−B delta) and the remaining n to City B.',
      'Sum their assigned travel costs and return the total.',
    ],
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
    hints: [
      'A bar stops extending right the exact moment a strictly shorter bar appears.',
      'Store indices (not heights) on a monotonic increasing stack so widths are computed in O(1).',
    ],
    logicFlow: [
      'Iterate indices 0..n (treating index n as height 0 to flush remaining bars).',
      'While stack is non-empty and currentHeight < heights[stack.top], pop top as the limiting bar height.',
      'Left boundary is the new stack top (or -1 if empty), so width = currentIndex - leftBoundary - 1.',
      'Update maxArea with height × width and push currentIndex.',
    ],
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
