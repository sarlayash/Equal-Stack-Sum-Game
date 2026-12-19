import React, { useState } from 'react';
import { ArrowRight, Award, BookOpen, ClipboardCheck, Code2, Eye, FileText, Film, Play, RotateCw, Star, User, Zap } from 'lucide-react';
import { FOUNDER_NAME, FOUNDER_NOTE_LANDING, FOUNDER_TITLE } from '../game/assessmentData';
import { CAMPAIGN_LEVELS } from '../game/levels';
import type { LearnerProfile } from '../game/storage';
import type { SavedStats } from '../game/types';
import heroBayImg from '../assets/images/foundry_bay_hero_1797649194205.jpg';
import { BrandLogo } from './BrandLogo';
import { GoogleSignInButton } from './GoogleSignInButton';
import { PWAInstallButton } from './PWAInstallButton';
import { QrShareCard } from './QrShareCard';

interface TitleScreenProps {
  stats: SavedStats;
  profile: LearnerProfile | null;
  liveDateTime: string;
  onGoogleSignIn: () => void | Promise<void>;
  authBusy?: boolean;
  authError?: string | null;
  onStartCampaign: () => void;
  onStartArcade: () => void;
  onOpenLab: () => void;
  onOpenIde: () => void;
  onOpenLevels: () => void;
  onOpenProblem: () => void;
  onOpenBlueprint: () => void;
  onOpenMocks: () => void;
  onOpenAssessment: () => void;
  onOpenDemoCredentials: () => void;
  onOpenProfile: () => void;
  onOpenTeaser: () => void;
  onPlaySample: (sampleIndex: 0 | 1) => void;
}

const HERO_IMG_SRC = heroBayImg;

export const TitleScreen: React.FC<TitleScreenProps> = ({
  stats,
  profile,
  liveDateTime,
  onGoogleSignIn,
  authBusy = false,
  authError = null,
  onStartCampaign,
  onStartArcade,
  onOpenLab,
  onOpenIde,
  onOpenLevels,
  onOpenProblem,
  onOpenBlueprint,
  onOpenMocks,
  onOpenAssessment,
  onOpenDemoCredentials,
  onOpenProfile,
  onOpenTeaser,
  onPlaySample,
}) => {
  const [heroError, setHeroError] = useState(false);

  const totalStars = Object.values(stats.levelProgress).reduce((acc, p) => acc + p.stars, 0);
  const maxStars = CAMPAIGN_LEVELS.length * 3;
  const completedCount = Object.values(stats.levelProgress).filter((p) => p.completed).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      {/* Main Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left: Crisp Editorial Title + Primary Controls */}
        <div className="lg:col-span-6 flex flex-col justify-between py-2">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <BrandLogo size="md" />
              <div className="text-xs text-slate-600 font-medium">
                <span>Greedy Algorithm</span>
                <span aria-hidden="true" className="mx-1.5 text-slate-400">·</span>
                <span>Equal Stack Sum</span>
                <span aria-hidden="true" className="mx-1.5 text-slate-400">·</span>
                <span className="text-slate-900 font-semibold">Powered By Kapil</span>
              </div>
            </div>

            <h1 className="font-display font-bold tracking-tight text-slate-950 text-[clamp(2.35rem,4.5vw,3.65rem)] leading-[1.06] text-balance">
              Trim the heaviest stack. Lock the highest sum.
            </h1>

            <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
              Remove boxes only from the top of three weighted stacks until all three scales match.
              Every decision tests the greedy invariant: pop from the largest current sum to reach
              the maximum possible equal sum in linear time.
            </p>

            {/* Primary Action Cluster */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartCampaign}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-600 transition-colors shadow-sm cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{completedCount > 0 ? 'Continue Campaign' : 'Play Campaign'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenTeaser}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-950 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
              >
                <Film className="w-4 h-4 text-amber-400" />
                <span>30s Intro (EN / हिन्दी)</span>
              </button>

              <button
                type="button"
                onClick={onOpenMocks}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-blue-300 text-blue-900 text-sm font-semibold hover:bg-blue-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ClipboardCheck className="w-4 h-4 text-blue-700" />
                <span>3 Mock Exams (45 MCQs)</span>
              </button>

              <button
                type="button"
                onClick={onOpenAssessment}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Award className="w-4 h-4 text-emerald-700" />
                <span>25-MCQ Test</span>
              </button>

              <button
                type="button"
                onClick={onStartArcade}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-slate-700 text-sm font-semibold hover:bg-slate-200/60 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Zap className="w-4 h-4 text-amber-600" />
                <span>Arcade Rush</span>
              </button>

              <button
                type="button"
                onClick={onOpenLab}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-slate-700 text-sm font-semibold hover:bg-slate-200/60 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Code2 className="w-4 h-4 text-teal-700" />
                <span>Algorithm Lab</span>
              </button>

              <button
                type="button"
                onClick={onOpenIde}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-950 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Code2 className="w-4 h-4 text-amber-400" />
                <span>Code IDE (4 Langs)</span>
              </button>

              <button
                type="button"
                onClick={onOpenBlueprint}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 text-blue-700" />
                <span>Placement Blueprint</span>
              </button>

              <button
                type="button"
                onClick={onOpenDemoCredentials}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-sm font-semibold hover:bg-emerald-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Eye className="w-4 h-4 text-emerald-700" />
                <span>Preview Badges &amp; Certs</span>
              </button>

              <PWAInstallButton />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
              <span className="font-mono tabular-nums">{liveDateTime}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              {profile?.provider === 'google' ? (
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 hover:text-blue-700 cursor-pointer"
                >
                  {profile.photoURL ? (
                    <img
                      src={profile.photoURL}
                      alt={profile.name}
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 rounded-full object-cover border border-emerald-300"
                    />
                  ) : (
                    <User className="w-3 h-3" />
                  )}
                  <span>{profile.name} (Google Verified)</span>
                </button>
              ) : (
                <GoogleSignInButton
                  variant="compact"
                  label="Sign in with Google"
                  onClick={onGoogleSignIn}
                  loading={authBusy}
                  error={authError}
                />
              )}
            </div>
          </div>

          {/* Direct Sample Launch Strip */}
          <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Jump to sample:</span>
              <button
                type="button"
                onClick={() => onPlaySample(0)}
                className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-900 underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
              >
                <span>Sample 0 (Output 5)</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <button
                type="button"
                onClick={() => onPlaySample(1)}
                className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:text-amber-900 underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
              >
                <span>Sample 1 (Output 0)</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenProblem}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Problem &amp; Java Source</span>
            </button>
          </div>
        </div>

        {/* Right: Generated Architectural Foundry Bay Visual */}
        <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-[0_12px_36px_rgba(15,23,42,0.08)] min-h-[260px] lg:min-h-[410px]">
          {!heroError ? (
            <img
              src={HERO_IMG_SRC}
              alt="Sunlit architectural freight bay with cobalt, amber, and teal cargo stacks on floor scales"
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-100 via-blue-50 to-amber-50 flex items-center justify-center p-8">
              <div className="grid grid-cols-3 gap-4 items-end">
                <div className="w-16 h-32 rounded-lg crate-cobalt" />
                <div className="w-16 h-40 rounded-lg crate-amber" />
                <div className="w-16 h-28 rounded-lg crate-teal" />
              </div>
            </div>
          )}

          {/* Subtle bottom scrim caption */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-5 text-white flex items-end justify-between gap-4">
            <div>
              <p className="font-display font-semibold text-base">
                Three bays. One optimal equilibrium.
              </p>
              <p className="text-xs text-slate-200/90 mt-0.5 tabular-nums">
                Keyboard ready: press 1, 2, or 3 to pop · Z to undo · H for hint
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenLevels}
              className="px-3 py-1.5 rounded-lg bg-white/95 text-slate-900 text-xs font-semibold hover:bg-white transition-colors shrink-0 cursor-pointer whitespace-nowrap"
            >
              10 Levels
            </button>
          </div>
        </div>
      </section>

      {/* Full-width 4-column Progress & Mode Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500 font-medium">Campaign Stars</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-950 tabular-nums flex items-center gap-2">
            <span>{totalStars}/{maxStars}</span>
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {completedCount} of {CAMPAIGN_LEVELS.length} levels cleared
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500 font-medium">Arcade High Score</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-950 tabular-nums">
            {stats.arcadeHighScore.toLocaleString('en-US')}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Best wave: {stats.arcadeBestRound}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500 font-medium">Best Greedy Streak</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-950 tabular-nums">
            {stats.bestCombo}x
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {stats.totalBoxesRemoved.toLocaleString('en-US')} crates moved
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500 font-medium">Time Complexity</p>
          <p className="mt-1.5 font-mono text-xl font-semibold text-slate-950">
            O(n₁+n₂+n₃)
          </p>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <RotateCw className="w-3 h-3" />
            <span>Each box popped at most once</span>
          </p>
        </div>
      </section>

      {/* Main Screen QR Code for Mobile & Classroom Access */}
      <QrShareCard />

      {/* Founder Note From Kapil */}
      <section className="rounded-2xl bg-white border border-slate-200 border-l-4 border-l-slate-950 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <BrandLogo size="lg" />
          <div className="flex-1 min-w-0 space-y-2.5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-700">
              Founder Note From {FOUNDER_NAME}
            </p>
            <blockquote className="font-display text-lg sm:text-xl font-medium text-slate-900 leading-relaxed">
              “{FOUNDER_NOTE_LANDING}”
            </blockquote>
            <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-display font-bold text-sm text-slate-950">{FOUNDER_NAME}</p>
                <p className="text-xs text-slate-500">{FOUNDER_TITLE}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenDemoCredentials}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-700" />
                  <span>Preview Demo LOR &amp; Cert</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenAssessment}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  <span>Earn Certificate &amp; LOR</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Placement Blueprint Highlight Banner */}
      <section className="rounded-2xl bg-slate-950 text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs text-slate-400 font-medium">
            Placement Blueprint · Logic · Interactive Flowchart · Pseudocode
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-balance">
            Master why companies ask Equal Stack Sum and explore 16 verified practice problems.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Step through the greedy flowchart synced line-by-line with pseudocode, review company OA patterns and
            verified benchmark dates, and jump straight to curated GeeksforGeeks, HackerRank, and LeetCode links.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBlueprint}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-slate-950 text-sm font-semibold hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Open Placement Blueprint</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Four Clean Mode Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <button
          type="button"
          onClick={onStartCampaign}
          className="text-left rounded-xl bg-white border border-slate-200 p-5 hover:border-blue-400 transition-colors cursor-pointer group"
        >
          <div className="text-xs font-semibold text-blue-700 mb-2">01. Guided Campaign</div>
          <h2 className="font-display font-semibold text-lg text-slate-950 group-hover:text-blue-700 transition-colors">
            Ten freight bays
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Starts with Sample 0 and Sample 1, then ramps through tie-breaks, anchors, and traps.
          </p>
        </button>

        <button
          type="button"
          onClick={onStartArcade}
          className="text-left rounded-xl bg-white border border-slate-200 p-5 hover:border-amber-400 transition-colors cursor-pointer group"
        >
          <div className="text-xs font-semibold text-amber-700 mb-2">02. Arcade Rush</div>
          <h2 className="font-display font-semibold text-lg text-slate-950 group-hover:text-amber-700 transition-colors">
            Beat the clock
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Endless waves with streak multipliers and bonus time for every greedy pop.
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenLab}
          className="text-left rounded-xl bg-white border border-slate-200 p-5 hover:border-teal-400 transition-colors cursor-pointer group"
        >
          <div className="text-xs font-semibold text-teal-700 mb-2">03. Algorithm Lab</div>
          <h2 className="font-display font-semibold text-lg text-slate-950 group-hover:text-teal-700 transition-colors">
            Live Java trace
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Step through Solution.java live with i/j/k pointers and custom 6-line stdin inputs.
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenAssessment}
          className="text-left rounded-xl bg-white border border-slate-200 p-5 hover:border-emerald-500 transition-colors cursor-pointer group"
        >
          <div className="text-xs font-semibold text-emerald-700 mb-2">04. Certification</div>
          <h2 className="font-display font-semibold text-lg text-slate-950 group-hover:text-emerald-700 transition-colors">
            25-MCQ Assessment
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Enter your name, earn verified badges, and download your stamped PNG certificate.
          </p>
        </button>
      </section>
    </div>
  );
};
