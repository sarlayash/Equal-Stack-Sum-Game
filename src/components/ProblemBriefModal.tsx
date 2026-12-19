import React from 'react';
import { Code2, Play, X } from 'lucide-react';
import { JavaCodeTrace } from './JavaCodeTrace';

interface ProblemBriefModalProps {
  open: boolean;
  onClose: () => void;
  onPlaySample: (sampleIndex: 0 | 1) => void;
  onOpenIde?: () => void;
}

export const ProblemBriefModal: React.FC<ProblemBriefModalProps> = ({
  open,
  onClose,
  onPlaySample,
  onOpenIde,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Equal Stack Sum Problem Specification"
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-950">
              Equal Stack Sum — Problem Reference
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Greedy Algorithm · Three-pointer linear scan · O(n₁ + n₂ + n₃) time
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close problem brief"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-6 text-sm text-slate-700 leading-relaxed">
          {/* Statement */}
          <section className="space-y-2.5">
            <h3 className="font-display font-semibold text-base text-slate-950">
              Problem Statement
            </h3>
            <p>
              You are playing a game with three stacks of boxes. Each box has a positive weight, and
              the stacks are represented as arrays where the <strong>first element</strong> is the
              top of the stack.
            </p>
            <p>
              Your goal is to remove zero or more boxes from the top of each stack such that the sum
              of the remaining elements in all three stacks is equal. Determine the{' '}
              <strong>maximum possible equal sum</strong> that can be achieved across all three
              stacks. You may remove any number of elements from the top of any stack (including
              all), but you cannot rearrange or reinsert elements.
            </p>
          </section>

          {/* Formats & Constraints */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <h3 className="font-display font-semibold text-sm text-slate-950">Input Format</h3>
              <ul className="text-xs space-y-1 text-slate-600 list-disc pl-4">
                <li>Line 1: integer <code className="font-mono text-slate-900">n1</code> — elements in stack 1.</li>
                <li>Line 2: <code className="font-mono text-slate-900">n1</code> space-separated integers for stack 1.</li>
                <li>Line 3: integer <code className="font-mono text-slate-900">n2</code> — elements in stack 2.</li>
                <li>Line 4: <code className="font-mono text-slate-900">n2</code> space-separated integers for stack 2.</li>
                <li>Line 5: integer <code className="font-mono text-slate-900">n3</code> — elements in stack 3.</li>
                <li>Line 6: <code className="font-mono text-slate-900">n3</code> space-separated integers for stack 3.</li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div>
                <h3 className="font-display font-semibold text-sm text-slate-950">Constraints</h3>
                <p className="font-mono text-xs text-slate-800 mt-1 tabular-nums">
                  1 ≤ n1, n2, n3 ≤ 10⁴<br />
                  1 ≤ arr[i] ≤ 10⁵
                </p>
              </div>
              <div>
                <h3 className="font-display font-semibold text-sm text-slate-950">Output Format</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Output a single integer — the maximum equal sum possible from all three stacks.
                </p>
              </div>
            </div>
          </section>

          {/* Samples */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Sample 0 */}
            <div className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-semibold text-sm text-slate-950">Sample 0</h3>
                  <span className="font-mono text-xs font-semibold text-emerald-700">Output: 5</span>
                </div>
                <pre className="rounded-lg bg-slate-900 text-slate-100 p-3 font-mono text-xs leading-relaxed overflow-x-auto">
{`5
3 2 1 1 1
3
4 3 2
4
1 1 4 1`}
                </pre>
                <div className="text-xs text-slate-600 space-y-1">
                  <p>From stack 1, remove <strong>3</strong> (remaining: 2+1+1+1 = <strong>5</strong>).</p>
                  <p>From stack 2, remove <strong>4</strong> (remaining: 3+2 = <strong>5</strong>).</p>
                  <p>From stack 3, remove <strong>1, 1</strong> (remaining: 4+1 = <strong>5</strong>).</p>
                  <p className="text-slate-500">
                    All three equal 5 — the maximum equal sum possible. (Note: the shared prompt text
                    mistakenly wrote removing &ldquo;3, 2&rdquo; leaving 3; the actual Java solver removes
                    only 3 so stack 1 sums to 5.)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onPlaySample(0);
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-600 transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Play Sample 0</span>
              </button>
            </div>

            {/* Sample 1 */}
            <div className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-semibold text-sm text-slate-950">Sample 1</h3>
                  <span className="font-mono text-xs font-semibold text-amber-700">Output: 0</span>
                </div>
                <pre className="rounded-lg bg-slate-900 text-slate-100 p-3 font-mono text-xs leading-relaxed overflow-x-auto">
{`2
3 10
2
4 5
2
2 1`}
                </pre>
                <p className="text-xs text-slate-600">
                  No positive common sum exists across all three stacks. Once stack 3 is emptied
                  before sums match, the algorithm outputs <strong>0</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onPlaySample(1);
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-500 transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Play Sample 1</span>
              </button>
            </div>
          </section>

          {/* Greedy Proof Sketch */}
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
            <h3 className="font-display font-semibold text-sm text-slate-950">
              Why the Greedy Choice Is Optimal
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Suppose the three current sums are not all equal, and let <code className="font-mono">M = max(sum1, sum2, sum3)</code>.
              Because every box weight is strictly positive, removing boxes can only decrease a
              stack&apos;s sum. Therefore no equal sum can exceed the smallest current sum, which is
              strictly less than <code className="font-mono">M</code>. Any stack whose sum equals{' '}
              <code className="font-mono">M</code> <em>must</em> drop its top box in every valid
              solution, so popping it never forfeits the maximum equal sum. Using <code className="font-mono">long</code>{' '}
              prevents overflow up to <code className="font-mono">10⁴ × 10⁵ = 10⁹</code> (and scales cleanly).
            </p>
          </section>

          {/* Full Reference Java Solution */}
          <section className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-semibold text-base text-slate-950">
                Reference Java Solution
              </h3>
              {onOpenIde && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenIde();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>Open in 4-Language IDE (12 Tests)</span>
                </button>
              )}
            </div>
            <JavaCodeTrace
              sums={[8, 9, 7]}
              pointers={[0, 0, 0]}
              lengths={[5, 3, 4]}
              compact
            />
          </section>
        </div>
      </div>
    </div>
  );
};
