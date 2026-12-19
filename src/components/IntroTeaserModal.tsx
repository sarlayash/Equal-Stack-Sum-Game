import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  Check,
  Download,
  FileText,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  downloadTeaserScript,
  exportIntroVideo,
  TEASER_SCENES,
  TEASER_TOTAL_SECONDS,
  type TeaserLang,
} from '../game/introVideoExporter';

function pickVoice(lang: TeaserLang): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  if (lang === 'hi') {
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith('hi-in')) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ??
      null
    );
  }
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ??
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ??
    null
  );
}

interface IntroTeaserModalProps {
  open: boolean;
  onClose: () => void;
  onStartPlay: () => void;
  onStartAssessment: () => void;
}

export const IntroTeaserModal: React.FC<IntroTeaserModalProps> = ({
  open,
  onClose,
  onStartPlay,
  onStartAssessment,
}) => {
  const [lang, setLang] = useState<TeaserLang>('en');
  const [isPlaying, setIsPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  // Video export state
  const [exportingLang, setExportingLang] = useState<TeaserLang | null>(null);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const lastSpokenSceneRef = useRef<number>(-1);
  const lastSpokenLangRef = useRef<TeaserLang>('en');

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const cancelExport = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setExportingLang(null);
    setExportProgress(0);
  }, []);

  const speakScene = useCallback(
    (sceneIdx: number, targetLang: TeaserLang) => {
      if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const scene = TEASER_SCENES[sceneIdx];
      if (!scene) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(scene.voiceText[targetLang]);
        utter.lang = targetLang === 'hi' ? 'hi-IN' : 'en-IN';
        utter.rate = targetLang === 'hi' ? 0.96 : 1.02;
        const chosen = pickVoice(targetLang);
        if (chosen) utter.voice = chosen;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore TTS restrictions gracefully — subtitles remain visible
      }
    },
    [muted]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const warmVoices = () => {
      window.speechSynthesis.getVoices();
    };
    warmVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', warmVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', warmVoices);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setElapsed(0);
      setIsPlaying(true);
      setExportMessage(null);
      setExportError(null);
      lastSpokenSceneRef.current = -1;
    } else {
      stopSpeech();
      cancelExport();
      setIsPlaying(false);
    }
    return () => {
      stopSpeech();
      cancelExport();
    };
  }, [open, stopSpeech, cancelExport]);

  useEffect(() => {
    if (!open || !isPlaying) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.1;
        if (next >= TEASER_TOTAL_SECONDS) {
          setIsPlaying(false);
          return TEASER_TOTAL_SECONDS;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [open, isPlaying]);

  const currentSceneIdx = Math.min(
    TEASER_SCENES.length - 1,
    Math.floor(Math.max(0, elapsed - 0.01) / 5)
  );
  const currentScene = TEASER_SCENES[currentSceneIdx];

  useEffect(() => {
    if (!open || !isPlaying) return;
    if (muted) {
      stopSpeech();
      return;
    }
    if (
      lastSpokenSceneRef.current !== currentSceneIdx ||
      lastSpokenLangRef.current !== lang
    ) {
      lastSpokenSceneRef.current = currentSceneIdx;
      lastSpokenLangRef.current = lang;
      speakScene(currentSceneIdx, lang);
    }
  }, [open, isPlaying, muted, currentSceneIdx, lang, speakScene, stopSpeech]);

  if (!open) return null;

  const progressPct = Math.min(100, (elapsed / TEASER_TOTAL_SECONDS) * 100);
  const fmtSec = (s: number) => `0:${String(Math.min(30, Math.floor(s))).padStart(2, '0')}`;

  const handleTogglePlay = () => {
    if (elapsed >= TEASER_TOTAL_SECONDS) {
      setElapsed(0);
      lastSpokenSceneRef.current = -1;
      setIsPlaying(true);
      return;
    }
    setIsPlaying((p) => {
      if (p) stopSpeech();
      return !p;
    });
  };

  const handleLangChange = (nextLang: TeaserLang) => {
    setLang(nextLang);
    lastSpokenSceneRef.current = -1;
    if (isPlaying && !muted) {
      speakScene(currentSceneIdx, nextLang);
      lastSpokenSceneRef.current = currentSceneIdx;
      lastSpokenLangRef.current = nextLang;
    }
  };

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setElapsed(ratio * TEASER_TOTAL_SECONDS);
    lastSpokenSceneRef.current = -1;
  };

  const handleExportVideo = (targetLang: TeaserLang) => {
    if (exportingLang) return;
    stopSpeech();
    setIsPlaying(false);
    setExportError(null);
    setExportMessage(null);
    setExportingLang(targetLang);
    setExportProgress(0);

    const controller = new AbortController();
    abortRef.current = controller;

    exportIntroVideo(
      targetLang,
      (pct) => setExportProgress(pct),
      (filename) => {
        setExportingLang(null);
        abortRef.current = null;
        setExportMessage(`Downloaded ${filename}`);
      },
      (msg) => {
        setExportingLang(null);
        abortRef.current = null;
        setExportError(msg);
      },
      controller.signal
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="30-second intro teaser"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={() => {
        stopSpeech();
        cancelExport();
        onClose();
      }}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] rounded-2xl bg-[#0F172A] text-white border border-slate-700 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-display font-bold text-base text-white whitespace-nowrap">
              Equilibrium — 30s Intro
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-amber-300 font-medium whitespace-nowrap">
              Powered By Kapil
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-semibold">
              <button
                type="button"
                onClick={() => handleLangChange('en')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  lang === 'en' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => handleLangChange('hi')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  lang === 'hi' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                हिन्दी
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                stopSpeech();
                cancelExport();
                onClose();
              }}
              aria-label="Close teaser"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Animated Visual Stage (overlap-free flow) */}
        <div className="relative overflow-y-auto px-6 py-6 sm:py-8 bg-gradient-to-b from-[#131C2B] to-[#0B1220] flex flex-col gap-6">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span>SCENE {currentSceneIdx + 1} / {TEASER_SCENES.length}</span>
            <span className="tabular-nums">{fmtSec(elapsed)} / 0:30</span>
          </div>

          <div className="relative pt-4 pb-2 grid grid-cols-3 gap-4 sm:gap-8 max-w-lg mx-auto w-full items-end min-h-[218px]">
            {currentScene.highlightCol === 'equal' && (
              <div className="pointer-events-none absolute inset-x-0 bottom-[56px] h-1 rounded-full bg-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.85)] anim-beam-lock" />
            )}

            {[0, 1, 2].map((colIdx) => {
              const items = currentScene.stacks[colIdx];
              const isHighlighted = currentScene.highlightCol === colIdx;
              const isEqual = currentScene.highlightCol === 'equal';
              const isZero = currentScene.highlightCol === 'zero' && items.length === 0;
              const bgClass =
                colIdx === 0 ? 'crate-cobalt' : colIdx === 1 ? 'crate-amber' : 'crate-teal';

              return (
                <div key={colIdx} className="flex flex-col items-center justify-end gap-2.5">
                  <div className="flex flex-col items-center justify-end gap-1.5 min-h-[158px] w-full">
                    {items.length === 0 ? (
                      <div className="w-20 h-11 rounded-md border-2 border-dashed border-rose-400/70 bg-rose-500/10 flex items-center justify-center font-mono text-[11px] font-bold text-rose-300">
                        EMPTY
                      </div>
                    ) : (
                      items.map((val, k) => (
                        <div
                          key={`${currentSceneIdx}-${colIdx}-${k}`}
                          className={`${bgClass} anim-crate-drop w-16 sm:w-20 h-6 sm:h-7 rounded flex items-center justify-center font-mono text-xs font-bold text-white transition-transform ${
                            k === 0 && isHighlighted ? '-translate-y-1.5 ring-2 ring-amber-300' : ''
                          }`}
                        >
                          {val}
                        </div>
                      ))
                    )}
                  </div>
                  <div
                    className={`relative z-10 w-full rounded-lg py-1.5 px-2 text-center font-mono text-xs font-bold tabular-nums border whitespace-nowrap ${
                      isEqual
                        ? 'bg-emerald-950 border-emerald-400 text-emerald-300'
                        : isZero
                        ? 'bg-rose-950 border-rose-400 text-rose-300'
                        : isHighlighted
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-800/90 border-slate-700 text-slate-200'
                    }`}
                  >
                    sum {currentScene.sums[colIdx]}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-800/80 text-center space-y-1.5">
            <p className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
              {currentScene.label[lang]}
            </p>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
              {currentScene.voiceText[lang]}
            </p>
          </div>
        </div>

        {/* Scrubber + Controls + Video Download Row */}
        <div className="shrink-0 px-5 py-4 bg-slate-900 border-t border-slate-800 space-y-3">
          <div
            role="slider"
            aria-label="Teaser timeline"
            aria-valuemin={0}
            aria-valuemax={TEASER_TOTAL_SECONDS}
            aria-valuenow={Math.round(elapsed)}
            tabIndex={0}
            onClick={handleScrub}
            className="h-2 rounded-full bg-slate-800 cursor-pointer overflow-hidden"
          >
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full bg-gradient-to-r from-blue-500 via-amber-400 to-emerald-400 transition-all duration-100"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white text-slate-950 text-xs font-semibold hover:bg-slate-200 cursor-pointer whitespace-nowrap"
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : elapsed >= TEASER_TOTAL_SECONDS ? (
                  <RotateCcw className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
                <span>{isPlaying ? 'Pause' : elapsed >= TEASER_TOTAL_SECONDS ? 'Replay' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMuted((m) => {
                    if (!m) stopSpeech();
                    return !m;
                  });
                }}
                aria-label={muted ? 'Unmute voiceover' : 'Mute voiceover'}
                className="p-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  cancelExport();
                  onClose();
                  onStartPlay();
                }}
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 cursor-pointer whitespace-nowrap"
              >
                Play Game
              </button>
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  cancelExport();
                  onClose();
                  onStartAssessment();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 cursor-pointer whitespace-nowrap"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Take 25-MCQ Test</span>
              </button>
            </div>
          </div>

          {/* Download Videos Row (English & Hindi) */}
          <div className="pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-400 font-medium">Download 30s video:</span>
              <button
                type="button"
                disabled={!!exportingLang}
                onClick={() => handleExportVideo('en')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-700 bg-slate-800 text-slate-100 font-semibold hover:bg-slate-700 disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-blue-400" />
                <span>English Video</span>
              </button>
              <button
                type="button"
                disabled={!!exportingLang}
                onClick={() => handleExportVideo('hi')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-700 bg-slate-800 text-slate-100 font-semibold hover:bg-slate-700 disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>Hindi Video (हिन्दी)</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTeaserScript(lang)}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-slate-400 hover:text-white cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Script (.txt)</span>
              </button>
            </div>

            {exportingLang && (
              <div className="flex items-center gap-2 font-mono text-[11px] text-amber-300 tabular-nums">
                <span>
                  Rendering {exportingLang === 'hi' ? 'Hindi' : 'English'} {exportProgress}%
                </span>
                <button
                  type="button"
                  onClick={cancelExport}
                  className="text-slate-400 hover:text-white underline cursor-pointer font-sans"
                >
                  Cancel
                </button>
              </div>
            )}

            {!exportingLang && exportMessage && (
              <span className="inline-flex items-center gap-1 text-emerald-400 text-[11px] font-medium">
                <Check className="w-3.5 h-3.5" />
                {exportMessage}
              </span>
            )}

            {!exportingLang && exportError && (
              <span className="text-rose-400 text-[11px] font-medium">{exportError}</span>
            )}
          </div>
          <p className="text-[10px] text-slate-500">
            Downloaded video includes animated 720p visuals, synchronized {lang === 'hi' ? 'Hindi' : 'English'} subtitles &amp; scene chimes. Use Play above or the Voice Assistant for live spoken narration.
          </p>
        </div>
      </div>
    </div>
  );
};
