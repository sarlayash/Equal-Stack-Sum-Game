import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { formatNum } from '../game/engine';
import { getHighlightedJavaRange, SOLUTION_JAVA_LINES } from '../game/levels';
import type { TraceStep } from '../game/types';

interface JavaCodeTraceProps {
  currentStep?: TraceStep | null;
  sums: [number, number, number];
  pointers: [number, number, number];
  lengths: [number, number, number];
  compact?: boolean;
}

export const JavaCodeTrace: React.FC<JavaCodeTraceProps> = ({
  currentStep,
  sums,
  pointers,
  lengths,
  compact = false,
}) => {
  const [copied, setCopied] = useState(false);
  const activeLineRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [rangeStart, rangeEnd] = currentStep
    ? getHighlightedJavaRange(currentStep.branch)
    : [-1, -1];

  useEffect(() => {
    if (activeLineRef.current && containerRef.current && rangeStart > 0) {
      const container = containerRef.current;
      const lineEl = activeLineRef.current;
      const lineTop = lineEl.offsetTop;
      const targetScroll = Math.max(0, lineTop - container.clientHeight / 2 + 24);
      container.scrollTo({ top: targetScroll, behavior: 'smooth' });
    }
  }, [rangeStart]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SOLUTION_JAVA_LINES.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored gracefully in restricted iframe contexts
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#11161D] text-slate-200 overflow-hidden shadow-lg flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#171D26] border-b border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-xs font-semibold text-slate-100 truncate">
            Solution.java
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-xs text-slate-400 whitespace-nowrap">
            Greedy two-pass pointer loop
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-200 hover:bg-slate-700/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Live Variable Watch Bar */}
      <div className="grid grid-cols-3 gap-2 px-4 py-2 bg-[#141922] border-b border-slate-800/80 text-[11px] font-mono tabular-nums">
        <div className="flex items-center justify-between gap-1 px-2 py-1 rounded bg-blue-500/10 text-blue-200">
          <span>i={pointers[0]}/{lengths[0]}</span>
          <span className="font-semibold">s1={formatNum(sums[0])}</span>
        </div>
        <div className="flex items-center justify-between gap-1 px-2 py-1 rounded bg-amber-500/10 text-amber-200">
          <span>j={pointers[1]}/{lengths[1]}</span>
          <span className="font-semibold">s2={formatNum(sums[1])}</span>
        </div>
        <div className="flex items-center justify-between gap-1 px-2 py-1 rounded bg-teal-500/10 text-teal-200">
          <span>k={pointers[2]}/{lengths[2]}</span>
          <span className="font-semibold">s3={formatNum(sums[2])}</span>
        </div>
      </div>

      {/* Code Viewport */}
      <div
        ref={containerRef}
        className={`relative overflow-auto font-mono text-[12px] leading-[1.65] py-3 ${
          compact ? 'max-h-[340px]' : 'max-h-[430px]'
        }`}
      >
        {SOLUTION_JAVA_LINES.map((line, idx) => {
          const lineNum = idx + 1;
          const isHighlighted = lineNum >= rangeStart && lineNum <= rangeEnd;
          const isFirstHighlighted = lineNum === rangeStart;
          const isComment = line.trim().startsWith('//');

          return (
            <div
              key={lineNum}
              ref={isFirstHighlighted ? activeLineRef : undefined}
              className={`flex px-3 transition-colors duration-150 ${
                isHighlighted
                  ? currentStep?.branch === 'equal'
                    ? 'bg-emerald-500/20 text-emerald-100'
                    : currentStep?.branch === 'empty'
                    ? 'bg-rose-500/20 text-rose-100'
                    : 'bg-amber-400/18 text-amber-50'
                  : 'text-slate-300 hover:bg-white/[0.03]'
              }`}
            >
              <span
                className={`w-8 shrink-0 pr-3 text-right select-none tabular-nums ${
                  isHighlighted ? 'text-amber-300 font-semibold' : 'text-slate-600'
                }`}
              >
                {lineNum}
              </span>
              <pre className={`whitespace-pre ${isComment && !isHighlighted ? 'text-slate-500 italic' : ''}`}>
                {line || ' '}
              </pre>
            </div>
          );
        })}
      </div>
    </div>
  );
};
