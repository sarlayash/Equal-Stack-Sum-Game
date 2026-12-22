import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  drawTeaserFrame,
  formatTeaserTime,
  getTeaserSceneIndex,
  TEASER_SCENES,
  TEASER_TOTAL_SECONDS,
} from '../game/introVideoExporter';

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ??
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ??
    null
  );
}

interface HeroIntroVideoProps {
  onOpenTeaser: () => void;
  onOpenLevels: () => void;
}

/**
 * English-only auto-playing animated intro video player for the Home page hero.
 * Loops smoothly and starts muted for Safari/Chrome autoplay compatibility.
 */
export const HeroIntroVideo: React.FC<HeroIntroVideoProps> = ({
  onOpenTeaser,
  onOpenLevels,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [elapsed, setElapsed] = useState(0);

  const elapsedRef = useRef(0);
  const isPlayingRef = useRef(true);
  const mutedRef = useRef(true);
  const lastSpokenSceneRef = useRef(-1);
  const isSpeechActiveRef = useRef(false);
  const speechStartedAtRef = useRef(0);
  const speechTokenRef = useRef(0);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const stopSpeech = useCallback(() => {
    speechTokenRef.current += 1;
    isSpeechActiveRef.current = false;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakEnglishScene = useCallback((sceneIdx: number) => {
    if (mutedRef.current || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    const scene = TEASER_SCENES[sceneIdx];
    if (!scene) return;
    try {
      window.speechSynthesis.cancel();
      const token = speechTokenRef.current + 1;
      speechTokenRef.current = token;
      isSpeechActiveRef.current = true;
      speechStartedAtRef.current = performance.now();

      const utter = new SpeechSynthesisUtterance(scene.voiceText.en);
      utter.lang = 'en-IN';
      utter.rate = 0.96;
      const chosen = pickEnglishVoice();
      if (chosen) utter.voice = chosen;
      utter.onend = () => {
        if (speechTokenRef.current === token) isSpeechActiveRef.current = false;
      };
      utter.onerror = () => {
        if (speechTokenRef.current === token) isSpeechActiveRef.current = false;
      };
      window.speechSynthesis.speak(utter);
    } catch {
      isSpeechActiveRef.current = false;
    }
  }, []);

  // Warm OS voices once
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const warm = () => window.speechSynthesis.getVoices();
    warm();
    window.speechSynthesis.addEventListener?.('voiceschanged', warm);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', warm);
      stopSpeech();
    };
  }, [stopSpeech]);

  // High-FPS animation loop (English-only renderer)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastNow = performance.now();
    let lastStateSync = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - lastNow) / 1000);
      lastNow = now;

      if (isPlayingRef.current) {
        const cur = elapsedRef.current;
        const sceneIdx = getTeaserSceneIndex(cur);
        const scene = TEASER_SCENES[sceneIdx];
        const stillReading =
          !mutedRef.current &&
          isSpeechActiveRef.current &&
          now - speechStartedAtRef.current < 16_000;

        let next = cur + dt;
        if (stillReading && next >= scene.endSec - 0.12) {
          next = scene.endSec - 0.12;
        } else if (next >= TEASER_TOTAL_SECONDS) {
          next = 0;
          lastSpokenSceneRef.current = -1;
        }
        elapsedRef.current = next;

        const nextSceneIdx = getTeaserSceneIndex(next);
        if (!mutedRef.current && lastSpokenSceneRef.current !== nextSceneIdx) {
          lastSpokenSceneRef.current = nextSceneIdx;
          speakEnglishScene(nextSceneIdx);
        }

        if (now - lastStateSync > 220) {
          lastStateSync = now;
          setElapsed(next);
        }
      }

      drawTeaserFrame(ctx, canvas.width, canvas.height, elapsedRef.current, 'en');
      rafId = requestAnimationFrame(frame);
    };

    drawTeaserFrame(ctx, canvas.width, canvas.height, elapsedRef.current, 'en');
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [speakEnglishScene]);

  const handleTogglePlay = () => {
    setIsPlaying((p) => {
      const next = !p;
      if (!next) {
        stopSpeech();
      } else if (!mutedRef.current) {
        lastSpokenSceneRef.current = -1;
      }
      return next;
    });
  };

  const handleToggleMute = () => {
    setMuted((m) => {
      const nextMuted = !m;
      mutedRef.current = nextMuted;
      if (nextMuted) {
        stopSpeech();
      } else {
        lastSpokenSceneRef.current = getTeaserSceneIndex(elapsedRef.current);
        if (isPlayingRef.current) {
          speakEnglishScene(lastSpokenSceneRef.current);
        }
      }
      return nextMuted;
    });
  };

  const handleReplay = () => {
    stopSpeech();
    elapsedRef.current = 0;
    lastSpokenSceneRef.current = -1;
    setElapsed(0);
    setIsPlaying(true);
    if (!mutedRef.current) {
      lastSpokenSceneRef.current = 0;
      speakEnglishScene(0);
    }
  };

  const handleOpenFull = () => {
    stopSpeech();
    setIsPlaying(false);
    onOpenTeaser();
  };

  return (
    <div className="lg:col-span-6 flex flex-col rounded-2xl overflow-hidden border border-slate-800 bg-[#090F1B] shadow-[0_14px_40px_rgba(15,23,42,0.16)]">
      {/* Unobstructed 16:9 English-Only Intro Video Canvas */}
      <div className="relative flex-1 flex items-center justify-center bg-[#090F1B] min-h-[220px]">
        <div className="w-full aspect-video relative">
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            onClick={handleTogglePlay}
            aria-label="Equilibrium English intro video"
            className="w-full h-full block cursor-pointer"
          />
        </div>
      </div>

      {/* Slim Cinema Control Bar Below Canvas (Zero Subtitle Overlap) */}
      <div className="px-4 py-3 bg-slate-950 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pause intro video' : 'Play intro video'}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white text-slate-950 font-semibold hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Enable English voiceover' : 'Mute English voiceover'}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              muted
                ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                : 'border-emerald-500/70 bg-emerald-950/70 text-emerald-300 hover:bg-emerald-900/70'
            }`}
          >
            {muted ? (
              <VolumeX className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>{muted ? 'EN Audio' : 'Audio On'}</span>
          </button>

          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay intro from start"
            className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <span className="ml-1 font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap hidden sm:inline">
            {formatTeaserTime(elapsed)} / {formatTeaserTime(TEASER_TOTAL_SECONDS)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleOpenFull}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 text-amber-200 font-semibold hover:bg-amber-500/25 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Maximize2 className="w-3 h-3" />
            <span>HI / Download</span>
          </button>

          <button
            type="button"
            onClick={onOpenLevels}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-100 font-semibold hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            2×10 Levels
          </button>
        </div>
      </div>
    </div>
  );
};
