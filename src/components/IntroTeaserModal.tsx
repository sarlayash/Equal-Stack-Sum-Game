import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';

type TeaserLang = 'en' | 'hi';

interface TeaserScene {
  startSec: number;
  endSec: number;
  label: Record<TeaserLang, string>;
  voiceText: Record<TeaserLang, string>;
  sums: [number, number, number];
  stacks: [number[], number[], number[]];
  highlightCol: 0 | 1 | 2 | 'equal' | 'zero';
}

const TOTAL_SECONDS = 30;

const TEASER_SCENES: TeaserScene[] = [
  {
    startSec: 0,
    endSec: 5,
    label: {
      en: 'Three weighted stacks. One mission.',
      hi: 'तीन भारी स्टैक। एक लक्ष्य।',
    },
    voiceText: {
      en: 'Welcome to Equilibrium. Three weighted cargo stacks, one precision mission.',
      hi: 'इक्विलिब्रियम में आपका स्वागत है। तीन वज़न वाले स्टैक और एक सटीक लक्ष्य।',
    },
    stacks: [
      [3, 2, 1, 1, 1],
      [4, 3, 2],
      [1, 1, 4, 1],
    ],
    sums: [8, 9, 7],
    highlightCol: 1,
  },
  {
    startSec: 5,
    endSec: 10,
    label: {
      en: 'Pop only from the top of any stack.',
      hi: 'केवल किसी भी स्टैक के ऊपर से बॉक्स हटाएँ।',
    },
    voiceText: {
      en: 'Remove boxes only from the top. No rearranging, and no reinserting.',
      hi: 'बॉक्स केवल ऊपर से हटाएँ। दोबारा लगाना या क्रम बदलना मना है।',
    },
    stacks: [
      [3, 2, 1, 1, 1],
      [3, 2],
      [1, 1, 4, 1],
    ],
    sums: [8, 5, 7],
    highlightCol: 0,
  },
  {
    startSec: 10,
    endSec: 15,
    label: {
      en: 'Greedy rule: always trim the largest sum.',
      hi: 'ग्रीडी नियम: हमेशा सबसे ज़्यादा योग वाले स्टैक से हटाएँ।',
    },
    voiceText: {
      en: 'Follow the greedy rule: always pop from the stack with the largest total sum.',
      hi: 'ग्रीडी नियम अपनाएँ: हमेशा उस स्टैक से हटाएँ जिसका कुल योग सबसे बड़ा हो।',
    },
    stacks: [
      [2, 1, 1, 1],
      [3, 2],
      [1, 1, 4, 1],
    ],
    sums: [5, 5, 7],
    highlightCol: 2,
  },
  {
    startSec: 15,
    endSec: 20,
    label: {
      en: 'Sample 0 locks at maximum sum 5!',
      hi: 'सैंपल 0 अधिकतम समान योग 5 पर लॉक!',
    },
    voiceText: {
      en: 'Watch Sample Zero lock at five, the highest equal sum possible.',
      hi: 'देखिए, सैंपल ज़ीरो पाँच पर लॉक हो गया — यही अधिकतम समान योग है।',
    },
    stacks: [
      [2, 1, 1, 1],
      [3, 2],
      [4, 1],
    ],
    sums: [5, 5, 5],
    highlightCol: 'equal',
  },
  {
    startSec: 20,
    endSec: 25,
    label: {
      en: 'No positive match? Optimal sum is 0.',
      hi: 'कोई समान योग नहीं? सही उत्तर 0 है।',
    },
    voiceText: {
      en: 'And when one stack runs empty before matching, the exact answer is zero.',
      hi: 'और जब मिलान से पहले कोई स्टैक खाली हो जाए, तो सही उत्तर शून्य होता है।',
    },
    stacks: [[], [4, 5], [2, 1]],
    sums: [0, 9, 3],
    highlightCol: 'zero',
  },
  {
    startSec: 25,
    endSec: 30,
    label: {
      en: 'Play, master 25 MCQs, earn certificates.',
      hi: 'खेलें, 25 एमसीक्यू पास करें, सर्टिफिकेट पाएँ।',
    },
    voiceText: {
      en: 'Play Campaign, Arcade Rush, and earn your verified certificate. Powered by Kapil.',
      hi: 'कैंपेन खेलें, आर्केड रश जीतें, और अपना सर्टिफिकेट प्राप्त करें। पावर्ड बाय कपिल।',
    },
    stacks: [
      [2, 1, 1, 1],
      [3, 2],
      [4, 1],
    ],
    sums: [5, 5, 5],
    highlightCol: 'equal',
  },
];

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
  const lastSpokenSceneRef = useRef<number>(-1);
  const lastSpokenLangRef = useRef<TeaserLang>('en');

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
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

  // Reset cleanly whenever opened or closed
  useEffect(() => {
    if (open) {
      setElapsed(0);
      setIsPlaying(true);
      lastSpokenSceneRef.current = -1;
    } else {
      stopSpeech();
      setIsPlaying(false);
    }
    return () => stopSpeech();
  }, [open, stopSpeech]);

  // Smooth 100ms ticker for exact 30.0s timeline
  useEffect(() => {
    if (!open || !isPlaying) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.1;
        if (next >= TOTAL_SECONDS) {
          setIsPlaying(false);
          return TOTAL_SECONDS;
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

  // Trigger voiceover cleanly whenever entering a new scene or changing language while playing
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

  const progressPct = Math.min(100, (elapsed / TOTAL_SECONDS) * 100);
  const fmtSec = (s: number) => `0:${String(Math.min(30, Math.floor(s))).padStart(2, '0')}`;

  const handleTogglePlay = () => {
    if (elapsed >= TOTAL_SECONDS) {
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
    const targetSec = ratio * TOTAL_SECONDS;
    setElapsed(targetSec);
    lastSpokenSceneRef.current = -1;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="30-second intro teaser"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={() => {
        stopSpeech();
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
            {/* Bilingual Language Toggle */}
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
                onClose();
              }}
              aria-label="Close teaser"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Animated Visual Stage (scrollable fallback on very short viewports) */}
        <div className="relative overflow-y-auto px-6 py-6 sm:py-8 bg-gradient-to-b from-[#131C2B] to-[#0B1220] flex flex-col gap-6">
          {/* Scene Index */}
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span>SCENE {currentSceneIdx + 1} / {TEASER_SCENES.length}</span>
            <span className="tabular-nums">{fmtSec(elapsed)} / 0:30</span>
          </div>

          {/* Live Animated 3-Stack Preview — generous vertical flow prevents any overlap */}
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

          {/* Synchronized Subtitle Headline (strictly separated below stage) */}
          <div className="pt-3 border-t border-slate-800/80 text-center space-y-1.5">
            <p className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
              {currentScene.label[lang]}
            </p>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
              {currentScene.voiceText[lang]}
            </p>
          </div>
        </div>

        {/* Scrubber + Controls */}
        <div className="shrink-0 px-5 py-4 bg-slate-900 border-t border-slate-800 space-y-3">
          {/* Interactive Progress Bar */}
          <div
            role="slider"
            aria-label="Teaser timeline"
            aria-valuemin={0}
            aria-valuemax={TOTAL_SECONDS}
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

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white text-slate-950 text-xs font-semibold hover:bg-slate-200 cursor-pointer whitespace-nowrap"
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : elapsed >= TOTAL_SECONDS ? (
                  <RotateCcw className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
                <span>{isPlaying ? 'Pause' : elapsed >= TOTAL_SECONDS ? 'Replay' : 'Play'}</span>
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

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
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
        </div>
      </div>
    </div>
  );
};
