import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileText,
  Flag,
  LogOut,
  Play,
  RotateCcw,
  Shuffle,
  User,
  XCircle,
} from 'lucide-react';
import {
  ASSESSMENT_QUESTIONS,
  BONUS_BADGES,
  computeBonusBadges,
  formatDateTime,
  generateCredentialId,
  getBadgeTier,
  PASS_PERCENT,
  type AssessmentRecord,
  type McqCategory,
  type McqQuestion,
} from '../game/assessmentData';
import {
  downloadCanvasAsPng,
  ensureBrandLogoLoaded,
  renderBadgeCanvas,
  renderCertificateCanvas,
  renderLorCanvas,
} from '../game/certificateRenderer';
import { type LearnerProfile } from '../game/storage';
import { DemoCredentialsSection } from './DemoCredentialsSection';
import { GoogleSignInButton } from './GoogleSignInButton';

type Phase = 'INTRO' | 'EXAM' | 'RESULTS';

function shuffleQuestions(list: McqQuestion[]): McqQuestion[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface AssessmentViewProps {
  profile: LearnerProfile | null;
  history: AssessmentRecord[];
  onGoogleSignIn: () => void | Promise<void>;
  authBusy?: boolean;
  authError?: string | null;
  onSaveProfile: (name: string, org?: string) => void;
  onRecordCreated: (record: AssessmentRecord) => void;
  onLogOff: () => void;
  onOpenProfileControls: () => void;
  profileResetToken: number;
}

export const AssessmentView: React.FC<AssessmentViewProps> = ({
  profile,
  history,
  onGoogleSignIn,
  authBusy = false,
  authError = null,
  onSaveProfile,
  onRecordCreated,
  onLogOff,
  onOpenProfileControls,
  profileResetToken,
}) => {
  const [phase, setPhase] = useState<Phase>('INTRO');
  const [learnerName, setLearnerName] = useState(profile?.name ?? '');
  const [learnerOrg, setLearnerOrg] = useState(profile?.org ?? '');
  const [nameError, setNameError] = useState<string | null>(null);
  const [shuffleEnabled, setShuffleEnabled] = useState(false);

  const [questions, setQuestions] = useState<McqQuestion[]>(ASSESSMENT_QUESTIONS);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const [nowStr, setNowStr] = useState(() => formatDateTime(new Date()));
  const [activeRecord, setActiveRecord] = useState<AssessmentRecord | null>(null);
  const [showReview, setShowReview] = useState(true);

  useEffect(() => {
    setLearnerName(profile?.name ?? '');
    setLearnerOrg(profile?.org ?? '');
  }, [profile]);

  useEffect(() => {
    if (profileResetToken > 0) {
      setPhase('INTRO');
      setLearnerName('');
      setLearnerOrg('');
      setActiveRecord(null);
      setAnswers({});
      setFlagged({});
      setConfirmSubmit(false);
    }
  }, [profileResetToken]);

  const certCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const badgeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [resultDocTab, setResultDocTab] = useState<'cert' | 'lor'>('cert');

  // Live real-time date & time clock
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowStr(formatDateTime(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Exam elapsed timer
  useEffect(() => {
    if (phase !== 'EXAM') return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  // Draw live PNG preview canvases on Results view (with official brand logo hydration)
  useEffect(() => {
    if (phase !== 'RESULTS' || !activeRecord) return;
    let active = true;
    const drawAll = (img?: HTMLImageElement | null) => {
      if (certCanvasRef.current) {
        renderCertificateCanvas(certCanvasRef.current, activeRecord, img);
      }
      if (lorCanvasRef.current) {
        renderLorCanvas(lorCanvasRef.current, activeRecord, img);
      }
      if (badgeCanvasRef.current) {
        renderBadgeCanvas(badgeCanvasRef.current, activeRecord, img);
      }
    };
    drawAll();
    ensureBrandLogoLoaded().then((img) => {
      if (active && img) drawAll(img);
    });
    return () => {
      active = false;
    };
  }, [phase, activeRecord]);

  // Keyboard shortcuts during exam (A-D / 1-4 / Left / Right)
  useEffect(() => {
    if (phase !== 'EXAM') return;
    const q = questions[currentIdx];
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const key = e.key.toLowerCase();
      if (key === '1' || key === 'a') setAnswers((p) => ({ ...p, [q.id]: 0 }));
      else if (key === '2' || key === 'b') setAnswers((p) => ({ ...p, [q.id]: 1 }));
      else if (key === '3' || key === 'c') setAnswers((p) => ({ ...p, [q.id]: 2 }));
      else if (key === '4' || key === 'd') setAnswers((p) => ({ ...p, [q.id]: 3 }));
      else if (e.key === 'ArrowRight') setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
      else if (e.key === 'ArrowLeft') setCurrentIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, questions, currentIdx]);

  const answeredCount = useMemo(
    () => questions.filter((q) => answers[q.id] !== undefined).length,
    [questions, answers]
  );

  const isGoogleUser = profile?.provider === 'google' && !!profile.uid;

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isGoogleUser) {
      setNameError('Please sign in with Google to start the certification assessment.');
      return;
    }
    if (learnerName.trim().length < 2) {
      setNameError('Please enter your full name (at least 2 characters) for your certificate.');
      return;
    }
    setNameError(null);
    onSaveProfile(learnerName.trim(), learnerOrg.trim() || undefined);
    setQuestions(shuffleEnabled ? shuffleQuestions(ASSESSMENT_QUESTIONS) : ASSESSMENT_QUESTIONS);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setElapsedSec(0);
    setConfirmSubmit(false);
    setActiveRecord(null);
    setPhase('EXAM');
  };

  const finalizeAssessment = () => {
    const categoryScores: Record<McqCategory, { correct: number; total: number }> = {
      'Core Rules': { correct: 0, total: 0 },
      'Dry Run': { correct: 0, total: 0 },
      'Greedy Proof': { correct: 0, total: 0 },
      Complexity: { correct: 0, total: 0 },
      'Java Code': { correct: 0, total: 0 },
      'Edge Cases': { correct: 0, total: 0 },
      'System Design': { correct: 0, total: 0 },
    };

    let correctCount = 0;
    for (const q of questions) {
      categoryScores[q.category].total += 1;
      if (answers[q.id] === q.correctIndex) {
        correctCount += 1;
        categoryScores[q.category].correct += 1;
      }
    }

    const total = questions.length;
    const percent = Math.round((correctCount / total) * 100);
    const issuedAtIso = new Date().toISOString();
    const tier = getBadgeTier(percent);
    const bonusBadgeIds = computeBonusBadges(correctCount, total, elapsedSec, categoryScores);

    const record: AssessmentRecord = {
      id: generateCredentialId(learnerName.trim(), correctCount, issuedAtIso),
      learnerName: learnerName.trim(),
      learnerOrg: learnerOrg.trim() || undefined,
      score: correctCount,
      total,
      percent,
      durationSec: Math.max(1, elapsedSec),
      issuedAtIso,
      badgeTierId: tier.id,
      bonusBadgeIds,
      categoryScores,
      isDemo: false,
    };

    onRecordCreated(record);
    setActiveRecord(record);
    setConfirmSubmit(false);
    setPhase('RESULTS');
  };

  const handleSubmitAttempt = () => {
    if (answeredCount < questions.length && !confirmSubmit) {
      setConfirmSubmit(true);
      return;
    }
    finalizeAssessment();
  };

  const fmtTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleDownloadCertificate = () => {
    if (!certCanvasRef.current || !activeRecord) return;
    const slug = activeRecord.learnerName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadCanvasAsPng(certCanvasRef.current, `equilibrium-certificate-${slug}.png`);
  };

  const handleDownloadLor = () => {
    if (!lorCanvasRef.current || !activeRecord) return;
    const slug = activeRecord.learnerName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadCanvasAsPng(lorCanvasRef.current, `equilibrium-lor-${slug}.png`);
  };

  const handleDownloadBadge = () => {
    if (!badgeCanvasRef.current || !activeRecord) return;
    const slug = activeRecord.learnerName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadCanvasAsPng(badgeCanvasRef.current, `equilibrium-badge-${slug}.png`);
  };

  // --- PHASE 1: LEARNER REGISTRATION ---
  if (phase === 'INTRO') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-700 mb-1">
              Industry-Standard Assessment · Powered By Kapil
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
              Greedy Equal Stack Sum Certification
            </h1>
            <p className="mt-2 text-sm text-slate-600 max-w-2xl leading-relaxed">
              Answer 25 structured MCQs covering core rules, dry-run traces, greedy optimality
              proofs, complexity analysis, Java implementation, edge cases, and system design.
              Earn verified badges and download your personalized PNG certificate stamped with the
              real date and time.
            </p>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-right shrink-0">
            <p className="text-[11px] font-medium text-slate-500">Live Local Time</p>
            <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums mt-0.5">
              {nowStr}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Registration Form */}
          <div className="lg:col-span-7 space-y-5">
            {/* Active Session & Quick Logoff/Reset Strip */}
            <div className="rounded-xl bg-white border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                {profile?.photoURL ? (
                  <img
                    src={profile.photoURL}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full border border-slate-300 object-cover shrink-0"
                  />
                ) : (
                  <User className="w-4 h-4 text-slate-500 shrink-0" />
                )}
                <span className="truncate text-slate-700">
                  {profile ? (
                    <>
                      Signed in as <strong className="text-slate-950">{profile.name}</strong>
                      {profile.email ? ` (${profile.email})` : ''}
                    </>
                  ) : (
                    'Sign in with Google to sync verified certificates & badges'
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {profile && (
                  <button
                    type="button"
                    onClick={onLogOff}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Off</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenProfileControls}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-800 font-semibold hover:bg-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset / Profile</span>
                </button>
              </div>
            </div>

            {!isGoogleUser ? (
              <div className="rounded-2xl bg-blue-50/70 border border-blue-200 p-6 space-y-4 shadow-xs">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-blue-700">
                    Google Sign-In Required
                  </p>
                  <h2 className="font-display font-bold text-xl text-slate-950">
                    Sign In with Google to Start Assessment
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    Only verified Google accounts are permitted to take the 25-MCQ certification
                    exam and download official, unwatermarked, SHA-256 verified Badges,
                    Certificates, and signed LORs.
                  </p>
                </div>
                <GoogleSignInButton
                  label="Sign Up / Continue with Google"
                  onClick={onGoogleSignIn}
                  loading={authBusy}
                  error={authError}
                />
                {nameError && <p className="text-xs text-rose-700 font-medium">{nameError}</p>}
              </div>
            ) : (
              <form
                onSubmit={handleStart}
                className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-xs"
              >
                <h2 className="font-display font-bold text-lg text-slate-950">
                  Confirm Learner Details for Certificate
                </h2>

                <div className="space-y-1.5">
                  <label htmlFor="learner-name" className="block text-xs font-semibold text-slate-800">
                    Full Name (printed on certificate &amp; badge) *
                  </label>
                  <input
                    id="learner-name"
                    type="text"
                    value={learnerName}
                    onChange={(e) => {
                      setLearnerName(e.target.value);
                      if (nameError) setNameError(null);
                    }}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  />
                  {nameError && <p className="text-xs text-rose-700 font-medium">{nameError}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="learner-org" className="block text-xs font-semibold text-slate-800">
                    Organization / College / Roll ID (optional)
                  </label>
                  <input
                    id="learner-org"
                    type="text"
                    value={learnerOrg}
                    onChange={(e) => setLearnerOrg(e.target.value)}
                    placeholder="e.g. B.Tech CSE · Batch 2026"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={shuffleEnabled}
                    onChange={(e) => setShuffleEnabled(e.target.checked)}
                    className="w-4 h-4 rounded accent-blue-700"
                  />
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Shuffle className="w-3.5 h-3.5 text-slate-500" />
                    Shuffle question order
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-600 transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start 25-MCQ Assessment</span>
                </button>
              </form>
            )}
          </div>

          {/* Badge Tiers & Criteria */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-950">
              Badge Tiers &amp; Standards
            </h2>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-100">
                <div>
                  <p className="font-semibold text-emerald-800">Equilibrium Grandmaster</p>
                  <p className="text-slate-500">Certificate + Gold-accented crest</p>
                </div>
                <span className="font-mono font-bold text-slate-900 tabular-nums">92–100%</span>
              </li>
              <li className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-100">
                <div>
                  <p className="font-semibold text-blue-800">Greedy Strategist</p>
                  <p className="text-slate-500">Certificate + Cobalt badge</p>
                </div>
                <span className="font-mono font-bold text-slate-900 tabular-nums">80–91%</span>
              </li>
              <li className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-100">
                <div>
                  <p className="font-semibold text-teal-800">Stack Architect</p>
                  <p className="text-slate-500">Certificate + Teal badge (Pass)</p>
                </div>
                <span className="font-mono font-bold text-slate-900 tabular-nums">60–79%</span>
              </li>
              <li className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-700">Algorithm Explorer</p>
                  <p className="text-slate-500">Completion badge · retry for certificate</p>
                </div>
                <span className="font-mono font-bold text-slate-600 tabular-nums">&lt; 60%</span>
              </li>
            </ul>
            <p className="text-[11px] text-slate-500 pt-1">
              Keyboard shortcuts during test: press <kbd className="font-mono">A–D</kbd> or{' '}
              <kbd className="font-mono">1–4</kbd> to answer, <kbd className="font-mono">← / →</kbd>{' '}
              to switch questions.
            </p>
          </div>
        </div>

        {/* Saved Attempt History */}
        {history.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display font-bold text-lg text-slate-950">
              Recent Credentials
            </h2>
            <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <tr>
                    <th className="py-3 px-4">Learner</th>
                    <th className="py-3 px-4">Badge Tier</th>
                    <th className="py-3 px-4">Score</th>
                    <th className="py-3 px-4">Issued Date &amp; Time</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.slice(0, 6).map((rec) => {
                    const tier = getBadgeTier(rec.percent);
                    return (
                      <tr key={`${rec.id}-${rec.issuedAtIso}`} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-semibold text-slate-900">{rec.learnerName}</td>
                        <td className="py-3 px-4 text-slate-700">{tier.title}</td>
                        <td className="py-3 px-4 font-mono tabular-nums font-semibold text-slate-900">
                          {rec.score}/{rec.total} ({rec.percent}%)
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                          {formatDateTime(rec.issuedAtIso)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveRecord(rec);
                              setShowReview(false);
                              setPhase('RESULTS');
                            }}
                            className="text-blue-700 font-semibold hover:underline cursor-pointer whitespace-nowrap"
                          >
                            View PNG
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Credential Format Preview (no downloads until test is completed) */}
        <div className="pt-4 border-t border-slate-200">
          <DemoCredentialsSection
            defaultName={learnerName || profile?.name}
            defaultOrg={learnerOrg || profile?.org}
            onGoogleSignIn={onGoogleSignIn}
            isGoogleSignedIn={profile?.provider === 'google'}
            authBusy={authBusy}
            authError={authError}
          />
        </div>
      </div>
    );
  }

  // --- PHASE 2: ACTIVE 25-MCQ EXAM ---
  if (phase === 'EXAM') {
    const q = questions[currentIdx];
    const selected = answers[q.id];
    const isFlagged = !!flagged[q.id];
    const progressPct = (answeredCount / questions.length) * 100;

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Exam Header Bar */}
        <div className="rounded-xl bg-white border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">
              Candidate: <strong className="text-slate-900">{learnerName}</strong>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="tabular-nums">{answeredCount}/25 answered</span>
            </p>
            <p className="font-mono text-[11px] text-slate-500 tabular-nums mt-0.5">{nowStr}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              <Clock className="w-4 h-4 text-blue-700" />
              {fmtTimer(elapsedSec)}
            </span>
            <button
              type="button"
              onClick={handleSubmitAttempt}
              className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              Submit Assessment
            </button>
          </div>
        </div>

        {/* Inline Unanswered Warning */}
        {confirmSubmit && (
          <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950">
            <span>
              You have <strong>{questions.length - answeredCount}</strong> unanswered question(s).
              Unanswered items are scored as incorrect.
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
                onClick={finalizeAssessment}
                className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-500 cursor-pointer"
              >
                Submit Anyway
              </button>
            </div>
          </div>
        )}

        {/* Progress Track */}
        <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
          <div
            style={{ width: `${progressPct}%` }}
            className="h-full bg-blue-700 transition-all duration-200"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Question Card */}
          <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-slate-600 font-medium">
                <span className="font-mono font-bold text-slate-950 tabular-nums">
                  Question {currentIdx + 1} of {questions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{q.category}</span>
                <span aria-hidden="true">·</span>
                <span>{q.difficulty}</span>
              </div>

              <button
                type="button"
                onClick={() => setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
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
                const letter = ['A', 'B', 'C', 'D'][idx];
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, [q.id]: idx }));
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
                      {letter}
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
                  onClick={handleSubmitAttempt}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-600 cursor-pointer"
                >
                  <span>Finish &amp; Claim Badge</span>
                </button>
              )}
            </div>
          </div>

          {/* 1–25 Navigator Grid */}
          <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-sm text-slate-950">
                Question Map
              </h3>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {answeredCount}/25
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
                    className={`h-9 rounded-lg font-mono text-xs font-semibold tabular-nums border transition-colors cursor-pointer relative ${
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

            <div className="text-[11px] text-slate-500 space-y-1 pt-2 border-t border-slate-100">
              <p>Blue = Answered · Amber = Flagged · Dark = Current</p>
              <p>Powered By Kapil · Assessment Engine</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- PHASE 3: RESULTS, BADGES & PNG CERTIFICATE STUDIO ---
  if (!activeRecord) return null;
  const tier = getBadgeTier(activeRecord.percent);
  const credentialId = generateCredentialId(
    activeRecord.learnerName,
    activeRecord.score,
    activeRecord.issuedAtIso
  );
  const canDownloadCert = activeRecord.percent >= PASS_PERCENT;
  const earnedBonuses = BONUS_BADGES.filter((b) => activeRecord.bonusBadgeIds.includes(b.id));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      {/* Summary Header */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Award className="w-4 h-4 text-amber-600" />
            <span>{tier.title}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{credentialId}</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-950">
            {activeRecord.learnerName} — {activeRecord.score}/{activeRecord.total} ({activeRecord.percent}%)
          </h1>
          <p className="text-xs text-slate-500 font-mono tabular-nums">
            Issued: {formatDateTime(activeRecord.issuedAtIso)} · Duration: {fmtTimer(activeRecord.durationSec)} · Powered By Kapil
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canDownloadCert && (
            <>
              <button
                type="button"
                onClick={handleDownloadCertificate}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-600 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Certificate PNG</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadLor}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-600 cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-4 h-4" />
                <span>LOR PNG (Signed)</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleDownloadBadge}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Badge PNG</span>
          </button>
          <button
            type="button"
            onClick={() => setPhase('INTRO')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake</span>
          </button>
          <button
            type="button"
            onClick={onOpenProfileControls}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Off / Reset</span>
          </button>
        </div>
      </div>

      {/* Live Preview Canvases: Certificate | LOR + Badge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1">
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200 font-semibold">
              <button
                type="button"
                onClick={() => setResultDocTab('cert')}
                className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
                  resultDocTab === 'cert'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Certificate (1600×1130)
              </button>
              <button
                type="button"
                onClick={() => setResultDocTab('lor')}
                className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
                  resultDocTab === 'lor'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Letter of Recommendation
              </button>
            </div>
            <span className="text-slate-500">
              {canDownloadCert ? 'Signed by Kapil · Brand Logo Embedded' : 'Score 60%+ to unlock Certificate & LOR'}
            </span>
          </div>
          <canvas
            ref={certCanvasRef}
            className={`w-full h-auto rounded-xl border border-slate-200 bg-slate-50 ${
              resultDocTab === 'cert' ? 'block' : 'hidden'
            }`}
          />
          <canvas
            ref={lorCanvasRef}
            className={`w-full h-auto rounded-xl border border-slate-200 bg-white ${
              resultDocTab === 'lor' ? 'block' : 'hidden'
            }`}
          />
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs px-1">
            <span className="font-semibold text-slate-900">Badge Preview (900 × 900 PNG)</span>
            <span className="font-mono text-slate-500">{activeRecord.percent}%</span>
          </div>
          <canvas
            ref={badgeCanvasRef}
            className="w-full h-auto rounded-xl border border-slate-200 bg-slate-900"
          />
        </div>
      </div>

      {/* Bonus Badges Earned */}
      {earnedBonuses.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display font-bold text-lg text-slate-950">Bonus Mastery Badges</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {earnedBonuses.map((b) => (
              <div key={b.id} className="rounded-xl bg-white border border-slate-200 p-4">
                <p className="font-display font-semibold text-sm text-slate-950">{b.title}</p>
                <p className="text-xs text-slate-600 mt-1">{b.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Category Breakdown */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
        <h2 className="font-display font-bold text-lg text-slate-950">Category Performance</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(Object.entries(activeRecord.categoryScores) as Array<
            [McqCategory, { correct: number; total: number }]
          >).map(([cat, stat]) => {
            const pct = stat.total === 0 ? 0 : Math.round((stat.correct / stat.total) * 100);
            return (
              <div key={cat} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{cat}</span>
                  <span className="font-mono text-slate-600 tabular-nums">
                    {stat.correct}/{stat.total} ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-full rounded-full ${
                      pct >= 80 ? 'bg-emerald-600' : pct >= 60 ? 'bg-blue-600' : 'bg-amber-500'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Answer Key & Rationale Review (only shown right after completing a live attempt) */}
      {Object.keys(answers).length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-slate-950">
              Detailed Answer Review (25 Questions)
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
                      <p className="text-sm font-semibold text-slate-950">
                        {idx + 1}. {q.prompt}
                      </p>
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
                      Correct Answer:{' '}
                      <strong className="text-emerald-800">
                        {['A', 'B', 'C', 'D'][q.correctIndex]}. {q.options[q.correctIndex]}
                      </strong>
                      {!isCorrect && picked !== undefined && (
                        <>
                          {' '}· Your Answer:{' '}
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
      )}
    </div>
  );
};
