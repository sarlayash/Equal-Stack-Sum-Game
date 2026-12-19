import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Code2,
  Copy,
  ExternalLink,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  APPROACH_COMPARISON,
  buildFlowchartTrace,
  COMPANY_QUESTIONS_ARCHIVE,
  FLOWCHART_SAMPLES,
  PLACEMENT_IMPORTANCE_POINTS,
  PSEUDOCODE_LINES,
  SIMILAR_PROBLEMS,
  WHY_COMPANIES_ASK_POINTS,
  type PlatformName,
} from '../game/placementBlueprintData';

type BlueprintTab = 'logic' | 'importance' | 'companies' | 'similar';

interface PlacementBlueprintViewProps {
  onOpenLab: () => void;
  onOpenMocks: () => void;
  onOpenAssessment: () => void;
}

export const PlacementBlueprintView: React.FC<PlacementBlueprintViewProps> = ({
  onOpenLab,
  onOpenMocks,
  onOpenAssessment,
}) => {
  const [activeTab, setActiveTab] = useState<BlueprintTab>('logic');

  // Interactive Flowchart State
  const [sampleId, setSampleId] = useState<'sample0' | 'sample1'>('sample0');
  const [frameIdx, setFrameIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [copiedPseudo, setCopiedPseudo] = useState(false);

  // Filters
  const [recordFilter, setRecordFilter] = useState<'all' | 'Verified Benchmark' | 'OA / Interview Pattern'>('all');
  const [platformFilter, setPlatformFilter] = useState<'All' | PlatformName>('All');

  // Hints & Logic Flow disclosure state (no full code solutions)
  const [expandedCompanies, setExpandedCompanies] = useState<Record<string, boolean>>({});
  const [expandedProblems, setExpandedProblems] = useState<Record<string, boolean>>({});

  const toggleCompanyLogic = (id: string) =>
    setExpandedCompanies((prev) => ({ ...prev, [id]: !prev[id] }));

  const toggleProblemLogic = (id: string) =>
    setExpandedProblems((prev) => ({ ...prev, [id]: !prev[id] }));

  const activeSample = useMemo(
    () => FLOWCHART_SAMPLES.find((s) => s.id === sampleId) ?? FLOWCHART_SAMPLES[0],
    [sampleId]
  );

  const trace = useMemo(() => buildFlowchartTrace(activeSample.stacks), [activeSample]);
  const safeFrameIdx = Math.min(frameIdx, trace.length - 1);
  const frame = trace[safeFrameIdx];

  useEffect(() => {
    if (!autoPlay || activeTab !== 'logic') return;
    if (safeFrameIdx >= trace.length - 1) {
      setAutoPlay(false);
      return;
    }
    const id = window.setTimeout(() => {
      setFrameIdx((idx) => Math.min(idx + 1, trace.length - 1));
    }, 1050);
    return () => window.clearTimeout(id);
  }, [autoPlay, activeTab, safeFrameIdx, trace.length]);

  const handleSampleChange = (id: 'sample0' | 'sample1') => {
    setAutoPlay(false);
    setSampleId(id);
    setFrameIdx(0);
  };

  const handleCopyPseudocode = async () => {
    const content = PSEUDOCODE_LINES.map((l) => l.text).join('\n');
    try {
      await navigator.clipboard.writeText(content);
      setCopiedPseudo(true);
      window.setTimeout(() => setCopiedPseudo(false), 1800);
    } catch {
      // Fallback ignored gracefully in restricted clipboard contexts
    }
  };

  const filteredCompanies = useMemo(
    () =>
      recordFilter === 'all'
        ? COMPANY_QUESTIONS_ARCHIVE
        : COMPANY_QUESTIONS_ARCHIVE.filter((c) => c.recordType === recordFilter),
    [recordFilter]
  );

  const filteredProblems = useMemo(
    () =>
      platformFilter === 'All'
        ? SIMILAR_PROBLEMS
        : SIMILAR_PROBLEMS.filter((p) => p.platform === platformFilter),
    [platformFilter]
  );

  const nodeActive = (key: typeof frame.node) => frame.node === key;

  const boxFill = (key: typeof frame.node, idleFill = '#FFFFFF', activeFill = '#DBEAFE') =>
    nodeActive(key) ? activeFill : idleFill;
  const boxStroke = (key: typeof frame.node, idleStroke = '#CBD5E1', activeStroke = '#1D4ED8') =>
    nodeActive(key) ? activeStroke : idleStroke;
  const boxText = (key: typeof frame.node, activeText = '#1E3A8A') =>
    nodeActive(key) ? activeText : '#0F172A';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Editorial Header */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 font-medium">
          <span>Placement Blueprint</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>Equal Stack Sum Mastery</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>Greedy &amp; Multi-Pointer Track</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-slate-900 font-semibold">Powered By Kapil</span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-3xl space-y-2.5">
            <h1 className="font-display font-bold tracking-tight text-slate-950 text-[clamp(1.9rem,3.4vw,2.75rem)] leading-[1.1] text-balance">
              Interview Blueprint: Logic, Flowchart, Pseudocode &amp; Placement Archive
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Understand why Equal Stack Sum appears across campus drives and product interviews, step through the
              verified greedy flowchart and pseudocode live, review past company problem patterns transparently, and
              practice 16 verified problems across GeeksforGeeks, HackerRank, and LeetCode.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenLab}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Code2 className="w-3.5 h-3.5 text-teal-700" />
              <span>Java Lab Trace</span>
            </button>
            <button
              type="button"
              onClick={onOpenMocks}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Take 3 Mock Exams</span>
            </button>
          </div>
        </div>

        {/* Segmented Tab Navigation */}
        <div
          role="tablist"
          aria-label="Placement Blueprint sections"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/80 text-xs font-semibold"
        >
          {(
            [
              { id: 'logic', label: 'Logic, Flowchart & Pseudocode' },
              { id: 'importance', label: 'Why It Matters & Companies Ask' },
              { id: 'companies', label: 'Past Questions & Archive' },
              { id: 'similar', label: 'GFG · HackerRank · LeetCode' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={activeTab === tab.id}
              onClick={() => {
                setAutoPlay(false);
                setActiveTab(tab.id);
              }}
              className={`px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* TAB 1: LOGIC, INTERACTIVE FLOWCHART & PSEUDOCODE */}
      {activeTab === 'logic' && (
        <section className="space-y-8">
          {/* Interactive Flowchart + Synchronized Pseudocode Split */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            {/* Left: Interactive SVG Flowchart */}
            <div className="xl:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg text-slate-950">
                    Interactive Algorithm Flowchart
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    Step {safeFrameIdx + 1} of {trace.length} · Sums ({frame.sums[0]}, {frame.sums[1]}, {frame.sums[2]}) ·
                    Pointers i={frame.pointers[0]}, j={frame.pointers[1]}, k={frame.pointers[2]}
                  </p>
                </div>

                <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 text-xs font-semibold">
                  {FLOWCHART_SAMPLES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleSampleChange(s.id)}
                      className={`px-2.5 py-1.5 rounded-md cursor-pointer whitespace-nowrap transition-colors ${
                        sampleId === s.id
                          ? 'bg-white text-slate-950 shadow-sm'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Crisp Responsive SVG Flowchart */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 overflow-x-auto">
                <svg
                  viewBox="0 0 680 510"
                  role="img"
                  aria-label="Equal Stack Sum greedy algorithm flowchart"
                  className="w-full min-w-[540px] h-auto block"
                >
                  <defs>
                    <marker
                      id="bp-arrow"
                      viewBox="0 0 10 10"
                      refX="8.5"
                      refY="5"
                      markerWidth="6.5"
                      markerHeight="6.5"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B" />
                    </marker>
                  </defs>

                  {/* Connector lines */}
                  <line x1="280" y1="54" x2="280" y2="78" stroke="#64748B" strokeWidth="1.6" markerEnd="url(#bp-arrow)" />
                  <line x1="280" y1="130" x2="280" y2="156" stroke="#64748B" strokeWidth="1.6" markerEnd="url(#bp-arrow)" />

                  {/* checkEqual YES -> returnAns */}
                  <line x1="406" y1="196" x2="508" y2="196" stroke="#059669" strokeWidth="1.8" markerEnd="url(#bp-arrow)" />
                  <text x="456" y="188" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">YES</text>

                  {/* checkEqual NO -> checkEmpty */}
                  <line x1="280" y1="236" x2="280" y2="266" stroke="#64748B" strokeWidth="1.6" markerEnd="url(#bp-arrow)" />
                  <text x="294" y="255" fontSize="11" fontWeight="700" fill="#475569">NO</text>

                  {/* checkEmpty YES -> returnZero */}
                  <line x1="406" y1="306" x2="508" y2="306" stroke="#E11D48" strokeWidth="1.8" markerEnd="url(#bp-arrow)" />
                  <text x="456" y="298" textAnchor="middle" fontSize="11" fontWeight="700" fill="#BE123C">YES</text>

                  {/* checkEmpty NO -> split to 3 pops */}
                  <line x1="280" y1="346" x2="280" y2="372" stroke="#64748B" strokeWidth="1.6" />
                  <line x1="115" y1="372" x2="445" y2="372" stroke="#64748B" strokeWidth="1.6" />
                  <line x1="115" y1="372" x2="115" y2="394" stroke="#64748B" strokeWidth="1.6" markerEnd="url(#bp-arrow)" />
                  <line x1="280" y1="372" x2="280" y2="394" stroke="#64748B" strokeWidth="1.6" markerEnd="url(#bp-arrow)" />
                  <line x1="445" y1="372" x2="445" y2="394" stroke="#64748B" strokeWidth="1.6" markerEnd="url(#bp-arrow)" />
                  <text x="295" y="365" fontSize="11" fontWeight="700" fill="#475569">NO</text>

                  {/* Loop back bus from 3 pop boxes to above checkEqual */}
                  <line x1="115" y1="450" x2="115" y2="480" stroke="#64748B" strokeWidth="1.6" />
                  <line x1="280" y1="450" x2="280" y2="480" stroke="#64748B" strokeWidth="1.6" />
                  <line x1="445" y1="450" x2="445" y2="480" stroke="#64748B" strokeWidth="1.6" />
                  <line x1="26" y1="480" x2="445" y2="480" stroke="#64748B" strokeWidth="1.6" />
                  <line x1="26" y1="480" x2="26" y2="144" stroke="#64748B" strokeWidth="1.6" />
                  <line x1="26" y1="144" x2="274" y2="144" stroke="#64748B" strokeWidth="1.6" markerEnd="url(#bp-arrow)" />
                  <text x="36" y="320" fontSize="10" fontWeight="600" fill="#475569" transform="rotate(-90 36 320)">
                    Repeat loop
                  </text>

                  {/* START */}
                  <rect x="195" y="14" width="170" height="40" rx="20" fill="#0F172A" stroke="#0F172A" strokeWidth="1.5" />
                  <text x="280" y="39" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">
                    START · Read 3 Stacks
                  </text>

                  {/* INIT */}
                  <rect
                    x="105"
                    y="78"
                    width="350"
                    height="52"
                    rx="8"
                    fill={boxFill('init')}
                    stroke={boxStroke('init')}
                    strokeWidth={nodeActive('init') ? 2.4 : 1.5}
                  />
                  <text x="280" y="100" textAnchor="middle" fontSize="12" fontWeight="700" fill={boxText('init')}>
                    Compute sum1, sum2, sum3 (as 64-bit long)
                  </text>
                  <text x="280" y="118" textAnchor="middle" fontSize="11" fill="#475569">
                    Set top pointers i = 0, j = 0, k = 0
                  </text>

                  {/* CHECK EQUAL (Diamond) */}
                  <polygon
                    points="280,156 406,196 280,236 154,196"
                    fill={boxFill('checkEqual', '#FFFFFF', '#ECFDF5')}
                    stroke={boxStroke('checkEqual', '#CBD5E1', '#059669')}
                    strokeWidth={nodeActive('checkEqual') ? 2.4 : 1.5}
                  />
                  <text x="280" y="193" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={boxText('checkEqual', '#065F46')}>
                    sum1 == sum2
                  </text>
                  <text x="280" y="209" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={boxText('checkEqual', '#065F46')}>
                    &amp;&amp; sum2 == sum3 ?
                  </text>

                  {/* RETURN ANSWER */}
                  <rect
                    x="510"
                    y="170"
                    width="150"
                    height="52"
                    rx="24"
                    fill={boxFill('returnAns', '#ECFDF5', '#059669')}
                    stroke="#059669"
                    strokeWidth={nodeActive('returnAns') ? 2.6 : 1.6}
                  />
                  <text
                    x="585"
                    y="193"
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill={nodeActive('returnAns') ? '#FFFFFF' : '#065F46'}
                  >
                    RETURN sum1
                  </text>
                  <text
                    x="585"
                    y="210"
                    textAnchor="middle"
                    fontSize="10.5"
                    fill={nodeActive('returnAns') ? '#D1FAE5' : '#047857'}
                  >
                    Optimal equal sum
                  </text>

                  {/* CHECK EMPTY (Diamond) */}
                  <polygon
                    points="280,266 406,306 280,346 154,306"
                    fill={boxFill('checkEmpty', '#FFFFFF', '#FFFBEB')}
                    stroke={boxStroke('checkEmpty', '#CBD5E1', '#D97706')}
                    strokeWidth={nodeActive('checkEmpty') ? 2.4 : 1.5}
                  />
                  <text x="280" y="303" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={boxText('checkEmpty', '#92400E')}>
                    i==n1 || j==n2
                  </text>
                  <text x="280" y="319" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={boxText('checkEmpty', '#92400E')}>
                    || k==n3 ?
                  </text>

                  {/* RETURN ZERO */}
                  <rect
                    x="510"
                    y="280"
                    width="150"
                    height="52"
                    rx="24"
                    fill={boxFill('returnZero', '#FFF1F2', '#E11D48')}
                    stroke="#E11D48"
                    strokeWidth={nodeActive('returnZero') ? 2.6 : 1.6}
                  />
                  <text
                    x="585"
                    y="303"
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill={nodeActive('returnZero') ? '#FFFFFF' : '#9F1239'}
                  >
                    RETURN 0
                  </text>
                  <text
                    x="585"
                    y="320"
                    textAnchor="middle"
                    fontSize="10.5"
                    fill={nodeActive('returnZero') ? '#FFE4E6' : '#BE123C'}
                  >
                    No positive match
                  </text>

                  {/* POP 1 */}
                  <rect
                    x="48"
                    y="395"
                    width="134"
                    height="55"
                    rx="8"
                    fill={boxFill('pop1', '#FFFFFF', '#DBEAFE')}
                    stroke={boxStroke('pop1', '#93C5FD', '#1D4ED8')}
                    strokeWidth={nodeActive('pop1') ? 2.4 : 1.5}
                  />
                  <text x="115" y="416" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A8A">
                    sum1 largest
                  </text>
                  <text x="115" y="434" textAnchor="middle" fontSize="10.5" fill="#1E40AF">
                    sum1 -= S1[i++]
                  </text>

                  {/* POP 2 */}
                  <rect
                    x="213"
                    y="395"
                    width="134"
                    height="55"
                    rx="8"
                    fill={boxFill('pop2', '#FFFFFF', '#FEF3C7')}
                    stroke={boxStroke('pop2', '#FCD34D', '#B45309')}
                    strokeWidth={nodeActive('pop2') ? 2.4 : 1.5}
                  />
                  <text x="280" y="416" textAnchor="middle" fontSize="11" fontWeight="700" fill="#78350F">
                    sum2 largest
                  </text>
                  <text x="280" y="434" textAnchor="middle" fontSize="10.5" fill="#92400E">
                    sum2 -= S2[j++]
                  </text>

                  {/* POP 3 */}
                  <rect
                    x="378"
                    y="395"
                    width="134"
                    height="55"
                    rx="8"
                    fill={boxFill('pop3', '#FFFFFF', '#CCFBF1')}
                    stroke={boxStroke('pop3', '#5EEAD4', '#0F766E')}
                    strokeWidth={nodeActive('pop3') ? 2.4 : 1.5}
                  />
                  <text x="445" y="416" textAnchor="middle" fontSize="11" fontWeight="700" fill="#134E4A">
                    sum3 largest
                  </text>
                  <text x="445" y="434" textAnchor="middle" fontSize="10.5" fill="#115E59">
                    sum3 -= S3[k++]
                  </text>
                </svg>
              </div>

              {/* Live Step Narration & Playback Controls */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
                {frame.note}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setFrameIdx(0);
                    }}
                    aria-label="Reset flowchart trace"
                    className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={safeFrameIdx <= 0}
                    onClick={() => {
                      setAutoPlay(false);
                      setFrameIdx((idx) => Math.max(0, idx - 1));
                    }}
                    aria-label="Previous step"
                    className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (safeFrameIdx >= trace.length - 1) setFrameIdx(0);
                      setAutoPlay((p) => !p);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                    <span>{autoPlay ? 'Pause' : safeFrameIdx >= trace.length - 1 ? 'Replay' : 'Auto-Trace'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={safeFrameIdx >= trace.length - 1}
                    onClick={() => {
                      setAutoPlay(false);
                      setFrameIdx((idx) => Math.min(trace.length - 1, idx + 1));
                    }}
                    aria-label="Next step"
                    className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  Expected output: {activeSample.expectedOutput}
                </span>
              </div>
            </div>

            {/* Right: Synchronized Pseudocode */}
            <div className="xl:col-span-5 rounded-2xl bg-[#0F172A] text-slate-100 border border-slate-800 p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg text-white">Pseudocode</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Highlights sync live with the active flowchart node
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPseudocode}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-100 cursor-pointer whitespace-nowrap"
                >
                  {copiedPseudo ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPseudo ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-3.5 overflow-x-auto flex-1 font-mono text-[11.5px] leading-6">
                {PSEUDOCODE_LINES.map((row) => {
                  const active = row.flowNode === frame.node;
                  return (
                    <div
                      key={row.line}
                      className={`flex gap-3 px-2 rounded transition-colors whitespace-pre ${
                        active ? 'bg-blue-500/25 text-white font-semibold' : 'text-slate-300'
                      }`}
                    >
                      <span className="w-5 text-right select-none text-slate-500 shrink-0 tabular-nums">
                        {row.line}
                      </span>
                      <span>{row.text}</span>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                  <p className="text-slate-400">Time Complexity</p>
                  <p className="mt-1 font-mono font-semibold text-emerald-300">O(n₁ + n₂ + n₃)</p>
                </div>
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                  <p className="text-slate-400">Auxiliary Space</p>
                  <p className="mt-1 font-mono font-semibold text-amber-300">O(1) constant</p>
                </div>
              </div>
            </div>
          </div>

          {/* Core Logic & Exchange Argument Proof */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="font-display font-bold text-xl text-slate-950">
                Core Logic &amp; Greedy Correctness Proof
              </h2>
              <ol className="space-y-3 text-sm text-slate-700 leading-relaxed">
                <li>
                  <strong className="text-slate-950">1. Monotonic upper bound:</strong> Because all box weights are
                  positive (≥ 1), popping from any stack strictly shrinks its sum. Therefore the final equal sum can
                  never exceed <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">min(sum1, sum2, sum3)</code>.
                </li>
                <li>
                  <strong className="text-slate-950">2. Forced greedy choice:</strong> Any stack whose current sum is
                  strictly greater than the minimum cannot reach equilibrium without removing at least its top box. So
                  popping the top of the largest stack can never skip an optimal solution.
                </li>
                <li>
                  <strong className="text-slate-950">3. First match is maximum:</strong> Because sums only decrease as
                  pointers advance, the very first time <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">sum1 == sum2 == sum3</code>
                  holds must be the maximum possible equal sum.
                </li>
                <li>
                  <strong className="text-slate-950">4. Termination guarantee:</strong> Every loop step increments
                  exactly one of <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">i, j, k</code>.
                  Thus the loop terminates in at most <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">n₁ + n₂ + n₃</code> iterations.
                </li>
              </ol>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="font-display font-bold text-xl text-slate-950">
                Critical Edge Cases &amp; Pitfalls
              </h2>
              <ul className="space-y-3 text-sm text-slate-700 leading-relaxed">
                <li>
                  <strong className="text-slate-950">Check equality before empty:</strong> Even if all stacks start
                  empty, checking equality first returns <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">0</code> cleanly.
                </li>
                <li>
                  <strong className="text-slate-950">Use || not &amp;&amp; for empty guard:</strong> Once any single
                  stack hits 0 while sums differ, no positive match is possible—return 0 immediately.
                </li>
                <li>
                  <strong className="text-slate-950">Use 64-bit long sums:</strong> With <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">n ≤ 10⁵</code> and
                  <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded ml-1">w ≤ 10⁵</code>, totals hit <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">10¹⁰</code>, overflowing 32-bit int.
                </li>
                <li>
                  <strong className="text-slate-950">Negative weight failure:</strong> Greedy fails on negative
                  weights (e.g., <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">[5, -10, 6], [6], [6]</code>). Switch to suffix-sum HashSets.
                </li>
              </ul>
            </div>
          </div>

          {/* 4-Approach Complexity Table */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display font-bold text-xl text-slate-950">
                Approach Comparison Matrix
              </h2>
              <span className="text-xs text-slate-500">
                Know all 4 tradeoffs for senior interview follow-ups
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-4">Approach</th>
                    <th className="py-2.5 pr-4">Time Complexity</th>
                    <th className="py-2.5 pr-4">Extra Space</th>
                    <th className="py-2.5 pr-4">Negative Weights</th>
                    <th className="py-2.5">Interview Verdict</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {APPROACH_COMPARISON.map((row) => (
                    <tr key={row.approach} className="align-top">
                      <td className="py-3 pr-4 font-semibold text-slate-950">{row.approach}</td>
                      <td className="py-3 pr-4 font-mono text-xs text-slate-800 whitespace-nowrap tabular-nums">
                        {row.timeComplexity}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-slate-800 whitespace-nowrap tabular-nums">
                        {row.spaceComplexity}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600">{row.handlesNegatives}</td>
                      <td className="py-3 text-xs font-medium text-slate-800">{row.verdict}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: WHY IMPORTANT FOR PLACEMENTS & WHY COMPANIES ASK */}
      {activeTab === 'importance' && (
        <section className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PLACEMENT_IMPORTANCE_POINTS.map((item) => (
              <article
                key={item.num}
                className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <p className="font-mono text-xs font-semibold text-blue-700">
                    {item.num}. Placement &amp; DSA Significance
                  </p>
                  <h2 className="font-display font-bold text-lg text-slate-950 leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>
                </div>
                <p className="pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                  {item.dsaSkills}
                </p>
              </article>
            ))}
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display font-bold text-2xl text-slate-950">
                Why Companies Repeatedly Ask Equal Stack Sum
              </h2>
              <p className="text-sm text-slate-600">
                Four reasons hiring panels keep this classic question in online assessments and live DSA screens.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
              {WHY_COMPANIES_ASK_POINTS.map((pt) => (
                <div key={pt.num} className="space-y-2 border-t border-slate-200 pt-4">
                  <p className="font-mono text-xs font-semibold text-slate-500">{pt.num}</p>
                  <h3 className="font-display font-semibold text-base text-slate-950">{pt.angle}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{pt.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Progression Path */}
          <div className="rounded-2xl bg-slate-950 text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="font-display font-bold text-xl">
                Recommended Interview Follow-Up Drill
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Practice the 3-pointer solution in Algorithm Lab, test yourself against 45 placement MCQs across Easy,
                Medium, and Hard mock exams, then lock in your QR-verified Certificate and signed LOR.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onOpenMocks}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white text-slate-950 text-xs font-semibold hover:bg-slate-200 cursor-pointer whitespace-nowrap"
              >
                <span>Open Mock Exams</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onOpenAssessment}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 cursor-pointer whitespace-nowrap"
              >
                <span>25-MCQ Certification</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: PAST QUESTIONS & COMPANY ARCHIVE */}
      {activeTab === 'companies' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <h2 className="font-display font-bold text-2xl text-slate-950">
                Past Questions &amp; Company Pattern Archive
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Verified benchmark dates are clearly separated from recurring company OA / interview patterns. Expand any
                card for hints and step-by-step logic flow—no full code solutions shown.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/80 text-xs font-semibold">
                {(
                  [
                    { id: 'all', label: 'All Entries' },
                    { id: 'Verified Benchmark', label: 'Verified Dates' },
                    { id: 'OA / Interview Pattern', label: 'Company Patterns' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setRecordFilter(f.id)}
                    className={`px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap transition-colors ${
                      recordFilter === f.id
                        ? 'bg-white text-slate-950 shadow-sm'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const allOpen = filteredCompanies.every((c) => expandedCompanies[c.id]);
                  const next: Record<string, boolean> = { ...expandedCompanies };
                  filteredCompanies.forEach((c) => {
                    next[c.id] = !allOpen;
                  });
                  setExpandedCompanies(next);
                }}
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                {filteredCompanies.every((c) => expandedCompanies[c.id])
                  ? 'Collapse All Logic'
                  : 'Expand All Logic'}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {filteredCompanies.map((entry) => {
              const isOpen = !!expandedCompanies[entry.id];
              return (
                <article
                  key={entry.id}
                  className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <div className="flex flex-wrap items-center gap-2 font-medium">
                      <span className="font-semibold text-slate-950">{entry.company}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span>{entry.round}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-mono tabular-nums text-slate-700">{entry.timeframe}</span>
                    </div>
                    <span
                      className={`text-[11px] font-semibold ${
                        entry.recordType === 'Verified Benchmark' ? 'text-emerald-700' : 'text-blue-700'
                      }`}
                    >
                      {entry.recordType}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-lg text-slate-950">
                    {entry.problemTitle}
                  </h3>

                  <p className="text-sm text-slate-700 leading-relaxed">{entry.statement}</p>

                  <div className="pt-3 border-t border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                    <div className="md:col-span-8">
                      <span className="font-semibold text-slate-900">Variation &amp; follow-up: </span>
                      <span className="text-slate-600">{entry.variationAsked}</span>
                    </div>
                    <div className="md:col-span-4 md:text-right font-mono text-slate-700 tabular-nums">
                      {entry.expectedComplexity}
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[11px] text-slate-500">Source note: {entry.sourceNote}</p>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleCompanyLogic(entry.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                      <span>{isOpen ? 'Hide Hints & Logic Flow' : 'Show Hints & Logic Flow'}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-slate-600 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                  </div>

                  {isOpen && (
                    <div className="pt-4 mt-2 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs sm:text-sm">
                      <div className="lg:col-span-5 space-y-2">
                        <p className="font-semibold text-slate-950">Hints (Think First)</p>
                        <ul className="space-y-1.5 text-slate-700 leading-relaxed list-disc pl-4">
                          {entry.hints.map((hint, idx) => (
                            <li key={idx}>{hint}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="lg:col-span-7 space-y-2">
                        <p className="font-semibold text-slate-950">Logic Flow (No Full Solution)</p>
                        <ol className="space-y-1.5 text-slate-700 leading-relaxed list-decimal pl-5">
                          {entry.logicFlow.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 4: VERIFIED SIMILAR PROBLEMS (GFG, HACKERRANK, LEETCODE) */}
      {activeTab === 'similar' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <h2 className="font-display font-bold text-2xl text-slate-950">
                Similar Practice Problems ({filteredProblems.length})
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Verified GeeksforGeeks, HackerRank, and LeetCode links—each includes hints and step-by-step logic flow
                only (no full code solutions).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/80 text-xs font-semibold">
                {(['All', 'GeeksforGeeks', 'HackerRank', 'LeetCode'] as const).map((plat) => (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => setPlatformFilter(plat)}
                    className={`px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap transition-colors ${
                      platformFilter === plat
                        ? 'bg-white text-slate-950 shadow-sm'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {plat}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const allOpen = filteredProblems.every((p) => expandedProblems[p.id]);
                  const next: Record<string, boolean> = { ...expandedProblems };
                  filteredProblems.forEach((p) => {
                    next[p.id] = !allOpen;
                  });
                  setExpandedProblems(next);
                }}
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                {filteredProblems.every((p) => expandedProblems[p.id])
                  ? 'Collapse All Logic'
                  : 'Expand All Logic'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            {filteredProblems.map((prob) => {
              const isOpen = !!expandedProblems[prob.id];
              return (
                <article
                  key={prob.id}
                  className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-3 hover:border-slate-400 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span
                        className={`font-semibold ${
                          prob.platform === 'GeeksforGeeks'
                            ? 'text-emerald-700'
                            : prob.platform === 'HackerRank'
                            ? 'text-teal-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {prob.platform}
                      </span>
                      {prob.code && (
                        <>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="font-mono text-slate-700">{prob.code}</span>
                        </>
                      )}
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span>{prob.difficulty}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span>{prob.pattern}</span>
                    </div>

                    <h3 className="font-display font-bold text-base text-slate-950 leading-snug">
                      {prob.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {prob.whySimilar}
                    </p>
                  </div>

                  {isOpen && (
                    <div className="pt-3 border-t border-slate-200 space-y-3 text-xs">
                      <div className="space-y-1.5">
                        <p className="font-semibold text-slate-950">Hints</p>
                        <ul className="space-y-1 text-slate-700 leading-relaxed list-disc pl-4">
                          {prob.hints.map((hint, idx) => (
                            <li key={idx}>{hint}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-1.5">
                        <p className="font-semibold text-slate-950">Logic Flow (No Full Solution)</p>
                        <ol className="space-y-1 text-slate-700 leading-relaxed list-decimal pl-5">
                          {prob.logicFlow.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleProblemLogic(prob.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                      <span>{isOpen ? 'Hide Hints & Logic' : 'Hints & Logic Flow'}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-slate-600 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>

                    <a
                      href={prob.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0"
                    >
                      <span>Solve</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
