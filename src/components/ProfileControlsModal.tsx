import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  LogOut,
  RotateCcw,
  Star,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { formatDateTime } from '../game/assessmentData';
import type { LearnerProfile } from '../game/storage';
import type { SavedStats } from '../game/types';
import { GoogleSignInButton } from './GoogleSignInButton';

interface ProfileControlsModalProps {
  open: boolean;
  onClose: () => void;
  profile: LearnerProfile | null;
  stats: SavedStats;
  assessmentCount: number;
  liveDateTime: string;
  onGoogleSignIn: () => void | Promise<void>;
  authBusy?: boolean;
  authError?: string | null;
  onSaveProfile: (name: string, org?: string) => void;
  onLogOff: () => void;
  onResetProfile: () => void;
}

export const ProfileControlsModal: React.FC<ProfileControlsModalProps> = ({
  open,
  onClose,
  profile,
  stats,
  assessmentCount,
  liveDateTime,
  onGoogleSignIn,
  authBusy = false,
  authError = null,
  onSaveProfile,
  onLogOff,
  onResetProfile,
}) => {
  const [name, setName] = useState(profile?.name ?? '');
  const [org, setOrg] = useState(profile?.org ?? '');
  const [error, setError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (open) {
      setName(profile?.name ?? '');
      setOrg(profile?.org ?? '');
      setError(null);
      setConfirmReset(false);
    }
  }, [open, profile]);

  if (!open) return null;

  const totalStars = Object.values(stats.levelProgress).reduce((acc, p) => acc + p.stars, 0);
  const completedCount = Object.values(stats.levelProgress).filter((p) => p.completed).length;

  const isGoogleUser = profile?.provider === 'google' && !!profile.uid;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isGoogleUser) {
      setError('Please sign in with Google first.');
      return;
    }
    if (name.trim().length < 2) {
      setError('Enter at least 2 characters for your certificate display name.');
      return;
    }
    setError(null);
    onSaveProfile(name.trim(), org.trim() || undefined);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Learner Profile, Log Off, and Reset"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-800">
              {profile ? <UserCheck className="w-4 h-4 text-emerald-700" /> : <User className="w-4 h-4" />}
            </span>
            <div>
              <h2 className="font-display font-bold text-base text-slate-950">
                Learner Profile &amp; Session
              </h2>
              <p className="font-mono text-[11px] text-slate-500 tabular-nums">{liveDateTime}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile dialog"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Active Session Summary */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                {profile?.photoURL && (
                  <img
                    src={profile.photoURL}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full border border-slate-300 object-cover shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-500">
                    {profile?.provider === 'google'
                      ? 'Verified Google Account'
                      : 'Current Session'}
                  </p>
                  <p className="font-display font-bold text-lg text-slate-950 truncate">
                    {profile ? profile.name : 'Not Signed In (Google Required)'}
                  </p>
                  {profile?.email && (
                    <p className="text-xs text-blue-700 font-medium truncate">{profile.email}</p>
                  )}
                  {profile?.org && <p className="text-xs text-slate-600">{profile.org}</p>}
                  {profile && (
                    <p className="font-mono text-[10px] text-slate-400 mt-1">
                      Active since {formatDateTime(profile.signedInAtIso)}
                    </p>
                  )}
                </div>
              </div>
              {profile && (
                <button
                  type="button"
                  onClick={() => {
                    onLogOff();
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Off</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-slate-200 text-xs">
              <div>
                <p className="text-slate-500">Campaign</p>
                <p className="font-mono font-bold text-slate-950 tabular-nums mt-0.5 flex items-center gap-1">
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                  <span>{totalStars} · {completedCount} lvl</span>
                </p>
              </div>
              <div>
                <p className="text-slate-500">Arcade Best</p>
                <p className="font-mono font-bold text-slate-950 tabular-nums mt-0.5">
                  {stats.arcadeHighScore.toLocaleString('en-US')}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Certificates</p>
                <p className="font-mono font-bold text-slate-950 tabular-nums mt-0.5 flex items-center gap-1">
                  <Award className="w-3 h-3 text-blue-700" />
                  <span>{assessmentCount}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Google Sign-In Only Gate */}
          {!isGoogleUser ? (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 space-y-3">
              <div className="space-y-1">
                <h3 className="font-display font-semibold text-sm text-slate-950">
                  Google Sign-In Only
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Only verified Google accounts can sign in, take the 25-MCQ certification test,
                  and unlock official Badges, Certificates, and signed LORs.
                </p>
              </div>
              <GoogleSignInButton
                label="Continue with Google"
                onClick={onGoogleSignIn}
                loading={authBusy}
                error={authError}
              />
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-3">
              <h3 className="font-display font-semibold text-sm text-slate-950">
                Update Certificate Name / Cohort
              </h3>
              <div className="space-y-1">
                <label htmlFor="profile-name-input" className="block text-xs font-medium text-slate-700">
                  Display Name on Certificate
                </label>
                <input
                  id="profile-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                {error && <p className="text-xs text-rose-700 font-medium">{error}</p>}
              </div>
              <div className="space-y-1">
                <label htmlFor="profile-org-input" className="block text-xs font-medium text-slate-700">
                  Organization / College / Roll ID (optional)
                </label>
                <input
                  id="profile-org-input"
                  type="text"
                  value={org}
                  onChange={(e) => setOrg(e.target.value)}
                  placeholder="e.g. B.Tech CSE · Batch 2026"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <button
                type="submit"
                className="w-full px-4 py-2.5 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-600 transition-colors cursor-pointer"
              >
                Save Certificate Details
              </button>
            </form>
          )}

          {/* Danger Zone: Reset Profile */}
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-semibold text-rose-950">Reset Profile &amp; All Local Data</p>
                <p className="text-rose-800/90 leading-relaxed">
                  Clears your saved learner session, all campaign stars, arcade high scores, streak
                  records, and saved assessment credential history on this device.
                </p>
              </div>
            </div>

            {!confirmReset ? (
              <div className="flex flex-wrap items-center gap-2">
                {profile && (
                  <button
                    type="button"
                    onClick={() => {
                      onLogOff();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Off Only (Keep Scores)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-700 text-white text-xs font-semibold hover:bg-rose-600 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Profile</span>
                </button>
              </div>
            ) : (
              <div className="rounded-lg bg-white border border-rose-300 p-3 space-y-2.5">
                <p className="text-xs font-semibold text-rose-950">
                  Are you sure? This permanently erases all local progress and certificates on this
                  browser.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetProfile();
                      setConfirmReset(false);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-700 text-white text-xs font-semibold hover:bg-rose-600 cursor-pointer"
                  >
                    Yes, Reset Everything
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
