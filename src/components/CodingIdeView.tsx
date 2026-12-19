import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Eye,
  EyeOff,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Send,
  Terminal,
  XCircle,
} from 'lucide-react';
import { parseCustomInput, solveGreedy } from '../game/engine';
import {
  ALL_IDE_TEST_CASES,
  HIDDEN_TEST_CASES,
  IDE_HINTS,
  IDE_LANGUAGES,
  SAMPLE_TEST_CASES,
  type IdeLanguage,
} from '../game/ideProblemsData';
import {
  runAgainstTestCases,
  runCustomStdin,
  type JudgeSummary,
  type TestCaseResult,
} from '../game/codeJudge';

const CODE_STORAGE_KEY = 'equilibrium_ide_custom_code_v1';
const LANG_ORDER: IdeLanguage[] = ['java', 'c', 'cpp', 'python'];

function loadSavedCodes(): Record<IdeLanguage, string> {
  const defaults: Record<IdeLanguage, string> = {
    java: IDE_LANGUAGES.java.starterCode,
    c: IDE_LANGUAGES.c.starterCode,
    cpp: IDE_LANGUAGES.cpp.starterCode,
    python: IDE_LANGUAGES.python.starterCode,
  };
  try {
    const raw = localStorage.getItem(CODE_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<Record<IdeLanguage, string>>;
    return {
      java: typeof parsed.java === 'string' && parsed.java.trim() ? parsed.java : defaults.java,
      c: typeof parsed.c === 'string' && parsed.c.trim() ? parsed.c : defaults.c,
      cpp: typeof parsed.cpp === 'string' && parsed.cpp.trim() ? parsed.cpp : defaults.cpp,
      python:
        typeof parsed.python === 'string' && parsed.python.trim() ? parsed.python : defaults.python,
    };
  } catch {
    return defaults;
  }
}

function saveCodes(codes: Record<IdeLanguage, string>) {
  try {
    localStorage.setItem(CODE_STORAGE_KEY, JSON.stringify(codes));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

interface CodingIdeViewProps {
  onPlaySample?: (sampleIndex: 0 | 1) => void;
  onOpenBlueprint?: () => void;
}

export const CodingIdeView: React.FC<CodingIdeViewProps> = ({ onPlaySample, onOpenBlueprint }) => {
  const [lang, setLang] = useState<IdeLanguage>('java');
  const [codes, setCodes] = useState<Record<IdeLanguage, string>>(() => loadSavedCodes());
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [confirmReveal, setConfirmReveal] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'editor' | 'ref' | null>(null);

  const [consoleTab, setConsoleTab] = useState<'samples' | 'hidden' | 'custom'>('samples');
  const [summary, setSummary] = useState<JudgeSummary | null>(null);
  const [lastRunScope, setLastRunScope] = useState<'samples' | 'all' | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const [customInput, setCustomInput] = useState(SAMPLE_TEST_CASES[0].stdin);
  const [customError, setCustomError] = useState<string | null>(null);
  const [customResult, setCustomResult] = useState<TestCaseResult | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const spec = IDE_LANGUAGES[lang];
  const currentCode = codes[lang];
  const lineCount = useMemo(() => Math.max(1, currentCode.split('\n').length), [currentCode]);

  const updateCode = (next: string) => {
    setCodes((prev) => {
      const updated = { ...prev, [lang]: next };
      saveCodes(updated);
      return updated;
    });
  };

  const handleLanguageChange = (nextLang: IdeLanguage) => {
    setLang(nextLang);
    setSummary(null);
    setLastRunScope(null);
    setCustomResult(null);
    setConfirmReveal(false);
  };

  const handleCopy = async (text: string, key: 'editor' | 'ref') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1800);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const handleResetToStarter = () => {
    updateCode(spec.starterCode);
    setSummary(null);
    setLastRunScope(null);
  };

  const handleLoadReference = () => {
    updateCode(spec.referenceCode);
    setSummary(null);
    setLastRunScope(null);
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = currentCode.slice(0, start) + '    ' + currentCode.slice(end);
      updateCode(next);
      window.requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 4;
          textareaRef.current.selectionEnd = start + 4;
        }
      });
    }
  };

  const handleScrollSync = () => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const executeJudge = (scope: 'samples' | 'all') => {
    setIsRunning(true);
    setConsoleTab(scope === 'samples' ? 'samples' : 'hidden');
    window.setTimeout(() => {
      const cases = scope === 'samples' ? SAMPLE_TEST_CASES : ALL_IDE_TEST_CASES;
      const res = runAgainstTestCases(lang, currentCode, cases);
      setSummary(res);
      setLastRunScope(scope);
      setIsRunning(false);
    }, 30);
  };

  const handleRunCustom = () => {
    setCustomError(null);
    setCustomResult(null);
    setConsoleTab('custom');
    const parsed = parseCustomInput(customInput);
    if (!parsed.ok) {
      setCustomError(parsed.error);
      return;
    }
    const { optimalSum } = solveGreedy(parsed.stacks);
    const stdinNormalized = [
      String(parsed.stacks[0].length),
      parsed.stacks[0].join(' '),
      String(parsed.stacks[1].length),
      parsed.stacks[1].join(' '),
      String(parsed.stacks[2].length),
      parsed.stacks[2].join(' '),
    ].join('\n');
    const res = runCustomStdin(lang, currentCode, stdinNormalized, optimalSum);
    setCustomResult(res);
  };

  const resultMap = useMemo(() => {
    const map = new Map<string, TestCaseResult>();
    if (summary) {
      for (const r of summary.results) map.set(r.testId, r);
    }
    return map;
  }, [summary]);

  const samplePassed = SAMPLE_TEST_CASES.filter((tc) => resultMap.get(tc.id)?.passed).length;
  const hiddenPassed = HIDDEN_TEST_CASES.filter((tc) => resultMap.get(tc.id)?.passed).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
            <Code2 className="w-4 h-4" />
            <span>Multi-Language Coding IDE · Java · C · C++ · Python</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            Equal Stack Sum — Integrated Judge
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Write your own custom solution, inspect progressive hints, or reveal reference code in
            all four languages. Tested live offline against <strong>2 sample</strong> and{' '}
            <strong>10 hidden</strong> edge-case &amp; stress tests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenBlueprint && (
            <button
              type="button"
              onClick={onOpenBlueprint}
              className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              Logic &amp; Flowchart
            </button>
          )}
          {onPlaySample && (
            <button
              type="button"
              onClick={() => onPlaySample(0)}
              className="px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 text-xs font-semibold text-blue-900 hover:bg-blue-100 cursor-pointer"
            >
              Play Visual Game
            </button>
          )}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Problem Spec + Hints + Reveal Solution */}
        <div className="xl:col-span-5 space-y-4">
          {/* Problem Card */}
          <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base text-slate-950">
                Main Problem Brief
              </h2>
              <span className="font-mono text-[11px] font-semibold text-emerald-700">
                O(n₁ + n₂ + n₃)
              </span>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              Given three stacks of positive box weights (where index <code className="font-mono">0</code>{' '}
              is the <strong>top</strong>), remove zero or more elements from the top of any stack
              to make all three remaining sums equal. Print the{' '}
              <strong>maximum possible equal sum</strong> (or <code className="font-mono">0</code>{' '}
              if none exists).
            </p>

            <div className="grid grid-cols-2 gap-3 text-[11px]">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
                <p className="font-semibold text-slate-900">Input (6 lines)</p>
                <p className="font-mono text-slate-600 leading-snug">
                  n1 / stack1[0..n1-1]
                  <br />
                  n2 / stack2[0..n2-1]
                  <br />
                  n3 / stack3[0..n3-1]
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
                <p className="font-semibold text-slate-900">Constraints</p>
                <p className="font-mono text-slate-600 leading-snug">
                  1 ≤ n1, n2, n3 ≤ 10⁴
                  <br />
                  1 ≤ arr[i] ≤ 10⁵
                  <br />
                  Use 64-bit sums!
                </p>
              </div>
            </div>

            <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 border-t border-slate-100">
              <span>
                Language: <strong className="text-slate-900">{spec.label}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Time: <strong className="font-mono text-slate-900">{spec.timeComplexity}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Space: <strong className="font-mono text-slate-900">{spec.spaceComplexity}</strong>
              </span>
            </div>
          </section>

          {/* Progressive Hints Panel */}
          <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-600" />
                <h2 className="font-display font-bold text-sm text-slate-950">
                  Hints ({hintsRevealed}/{IDE_HINTS.length})
                </h2>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                {hintsRevealed < IDE_HINTS.length && (
                  <button
                    type="button"
                    onClick={() => setHintsRevealed((h) => Math.min(IDE_HINTS.length, h + 1))}
                    className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 font-semibold hover:bg-amber-100 cursor-pointer"
                  >
                    Show Hint {hintsRevealed + 1}
                  </button>
                )}
                {hintsRevealed > 0 ? (
                  <button
                    type="button"
                    onClick={() => setHintsRevealed(0)}
                    className="px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-100 font-medium cursor-pointer"
                  >
                    Hide All
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setHintsRevealed(IDE_HINTS.length)}
                    className="px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-100 font-medium cursor-pointer"
                  >
                    Show All
                  </button>
                )}
              </div>
            </div>

            {hintsRevealed === 0 ? (
              <p className="text-xs text-slate-500">
                Try solving with your own custom code first. Click{' '}
                <strong>Show Hint 1</strong> whenever you need a gentle nudge.
              </p>
            ) : (
              <ol className="space-y-2.5">
                {IDE_HINTS.slice(0, hintsRevealed).map((h) => (
                  <li
                    key={h.step}
                    className="rounded-xl bg-amber-50/70 border border-amber-200 p-3 text-xs space-y-0.5"
                  >
                    <p className="font-semibold text-amber-950">
                      Hint {h.step}: {h.title}
                    </p>
                    <p className="text-amber-900/90 leading-relaxed">{h.detail}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {/* Reveal Reference Solution Panel */}
          <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {solutionRevealed ? (
                  <Eye className="w-4 h-4 text-emerald-700" />
                ) : (
                  <EyeOff className="w-4 h-4 text-slate-600" />
                )}
                <h2 className="font-display font-bold text-sm text-slate-950">
                  Reference Solution ({spec.label})
                </h2>
              </div>

              {solutionRevealed ? (
                <div className="flex items-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => handleCopy(spec.referenceCode, 'ref')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-slate-800 font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    {copiedKey === 'ref' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedKey === 'ref' ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadReference}
                    className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-semibold hover:bg-emerald-600 cursor-pointer"
                  >
                    Load into IDE
                  </button>
                  <button
                    type="button"
                    onClick={() => setSolutionRevealed(false)}
                    className="px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-100 font-medium cursor-pointer"
                  >
                    Hide
                  </button>
                </div>
              ) : (
                !confirmReveal && (
                  <button
                    type="button"
                    onClick={() => setConfirmReveal(true)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-semibold hover:bg-slate-800 cursor-pointer"
                  >
                    Reveal Solution
                  </button>
                )
              )}
            </div>

            {!solutionRevealed && confirmReveal && (
              <div className="rounded-xl bg-slate-50 border border-slate-300 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-700">
                  Reveal the full <strong>{spec.label}</strong> optimal solution?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReveal(false)}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold cursor-pointer"
                  >
                    Keep Trying
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSolutionRevealed(true);
                      setConfirmReveal(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-blue-700 text-white font-semibold hover:bg-blue-600 cursor-pointer"
                  >
                    Yes, Reveal
                  </button>
                </div>
              </div>
            )}

            {solutionRevealed && (
              <pre className="rounded-xl bg-[#11161D] text-slate-100 p-3.5 font-mono text-[11.5px] leading-relaxed overflow-auto max-h-[380px] border border-slate-800">
                {spec.referenceCode}
              </pre>
            )}

            {!solutionRevealed && !confirmReveal && (
              <p className="text-xs text-slate-500">
                Reference solutions are hidden by default for authentic practice. Switch languages
                on the IDE to inspect Java, C, C++, or Python.
              </p>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Code Editor + Action Bar + Test Console */}
        <div className="xl:col-span-7 space-y-4">
          {/* Dark Code Editor Frame */}
          <div className="rounded-2xl border border-slate-800 bg-[#11161D] text-slate-200 overflow-hidden shadow-lg">
            {/* Top Bar: Language Tabs + Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 bg-[#171D26] border-b border-slate-800">
              <div className="inline-flex items-center p-0.5 rounded-lg bg-[#0D1117] border border-slate-800">
                {LANG_ORDER.map((l) => {
                  const active = l === lang;
                  return (
                    <button
                      key={l}
                      type="button"
                      onClick={() => handleLanguageChange(l)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      {IDE_LANGUAGES[l].label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={handleResetToStarter}
                  title="Reset to blank custom solution starter"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-700 text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Custom Starter</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(currentCode, 'editor')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-700 text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  {copiedKey === 'editor' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">
                    {copiedKey === 'editor' ? 'Copied' : 'Copy'}
                  </span>
                </button>
              </div>
            </div>

            {/* Filename & note bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-1.5 bg-[#141922] border-b border-slate-800/80 text-[11px] font-mono text-slate-400">
              <span>{spec.filename}</span>
              <span>{spec.integerNote}</span>
            </div>

            {/* Editable Code Viewport with Line Numbers */}
            <div className="flex h-[390px] sm:h-[430px] relative">
              <div
                ref={gutterRef}
                aria-hidden="true"
                className="w-11 shrink-0 py-3 pr-2.5 text-right font-mono text-[12px] leading-[1.6] text-slate-600 bg-[#0F141A] border-r border-slate-800/80 select-none overflow-hidden tabular-nums"
              >
                {Array.from({ length: lineCount }, (_, idx) => (
                  <div key={idx}>{idx + 1}</div>
                ))}
              </div>
              <textarea
                ref={textareaRef}
                value={currentCode}
                onChange={(e) => updateCode(e.target.value)}
                onKeyDown={handleEditorKeyDown}
                onScroll={handleScrollSync}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                aria-label={`${spec.label} code editor`}
                className="flex-1 w-full h-full resize-none bg-[#11161D] text-slate-100 font-mono text-[12px] leading-[1.6] p-3 focus:outline-none overflow-auto whitespace-pre"
              />
            </div>

            {/* Execution Action Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 bg-[#171D26] border-t border-slate-800">
              <span className="text-[11px] text-slate-400">
                Offline-safe judge · Tab = 4 spaces · Custom code auto-saved
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => executeJudge('samples')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 text-xs font-semibold hover:bg-slate-700 disabled:opacity-50 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current text-blue-400" />
                  <span>Run Samples (2)</span>
                </button>
                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => executeJudge('all')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isRunning ? 'Judging...' : 'Submit All (12)'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Verdict Banner */}
          {summary && (
            <div
              role="status"
              className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                summary.verdict === 'ACCEPTED'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : summary.verdict === 'TIME_LIMIT_EXCEEDED'
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {summary.verdict === 'ACCEPTED' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                ) : summary.verdict === 'TIME_LIMIT_EXCEEDED' ? (
                  <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <p className="font-display font-bold text-sm">
                    {summary.verdict === 'ACCEPTED'
                      ? lastRunScope === 'all'
                        ? 'ACCEPTED — All 12 Test Cases Passed (2 Sample + 10 Hidden)!'
                        : 'Sample Cases Passed (2/2) — Now click Submit All (12)!'
                      : summary.verdict.replace(/_/g, ' ')}
                  </p>
                  {summary.errorMessage ? (
                    <p className="text-xs font-mono">{summary.errorMessage}</p>
                  ) : (
                    <p className="text-xs opacity-90">
                      Passed <strong>{summary.passedCount}</strong> of{' '}
                      <strong>{summary.totalCount}</strong> executed test cases · Total runtime{' '}
                      <span className="font-mono">{summary.totalRuntimeMs} ms</span>
                    </p>
                  )}
                </div>
              </div>
              <span className="font-mono text-xs font-bold tabular-nums px-2.5 py-1 rounded-lg bg-white/80 border border-current/20">
                {summary.passedCount}/{summary.totalCount}
              </span>
            </div>
          )}

          {/* Test Cases & Custom Input Console */}
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-50 border-b border-slate-200">
              <div className="inline-flex items-center gap-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setConsoleTab('samples')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                    consoleTab === 'samples'
                      ? 'bg-slate-950 text-white'
                      : 'text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  Sample Cases ({samplePassed}/{SAMPLE_TEST_CASES.length})
                </button>
                <button
                  type="button"
                  onClick={() => setConsoleTab('hidden')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                    consoleTab === 'hidden'
                      ? 'bg-slate-950 text-white'
                      : 'text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  Hidden Tests ({hiddenPassed}/{HIDDEN_TEST_CASES.length})
                </button>
                <button
                  type="button"
                  onClick={() => setConsoleTab('custom')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                    consoleTab === 'custom'
                      ? 'bg-slate-950 text-white'
                      : 'text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Custom Input</span>
                </button>
              </div>
            </div>

            <div className="p-4">
              {consoleTab === 'samples' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {SAMPLE_TEST_CASES.map((tc) => {
                    const res = resultMap.get(tc.id);
                    return (
                      <div
                        key={tc.id}
                        className={`rounded-xl border p-4 space-y-2.5 text-xs ${
                          res
                            ? res.passed
                              ? 'border-emerald-200 bg-emerald-50/40'
                              : 'border-rose-200 bg-rose-50/40'
                            : 'border-slate-200 bg-slate-50/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display font-bold text-slate-950">{tc.label}</span>
                          {res ? (
                            <span
                              className={`inline-flex items-center gap-1 font-mono text-[11px] font-bold ${
                                res.passed ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {res.passed ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : (
                                <XCircle className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {res.passed ? 'PASS' : res.verdict.replace(/_/g, ' ')} · {res.runtimeMs}ms
                              </span>
                            </span>
                          ) : (
                            <span className="font-mono text-[11px] text-slate-500">Not run</span>
                          )}
                        </div>

                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
                            Stdin
                          </p>
                          <pre className="rounded-lg bg-slate-900 text-slate-100 p-2.5 font-mono text-[11px] overflow-x-auto leading-snug">
                            {tc.stdin}
                          </pre>
                        </div>

                        <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                          <div className="rounded-lg bg-white border border-slate-200 p-2">
                            <p className="text-[10px] text-slate-500">Expected</p>
                            <p className="font-bold text-slate-950">{tc.expectedOutput}</p>
                          </div>
                          <div className="rounded-lg bg-white border border-slate-200 p-2">
                            <p className="text-[10px] text-slate-500">Actual</p>
                            <p
                              className={`font-bold ${
                                res
                                  ? res.passed
                                    ? 'text-emerald-700'
                                    : 'text-rose-700'
                                  : 'text-slate-400'
                              }`}
                            >
                              {res ? res.actual || '(empty)' : '—'}
                            </p>
                          </div>
                        </div>

                        {res?.error && (
                          <p className="text-[11px] font-mono text-rose-700">{res.error}</p>
                        )}
                        {tc.explanation && (
                          <p className="text-[11px] text-slate-600 leading-relaxed">
                            {tc.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {consoleTab === 'hidden' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600">
                    Hidden test inputs and expected answers stay locked to mirror real placement
                    online assessments (OA). Click <strong>Submit All (12)</strong> to evaluate all
                    10 hidden edge-case &amp; stress tests.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {HIDDEN_TEST_CASES.map((tc) => {
                      const res = resultMap.get(tc.id);
                      return (
                        <div
                          key={tc.id}
                          className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                            res
                              ? res.passed
                                ? 'border-emerald-300 bg-emerald-50/70'
                                : 'border-rose-300 bg-rose-50/70'
                              : 'border-slate-200 bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono font-bold text-slate-950">{tc.id}</span>
                            {res ? (
                              res.passed ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                              ) : (
                                <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                              )
                            ) : (
                              <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            )}
                          </div>
                          <p className="text-[10px] font-medium text-slate-700 leading-tight">
                            {tc.category}
                          </p>
                          <p className="font-mono text-[10px] text-slate-500 tabular-nums">
                            {res
                              ? res.passed
                                ? `PASS · ${res.runtimeMs}ms`
                                : `${res.verdict === 'WRONG_ANSWER' ? 'FAIL' : res.verdict}`
                              : 'Locked'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {consoleTab === 'custom' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600">
                    Paste any valid <strong>6-line stdin</strong> or <strong>3-line stack</strong>{' '}
                    test case to run your custom <strong>{spec.label}</strong> code against the
                    optimal greedy oracle.
                  </p>
                  <textarea
                    value={customInput}
                    onChange={(e) => {
                      setCustomInput(e.target.value);
                      if (customError) setCustomError(null);
                    }}
                    rows={6}
                    aria-label="Custom stdin test input"
                    className="w-full rounded-xl bg-slate-900 text-slate-100 font-mono text-xs p-3 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  {customError && (
                    <p className="text-xs font-medium text-rose-700">{customError}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRunCustom}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-600 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Run on Custom Input</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomInput(SAMPLE_TEST_CASES[0].stdin)}
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Load Sample 0
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomInput(SAMPLE_TEST_CASES[1].stdin)}
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Load Sample 1
                    </button>
                  </div>

                  {customResult && (
                    <div
                      className={`rounded-xl border p-3.5 text-xs space-y-2 ${
                        customResult.passed
                          ? 'border-emerald-300 bg-emerald-50/70'
                          : 'border-rose-300 bg-rose-50/70'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono font-bold">
                        <span className={customResult.passed ? 'text-emerald-800' : 'text-rose-800'}>
                          {customResult.passed
                            ? 'PASS — Matches Optimal Answer'
                            : customResult.verdict.replace(/_/g, ' ')}
                        </span>
                        <span className="text-slate-600">{customResult.runtimeMs}ms</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 font-mono">
                        <div>
                          <span className="text-slate-500">Optimal Expected: </span>
                          <strong className="text-slate-950">{customResult.expected}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Your Output: </span>
                          <strong
                            className={customResult.passed ? 'text-emerald-800' : 'text-rose-800'}
                          >
                            {customResult.actual || '(empty)'}
                          </strong>
                        </div>
                      </div>
                      {customResult.error && (
                        <p className="font-mono text-rose-700">{customResult.error}</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
