import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, CheckCircle2, Code2, Download, Eye, ShieldCheck, Sparkles, X, Zap } from 'lucide-react';
import {
  BONUS_BADGES,
  buildDemoRecords,
  getBadgeTier,
  type AssessmentRecord,
} from '../game/assessmentData';
import {
  downloadCanvasAsPng,
  ensureBrandLogoLoaded,
  renderBadgeCanvas,
  renderCertificateCanvas,
  renderLorCanvas,
} from '../game/certificateRenderer';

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

  const handleDownloadDemoCert = () => {
    if (!certCanvasRef.current) return;
    downloadCanvasAsPng(
      certCanvasRef.current,
      `equilibrium-demo-certificate-${selectedTier.id}.png`
    );
  };

  const handleDownloadDemoLor = () => {
    if (!lorCanvasRef.current) return;
    downloadCanvasAsPng(lorCanvasRef.current, `equilibrium-demo-lor-${selectedTier.id}.png`);
  };

  const handleDownloadDemoBadge = () => {
    if (!badgeCanvasRef.current) return;
    downloadCanvasAsPng(badgeCanvasRef.current, `equilibrium-demo-badge-${selectedTier.id}.png`);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
            <ShieldCheck className="w-4 h-4" />
            <span>Demo Preview Gallery · Watermarked Sample Only</span>
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950">
            Preview Badges &amp; Certificates
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Inspect all four industry-standard credential tiers before taking the 25-MCQ assessment.
            Type any name below to preview how your personalized badge and certificate will look.
          </p>
        </div>

        {onStartAssessment && (
          <button
            type="button"
            onClick={onStartAssessment}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-600 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Award className="w-4 h-4" />
            <span>Take 25-MCQ Test to Earn Real</span>
          </button>
        )}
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
            <button
              type="button"
              onClick={docTab === 'cert' ? handleDownloadDemoCert : handleDownloadDemoLor}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 text-white text-[11px] font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{docTab === 'cert' ? 'Download Sample Cert' : 'Download Sample LOR'}</span>
            </button>
          </div>
          <canvas
            ref={certCanvasRef}
            className={`w-full h-auto rounded-xl border border-slate-200 bg-slate-50 ${
              docTab === 'cert' ? 'block' : 'hidden'
            }`}
          />
          <canvas
            ref={lorCanvasRef}
            className={`w-full h-auto rounded-xl border border-slate-200 bg-white ${
              docTab === 'lor' ? 'block' : 'hidden'
            }`}
          />
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1">
            <span className="font-semibold text-slate-900">Sample Badge PNG</span>
            <button
              type="button"
              onClick={handleDownloadDemoBadge}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-[11px] font-semibold hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Badge PNG</span>
            </button>
          </div>
          <canvas
            ref={badgeCanvasRef}
            className="w-full h-auto rounded-xl border border-slate-200 bg-slate-900"
          />
          <p className="text-[11px] text-slate-500 px-1 leading-relaxed">
            Watermarked as <strong className="text-rose-700">SAMPLE ONLY</strong>. Real earned
            credentials receive a unique deterministic ID, live timestamp, and unwatermarked high-res
            export under <strong>Powered By Kapil</strong>.
          </p>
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
}

export const DemoCredentialsModal: React.FC<DemoCredentialsModalProps> = ({
  open,
  onClose,
  defaultName,
  defaultOrg,
  onStartAssessment,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Demo Badges and Certificates Preview"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <Award className="w-5 h-5 text-amber-600 shrink-0" />
            <span className="font-display font-bold text-base text-slate-950 truncate">
              Demo Badges &amp; Certificates Preview
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo preview modal"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto">
          <DemoCredentialsSection
            defaultName={defaultName}
            defaultOrg={defaultOrg}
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
