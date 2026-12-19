import { solveGreedy, stacksToStdin } from './engine';
import { SOLUTION_JAVA_LINES } from './levels';

export type IdeLanguage = 'java' | 'c' | 'cpp' | 'python';

export interface IdeLanguageSpec {
  id: IdeLanguage;
  label: string;
  filename: string;
  timeComplexity: string;
  spaceComplexity: string;
  integerNote: string;
  starterCode: string;
  referenceCode: string;
}

export interface IdeHint {
  step: number;
  title: string;
  detail: string;
}

export interface IdeTestCase {
  id: string;
  label: string;
  category: string;
  isHidden: boolean;
  stacks: [number[], number[], number[]];
  stdin: string;
  expectedOutput: number;
  explanation?: string;
}

export const IDE_HINTS: IdeHint[] = [
  {
    step: 1,
    title: 'Remember the removal rule',
    detail:
      'Because every weight is strictly positive and you can only pop from the top (index 0 forward), removing a box can only decrease that stack’s running sum — never increase it.',
  },
  {
    step: 2,
    title: 'Identify the stack that must shrink',
    detail:
      'When sum1, sum2, and sum3 are not all equal, let M = max(sum1, sum2, sum3). No equal sum can ever exceed min(sum1, sum2, sum3) < M, so any stack currently equal to M MUST lose its top element.',
  },
  {
    step: 3,
    title: 'Precompute sums once to stay O(n)',
    detail:
      'Avoid summing remaining arrays inside the while loop (that would be O(n²)). Compute sum1, sum2, sum3 once while reading input, then subtract the popped element in O(1) each iteration.',
  },
  {
    step: 4,
    title: 'Use top-pointer indices instead of shifting arrays',
    detail:
      'Deleting index 0 from an array takes O(n) time. Instead, track three integer indices i, j, k starting at 0, and advance the pointer with stack1[i++] in O(1) time.',
  },
  {
    step: 5,
    title: 'Handle termination and zero-sum cases carefully',
    detail:
      'Check (sum1 == sum2 && sum2 == sum3) FIRST so already-equal stacks immediately print their sum. Then check (i == n1 || j == n2 || k == n3) — if any stack is empty before sums match, print 0.',
  },
  {
    step: 6,
    title: 'Prevent 32-bit integer overflow',
    detail:
      'With up to 10⁴ elements each up to 10⁵, a single stack sum can reach 10⁹ (and larger on stress tests). Always store sum1, sum2, sum3 using long (Java), long long (C/C++), or arbitrary-precision int (Python).',
  },
];

export const IDE_LANGUAGES: Record<IdeLanguage, IdeLanguageSpec> = {
  java: {
    id: 'java',
    label: 'Java',
    filename: 'Solution.java',
    timeComplexity: 'O(n₁ + n₂ + n₃)',
    spaceComplexity: 'O(n₁ + n₂ + n₃)',
    integerNote: 'Uses 64-bit long sums to avoid overflow.',
    starterCode: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(new BufferedInputStream(System.in));

        int n1 = sc.nextInt();
        int[] stack1 = new int[n1];
        long sum1 = 0;
        for (int i = 0; i < n1; i++) {
            stack1[i] = sc.nextInt();
            sum1 += stack1[i];
        }

        int n2 = sc.nextInt();
        int[] stack2 = new int[n2];
        long sum2 = 0;
        for (int i = 0; i < n2; i++) {
            stack2[i] = sc.nextInt();
            sum2 += stack2[i];
        }

        int n3 = sc.nextInt();
        int[] stack3 = new int[n3];
        long sum3 = 0;
        for (int i = 0; i < n3; i++) {
            stack3[i] = sc.nextInt();
            sum3 += stack3[i];
        }

        // TODO: Use three pointers (i, j, k) and greedy pops to print max equal sum
        long ans = 0;
        System.out.println(ans);
        sc.close();
    }
}`,
    referenceCode: SOLUTION_JAVA_LINES.join('\n'),
  },

  c: {
    id: 'c',
    label: 'C',
    filename: 'solution.c',
    timeComplexity: 'O(n₁ + n₂ + n₃)',
    spaceComplexity: 'O(n₁ + n₂ + n₃)',
    integerNote: 'Uses 64-bit long long sums and %lld output.',
    starterCode: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n1;
    scanf("%d", &n1);
    int *stack1 = (int *)malloc(n1 * sizeof(int));
    long long sum1 = 0;
    for (int i = 0; i < n1; i++) {
        scanf("%d", &stack1[i]);
        sum1 += stack1[i];
    }

    int n2;
    scanf("%d", &n2);
    int *stack2 = (int *)malloc(n2 * sizeof(int));
    long long sum2 = 0;
    for (int i = 0; i < n2; i++) {
        scanf("%d", &stack2[i]);
        sum2 += stack2[i];
    }

    int n3;
    scanf("%d", &n3);
    int *stack3 = (int *)malloc(n3 * sizeof(int));
    long long sum3 = 0;
    for (int i = 0; i < n3; i++) {
        scanf("%d", &stack3[i]);
        sum3 += stack3[i];
    }

    // TODO: Write greedy three-pointer loop and print result
    long long ans = 0;
    printf("%lld\\n", ans);

    free(stack1);
    free(stack2);
    free(stack3);
    return 0;
}`,
    referenceCode: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n1;
    if (scanf("%d", &n1) != 1) return 0;
    int *stack1 = (int *)malloc(n1 * sizeof(int));
    long long sum1 = 0;
    for (int i = 0; i < n1; i++) {
        scanf("%d", &stack1[i]);
        sum1 += stack1[i];
    }

    int n2;
    scanf("%d", &n2);
    int *stack2 = (int *)malloc(n2 * sizeof(int));
    long long sum2 = 0;
    for (int i = 0; i < n2; i++) {
        scanf("%d", &stack2[i]);
        sum2 += stack2[i];
    }

    int n3;
    scanf("%d", &n3);
    int *stack3 = (int *)malloc(n3 * sizeof(int));
    long long sum3 = 0;
    for (int i = 0; i < n3; i++) {
        scanf("%d", &stack3[i]);
        sum3 += stack3[i];
    }

    int i = 0, j = 0, k = 0;
    while (1) {
        if (sum1 == sum2 && sum2 == sum3) {
            printf("%lld\\n", sum1);
            break;
        }
        if (i == n1 || j == n2 || k == n3) {
            printf("0\\n");
            break;
        }
        if (sum1 >= sum2 && sum1 >= sum3) {
            sum1 -= stack1[i++];
        } else if (sum2 >= sum1 && sum2 >= sum3) {
            sum2 -= stack2[j++];
        } else {
            sum3 -= stack3[k++];
        }
    }

    free(stack1);
    free(stack2);
    free(stack3);
    return 0;
}`,
  },

  cpp: {
    id: 'cpp',
    label: 'C++',
    filename: 'solution.cpp',
    timeComplexity: 'O(n₁ + n₂ + n₃)',
    spaceComplexity: 'O(n₁ + n₂ + n₃)',
    integerNote: 'Uses std::vector<int> and 64-bit long long sums.',
    starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n1;
    cin >> n1;
    vector<int> stack1(n1);
    long long sum1 = 0;
    for (int i = 0; i < n1; i++) {
        cin >> stack1[i];
        sum1 += stack1[i];
    }

    int n2;
    cin >> n2;
    vector<int> stack2(n2);
    long long sum2 = 0;
    for (int i = 0; i < n2; i++) {
        cin >> stack2[i];
        sum2 += stack2[i];
    }

    int n3;
    cin >> n3;
    vector<int> stack3(n3);
    long long sum3 = 0;
    for (int i = 0; i < n3; i++) {
        cin >> stack3[i];
        sum3 += stack3[i];
    }

    // TODO: Write greedy three-pointer loop and output result
    long long ans = 0;
    cout << ans << "\\n";
    return 0;
}`,
    referenceCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n1;
    cin >> n1;
    vector<int> stack1(n1);
    long long sum1 = 0;
    for (int i = 0; i < n1; i++) {
        cin >> stack1[i];
        sum1 += stack1[i];
    }

    int n2;
    cin >> n2;
    vector<int> stack2(n2);
    long long sum2 = 0;
    for (int i = 0; i < n2; i++) {
        cin >> stack2[i];
        sum2 += stack2[i];
    }

    int n3;
    cin >> n3;
    vector<int> stack3(n3);
    long long sum3 = 0;
    for (int i = 0; i < n3; i++) {
        cin >> stack3[i];
        sum3 += stack3[i];
    }

    int i = 0, j = 0, k = 0;
    while (true) {
        if (sum1 == sum2 && sum2 == sum3) {
            cout << sum1 << "\\n";
            break;
        }
        if (i == n1 || j == n2 || k == n3) {
            cout << 0 << "\\n";
            break;
        }
        if (sum1 >= sum2 && sum1 >= sum3) {
            sum1 -= stack1[i++];
        } else if (sum2 >= sum1 && sum2 >= sum3) {
            sum2 -= stack2[j++];
        } else {
            sum3 -= stack3[k++];
        }
    }

    return 0;
}`,
  },

  python: {
    id: 'python',
    label: 'Python',
    filename: 'solution.py',
    timeComplexity: 'O(n₁ + n₂ + n₃)',
    spaceComplexity: 'O(n₁ + n₂ + n₃)',
    integerNote: 'Python ints have arbitrary precision (zero overflow).',
    starterCode: `import sys

def equal_stacks(stack1, stack2, stack3):
    # TODO: Return the maximum possible equal sum across all three stacks
    sum1 = sum(stack1)
    sum2 = sum(stack2)
    sum3 = sum(stack3)
    return 0

if __name__ == "__main__":
    data = list(map(int, sys.stdin.read().split()))
    idx = 0
    n1 = data[idx]; idx += 1
    stack1 = data[idx:idx + n1]; idx += n1
    n2 = data[idx]; idx += 1
    stack2 = data[idx:idx + n2]; idx += n2
    n3 = data[idx]; idx += 1
    stack3 = data[idx:idx + n3]
    print(equal_stacks(stack1, stack2, stack3))`,
    referenceCode: `import sys

def equal_stacks(stack1, stack2, stack3):
    sum1 = sum(stack1)
    sum2 = sum(stack2)
    sum3 = sum(stack3)

    i = 0
    j = 0
    k = 0
    n1 = len(stack1)
    n2 = len(stack2)
    n3 = len(stack3)

    while True:
        if sum1 == sum2 and sum2 == sum3:
            return sum1
        if i == n1 or j == n2 or k == n3:
            return 0
        if sum1 >= sum2 and sum1 >= sum3:
            sum1 -= stack1[i]
            i += 1
        elif sum2 >= sum1 and sum2 >= sum3:
            sum2 -= stack2[j]
            j += 1
        else:
            sum3 -= stack3[k]
            k += 1

if __name__ == "__main__":
    data = list(map(int, sys.stdin.read().split()))
    idx = 0
    n1 = data[idx]; idx += 1
    stack1 = data[idx:idx + n1]; idx += n1
    n2 = data[idx]; idx += 1
    stack2 = data[idx:idx + n2]; idx += n2
    n3 = data[idx]; idx += 1
    stack3 = data[idx:idx + n3]
    print(equal_stacks(stack1, stack2, stack3))`,
  },
};

function makeTestCase(
  id: string,
  label: string,
  category: string,
  isHidden: boolean,
  stacks: [number[], number[], number[]],
  explanation?: string
): IdeTestCase {
  const { optimalSum } = solveGreedy(stacks);
  return {
    id,
    label,
    category,
    isHidden,
    stacks,
    stdin: stacksToStdin(stacks),
    expectedOutput: optimalSum,
    explanation,
  };
}

// Deterministic large stress generator for Hidden Case 10 (no Math.random so results are 100% reproducible)
function buildHiddenStressStacks(): [number[], number[], number[]] {
  const sharedBase: number[] = [];
  for (let i = 0; i < 400; i++) {
    sharedBase.push(10000 + ((i * 7919) % 50000));
  }
  const makeTop = (seed: number, len: number): number[] => {
    const top: number[] = [];
    for (let i = 0; i < len; i++) {
      top.push(1000 + (((i + 1) * seed) % 85000));
    }
    return top;
  };
  return [
    [...makeTop(1237, 250), ...sharedBase],
    [...makeTop(3571, 300), ...sharedBase],
    [...makeTop(5113, 200), ...sharedBase],
  ];
}

export const SAMPLE_TEST_CASES: IdeTestCase[] = [
  makeTestCase(
    'S0',
    'Sample Case 0',
    'Official Sample',
    false,
    [
      [3, 2, 1, 1, 1],
      [4, 3, 2],
      [1, 1, 4, 1],
    ],
    'Pop 3 from Stack 1 (sum=5), 4 from Stack 2 (sum=5), and 1,1 from Stack 3 (sum=5).'
  ),
  makeTestCase(
    'S1',
    'Sample Case 1',
    'Official Sample · Zero Sum',
    false,
    [
      [3, 10],
      [4, 5],
      [2, 1],
    ],
    'No positive common suffix sum exists across all three stacks, so the answer is 0.'
  ),
];

export const HIDDEN_TEST_CASES: IdeTestCase[] = [
  makeTestCase('H1', 'Hidden Test 1', 'Already Equal', true, [
    [5, 5],
    [10],
    [3, 7],
  ]),
  makeTestCase('H2', 'Hidden Test 2', 'Single Box Match', true, [
    [42],
    [42],
    [42],
  ]),
  makeTestCase('H3', 'Hidden Test 3', 'Single Box Mismatch', true, [
    [7],
    [5],
    [9],
  ]),
  makeTestCase('H4', 'Hidden Test 4', 'Deep Suffix Match', true, [
    [9, 8, 1, 2, 3],
    [15, 4, 2],
    [100, 5, 1],
  ]),
  makeTestCase('H5', 'Hidden Test 5', 'Multiple Equal Sums (Pick Max)', true, [
    [4, 2, 1, 2, 1],
    [3, 1, 2, 1, 2],
    [6, 1, 1, 1, 2, 1],
  ]),
  makeTestCase('H6', 'Hidden Test 6', 'Asymmetric Lengths', true, [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1],
    [8, 5],
    [4, 3, 2, 2, 1],
  ]),
  makeTestCase('H7', 'Hidden Test 7', 'Identical Weights Cascade', true, [
    [3, 3, 3, 3, 3],
    [3, 3, 3],
    [3, 3, 3, 3],
  ]),
  makeTestCase('H8', 'Hidden Test 8', 'Large Weights (64-bit Overflow Check)', true, [
    [100000, 99999, 100000, 100000, 100000],
    [80000, 20000, 99999, 200000, 100000],
    [50000, 50000, 199999, 100000, 100000],
  ]),
  makeTestCase('H9', 'Hidden Test 9', 'Late Zero-Sum Trap', true, [
    [10, 9, 8, 7, 6, 5, 4, 3, 2, 11],
    [12, 10, 8, 6, 4, 2, 13],
    [15, 11, 7, 3, 5, 1, 17],
  ]),
  makeTestCase('H10', 'Hidden Test 10', 'Stress Test (1,950 Boxes)', true, buildHiddenStressStacks()),
];

export const ALL_IDE_TEST_CASES: IdeTestCase[] = [...SAMPLE_TEST_CASES, ...HIDDEN_TEST_CASES];
