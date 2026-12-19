import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BONUS_BADGES, formatDateTime, getBadgeTier } from '../game/assessmentData';
import { verifyCredentialToken, type VerificationResult } from '../game/verification';
import { BrandLogo } from './BrandLogo';

interface CredentialVerifyModalProps {
  open: boolean;
  initialToken?: string | null;
  onClose: () => void;
}

const DOC_LABELS: Record<VerificationResult['docType'], string> = {
  badge: 'Verified Digital Badge',
  certificate: 'Certificate of Achievement',
  lor: 'Letter of Recommendation (LOR)',
};

export const CredentialVerifyModal: React.FC<CredentialVerifyModalProps> = ({
  open,
  initialToken,
  onClose,
}) => {
  const [inputToken, setInputToken] = useState(initialToken ?? '');
  const [result, setResult] = useState<VerificationResult | null>(null);

  useEffect(() => {
    if (open) {
      if (initialToken) {
        setInputToken(initialToken);
        setResult(verifyCredentialToken(initialToken));
      } else {
        setResult(null);
      }
    }
  }, [open, initialToken]);

  if (!open) return null;

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    setResult(verifyCredentialToken(inputToken));
  };

  const tier = result?.payload ? getBadgeTier(result.payload.p) : null;
  const bonusList = result?.payload
    ? BONUS_BADGES.filter((b) => result.payload!.x.includes(b.id))
    : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Equilibrium Credential Verification"
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[92vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <div>
              <h2 className="font-display font-bold text-base text-slate-950 leading-tight">
                Credential Verification
              </h2>
              <p className="text-[11px] text-slate-500">
                SHA-256 Integrity Seal · Powered By Kapil
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close verifier"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Verification Result Card */}
          {result && (
            <div
              className={`rounded-2xl border p-5 space-y-3.5 ${
                result.status === 'VERIFIED'
                  ? 'bg-emerald-50 border-emerald-300'
                  : result.status === 'DEMO_SAMPLE'
                  ? 'bg-amber-50 border-amber-300'
                  : 'bg-rose-50 border-rose-300'
              }`}
            >
              <div className="flex items-start gap-3">
                {result.status === 'VERIFIED' ? (
                  <ShieldCheck className="w-7 h-7 text-emerald-700 shrink-0" />
                ) : result.status === 'DEMO_SAMPLE' ? (
                  <AlertTriangle className="w-7 h-7 text-amber-700 shrink-0" />
                ) : (
                  <ShieldAlert className="w-7 h-7 text-rose-700 shrink-0" />
                )}
                <div className="space-y-0.5 min-w-0">
                  <p
                    className={`font-display font-bold text-lg leading-tight ${
                      result.status === 'VERIFIED'
                        ? 'text-emerald-950'
                        : result.status === 'DEMO_SAMPLE'
                        ? 'text-amber-950'
                        : 'text-rose-950'
                    }`}
                  >
                    {result.status === 'VERIFIED'
                      ? 'Authentic & Verified'
                      : result.status === 'DEMO_SAMPLE'
                      ? 'Demo Sample Preview'
                      : 'Verification Failed'}
                  </p>
                  <p
                    className={`text-xs leading-relaxed ${
                      result.status === 'VERIFIED'
                        ? 'text-emerald-900'
                        : result.status === 'DEMO_SAMPLE'
                        ? 'text-amber-900'
                        : 'text-rose-900'
                    }`}
                  >
                    {result.reason}
                  </p>
                </div>
              </div>

              {result.payload && tier && (
                <div className="rounded-xl bg-white/90 border border-slate-200 p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">Document Type</span>
                    <span className="font-semibold text-slate-950">{DOC_LABELS[result.docType]}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 font-medium">Learner</span>
                    <span className="font-display font-bold text-sm text-slate-950 text-right">
                      {result.payload.n}
                    </span>
                  </div>
                  {result.payload.o && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 font-medium">Organization</span>
                      <span className="text-slate-800 text-right">{result.payload.o}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 font-medium">Score</span>
                    <span className="font-mono font-bold text-slate-950 tabular-nums">
                      {result.payload.s}/{result.payload.t} ({result.payload.p}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 font-medium">Badge Tier</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                      <Award className="w-3.5 h-3.5 text-amber-600" />
                      {tier.title}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 font-medium">Issued On</span>
                    <span className="font-mono text-slate-700 tabular-nums text-right">
                      {formatDateTime(result.payload.i)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <span className="text-slate-500 font-medium">Credential ID</span>
                    <span className="font-mono font-bold text-slate-950">{result.payload.id}</span>
                  </div>
                  {result.computedSignature && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 font-medium">SHA-256 Seal</span>
                      <span className="font-mono text-[11px] font-semibold text-emerald-800 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        {result.computedSignature}
                      </span>
                    </div>
                  )}
                  {bonusList.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                      <strong className="text-slate-900">Bonus Honors:</strong>{' '}
                      {bonusList.map((b) => b.title).join(' · ')}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Manual Token / URL Check Form */}
          <form onSubmit={handleCheck} className="space-y-2.5">
            <label htmlFor="verify-token-input" className="block text-xs font-semibold text-slate-800">
              Paste a Verification URL or QR Token
            </label>
            <textarea
              id="verify-token-input"
              rows={3}
              value={inputToken}
              onChange={(e) => setInputToken(e.target.value)}
              placeholder="Paste the link decoded from any Equilibrium Badge, Certificate, or LOR QR code (#verify=...)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-[11px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-emerald-400" />
              <span>Verify Authenticity</span>
            </button>
          </form>

          <p className="text-[11px] text-slate-500 leading-relaxed text-center">
            Each QR code carries a deterministic SHA-256 integrity seal. Editing even a single
            character in the name, score, date, or ID immediately triggers a tamper failure.
          </p>
        </div>
      </div>
    </div>
  );
};
