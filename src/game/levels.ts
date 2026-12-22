import { solveGreedy } from './engine';
import type { GameVariant, StackLevel } from './types';

function makeLevel(
  id: string,
  number: number,
  title: string,
  subtitle: string,
  difficulty: StackLevel['difficulty'],
  stacks: [number[], number[], number[]],
  tip: string,
  tag?: StackLevel['tag'],
  variant: GameVariant = 'top'
): StackLevel {
  const analysis = solveGreedy(stacks);
  return {
    id,
    number,
    title,
    subtitle,
    difficulty,
    tag,
    variant,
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
 * Variation 2 — Floor Chute (Bottom-Drain / FIFO Queue Track)
 * Element [0] sits directly on the floor scale and drains first while upper crates drop down.
 */
export const CHUTE_CAMPAIGN_LEVELS: StackLevel[] = [
  makeLevel(
    'chute-01',
    1,
    'Chute One — First Release',
    'Reverse your muscle memory: drain the bottom crate directly from the scale.',
    'Warmup',
    [
      [4, 2, 3, 4],
      [3, 5, 2, 5],
      [6, 1, 2, 4],
    ],
    'Stack 2 starts heaviest at 15. Drain bottom crate 3 first to drop it down to 12.',
    'Chute',
    'bottom'
  ),
  makeLevel(
    'chute-02',
    2,
    'Empty Dock',
    'A bottom-drain edge case where one chute hits empty before sums match.',
    'Warmup',
    [
      [4, 9, 2],
      [7, 5, 3],
      [2, 1, 6],
    ],
    'Stack 1 and Stack 2 tie at 15. Keep draining the heaviest chute until zero is confirmed.',
    'Chute',
    'bottom'
  ),
  makeLevel(
    'chute-03',
    3,
    'Dual Chute Tie',
    'Two chutes launch at the exact same max sum — either bottom gate is valid.',
    'Standard',
    [
      [6, 3, 4, 4],
      [5, 4, 2, 6],
      [2, 3, 2, 6],
    ],
    'Stack 1 and Stack 2 both start at 17. Either bottom gate is a safe greedy move.',
    'Chute',
    'bottom'
  ),
  makeLevel(
    'chute-04',
    4,
    'Sunken Boulder',
    'Massive crates wait right on the floor gate beneath lighter towers above.',
    'Standard',
    [
      [18, 3, 2, 4],
      [2, 2, 2, 2, 3, 2, 4],
      [11, 1, 2, 4, 2],
    ],
    'One pull of 18 swings Stack 1 from 27 down to 9 instantly. Always check the scale.',
    'Chute',
    'bottom'
  ),
  makeLevel(
    'chute-05',
    5,
    'Fibonacci Gates',
    'Three queues loaded with Fibonacci weights draining steadily from the bottom.',
    'Tricky',
    [
      [8, 5, 3, 2, 1, 1],
      [13, 2, 3, 5, 2, 1],
      [5, 8, 2, 3, 1, 1],
    ],
    'Stack 2 leads at 26. Drain the heaviest bottom crate each time to lock onto the shared suffix.',
    'Chute',
    'bottom'
  ),
  makeLevel(
    'chute-06',
    6,
    'Prime Paradox',
    'Odd prime blocks look impossible to align — until the chutes lock cleanly.',
    'Tricky',
    [
      [7, 5, 3, 11],
      [13, 2, 3, 11],
      [5, 7, 2, 11],
    ],
    'Stack 2 starts highest at 29. Follow sum1, sum2, sum3 strictly to hit the prime lock.',
    'Chute',
    'bottom'
  ),
  makeLevel(
    'chute-07',
    7,
    'Mirror Drift',
    'Closely matched queues where the lead bounces across all three chutes.',
    'Tricky',
    [
      [4, 6, 3, 5, 2, 7],
      [7, 4, 5, 3, 2, 7],
      [6, 3, 2, 5, 2, 7],
    ],
    'Stack 2 leads at 28, Stack 1 at 27, Stack 3 at 25. Check the scale after every release.',
    'Chute',
    'bottom'
  ),
  makeLevel(
    'chute-08',
    8,
    'False Floor',
    'A tempting near-match masks an unavoidable drop to zero.',
    'Expert',
    [
      [6, 5, 11, 4],
      [8, 7, 9, 3],
      [3, 10, 2],
    ],
    'Track every remaining sum. When one chute empties early, 0 is the exact answer.',
    'Chute',
    'bottom'
  ),
  makeLevel(
    'chute-09',
    9,
    'Foundry Surge',
    'High-tonnage industrial blocks flowing through bottom release valves.',
    'Expert',
    [
      [19, 14, 11, 8, 12, 16],
      [23, 12, 9, 14, 12, 16],
      [17, 13, 15, 7, 10, 16],
    ],
    'Every gate release swings a heavy total quickly. Trust the readout and never jump ahead.',
    'Chute',
    'bottom'
  ),
  makeLevel(
    'chute-10',
    10,
    'Grand Chute Finale',
    'Ten-level Bottom-Drain mastery finale with three heavy FIFO towers.',
    'Master',
    [
      [32, 24, 18, 15, 22, 19, 25],
      [40, 16, 20, 14, 28, 19, 25],
      [28, 22, 19, 17, 20, 19, 25],
    ],
    'Linear-time precision from the floor gate up: O(n1 + n2 + n3) steps, zero mistakes.',
    'Chute',
    'bottom'
  ),
];

/**
 * Christmas Week Special Level — Santa's Gift Sleigh
 * Same greedy Equal Stack Sum rule with festive wrapped gift stacks!
 * Starting sums: [48, 55, 44] -> locks cleanly at 25 (Dec 25!) in 7 greedy moves.
 */
export const CHRISTMAS_LEVEL: StackLevel = makeLevel(
  'christmas-2026',
  25,
  "Santa's Gift Sleigh",
  'Christmas Week Special! Unwrap the top gift from the heaviest sleigh until all three match on Dec 25.',
  'Tricky',
  [
    [14, 9, 8, 7, 6, 4],
    [11, 10, 9, 10, 8, 7],
    [13, 6, 5, 9, 11],
  ],
  'Gold Sleigh starts heaviest at 55. Unwrap 11 first, then watch Crimson (48) and Pine (44) alternate toward 25!',
  'Christmas',
  'christmas'
);

export type StandardCampaignVariant = 'top' | 'bottom';

export interface CampaignTrackMeta {
  variant: StandardCampaignVariant;
  shortTitle: string;
  title: string;
  tagline: string;
  ruleLabel: string;
  levels: StackLevel[];
}

export const CAMPAIGN_TRACKS: Record<StandardCampaignVariant, CampaignTrackMeta> = {
  top: {
    variant: 'top',
    shortTitle: 'Classic · Top Pop',
    title: 'Variation 1: Overhead Crane (Top Pop)',
    tagline: 'Remove crates only from the top of each stack to reach the highest equal sum.',
    ruleLabel: 'Pop from top',
    levels: CAMPAIGN_LEVELS,
  },
  bottom: {
    variant: 'bottom',
    shortTitle: 'Chute · Bottom Drain',
    title: 'Variation 2: Floor Chute (Bottom Drain)',
    tagline: 'Release crates from the bottom floor gate while upper crates drop down in queue order.',
    ruleLabel: 'Drain from bottom',
    levels: CHUTE_CAMPAIGN_LEVELS,
  },
};

export function getCampaignLevels(variant: GameVariant): StackLevel[] {
  if (variant === 'christmas') return [CHRISTMAS_LEVEL];
  return CAMPAIGN_TRACKS[variant].levels;
}

export const ALL_CAMPAIGN_LEVELS: StackLevel[] = [
  ...CAMPAIGN_LEVELS,
  ...CHUTE_CAMPAIGN_LEVELS,
];

export const ALL_PLAYABLE_LEVELS: StackLevel[] = [
  ...CAMPAIGN_LEVELS,
  ...CHUTE_CAMPAIGN_LEVELS,
  CHRISTMAS_LEVEL,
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
