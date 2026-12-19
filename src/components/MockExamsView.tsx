import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Play,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  Target,
  XCircle,
} from 'lucide-react';
import { formatDateTime } from '../game/assessmentData';
import {
  MOCK_EXAMS,
  type MockAttemptRecord,
  type MockDifficulty,
  type MockExamMeta,
  type MockQuestion,
} from '../game/mockExamsData';

type Phase = 'HUB' | 'EXAM' | 'RESULT';

function shuffleList<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function fmtTimer(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

interface MockExamsViewProps {
  history: MockAttemptRecord[];
  onRecordAttempt: (attempt: MockAttemptRecord) => void;
  onOpenAssessment: () => void;
}

export const MockExamsView: React.FC<MockExamsViewProps> = ({
  history,
  onRecordAttempt,
  onOpenAssessment,
}) => {
  const [phase, setPhase] = useState<Phase>('HUB');
  const [activeExam, setActiveExam] = useState<MockExamMeta>(MOCK_EXAMS[0]);
  const [shuffleEnabled, setShuffleEnabled] = useState(false);

  const [questions, setQuestions] = useState<MockQuestion[]>(MOCK_EXAMS[0].questions);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [timeLeft, setTimeLeft] = useState(MOCK_EXAMS[0].durationSec);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [latestAttempt, setLatestAttempt] = useState<MockAttemptRecord | null>(null);
  const [showReview, setShowReview] = useState(true);

  const bestByExam = useMemo(() => {
    const map: Record<MockDifficulty, MockAttemptRecord | null> = {
      easy: null,
      medium: null,
      hard: null,
    };
    for (const rec of history) {
      const prev = map[rec.examId];
      if (!prev || rec.percent > prev.percent) {
        map[rec.examId] = rec;
      }
    }
    return map;
  }, [history]);

  const finishExam = useCallback(
    (examMeta: MockExamMeta, qs: MockQuestion[], ansMap: Record<string, number>, secsLeft: number) => {
      let correct = 0;
      for (const q of qs) {
        if (ansMap[q.id] === q.correctIndex) correct += 1;
      }
      const total = qs.length;
      const percent = Math.round((correct / total) * 100);
      const elapsed = Math.max(1, examMeta.durationSec - Math.max(0, secsLeft));
      const attempt: MockAttemptRecord = {
        id: `MOCK-${examMeta.id.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
        examId: examMeta.id,
        score: correct,
        total,
        percent,
        durationSec: elapsed,
        passed: percent >= examMeta.passPercent,
        completedAtIso: new Date().toISOString(),
      };
      onRecordAttempt(attempt);
      setLatestAttempt(attempt);
      setConfirmSubmit(false);
      setShowReview(true);
      setPhase('RESULT');
    },
    [onRecordAttempt]
  );

  // Countdown timer during active mock exam
  useEffect(() => {
    if (phase !== 'EXAM') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finishExam(activeExam, questions, answers, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, activeExam, questions, answers, finishExam]);

  // Keyboard shortcuts during exam (A-D / 1-4 / Left / Right)
  useEffect(() => {
    if (phase !== 'EXAM') return;
    const q = questions[currentIdx];
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const k = e.key.toLowerCase();
      if (k === '1' || k === 'a') setAnswers((p) => ({ ...p, [q.id]: 0 }));
      else if (k === '2' || k === 'b') setAnswers((p) => ({ ...p, [q.id]: 1 }));
      else if (k === '3' || k === 'c') setAnswers((p) => ({ ...p, [q.id]: 2 }));
      else if (k === '4' || k === 'd') setAnswers((p) => ({ ...p, [q.id]: 3 }));
      else if (e.key === 'ArrowRight') setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
      else if (e.key === 'ArrowLeft') setCurrentIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, questions, currentIdx]);

  const startExam = (exam: MockExamMeta) => {
    setActiveExam(exam);
    setQuestions(shuffleEnabled ? shuffleList(exam.questions) : exam.questions);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setTimeLeft(exam.durationSec);
    setConfirmSubmit(false);
    setLatestAttempt(null);
    setPhase('EXAM');
  };

  const answeredCount = useMemo(
    () => questions.filter((q) => answers[q.id] !== undefined).length,
    [questions, answers]
  );

  // --- HUB ---
  if (phase === 'HUB') {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-700 mb-1">
              Placement Preparation Track · Powered By Kapil
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
              3 Placement Mock Exams (45 Unique MCQs)
            </h1>
            <p className="mt-2 text-sm text-slate-600 max-w-2xl leading-relaxed">
              Three progressive, timed mock exams containing{' '}
              <strong>15 non-repeated placement-specific questions each</strong> — zero overlap with
              each other or with the 25-MCQ Certification Assessment.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={shuffleEnabled}
              onChange={(e) => setShuffleEnabled(e.target.checked)}
              className="w-4 h-4 rounded accent-blue-700"
            />
            <Shuffle className="w-3.5 h-3.5 text-slate-500" />
            <span>Shuffle questions</span>
          </label>
        </div>

        {/* 3 Tier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {MOCK_EXAMS.map((exam) => {
            const best = bestByExam[exam.id];
            const btnStyle =
              exam.id === 'easy'
                ? 'bg-emerald-700 hover:bg-emerald-600'
                : exam.id === 'medium'
                ? 'bg-blue-700 hover:bg-blue-600'
                : 'bg-slate-950 hover:bg-slate-800';

            return (
              <div
                key={exam.id}
                className={`rounded-2xl bg-white border ${exam.borderClass} p-6 flex flex-col justify-between gap-5 shadow-xs`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`font-semibold ${exam.accentClass}`}>{exam.badgeText}</span>
                    <span className="font-mono text-slate-500">Pass: {exam.passPercent}%</span>
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-xl text-slate-950">{exam.title}</h2>
                    <p className="text-xs text-slate-600 mt-1">{exam.subtitle}</p>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
                    <strong className="text-slate-700">Interview style:</strong>{' '}
                    {exam.targetCompanies}
                  </p>
                  {best && (
                    <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between text-xs">
                      <span className="text-slate-600">Best Score</span>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          best.passed ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {best.score}/{best.total} ({best.percent}%)
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => startExam(exam)}
                  className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-white text-xs font-semibold transition-colors cursor-pointer ${btnStyle}`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{best ? 'Retake Mock Exam' : `Start ${exam.id.toUpperCase()} Mock`}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Integrity & Question Guarantee Strip */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-xs space-y-0.5">
              <p className="font-semibold text-slate-950">
                70 Total Non-Repeated Questions Across Equilibrium
              </p>
              <p className="text-slate-600">
                15 Easy + 15 Medium + 15 Hard placement mock MCQs (45 unique) + 25 Certification
                Assessment MCQs. Shortcuts: <kbd className="font-mono">A–D</kbd> /{' '}
                <kbd className="font-mono">1–4</kbd> to answer, <kbd className="font-mono">←/→</kbd>{' '}
                to navigate.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAssessment}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs font-semibold hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Award className="w-4 h-4 text-amber-600" />
            <span>Go to 25-MCQ Certification</span>
          </button>
        </div>

        {/* Recent Mock Attempts */}
        {history.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display font-bold text-lg text-slate-950">
              Recent Mock Exam Attempts
            </h2>
            <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <tr>
                    <th className="py-3 px-4">Exam</th>
                    <th className="py-3 px-4">Score</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Time Used</th>
                    <th className="py-3 px-4">Completed At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.slice(0, 8).map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-semibold text-slate-900 capitalize">
                        Mock Exam — {rec.examId}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums font-semibold text-slate-900">
                        {rec.score}/{rec.total} ({rec.percent}%)
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-semibold ${
                            rec.passed ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {rec.passed ? 'Interview Ready' : 'Keep Practicing'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-600">
                        {fmtTimer(rec.durationSec)}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                        {formatDateTime(rec.completedAtIso)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    );
  }

  // --- ACTIVE TIMED EXAM ---
  if (phase === 'EXAM') {
    const q = questions[currentIdx];
    const selected = answers[q.id];
    const isFlagged = !!flagged[q.id];
    const urgent = timeLeft <= 120;

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        <div className="rounded-xl bg-white border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display font-bold text-sm text-slate-950">{activeExam.title}</p>
            <p className="text-xs text-slate-500 tabular-nums">
              {answeredCount}/{questions.length} answered · {q.companyStyle} style
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums px-2.5 py-1 rounded-lg ${
                urgent ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'text-slate-900'
              }`}
            >
              <Clock className="w-4 h-4" />
              {fmtTimer(timeLeft)}
            </span>
            <button
              type="button"
              onClick={() => {
                if (answeredCount < questions.length && !confirmSubmit) {
                  setConfirmSubmit(true);
                } else {
                  finishExam(activeExam, questions, answers, timeLeft);
                }
              }}
              className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              Submit Mock
            </button>
          </div>
        </div>

        {confirmSubmit && (
          <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950">
            <span>
              <strong>{questions.length - answeredCount}</strong> unanswered question(s) left.
              Unanswered items score 0.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmSubmit(false)}
                className="px-3 py-1.5 rounded-lg border border-amber-400 bg-white text-amber-900 font-semibold cursor-pointer"
              >
                Keep Reviewing
              </button>
              <button
                type="button"
                onClick={() => finishExam(activeExam, questions, answers, timeLeft)}
                className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-500 cursor-pointer"
              >
                Submit Anyway
              </button>
            </div>
          </div>
        )}

        <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
          <div
            style={{ width: `${(answeredCount / questions.length) * 100}%` }}
            className="h-full bg-blue-700 transition-all duration-200"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-slate-600 font-medium">
                <span className="font-mono font-bold text-slate-950 tabular-nums">
                  Q{currentIdx + 1}/{questions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{q.topic}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-blue-700">{q.companyStyle}</span>
              </div>
              <button
                type="button"
                onClick={() => setFlagged((p) => ({ ...p, [q.id]: !p[q.id] }))}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  isFlagged
                    ? 'bg-amber-100 text-amber-900'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{isFlagged ? 'Flagged' : 'Flag'}</span>
              </button>
            </div>

            <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-950 leading-snug">
              {q.prompt}
            </h2>

            <div className="space-y-2.5">
              {q.options.map((opt, idx) => {
                const active = selected === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setAnswers((p) => ({ ...p, [q.id]: idx }));
                      setConfirmSubmit(false);
                    }}
                    className={`w-full text-left rounded-xl border px-4 py-3 text-sm transition-all flex items-start gap-3 cursor-pointer ${
                      active
                        ? 'border-blue-700 bg-blue-50 text-slate-950 font-semibold ring-1 ring-blue-700'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`shrink-0 w-6 h-6 rounded-md font-mono text-xs font-bold flex items-center justify-center ${
                        active ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {['A', 'B', 'C', 'D'][idx]}
                    </span>
                    <span className="leading-snug pt-0.5">{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-600 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => finishExam(activeExam, questions, answers, timeLeft)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-600 cursor-pointer"
                >
                  <span>Finish &amp; View Scorecard</span>
                </button>
              )}
            </div>
          </div>

          {/* 1–15 Navigator */}
          <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-sm text-slate-950">Question Map</h3>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {answeredCount}/{questions.length}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((item, idx) => {
                const isAns = answers[item.id] !== undefined;
                const isFl = !!flagged[item.id];
                const isCur = idx === currentIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-9 rounded-lg font-mono text-xs font-semibold tabular-nums border cursor-pointer ${
                      isCur
                        ? 'bg-slate-950 border-slate-950 text-white'
                        : isFl
                        ? 'bg-amber-100 border-amber-400 text-amber-900'
                        : isAns
                        ? 'bg-blue-50 border-blue-400 text-blue-900'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setPhase('HUB')}
              className="w-full py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Exit to Mock Hub
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- RESULT & REVIEW ---
  if (!latestAttempt) return null;
  const rating =
    latestAttempt.percent >= 85
      ? 'Bar-Raiser Ready'
      : latestAttempt.passed
      ? 'Interview Ready'
      : 'Needs Focused Revision';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Target className="w-4 h-4 text-blue-700" />
            <span>{activeExam.title}</span>
            <span aria-hidden="true">·</span>
            <span className={latestAttempt.passed ? 'text-emerald-700' : 'text-amber-700'}>
              {rating}
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-950 tabular-nums">
            {latestAttempt.score} / {latestAttempt.total} ({latestAttempt.percent}%)
          </h1>
          <p className="font-mono text-xs text-slate-500 tabular-nums">
            Time used: {fmtTimer(latestAttempt.durationSec)} · Benchmark: {activeExam.passPercent}%
            · {formatDateTime(latestAttempt.completedAtIso)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => startExam(activeExam)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake</span>
          </button>
          <button
            type="button"
            onClick={() => setPhase('HUB')}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
          >
            All 3 Mock Exams
          </button>
          <button
            type="button"
            onClick={onOpenAssessment}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-600 cursor-pointer"
          >
            <Award className="w-4 h-4" />
            <span>25-MCQ Cert &amp; LOR</span>
          </button>
        </div>
      </div>

      {/* Full Answer Key & Placement Rationales */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-slate-950">
            Answer Key &amp; Interview Rationales ({questions.length} Questions)
          </h2>
          <button
            type="button"
            onClick={() => setShowReview((v) => !v)}
            className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            {showReview ? 'Hide review' : 'Show review'}
          </button>
        </div>

        {showReview && (
          <div className="space-y-3">
            {questions.map((q, idx) => {
              const picked = answers[q.id];
              const isCorrect = picked === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="rounded-xl bg-white border border-slate-200 p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-[11px] font-semibold text-slate-500">
                        {q.topic} · <span className="text-blue-700">{q.companyStyle}</span>
                      </p>
                      <p className="text-sm font-semibold text-slate-950">
                        {idx + 1}. {q.prompt}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 shrink-0 text-xs font-semibold ${
                        isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                      {isCorrect ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700">
                    Correct:{' '}
                    <strong className="text-emerald-800">
                      {['A', 'B', 'C', 'D'][q.correctIndex]}. {q.options[q.correctIndex]}
                    </strong>
                    {!isCorrect && picked !== undefined && (
                      <>
                        {' '}· Yours:{' '}
                        <strong className="text-rose-700">
                          {['A', 'B', 'C', 'D'][picked]}. {q.options[picked]}
                        </strong>
                      </>
                    )}
                    {picked === undefined && (
                      <span className="text-amber-700 font-semibold"> · Unanswered</span>
                    )}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
