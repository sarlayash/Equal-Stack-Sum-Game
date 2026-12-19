export type MockDifficulty = 'easy' | 'medium' | 'hard';

export interface MockQuestion {
  id: string;
  difficulty: MockDifficulty;
  topic: string;
  companyStyle: string;
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface MockExamMeta {
  id: MockDifficulty;
  title: string;
  subtitle: string;
  durationSec: number;
  passPercent: number;
  accentClass: string;
  borderClass: string;
  badgeText: string;
  targetCompanies: string;
  questions: MockQuestion[];
}

export interface MockAttemptRecord {
  id: string;
  examId: MockDifficulty;
  score: number;
  total: number;
  percent: number;
  durationSec: number;
  passed: boolean;
  completedAtIso: string;
}

// =============================================================================
// MOCK EXAM 1 — EASY (15 Unique Placement Screening Questions)
// Zero overlap with 25-MCQ Certification Exam or Medium/Hard Mocks
// =============================================================================
const EASY_QUESTIONS: MockQuestion[] = [
  {
    id: 'E1',
    difficulty: 'easy',
    topic: 'Array & Stack Basics',
    companyStyle: 'TCS Digital',
    prompt:
      'In Java, if `int[] s = {5, 2, 4};` represents a stack where index 0 is the top, which expression reads the second box from the top?',
    options: ['s[0]', 's[1]', 's[2]', 's[s.length - 1]'],
    correctIndex: 1,
    explanation:
      'Because arrays are 0-indexed and the top is at index 0 (`5`), the box immediately beneath the top sits at index 1 (`2`).',
  },
  {
    id: 'E2',
    difficulty: 'easy',
    topic: 'Algorithm Paradigms',
    companyStyle: 'Infosys SP',
    prompt:
      'Which algorithmic paradigm directly powers the optimal O(n1 + n2 + n3) solution to the Equal Stack Sum problem?',
    options: ['Divide and Conquer', 'Backtracking', 'Greedy Algorithm', 'Floyd-Warshall'],
    correctIndex: 2,
    explanation:
      'At every step, making the locally forced choice—popping the top box from the stack with the largest current sum—achieves the global optimum without revisiting past states.',
  },
  {
    id: 'E3',
    difficulty: 'easy',
    topic: 'Input / Output Parsing',
    companyStyle: 'Wipro NLTH',
    prompt:
      'How many lines are specified in the standard input format for a single Equal Stack Sum test case?',
    options: ['3 lines', '4 lines', '6 lines', '9 lines'],
    correctIndex: 2,
    explanation:
      'Each stack occupies two lines (its integer count `n` followed by `n` space-separated weights), giving 3 × 2 = 6 lines total.',
  },
  {
    id: 'E4',
    difficulty: 'easy',
    topic: 'Dry Run Placement',
    companyStyle: 'Accenture',
    prompt:
      'Given stacks A = [6, 2, 2], B = [3, 4], C = [5, 2], what is the maximum equal sum achievable?',
    options: ['4', '2', '5', '0'],
    correctIndex: 3,
    explanation:
      'Initial sums: (10, 7, 7). Pop 6 from A → (4, 7, 7); pop 3 from B → (4, 4, 7); pop 5 from C → (4, 4, 2); pop 2 from A → (2, 4, 2); pop 4 from B → (2, 0, 2). Now Stack 2 is empty (`j == n2`) while sums differ, so output is 0.',
  },
  {
    id: 'E5',
    difficulty: 'easy',
    topic: 'Dry Run Placement',
    companyStyle: 'Capgemini',
    prompt:
      'Given stacks A = [2, 3, 1], B = [5, 1], C = [4, 1], what is the initial sum triple (sumA, sumB, sumC)?',
    options: ['(6, 6, 5)', '(5, 6, 5)', '(6, 5, 5)', '(6, 6, 6)'],
    correctIndex: 0,
    explanation:
      'sumA = 2 + 3 + 1 = 6, sumB = 5 + 1 = 6, and sumC = 4 + 1 = 5. Initial sums are (6, 6, 5).',
  },
  {
    id: 'E6',
    difficulty: 'easy',
    topic: 'Loop Termination',
    companyStyle: 'Cognizant',
    prompt:
      'When two stacks have sums (10, 10) and the third stack has sum 10, how many additional loop iterations are needed to output 10?',
    options: ['Zero pops; immediately print 10 and break', '1 pop from Stack 1', '3 pops total', 'Infinite loop'],
    correctIndex: 0,
    explanation:
      'The equality check executes at the very top of the `while (true)` loop, immediately printing 10 and exiting before any removal occurs.',
  },
  {
    id: 'E7',
    difficulty: 'easy',
    topic: 'Java Fundamentals',
    companyStyle: 'HCLTech',
    prompt:
      'What does `sc.close();` at the end of `main()` do in Java?',
    options: [
      'Resets all stack arrays to zero',
      'Closes the Scanner and its underlying input stream to release I/O resources',
      'Flushes System.out buffers and prints 0',
      'Sorts the stacks before exiting',
    ],
    correctIndex: 1,
    explanation:
      'Closing `Scanner` frees the attached stream handle cleanly, following good Java resource hygiene.',
  },
  {
    id: 'E8',
    difficulty: 'easy',
    topic: 'Pointer Mechanics',
    companyStyle: 'Tech Mahindra',
    prompt:
      'Suppose `stack2 = [7, 4, 2]` (n2 = 3) and pointer `j` currently equals `1`. Which box is currently considered the top of Stack 2?',
    options: ['7', '4', '2', 'Stack 2 is empty'],
    correctIndex: 1,
    explanation:
      'Pointer `j = 1` means `stack2[0]` (`7`) has already been logically popped, so `stack2[1]` (`4`) is now the active top box.',
  },
  {
    id: 'E9',
    difficulty: 'easy',
    topic: 'Asymptotic Basics',
    companyStyle: 'Infosys',
    prompt:
      'If each of the three stacks has exactly `N` boxes, what is the Big-O time complexity of computing the three initial sums?',
    options: ['O(1)', 'O(log N)', 'O(N)', 'O(N³)'],
    correctIndex: 2,
    explanation:
      'Summing three arrays of length `N` performs 3N additions, which simplifies to O(N) linear time.',
  },
  {
    id: 'E10',
    difficulty: 'easy',
    topic: 'Constraint Reading',
    companyStyle: 'LTIMindtree',
    prompt:
      'Given the constraint `1 ≤ arr[i] ≤ 10^5`, can an input box ever have weight `0`?',
    options: [
      'Yes, zero represents an empty marker box',
      'No, every valid box weight is strictly positive (at least 1)',
      'Yes, but only in Stack 3',
      'Only when n1 equals 1',
    ],
    correctIndex: 1,
    explanation:
      'Because `arr[i] ≥ 1`, every popped box strictly decreases its stack sum—a key property ensuring loop progress.',
  },
  {
    id: 'E11',
    difficulty: 'easy',
    topic: 'Data Structure Choice',
    companyStyle: 'Zoho',
    prompt:
      'Why does the optimal solution use an index pointer (`i++`) instead of actually deleting index 0 via `ArrayList.remove(0)`?',
    options: [
      '`ArrayList.remove(0)` shifts every remaining element in O(n), turning the loop into O(n²)',
      '`ArrayList` cannot store positive integers',
      'Pointers automatically double the box weights',
      '`remove(0)` deletes from the bottom of the list',
    ],
    correctIndex: 0,
    explanation:
      'Removing from the front of a dynamic array shifts all remaining elements left each time (O(n) per pop). Advancing pointer `i` performs a logical pop in O(1).',
  },
  {
    id: 'E12',
    difficulty: 'easy',
    topic: 'Dry Run Placement',
    companyStyle: 'Deloitte',
    prompt:
      'For A = [4, 2], B = [2, 2], C = [1, 1, 2], what is the maximum equal sum?',
    options: ['6', '4', '2', '0'],
    correctIndex: 2,
    explanation:
      'Initial sums: A = 6, B = 4, C = 4. Pop 4 from A → sums become (2, 4, 4). Pop 2 from B → (2, 2, 4). Pop 1 from C → (2, 2, 3). Pop 1 from C → (2, 2, 2). Output = 2!',
  },
  {
    id: 'E13',
    difficulty: 'easy',
    topic: 'Java Conditionals',
    companyStyle: 'Oracle',
    prompt:
      'In Java, `if (sum1 == sum2 && sum2 == sum3)` checks equality of all three sums. What happens if someone writes `if (sum1 == sum2 == sum3)` instead?',
    options: [
      'It compiles and works identically',
      'Compile-time error because `(sum1 == sum2)` evaluates to a boolean, which cannot be compared with a long',
      'It silently returns false for all inputs',
      'It checks only sum1 and sum3',
    ],
    correctIndex: 1,
    explanation:
      'Unlike Python, Java does not support chained relational equality. Comparing a `boolean` with a `long` fails to compile.',
  },
  {
    id: 'E14',
    difficulty: 'easy',
    topic: 'Placement Warm-Up',
    companyStyle: 'IBM',
    prompt:
      'Which real-world scenario models the exact same logic as Equal Stack Sum?',
    options: [
      'Finding the shortest driving path between three cities',
      'Removing top shipping pallets from three warehouse chutes until all three chutes hold equal remaining weight',
      'Sorting a list of employee salaries alphabetically',
      'Encrypting messages with a public key',
    ],
    correctIndex: 1,
    explanation:
      'Unloading top pallets (FIFO/top-access only) until total remaining weights match directly maps to Equal Stack Sum.',
  },
  {
    id: 'E15',
    difficulty: 'easy',
    topic: 'Space Complexity',
    companyStyle: 'DXC / Hexaware',
    prompt:
      'In Java, how many bytes does a single primitive `long` variable (`sum1`) occupy in memory?',
    options: ['2 bytes', '4 bytes', '8 bytes', '16 bytes'],
    correctIndex: 2,
    explanation:
      'A Java `long` is a 64-bit signed two’s-complement integer occupying exactly 8 bytes.',
  },
];

// =============================================================================
// MOCK EXAM 2 — MEDIUM (15 Unique Product & Service Technical Round Questions)
// =============================================================================
const MEDIUM_QUESTIONS: MockQuestion[] = [
  {
    id: 'M1',
    difficulty: 'medium',
    topic: 'Dry Run Placement',
    companyStyle: 'Amazon',
    prompt:
      'Given A = [5, 3, 2], B = [4, 3, 2], C = [2, 1, 2, 2], what is the maximum equal sum and how many total pops occur?',
    options: ['Sum 5 in 2 pops', 'Sum 5 in 3 pops', 'Sum 4 in 4 pops', 'Sum 2 in 5 pops'],
    correctIndex: 1,
    explanation:
      'Initial sums: A = 10, B = 9, C = 7. Pop 5 from A → (5, 9, 7). Pop 4 from B → (5, 5, 7). Pop 2 from C → (5, 5, 5). All three lock at maximum sum 5 in 3 pops.',
  },
  {
    id: 'M2',
    difficulty: 'medium',
    topic: 'Loop Invariants',
    companyStyle: 'Microsoft',
    prompt:
      'Which loop invariant holds TRUE at the start of every iteration of the greedy `while (true)` loop?',
    options: [
      '`sum1 == sum2 == sum3` always holds',
      'No achievable positive equal sum can exceed `min(sum1, sum2, sum3)` and no skipped top element could participate in the optimal answer',
      '`i`, `j`, and `k` always increase simultaneously',
      'At least one stack contains a value greater than 100',
    ],
    correctIndex: 1,
    explanation:
      'Because every remaining weight is positive, any future common sum is bounded above by the current minimum sum, so popping a stack strictly above that minimum never discards an optimal solution.',
  },
  {
    id: 'M3',
    difficulty: 'medium',
    topic: 'Java Tie-Break Logic',
    companyStyle: 'Flipkart',
    prompt:
      'Suppose `sum1 = 15`, `sum2 = 15`, `sum3 = 12`. With the condition `if (sum1 >= sum2 && sum1 >= sum3)`, which stack is popped in that iteration?',
    options: ['Stack 1', 'Stack 2', 'Stack 3', 'Both Stack 1 and Stack 2 together'],
    correctIndex: 0,
    explanation:
      'Because `15 >= 15 && 15 >= 12` evaluates to `true`, the first `if` branch runs and pops only from Stack 1.',
  },
  {
    id: 'M4',
    difficulty: 'medium',
    topic: 'Alternative Approach',
    companyStyle: 'Swiggy',
    prompt:
      'You reverse all three stacks and store cumulative prefix sums in three arrays `p1`, `p2`, `p3` (sorted strictly ascending). After scanning from the end of `p1`, binary-searching `p2` and `p3` runs in:',
    options: [
      'O(n1 × log(n2) × log(n3))',
      'O(n1 × (log n2 + log n3))',
      'O(n1 + n2 + n3) guaranteed worst-case without extra logic',
      'O(log(n1 + n2 + n3))',
    ],
    correctIndex: 1,
    explanation:
      'For each of the n1 suffix sums in Stack 1, running two independent binary searches (one in `p2`, one in `p3`) costs O(log n2 + log n3), totaling O(n1 (log n2 + log n3)).',
  },
  {
    id: 'M5',
    difficulty: 'medium',
    topic: 'Edge Case Analysis',
    companyStyle: 'Paytm',
    prompt:
      'Suppose someone accidentally changes the empty-stack check from `||` to `&&`: `if (i == n1 && j == n2 && k == n3)`. What happens on Sample 1 (`[3, 10], [4, 5], [2, 1]`) with positive weights?',
    options: [
      'It immediately throws NullPointerException on Stack 1',
      'It fails to early-exit when Stack 1 empties and wastes extra iterations popping the other two stacks all the way down to 0',
      'It returns the maximum single element 10',
      'It skips the equality check and runs forever',
    ],
    correctIndex: 1,
    explanation:
      'Once Stack 1 empties (sum1 = 0), positive remaining weights keep sum2 > 0 and sum3 > 0, so the loop needlessly drains Stack 2 and Stack 3 until all three hit 0.',
  },
  {
    id: 'M6',
    difficulty: 'medium',
    topic: 'Complexity Tradeoffs',
    companyStyle: 'Atlassian',
    prompt:
      'Compare the three-pointer greedy method vs the three-HashSet suffix-sum intersection method on `n1 = n2 = n3 = 10^4` inside a tight-memory embedded JVM:',
    options: [
      'HashSet uses less memory because sets compress duplicates',
      'Three-pointer greedy wins on memory with O(1) auxiliary space, avoiding ~30,000 boxed `Long` objects and hash bucket overhead',
      'Both allocate identical heap memory',
      'HashSet is asymptotically faster than O(n1 + n2 + n3)',
    ],
    correctIndex: 1,
    explanation:
      'Storing three `HashSet<Long>` instances allocates boxed objects, entry nodes, and bucket arrays (~1–2 MB+ plus GC pressure), whereas the greedy pointers use 6 primitives in registers/stack.',
  },
  {
    id: 'M7',
    difficulty: 'medium',
    topic: 'Stack ADT Mapping',
    companyStyle: 'Morgan Stanley',
    prompt:
      'If inputs were provided as **bottom-to-top** arrays instead of top-to-bottom arrays, what single change adapts the greedy algorithm cleanly?',
    options: [
      'Sort each array in descending order first',
      'Initialize pointers `i = n1 - 1, j = n2 - 1, k = n3 - 1`, decrement on pop, and break when any pointer reaches `-1`',
      'Multiply all sums by -1',
      'Start the loop from index `n / 2`',
    ],
    correctIndex: 1,
    explanation:
      'Starting at the last index (`n - 1`) treats the end of each array as the top of its stack, preserving O(n1 + n2 + n3) time and O(1) extra space.',
  },
  {
    id: 'M8',
    difficulty: 'medium',
    topic: 'Java I/O Performance',
    companyStyle: 'Goldman Sachs',
    prompt:
      'Why do senior Java engineers often replace `Scanner` with `BufferedReader` + `StringTokenizer` (or a custom byte reader) for inputs of size `n = 10^5`+?',
    options: [
      '`Scanner` cannot parse numbers larger than 100',
      '`Scanner` uses regular expressions and small char buffers internally, creating noticeable CPU and GC overhead on large streams',
      '`BufferedReader` executes loops in parallel automatically',
      '`StringTokenizer` stores arrays directly on disk',
    ],
    correctIndex: 1,
    explanation:
      '`Scanner` runs regex pattern matching on every token, making it several times slower than byte/whitespace-scanning readers under high input throughput.',
  },
  {
    id: 'M9',
    difficulty: 'medium',
    topic: 'Two-Pointer Variant',
    companyStyle: 'Walmart Global Tech',
    prompt:
      'Given only **two** stacks `A = [8, 2, 1, 1]` and `B = [5, 3, 2, 1]`, what is the maximum equal sum achievable by popping only from the tops?',
    options: ['6', '4', '1', '0'],
    correctIndex: 2,
    explanation:
      'Sums start at (12, 11). Pop 8 (A) → (4, 11); pop 5 (B) → (4, 6); pop 3 (B) → (4, 3); pop 2 (A) → (2, 3); pop 2 (B) → (2, 1); pop 1 (A) → (1, 1). Maximum equal sum = 1.',
  },
  {
    id: 'M10',
    difficulty: 'medium',
    topic: 'Dry Run Placement',
    companyStyle: 'Adobe',
    prompt:
      'Suppose all three stacks have identical initial contents `[3, 2, 5]`. Which line terminates the loop and what value is printed?',
    options: [
      'Empty check prints 0',
      'Equality check on iteration 1 prints 10',
      'Stack 1 pops 3 then exits printing 7',
      'Equality check on iteration 2 prints 5',
    ],
    correctIndex: 1,
    explanation:
      'All three sums equal 3 + 2 + 5 = 10 right away, so the very first check prints 10 with zero removals.',
  },
  {
    id: 'M11',
    difficulty: 'medium',
    topic: 'Greedy Proof Technique',
    companyStyle: 'Salesforce',
    prompt:
      'If a problem interviewer asks you to prove the Equal Stack Sum greedy algorithm formally, which classic proof structure is cleanest?',
    options: [
      'Pigeonhole principle on box weights',
      'Exchange / contradiction argument: assume an optimal solution kept the top box of the strictly largest stack—its sum would exceed the minimum stack’s max possible sum, a contradiction',
      'Master theorem recurrence T(n) = 2T(n/2) + n',
      'Bipartite matching theorem',
    ],
    correctIndex: 1,
    explanation:
      'No valid solution can finish higher than `min(sum1, sum2, sum3)`. Any stack strictly larger than that bound must lose its top element, proving every greedy pop is safe.',
  },
  {
    id: 'M12',
    difficulty: 'medium',
    topic: 'Integer Overflow',
    companyStyle: 'ServiceNow',
    prompt:
      'If a follow-up constraint raises `n ≤ 10^5` and `arr[i] ≤ 10^5`, what happens in Java if `sum1` is declared as `int` instead of `long`?',
    options: [
      'Nothing; `10^10` fits in signed 32-bit `int`',
      'Silent signed 32-bit integer overflow (wraps around past ~2.14 × 10⁹), corrupting comparisons and outputs',
      'Java automatically promotes `int` to `BigInteger`',
      'The JVM throws `ArithmeticException` immediately on addition',
    ],
    correctIndex: 1,
    explanation:
      'In Java, `int` overflows silently at `2,147,483,647`. `10^5 × 10^5 = 10^10` overflows `int` roughly 4.6× over, whereas `long` handles up to `9.22 × 10^18`.',
  },
  {
    id: 'M13',
    difficulty: 'medium',
    topic: 'Testing Strategy',
    companyStyle: 'Intuit',
    prompt:
      'Which unit test case specifically validates that your loop handles the **all-empty tie** properly without causing an index out-of-bounds crash?',
    options: [
      '`[1, 1, 1], [2, 1], [3]` (already equal at 3)',
      '`[7], [5], [2]` (all single-element distinct stacks forcing every stack down to sum 0)',
      '`[10, 10, 10], [10, 10, 10], [10, 10, 10]`',
      'Testing only Sample Input 0',
    ],
    correctIndex: 1,
    explanation:
      'Distinct single-element stacks `[7], [5], [2]` exhaust Stack 1 first (`i == n1` while sums are 0, 5, 2), directly exercising the empty-stack termination guard.',
  },
  {
    id: 'M14',
    difficulty: 'medium',
    topic: 'Code Refactoring',
    companyStyle: 'Visa',
    prompt:
      'When adapting Equal Stack Sum to a pure reusable function `int maxEqualSum(int[] s1, int[] s2, int[] s3)`, what should you return if any input array is `null` or has length `0`?',
    options: ['Return `-1` always', 'Return `0` immediately', 'Return the sum of the longest non-empty array', 'Throw `OutOfMemoryError`'],
    correctIndex: 1,
    explanation:
      'An empty stack has sum 0, so the maximum equal sum across all three stacks is immediately 0 (with null guarded cleanly per defensive API standards).',
  },
  {
    id: 'M15',
    difficulty: 'medium',
    topic: 'Dry Run Placement',
    companyStyle: 'Samsung R&D',
    prompt:
      'For `A = [9, 1, 1, 1]`, `B = [2, 2, 1]`, `C = [10, 3]`, what is the maximum equal sum?',
    options: ['5', '3', '2', '0'],
    correctIndex: 1,
    explanation:
      'Initial sums: (12, 5, 13). Pop 10 from C → (12, 5, 3). Pop 9 from A → (3, 5, 3). Pop 2 from B → (3, 3, 3). All three lock at maximum sum 3!',
  },
];

// =============================================================================
// MOCK EXAM 3 — HARD (15 Unique FAANG / Google & Microsoft Bar-Raiser Questions)
// =============================================================================
const HARD_QUESTIONS: MockQuestion[] = [
  {
    id: 'H1',
    difficulty: 'hard',
    topic: 'Problem Modification',
    companyStyle: 'Google',
    prompt:
      'Suppose boxes may contain weight **0** (`arr[i] >= 0`). If `sum1 == sum2 == sum3 == 5`, must you keep popping leading zeros?',
    options: [
      'Yes, otherwise the greedy loop runs infinitely',
      'No; removing a 0 does not change the sum, and checking equality first immediately returns the maximum equal sum 5',
      'Only if all three stacks start with 0',
      'Zero weights make the problem NP-hard',
    ],
    correctIndex: 1,
    explanation:
      'Non-negative weights (`arr[i] >= 0`) still guarantee monotonic non-increase. Every zero popped leaves its sum unchanged, while any positive box strictly reduces it, so the greedy loop still terminates and outputs 5.',
  },
  {
    id: 'H2',
    difficulty: 'hard',
    topic: 'DP / Subset Variant',
    companyStyle: 'Google',
    prompt:
      'If the rule changes so you may remove boxes from **ANY position** (not just the top) to maximize the equal sum of three stacks, what happens to the complexity class?',
    options: [
      'Still solvable in O(n1 + n2 + n3) using the exact same pointers',
      'Becomes equivalent to Subset-Sum intersection across three arrays (pseudo-polynomial DP / NP-complete decision variant)',
      'Becomes O(1) using prefix XOR',
      'Solvable in O(n log n) via single max-heap',
    ],
    correctIndex: 1,
    explanation:
      'Allowing arbitrary deletions destroys the suffix-sum linearity property; each stack now yields up to `2^n` subset sums rather than `n + 1` suffix sums.',
  },
  {
    id: 'H3',
    difficulty: 'hard',
    topic: 'K-Stack Scaling',
    companyStyle: 'Microsoft',
    prompt:
      'When generalizing Equal Stack Sum to **K** stacks containing **N** total elements using a max-heap (`PriorityQueue`) + running `minSum`, what is the worst-case time AND auxiliary space complexity?',
    options: [
      'Time O(N log K), Space O(K)',
      'Time O(N²), Space O(N)',
      'Time O(K log N), Space O(N log K)',
      'Time O(N), Space O(1) for arbitrary K without extra structures',
    ],
    correctIndex: 0,
    explanation:
      'Each pop removes 1 element from the max-sum stack in O(log K) and updates `minSum` in O(1). Over at most N pops, total time is O(N log K) and the heap stores K stack entries (O(K) space).',
  },
  {
    id: 'H4',
    difficulty: 'hard',
    topic: 'K-Stack Optimization',
    companyStyle: 'Meta',
    prompt:
      'In the K-stack problem where `K` is large (`10^4`) and `N = 10^6`, how can you avoid heap overhead entirely while keeping O(N) expected time?',
    options: [
      'Run Bubble Sort across all stacks every iteration',
      'Store a frequency HashMap counting how many stacks contain each suffix sum; return the maximum key whose count equals K (or 0)',
      'Convert all stacks into a single linked list',
      'Use recursion with depth N',
    ],
    correctIndex: 1,
    explanation:
      'Each stack has strictly increasing positive suffix sums (no duplicates within a single stack if weights > 0). Counting occurrences of every suffix sum across K stacks finds the max common sum in O(N) expected time (using O(N) space).',
  },
  {
    id: 'H5',
    difficulty: 'hard',
    topic: 'Multi-Pop Optimization',
    companyStyle: 'Google',
    prompt:
      'Suppose a single stack has `sum1 = 10^9`, while `minSum = 100`. Instead of popping 1 element at a time in the heap-based K-stack algorithm, how can you skip ahead faster?',
    options: [
      'Pop from the smallest stack to balance downward',
      'Compute suffix sums once and use binary search to jump pointer `i` straight to the first suffix sum `≤ minSum` in O(log n_i)',
      'Divide every weight by 2',
      'Reset all pointers to 0',
    ],
    correctIndex: 1,
    explanation:
      'With precomputed monotonic suffix sums, binary searching the largest suffix sum `≤ minSum` jumps across many small top boxes in O(log n_i) instead of popping them one by one.',
  },
  {
    id: 'H6',
    difficulty: 'hard',
    topic: 'Cache Locality & Hardware',
    companyStyle: 'Microsoft',
    prompt:
      'Why does the sequential array-pointer scan (`stack1[i++]`) outperform a Java `Stack<Integer>` or `LinkedList<Integer>` by a large constant factor on modern CPUs?',
    options: [
      '`LinkedList` cannot store more than 1024 items',
      'Contiguous `int[]` arrays maximize CPU L1/L2 cache line hits and hardware prefetching with zero per-element object header or pointer chasing',
      '`Stack<Integer>` uses float arithmetic internally',
      'CPUs execute `LinkedList` only on efficiency cores',
    ],
    correctIndex: 1,
    explanation:
      'Primitive `int[]` arrays store weights sequentially (4 bytes per element). `Stack<Integer>` (legacy synchronized `Vector`) and `LinkedList` box integers, allocate extra objects, and trigger cache misses plus synchronization overhead.',
  },
  {
    id: 'H7',
    difficulty: 'hard',
    topic: 'Memory Estimation',
    companyStyle: 'Uber',
    prompt:
      'Approximately how much raw payload memory do three primitive Java `int[]` arrays hold when `n1 = n2 = n3 = 10^4`?',
    options: ['~12 KB', '~120 KB', '~12 MB', '~120 MB'],
    correctIndex: 1,
    explanation:
      '30,000 integers × 4 bytes per `int` = 120,000 bytes (~117 KB) — easily fitting inside a modern CPU L2 cache!',
  },
  {
    id: 'H8',
    difficulty: 'hard',
    topic: 'Negative Weight Counterexample',
    companyStyle: 'Apple',
    prompt:
      'If negative weights ARE allowed, consider `A = [5, -10, 6]`, `B = [6]`, `C = [6]`. What happens if you run the standard largest-sum greedy rule?',
    options: [
      'Greedy correctly pops Stack A and returns 6',
      'Greedy sees sums (1, 6, 6), pops 6 from B (dropping it to 0), and misses the true optimal equal sum of 6 reachable by popping 5 and -10 from A',
      'Greedy outputs -10 immediately',
      'Negative weights make `sum1` overflow `long`',
    ],
    correctIndex: 1,
    explanation:
      'Because `-10` sits beneath `5` in Stack A, removing `5` and `-10` actually increases A’s sum from 1 up to 6—violating the monotonicity assumption required by greedy.',
  },
  {
    id: 'H9',
    difficulty: 'hard',
    topic: 'Zero-Sum Optimality Edge',
    companyStyle: 'Google',
    prompt:
      'Consider a **negative + positive** variant where we want the maximum equal sum allowing empty stacks (0). Which approach guarantees correctness when weights can be negative, zero, or positive?',
    options: [
      'Standard largest-sum greedy loop',
      'Build suffix-sum HashSets for each stack (including 0 for empty stack) and take the maximum integer present in all three sets',
      'Sort each array ascending and apply binary search',
      'Use Kadane’s algorithm independently on each stack',
    ],
    correctIndex: 1,
    explanation:
      'Suffix-sum set intersection requires no monotonicity assumption at all—it checks every reachable remaining sum (including negative ones and 0) in O(n1 + n2 + n3) expected time and space.',
  },
  {
    id: 'H10',
    difficulty: 'hard',
    topic: 'Amortized & Worst-Case Bounds',
    companyStyle: 'Microsoft',
    prompt:
      'What is the tightest worst-case upper bound on the total number of pops executed by the three-pointer greedy loop?',
    options: [
      'At most `n1 + n2 + n3` pops',
      'At most `n1 × n2 × n3` pops',
      'At most `max(n1, n2, n3)` pops',
      'At most `3 × min(n1, n2, n3)` pops',
    ],
    correctIndex: 0,
    explanation:
      'Every pop increments exactly one pointer (`i`, `j`, or `k`) by 1, and each starts at 0 and never exceeds `n_r`. Therefore total pops are strictly bounded by `n1 + n2 + n3`.',
  },
  {
    id: 'H11',
    difficulty: 'hard',
    topic: 'Streaming / Online Variant',
    companyStyle: 'Databricks',
    prompt:
      'Suppose boxes arrive continuously from **bottom** to **top** into three append-only stacks in a real-time data stream, and you must answer `getMaxEqualSum()` after any push. Which data structure supports **O(1) push** and **O(1) query**?',
    options: [
      'Re-run the greedy loop on every query',
      'Maintain three running suffix-sum HashMaps (depth count per sum) plus a shared `maxCommonSum` tracker (or stack/max-heap of common sums) updated as new prefix totals appear',
      'Store only the average of each stack',
      'Use a Bloom filter without exact keys',
    ],
    correctIndex: 1,
    explanation:
      'Each bottom-to-top push creates exactly one new cumulative sum! Tracking `seenCount[sum]` across the three stacks increments to 3 the moment all three achieve that sum, letting you update `bestSum = Math.max(bestSum, sum)` in O(1) amortized time.',
  },
  {
    id: 'H12',
    difficulty: 'hard',
    topic: 'Concurrency & Thread Safety',
    companyStyle: 'Microsoft',
    prompt:
      'If two threads simultaneously invoke a shared `Solution` helper `maxEqualSum(s1, s2, s3)` using local variables (`i, j, k, sum1, sum2, sum3`) without mutating input arrays, is the method thread-safe?',
    options: [
      'No, because `while (true)` cannot run on multiple threads',
      'Yes — all pointers and running sums live on each thread’s own JVM call stack and input arrays are read-only, avoiding data races and lock contention',
      'Only if wrapped in `synchronized (Solution.class)`',
      'No, because `long` reads are never thread-local in Java',
    ],
    correctIndex: 1,
    explanation:
      'Pure functions using strictly local primitives and read-only inputs are inherently thread-safe with zero synchronization overhead.',
  },
  {
    id: 'H13',
    difficulty: 'hard',
    topic: 'Two-Ends Deque Variant',
    companyStyle: 'Jane Street / Citadel',
    prompt:
      'If you could remove boxes from **either the top OR the bottom** of each stack (double-ended deques), does popping the largest current sum still guarantee the global optimum?',
    options: [
      'Yes, always pick the larger end of the largest stack',
      'No — removing from top vs bottom creates branching choices (`O(n^2)` reachable contiguous subarrays per stack), so greedy selection can miss the true max common subarray sum',
      'Yes, if you reverse the middle stack',
      'Only when all three arrays have odd length',
    ],
    correctIndex: 1,
    explanation:
      'Allowing removals from either end lets each stack keep any contiguous subarray (up to `n(n+1)/2` sums per stack) instead of just `n+1` suffix sums, breaking the single-choice greedy structure.',
  },
  {
    id: 'H14',
    difficulty: 'hard',
    topic: 'Numerical Boundary',
    companyStyle: 'Bloomberg',
    prompt:
      'With `BigInteger`-scale weights exceeding `Long.MAX_VALUE`, why should production code still prefer checking equality via `compareTo(...) == 0` rather than `==`?',
    options: [
      'In Java, `==` on `BigInteger` compares object references (memory addresses), NOT numeric equality',
      '`compareTo` runs in O(1) while `==` runs in O(n)',
      '`BigInteger` forbids `==` at compile time',
      '`compareTo` rounds numbers to 64 bits',
    ],
    correctIndex: 0,
    explanation:
      'Java `BigInteger` is an object type: `==` checks reference identity, so two distinct instances holding the same huge sum evaluate `false`. Use `equals()` or `compareTo() == 0`.',
  },
  {
    id: 'H15',
    difficulty: 'hard',
    topic: 'Algorithm Verification',
    companyStyle: 'Google',
    prompt:
      'You are writing a fuzz/property-based test harness for `maxEqualSum()`. Which oracle property verifies optimality on 10,000 randomized positive test cases?',
    options: [
      'Checking that output is always divisible by 3',
      'Cross-checking `greedy(s1, s2, s3)` against the independent suffix-sum set-intersection oracle AND verifying `0 <= ans <= min(sum1, sum2, sum3)`',
      'Checking that the answer is strictly greater than 0',
      'Checking that at least 1 box is always removed',
    ],
    correctIndex: 1,
    explanation:
      'Differential fuzzing against an independent reference algorithm (suffix-sum set intersection) plus invariant assertions (`0 <= ans <= minSum`) rapidly catches subtle boundary and off-by-one bugs.',
  },
];

export const MOCK_EXAMS: MockExamMeta[] = [
  {
    id: 'easy',
    title: 'Mock Exam 1 — Easy',
    subtitle: 'Campus Placement Screening & Core Foundations',
    durationSec: 15 * 60,
    passPercent: 60,
    accentClass: 'text-emerald-800',
    borderClass: 'border-emerald-300',
    badgeText: '15 Unique MCQs · 15 Min',
    targetCompanies: 'TCS Digital · Infosys SP · Wipro · Accenture · Zoho',
    questions: EASY_QUESTIONS,
  },
  {
    id: 'medium',
    title: 'Mock Exam 2 — Medium',
    subtitle: 'Product & Service Technical Interview Round',
    durationSec: 20 * 60,
    passPercent: 65,
    accentClass: 'text-blue-800',
    borderClass: 'border-blue-300',
    badgeText: '15 Unique MCQs · 20 Min',
    targetCompanies: 'Amazon · Microsoft · Flipkart · Adobe · Atlassian',
    questions: MEDIUM_QUESTIONS,
  },
  {
    id: 'hard',
    title: 'Mock Exam 3 — Hard',
    subtitle: 'Google & Microsoft Bar-Raiser Round',
    durationSec: 25 * 60,
    passPercent: 70,
    accentClass: 'text-amber-900',
    borderClass: 'border-amber-300',
    badgeText: '15 Unique MCQs · 25 Min',
    targetCompanies: 'Google · Microsoft · Meta · Apple · Databricks',
    questions: HARD_QUESTIONS,
  },
];

export const ALL_MOCK_QUESTIONS: MockQuestion[] = [
  ...EASY_QUESTIONS,
  ...MEDIUM_QUESTIONS,
  ...HARD_QUESTIONS,
];
