import { solveGreedy } from './engine';
import type { StackLevel } from './types';

function makeLevel(
  id: string,
  number: number,
  title: string,
  subtitle: string,
  difficulty: StackLevel['difficulty'],
  stacks: [number[], number[], number[]],
  tip: string,
  tag?: StackLevel['tag']
): StackLevel {
  const analysis = solveGreedy(stacks);
  return {
    id,
    number,
    title,
    subtitle,
    difficulty,
    tag,
    stacks,
    optimalSum: analysis.optimalSum,
    optimalMoves: analysis.optimalMoves,
    parMoves: analysis.optimalMoves,
    tip,
  };
}

export const CAMPAIGN_LEVELS: StackLevel[] = [
  makeLevel(
    'sample-0',
    1,
    'Bay One — Sample 0',
    'The classic opener. Always trim the stack with the largest total sum.',
    'Warmup',
    [
      [3, 2, 1, 1, 1],
      [4, 3, 2],
      [1, 1, 4, 1],
    ],
    'Stack 2 starts highest at 9. Pop 4 first, then watch Stack 1 (8) take the lead.',
    'Sample 0'
  ),
  makeLevel(
    'sample-1',
    2,
    'Zero Horizon — Sample 1',
    'Not every trio shares a positive common sum. Confirm when zero is optimal.',
    'Warmup',
    [
      [3, 10],
      [4, 5],
      [2, 1],
    ],
    'Even after popping the heaviest stacks down, Stack 3 runs dry before sums can align.',
    'Sample 1'
  ),
  makeLevel(
    'twin-peaks',
    3,
    'Twin Peaks',
    'Two stacks tie for the lead at the start. Either peak is safe to trim first.',
    'Standard',
    [
      [4, 2, 3, 3],
      [6, 1, 2, 3],
      [2, 3, 3],
    ],
    'When two stacks share the max sum, both must drop below it to meet the third stack.'
  ),
  makeLevel(
    'heavy-anchor',
    4,
    'Heavy Anchor',
    'Fewer boxes can weigh far more than a taller tower. Trust the scale readout.',
    'Standard',
    [
      [15, 2, 2, 2],
      [1, 1, 1, 1, 2, 3, 1, 2],
      [8, 3, 3],
    ],
    'Stack 1 only has 4 crates yet weighs 21. Never judge a stack by height alone.'
  ),
  makeLevel(
    'false-mirage',
    5,
    'False Mirage',
    'Skipping ahead from a smaller stack can throw away a higher common sum.',
    'Tricky',
    [
      [4, 3, 2, 7],
      [5, 3, 4, 5],
      [6, 1, 2, 6],
    ],
    'Check every sum carefully after each drop — a single slip can jump past 9.'
  ),
  makeLevel(
    'cascading-trim',
    6,
    'Cascading Trim',
    'Rapidly alternating leads across three tightly matched cargo columns.',
    'Tricky',
    [
      [2, 3, 1, 4, 2, 2],
      [3, 2, 4, 1, 3, 4],
      [1, 4, 2, 3, 1, 4],
    ],
    'Follow the dashed horizontal baseline — anything stacked above 14 has to go.'
  ),
  makeLevel(
    'timber-lock',
    7,
    'Timber Lock',
    'A dense central column surrounded by asymmetric steel and alloy weights.',
    'Tricky',
    [
      [9, 4, 6, 5, 7],
      [3, 2, 5, 4, 3, 5, 4],
      [11, 2, 3, 4, 2, 6],
    ],
    'Keep a steady rhythm: compare sum1, sum2, sum3 and pop the leader one crate at a time.'
  ),
  makeLevel(
    'zero-trap',
    8,
    'Near Miss',
    'Every sum looks poised to converge — until one oversized crate breaks it.',
    'Expert',
    [
      [5, 3, 8, 2],
      [4, 6, 4, 3],
      [2, 7, 1],
    ],
    'Never force a guess. Execute the exact greedy rule until either equality or an empty scale.'
  ),
  makeLevel(
    'foundry-nine',
    9,
    'High-Density Haul',
    'Heavy freight blocks require calm arithmetic and disciplined greedy steps.',
    'Expert',
    [
      [12, 8, 15, 7, 10, 18],
      [20, 14, 9, 15, 20],
      [9, 11, 13, 12, 11, 12],
    ],
    'Your optimal equal sum sits well above zero — hold your nerve and trim only the max.'
  ),
  makeLevel(
    'master-equilibrium',
    10,
    'Master Equilibrium',
    'The grand freight finale. Three massive towers demanding zero non-greedy slips.',
    'Master',
    [
      [45, 25, 30, 15, 20, 25, 15],
      [60, 18, 22, 30, 25, 20],
      [35, 40, 20, 15, 30, 30],
    ],
    'This is pure greedy precision: O(n1 + n2 + n3) steps, zero backtracking.'
  ),
];

/**
 * Exact Java Solution.java provided by the user, indexed 1..N for live trace highlighting.
 */
export const SOLUTION_JAVA_LINES: string[] = [
  'import java.io.*;',
  'import java.util.*;',
  '',
  'public class Solution {',
  '',
  '    public static void main(String[] args) {',
  '',
  '        Scanner sc = new Scanner(',
  '                new BufferedInputStream(System.in)',
  '        );',
  '',
  '        int n1 = sc.nextInt();',
  '        int[] stack1 = new int[n1];',
  '        long sum1 = 0;',
  '',
  '        for (int i = 0; i < n1; i++) {',
  '            stack1[i] = sc.nextInt();',
  '            sum1 += stack1[i];',
  '        }',
  '',
  '        int n2 = sc.nextInt();',
  '        int[] stack2 = new int[n2];',
  '        long sum2 = 0;',
  '',
  '        for (int i = 0; i < n2; i++) {',
  '            stack2[i] = sc.nextInt();',
  '            sum2 += stack2[i];',
  '        }',
  '',
  '        int n3 = sc.nextInt();',
  '        int[] stack3 = new int[n3];',
  '        long sum3 = 0;',
  '',
  '        for (int i = 0; i < n3; i++) {',
  '            stack3[i] = sc.nextInt();',
  '            sum3 += stack3[i];',
  '        }',
  '',
  '        // Pointers representing the top of each stack.',
  '        int i = 0;',
  '        int j = 0;',
  '        int k = 0;',
  '',
  '        while (true) {',
  '',
  '            // All three stacks have equal sums.',
  '            if (sum1 == sum2 && sum2 == sum3) {',
  '                System.out.println(sum1);',
  '                break;',
  '            }',
  '',
  '            // If any stack is empty,',
  '            // the maximum possible equal sum is zero.',
  '            if (i == n1 || j == n2 || k == n3) {',
  '                System.out.println(0);',
  '                break;',
  '            }',
  '',
  '            // Remove the top element from',
  '            // the stack having the largest sum.',
  '            if (sum1 >= sum2 && sum1 >= sum3) {',
  '                sum1 -= stack1[i++];',
  '            } else if (sum2 >= sum1 && sum2 >= sum3) {',
  '                sum2 -= stack2[j++];',
  '            } else {',
  '                sum3 -= stack3[k++];',
  '            }',
  '        }',
  '',
  '        sc.close();',
  '    }',
  '}',
];

/**
 * Map trace branch states cleanly to the 1-indexed lines inside SOLUTION_JAVA_LINES above.
 */
export function getHighlightedJavaRange(branch: string): [number, number] {
  switch (branch) {
    case 'init':
      return [40, 42];
    case 'equal':
      return [47, 50];
    case 'empty':
      return [54, 57];
    case 'pop1':
      return [61, 62];
    case 'pop2':
      return [63, 64];
    case 'pop3':
      return [65, 66];
    default:
      return [44, 44];
  }
}
