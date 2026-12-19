import React, { useState } from 'react';
import { AlertCircle, Upload, X } from 'lucide-react';
import {
  generateStressTestStacks,
  parseCustomInput,
  solveGreedy,
  stacksToStdin,
} from '../game/engine';

interface CustomCaseModalProps {
  open: boolean;
  initialStacks?: [number[], number[], number[]];
  onClose: () => void;
  onLoad: (stacks: [number[], number[], number[]], title: string) => void;
}

const SAMPLE_0_TEXT = `5
3 2 1 1 1
3
4 3 2
4
1 1 4 1`;

const SAMPLE_1_TEXT = `2
3 10
2
4 5
2
2 1`;

export const CustomCaseModal: React.FC<CustomCaseModalProps> = ({
  open,
  initialStacks,
  onClose,
  onLoad,
}) => {
  const [rawText, setRawText] = useState<string>(() =>
    initialStacks ? stacksToStdin(initialStacks) : SAMPLE_0_TEXT
  );
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleLoad = () => {
    const parsed = parseCustomInput(rawText);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    setError(null);
    onLoad(parsed.stacks, 'Custom Input Case');
    onClose();
  };

  const loadPreset = (label: string, stacks: [number[], number[], number[]]) => {
    setRawText(stacksToStdin(stacks));
    setError(null);
    const res = solveGreedy(stacks);
    if (res.optimalMoves > 300) {
      // Load immediately for large stress tests
      onLoad(stacks, label);
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Load Custom Stack Test Case"
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-950">
              Load Custom Test Case
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Accepts 6-line stdin format or 3 lines (one stack per line, first value = top)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom input modal"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Presets:</span>
            <button
              type="button"
              onClick={() => {
                setRawText(SAMPLE_0_TEXT);
                setError(null);
              }}
              className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 font-medium hover:bg-slate-200 cursor-pointer"
            >
              Sample 0
            </button>
            <button
              type="button"
              onClick={() => {
                setRawText(SAMPLE_1_TEXT);
                setError(null);
              }}
              className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 font-medium hover:bg-slate-200 cursor-pointer"
            >
              Sample 1
            </button>
            <button
              type="button"
              onClick={() =>
                loadPreset('Stress Test (120/stack)', generateStressTestStacks(120))
              }
              className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 font-medium hover:bg-slate-200 cursor-pointer"
            >
              120/stack
            </button>
            <button
              type="button"
              onClick={() =>
                loadPreset('Scale Test (2,000/stack)', generateStressTestStacks(2000))
              }
              className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 font-medium hover:bg-slate-200 cursor-pointer"
            >
              2,000/stack
            </button>
          </div>

          <textarea
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              if (error) setError(null);
            }}
            rows={8}
            spellCheck={false}
            placeholder={`5\n3 2 1 1 1\n3\n4 3 2\n4\n1 1 4 1`}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-3 font-mono text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 resize-y"
          />

          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-[11px] font-mono text-slate-500">
              1 ≤ n1, n2, n3 ≤ 10⁴ · 1 ≤ arr[i] ≤ 10⁵
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLoad}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-600 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Load Case</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
