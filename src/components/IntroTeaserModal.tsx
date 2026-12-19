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
  drawTeaserFrame,
  exportIntroVideo,
  formatTeaserTime,
  getTeaserSceneIndex,
  TEASER_SCENES,
  TEASER_TOTAL_SECONDS,
  type TeaserExportLang,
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
  const [mode, setMode] = useState<TeaserExportLang>('both');
  const [isPlaying, setIsPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [speakingLang, setSpeakingLang] = useState<TeaserLang | null>(null);

  // Video export state
  const [exportingLang, setExportingLang] = useState<TeaserExportLang | null>(null);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const exportAudioCtxRef = useRef<AudioContext | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastSpokenSceneRef = useRef<number>(-1);
  const lastSpokenModeRef = useRef<TeaserExportLang>('both');
  const isSpeechActiveRef = useRef<boolean>(false);
  const speechStartedAtRef = useRef<number>(0);
  const speechTokenRef = useRef<number>(0);

  const stopSpeech = useCallback(() => {
    speechTokenRef.current += 1;
    isSpeechActiveRef.current = false;
    setSpeakingLang(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const cancelExport = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (exportAudioCtxRef.current) {
      exportAudioCtxRef.current.close().catch(() => {});
      exportAudioCtxRef.current = null;
    }
    setExportingLang(null);
    setExportProgress(0);
  }, []);

  const speakUtterance = useCallback(
    (text: string, targetLang: TeaserLang, token: number, onFinish: () => void) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        onFinish();
        return;
      }
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = targetLang === 'hi' ? 'hi-IN' : 'en-IN';
        utter.rate = targetLang === 'hi' ? 0.9 : 0.96;
        const chosen = pickVoice(targetLang);
        if (chosen) utter.voice = chosen;
        setSpeakingLang(targetLang);
        utter.onend = () => {
          if (speechTokenRef.current !== token) return;
          onFinish();
        };
        utter.onerror = () => {
          if (speechTokenRef.current !== token) return;
          onFinish();
        };
        window.speechSynthesis.speak(utter);
      } catch {
        onFinish();
      }
    },
    []
  );

  const speakScene = useCallback(
    (sceneIdx: number, targetMode: TeaserExportLang) => {
      if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        isSpeechActiveRef.current = false;
        setSpeakingLang(null);
        return;
      }
      const scene = TEASER_SCENES[sceneIdx];
      if (!scene) return;

      window.speechSynthesis.cancel();
      const token = speechTokenRef.current + 1;
      speechTokenRef.current = token;
      isSpeechActiveRef.current = true;
      speechStartedAtRef.current = performance.now();

      if (targetMode === 'both') {
        // Play English in full first, then Hindi in full right after
        speakUtterance(scene.voiceText.en, 'en', token, () => {
          if (speechTokenRef.current !== token) return;
          window.setTimeout(() => {
            if (speechTokenRef.current !== token) return;
            speakUtterance(scene.voiceText.hi, 'hi', token, () => {
              if (speechTokenRef.current !== token) return;
              isSpeechActiveRef.current = false;
              setSpeakingLang(null);
            });
          }, 250);
        });
      } else {
        speakUtterance(scene.voiceText[targetMode], targetMode, token, () => {
          if (speechTokenRef.current !== token) return;
          isSpeechActiveRef.current = false;
          setSpeakingLang(null);
        });
      }
    },
    [muted, speakUtterance]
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

  // Smooth timeline ticker that waits politely if voiceover is still finishing a sentence
  useEffect(() => {
    if (!open || !isPlaying) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        const sceneIdx = getTeaserSceneIndex(prev);
        const scene = TEASER_SCENES[sceneIdx];
        const next = prev + 0.1;

        const maxHoldMs = mode === 'both' ? 26_000 : 18_000;
        const stillReading =
          !muted &&
          isSpeechActiveRef.current &&
          performance.now() - speechStartedAtRef.current < maxHoldMs;

        // Hold right before the scene boundary until narration finishes completely
        if (stillReading && next >= scene.endSec - 0.12) {
          return scene.endSec - 0.12;
        }

        if (next >= TEASER_TOTAL_SECONDS) {
          setIsPlaying(false);
          return TEASER_TOTAL_SECONDS;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [open, isPlaying, muted, mode]);

  const currentSceneIdx = getTeaserSceneIndex(elapsed);

  // Trigger narration once per scene
  useEffect(() => {
    if (!open || !isPlaying) return;
    if (muted) {
      stopSpeech();
      return;
    }
    if (
      lastSpokenSceneRef.current !== currentSceneIdx ||
      lastSpokenModeRef.current !== mode
    ) {
      lastSpokenSceneRef.current = currentSceneIdx;
      lastSpokenModeRef.current = mode;
      speakScene(currentSceneIdx, mode);
    }
  }, [open, isPlaying, muted, currentSceneIdx, mode, speakScene, stopSpeech]);

  // Draw live synchronized canvas preview matching the exported 720p video
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawTeaserFrame(ctx, canvas.width, canvas.height, elapsed, mode);
  }, [open, elapsed, mode]);

  if (!open) return null;

  const progressPct = Math.min(100, (elapsed / TEASER_TOTAL_SECONDS) * 100);
  const estRemainingSec = Math.max(
    1,
    Math.round(((100 - exportProgress) / 100) * TEASER_TOTAL_SECONDS)
  );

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

  const handleModeChange = (nextMode: TeaserExportLang) => {
    setMode(nextMode);
    lastSpokenSceneRef.current = -1;
    if (isPlaying && !muted) {
      speakScene(currentSceneIdx, nextMode);
      lastSpokenSceneRef.current = currentSceneIdx;
      lastSpokenModeRef.current = nextMode;
    }
  };

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    stopSpeech();
    setElapsed(ratio * TEASER_TOTAL_SECONDS);
    lastSpokenSceneRef.current = -1;
  };

  const handleExportVideo = (targetLang: TeaserExportLang) => {
    if (exportingLang) return;
    stopSpeech();
    setIsPlaying(false);
    setExportError(null);
    setExportMessage(null);
    setExportingLang(targetLang);
    setExportProgress(0);

    // Unlock AudioContext synchronously inside user gesture so Safari/Chrome record real audio
    let unlockedCtx: AudioContext | null = null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        unlockedCtx = new AudioCtx();
        unlockedCtx.resume().catch(() => {});
        exportAudioCtxRef.current = unlockedCtx;
      }
    } catch {
      unlockedCtx = null;
    }

    const controller = new AbortController();
    abortRef.current = controller;

    void exportIntroVideo(
      targetLang,
      (pct) => setExportProgress(pct),
      (res) => {
        if (exportAudioCtxRef.current) {
          exportAudioCtxRef.current.close().catch(() => {});
          exportAudioCtxRef.current = null;
        }
        setExportingLang(null);
        abortRef.current = null;
        setExportMessage(
          res.hasAudioTrack
            ? `Downloaded ${res.filename} with soundtrack & chimes`
            : `Downloaded ${res.filename} (video only — browser blocked audio track)`
        );
      },
      (msg) => {
        if (exportAudioCtxRef.current) {
          exportAudioCtxRef.current.close().catch(() => {});
          exportAudioCtxRef.current = null;
        }
        setExportingLang(null);
        abortRef.current = null;
        setExportError(msg);
      },
      controller.signal,
      unlockedCtx
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="84-second bilingual intro teaser"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={() => {
        stopSpeech();
        cancelExport();
        onClose();
      }}
    >
      <div
        className="w-full max-w-4xl max-h-[94vh] rounded-2xl bg-[#0F172A] text-white border border-slate-700 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-display font-bold text-base text-white whitespace-nowrap">
              Equilibrium — {formatTeaserTime(TEASER_TOTAL_SECONDS)} Intro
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
                onClick={() => handleModeChange('en')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'en' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('hi')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'hi' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                हिन्दी
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('both')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'both' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                EN + हिन्दी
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

        {/* Exact 16:9 Canvas Stage matching the downloaded HD video */}
        <div className="bg-[#090F1B] flex items-center justify-center overflow-hidden">
          <div className="w-full max-w-[896px] aspect-video relative">
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              className="w-full h-full block"
            />
          </div>
        </div>

        {/* Controls + Video Download Row */}
        <div className="shrink-0 px-5 py-3.5 bg-slate-900 border-t border-slate-800 space-y-2.5 overflow-y-auto">
          <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
            <span className="whitespace-nowrap">
              SCENE {currentSceneIdx + 1}/{TEASER_SCENES.length}
            </span>
            <div
              role="slider"
              aria-label="Teaser timeline"
              aria-valuemin={0}
              aria-valuemax={TEASER_TOTAL_SECONDS}
              aria-valuenow={Math.round(elapsed)}
              tabIndex={0}
              onClick={handleScrub}
              className="flex-1 h-2 rounded-full bg-slate-800 cursor-pointer overflow-hidden"
            >
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full bg-gradient-to-r from-blue-500 via-amber-400 to-emerald-400 transition-all duration-100"
              />
            </div>
            <span className="tabular-nums whitespace-nowrap">
              {formatTeaserTime(elapsed)} / {formatTeaserTime(TEASER_TOTAL_SECONDS)}
            </span>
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
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-700 text-slate-200 hover:text-white hover:bg-slate-800 cursor-pointer text-xs"
              >
                {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                <span>
                  {muted
                    ? 'Voice Off'
                    : speakingLang === 'hi'
                    ? 'Speaking Hindi'
                    : speakingLang === 'en'
                    ? 'Speaking English'
                    : 'Voice On'}
                </span>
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

          {/* Download 84s Videos Row (English, Hindi & Bilingual EN+HI) */}
          <div className="pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-400 font-medium">Download 1:24 video:</span>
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
                <span>Hindi Video</span>
              </button>
              <button
                type="button"
                disabled={!!exportingLang}
                onClick={() => handleExportVideo('both')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-emerald-700/70 bg-emerald-950/60 text-emerald-100 font-semibold hover:bg-emerald-900/70 disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>EN + हिन्दी</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTeaserScript(mode)}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-slate-400 hover:text-white cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Script (.txt)</span>
              </button>
            </div>

            {exportingLang && (
              <div className="flex items-center gap-2 font-mono text-[11px] text-amber-300 tabular-nums">
                <span>
                  Recording{' '}
                  {exportingLang === 'hi'
                    ? 'Hindi'
                    : exportingLang === 'both'
                    ? 'EN + HI'
                    : 'English'}{' '}
                  {exportProgress}% · ~{formatTeaserTime(estRemainingSec)} left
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

          <p className="text-[10.5px] text-slate-400 leading-relaxed">
            Downloaded 720p videos now include a continuous audible soundtrack, scene chimes &amp; burned-in subtitles (browsers block capturing built-in SpeechSynthesis into recorded video files). Use <strong>Play</strong> above in <strong>EN + हिन्दी</strong> mode to hear full spoken English and Hindi narration in every scene without cutoffs.
          </p>
        </div>
      </div>
    </div>
  );
};
