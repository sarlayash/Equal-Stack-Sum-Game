import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, CheckCircle2, Code2, Eye, Lock, ShieldCheck, Sparkles, X, Zap } from 'lucide-react';
import {
  BONUS_BADGES,
  buildDemoRecords,
  getBadgeTier,
  type AssessmentRecord,
} from '../game/assessmentData';
import {
  ensureBrandLogoLoaded,
  renderBadgeCanvas,
  renderCertificateCanvas,
  renderLorCanvas,
} from '../game/certificateRenderer';
import { GoogleSignInButton } from './GoogleSignInButton';

interface DemoBadgeThumbProps {
  record: AssessmentRecord;
  selected: boolean;
  onSelect: () => void;
}

const DemoBadgeThumb: React.FC<DemoBadgeThumbProps> = ({ record, selected, onSelect }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tier = getBadgeTier(record.percent);

  useEffect(() => {
    let active = true;
    if (canvasRef.current) {
      renderBadgeCanvas(canvasRef.current, record);
    }
    ensureBrandLogoLoaded().then((img) => {
      if (active && img && canvasRef.current) {
        renderBadgeCanvas(canvasRef.current, record, img);
      }
    });
    return () => {
      active = false;
    };
  }, [record]);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`text-left rounded-2xl border p-3 transition-all cursor-pointer space-y-2.5 ${
        selected
          ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20 shadow-sm'
          : 'border-slate-200 bg-white hover:border-slate-400'
      }`}
    >
      <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-200/70">
        <canvas ref={canvasRef} className="w-full h-auto block" />
      </div>
      <div className="px-0.5 space-y-0.5">
        <div className="flex items-center justify-between gap-2">
          <p className="font-display font-bold text-sm text-slate-950 truncate">{tier.title}</p>
          <span className="font-mono text-[11px] font-bold text-slate-700 tabular-nums shrink-0">
            {record.percent}%
          </span>
        </div>
        <p className="text-[11px] text-slate-500">
          {tier.certificateEligible ? 'Badge + Certificate PNG' : 'Badge Preview Only (<60%)'}
        </p>
      </div>
    </button>
  );
};

interface DemoCredentialsSectionProps {
  defaultName?: string;
  defaultOrg?: string;
  onStartAssessment?: () => void;
  onGoogleSignIn?: () => void | Promise<void>;
  isGoogleSignedIn?: boolean;
  authBusy?: boolean;
  authError?: string | null;
  compact?: boolean;
}

const BONUS_ICONS: Record<string, React.ReactNode> = {
  'dry-run-ace': <Eye className="w-4 h-4 text-blue-700" />,
  'java-precision': <Code2 className="w-4 h-4 text-amber-700" />,
  'speed-solver': <Zap className="w-4 h-4 text-teal-700" />,
  'perfect-score': <Sparkles className="w-4 h-4 text-emerald-700" />,
};

export const DemoCredentialsSection: React.FC<DemoCredentialsSectionProps> = ({
  defaultName,
  defaultOrg,
  onStartAssessment,
  onGoogleSignIn,
  isGoogleSignedIn = false,
  authBusy = false,
  authError = null,
  compact = false,
}) => {
  const [previewName, setPreviewName] = useState(defaultName?.trim() || 'Demo Learner');
  const [previewOrg, setPreviewOrg] = useState(defaultOrg?.trim() || 'Sample Preview · Industry Track');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [docTab, setDocTab] = useState<'cert' | 'lor'>('cert');

  useEffect(() => {
    if (defaultName?.trim()) {
      setPreviewName(defaultName.trim());
    }
  }, [defaultName]);

  useEffect(() => {
    if (defaultOrg?.trim()) {
      setPreviewOrg(defaultOrg.trim());
    }
  }, [defaultOrg]);

  const demoRecords = useMemo(
    () => buildDemoRecords(previewName, previewOrg),
    [previewName, previewOrg]
  );

  const selectedRecord = demoRecords[selectedIdx] ?? demoRecords[0];
  const selectedTier = getBadgeTier(selectedRecord.percent);

  const certCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const badgeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let active = true;
    const drawAll = (img?: HTMLImageElement | null) => {
      if (certCanvasRef.current) {
        renderCertificateCanvas(certCanvasRef.current, selectedRecord, img);
      }
      if (lorCanvasRef.current) {
        renderLorCanvas(lorCanvasRef.current, selectedRecord, img);
      }
      if (badgeCanvasRef.current) {
        renderBadgeCanvas(badgeCanvasRef.current, selectedRecord, img);
      }
    };
    drawAll();
    ensureBrandLogoLoaded().then((img) => {
      if (active && img) drawAll(img);
    });
    return () => {
      active = false;
    };
  }, [selectedRecord, docTab]);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="w-4 h-4" />
            <span>Format Preview Only · Zero Watermarks on Earned Credentials</span>
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950">
            Preview Badges, Certificates &amp; LOR Format
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Inspect how all four credential tiers look without watermarks. Downloads are unlocked
            only after you sign in and complete the 25-MCQ assessment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isGoogleSignedIn && onGoogleSignIn && (
            <GoogleSignInButton
              variant="compact"
              label="Sign in with Google"
              onClick={onGoogleSignIn}
              loading={authBusy}
              error={authError}
            />
          )}
          {onStartAssessment && (
            <button
              type="button"
              onClick={onStartAssessment}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-600 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Award className="w-4 h-4" />
              <span>Take 25-MCQ Test to Unlock</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Name Customizer */}
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label htmlFor="demo-preview-name" className="block text-[11px] font-semibold text-slate-700">
            Preview Learner Name
          </label>
          <input
            id="demo-preview-name"
            type="text"
            value={previewName}
            onChange={(e) => setPreviewName(e.target.value)}
            placeholder="Demo Learner"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="demo-preview-org" className="block text-[11px] font-semibold text-slate-700">
            Preview Organization / Cohort
          </label>
          <input
            id="demo-preview-org"
            type="text"
            value={previewOrg}
            onChange={(e) => setPreviewOrg(e.target.value)}
            placeholder="Sample Preview · Industry Track"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* 4 Demo Tier Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {demoRecords.map((rec, idx) => (
          <DemoBadgeThumb
            key={rec.id}
            record={rec}
            selected={idx === selectedIdx}
            onSelect={() => setSelectedIdx(idx)}
          />
        ))}
      </div>

      {/* Selected Large Preview: Certificate | Letter of Recommendation + Badge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1">
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200 font-semibold">
              <button
                type="button"
                onClick={() => setDocTab('cert')}
                className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
                  docTab === 'cert'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Certificate PNG
              </button>
              <button
                type="button"
                onClick={() => setDocTab('lor')}
                className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
                  docTab === 'lor'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                LOR (Signed by Kapil)
              </button>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold">
              <Lock className="w-3.5 h-3.5 text-slate-500" />
              <span>Preview Only · Earn 60%+ to Download</span>
            </span>
          </div>
          <canvas
            ref={certCanvasRef}
            className={`w-full h-auto rounded-xl border border-slate-200 bg-slate-50 select-none ${
              docTab === 'cert' ? 'block' : 'hidden'
            }`}
          />
          <canvas
            ref={lorCanvasRef}
            className={`w-full h-auto rounded-xl border border-slate-200 bg-white select-none ${
              docTab === 'lor' ? 'block' : 'hidden'
            }`}
          />
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1">
            <span className="font-semibold text-slate-900">Badge Format Preview</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
              <Lock className="w-3 h-3" />
              <span>{selectedTier.title}</span>
            </span>
          </div>
          <canvas
            ref={badgeCanvasRef}
            className="w-full h-auto rounded-xl border border-slate-200 bg-slate-900 select-none"
          />
          <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 space-y-2 text-[11px] text-blue-950 leading-relaxed">
            <p>
              <strong>No downloads from preview.</strong> Sign in with Google and complete the
              25-MCQ assessment to unlock your official, unwatermarked, SHA-256 verified{' '}
              <strong>Badge</strong>, <strong>Certificate</strong>, and signed{' '}
              <strong>LOR</strong>.
            </p>
            {!isGoogleSignedIn && onGoogleSignIn && (
              <GoogleSignInButton
                variant="primary"
                label="Sign in with Google & Start"
                onClick={onGoogleSignIn}
                loading={authBusy}
                error={authError}
              />
            )}
          </div>
        </div>
      </div>

      {/* Bonus Mastery Badges Strip */}
      {!compact && (
        <div className="space-y-3">
          <h3 className="font-display font-bold text-base text-slate-950">
            Bonus Mastery Badges You Can Unlock
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {BONUS_BADGES.map((badge) => (
              <div
                key={badge.id}
                className="rounded-xl bg-white border border-slate-200 p-4 space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                    {BONUS_ICONS[badge.id] ?? <CheckCircle2 className="w-4 h-4 text-slate-700" />}
                  </span>
                  <p className="font-display font-semibold text-sm text-slate-950">{badge.title}</p>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{badge.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

interface DemoCredentialsModalProps {
  open: boolean;
  onClose: () => void;
  defaultName?: string;
  defaultOrg?: string;
  onStartAssessment: () => void;
  onGoogleSignIn?: () => void | Promise<void>;
  isGoogleSignedIn?: boolean;
  authBusy?: boolean;
  authError?: string | null;
}

export const DemoCredentialsModal: React.FC<DemoCredentialsModalProps> = ({
  open,
  onClose,
  defaultName,
  defaultOrg,
  onStartAssessment,
  onGoogleSignIn,
  isGoogleSignedIn = false,
  authBusy = false,
  authError = null,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Credential Format Preview"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <Award className="w-5 h-5 text-emerald-700 shrink-0" />
            <span className="font-display font-bold text-base text-slate-950 truncate">
              Badges, Certificates &amp; LOR Format Preview
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close credential preview modal"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto">
          <DemoCredentialsSection
            defaultName={defaultName}
            defaultOrg={defaultOrg}
            onGoogleSignIn={onGoogleSignIn}
            isGoogleSignedIn={isGoogleSignedIn}
            authBusy={authBusy}
            authError={authError}
            onStartAssessment={() => {
              onClose();
              onStartAssessment();
            }}
          />
        </div>
      </div>
    </div>
  );
};
