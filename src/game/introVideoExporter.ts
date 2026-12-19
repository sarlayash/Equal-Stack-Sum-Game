export type TeaserLang = 'en' | 'hi';

export interface TeaserScene {
  startSec: number;
  endSec: number;
  label: Record<TeaserLang, string>;
  voiceText: Record<TeaserLang, string>;
  sums: [number, number, number];
  stacks: [number[], number[], number[]];
  highlightCol: 0 | 1 | 2 | 'equal' | 'zero';
}

export const TEASER_TOTAL_SECONDS = 30;

export const TEASER_SCENES: TeaserScene[] = [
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

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawTeaserFrame(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  elapsedSec: number,
  lang: TeaserLang
) {
  const sceneIdx = Math.min(
    TEASER_SCENES.length - 1,
    Math.floor(Math.max(0, elapsedSec - 0.001) / 5)
  );
  const scene = TEASER_SCENES[sceneIdx];
  const localT = Math.max(0, Math.min(1, (elapsedSec - scene.startSec) / 5));
  const enterAlpha = Math.min(1, localT / 0.14);

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#131C2B');
  bg.addColorStop(1, '#090F1B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < W; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = 0; gy < H; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }

  // Header bar
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Equilibrium', 56, 62);

  ctx.fillStyle = '#FCD34D';
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('·  Powered By Kapil', 226, 60);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  const langTag = lang === 'hi' ? 'HINDI' : 'ENGLISH';
  ctx.fillText(
    `${langTag}  ·  SCENE ${sceneIdx + 1}/6  ·  0:${String(Math.floor(elapsedSec)).padStart(2, '0')} / 0:30`,
    W - 56,
    60
  );

  // Subtle top divider
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(56, 86);
  ctx.lineTo(W - 56, 86);
  ctx.stroke();

  // Three Cargo Stacks
  const colsX = [W * 0.26, W * 0.5, W * 0.74];
  const scaleTopY = 442;
  const crateColors = ['#2563EB', '#D97706', '#0D9488'];
  const crateDark = ['#1E3A8A', '#92400E', '#115E59'];

  // Equal lock beam
  if (scene.highlightCol === 'equal') {
    ctx.save();
    ctx.globalAlpha = enterAlpha;
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 6;
    ctx.shadowColor = 'rgba(52,211,153,0.75)';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(W * 0.16, scaleTopY - 12);
    ctx.lineTo(W * 0.84, scaleTopY - 12);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha = 0.2 + enterAlpha * 0.8;

  for (let c = 0; c < 3; c++) {
    const cx = colsX[c];
    const items = scene.stacks[c];
    const isHighlighted = scene.highlightCol === c;
    const isEqual = scene.highlightCol === 'equal';
    const isZero = scene.highlightCol === 'zero' && items.length === 0;

    if (items.length === 0) {
      drawRoundRect(ctx, cx - 80, scaleTopY - 96, 160, 74, 12);
      ctx.fillStyle = 'rgba(244, 63, 94, 0.12)';
      ctx.fill();
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = '#FB7185';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#FDA4AF';
      ctx.textAlign = 'center';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText('EMPTY', cx, scaleTopY - 52);
    } else {
      const boxH = 44;
      const boxGap = 10;
      const boxW = 148;
      for (let i = items.length - 1; i >= 0; i--) {
        const revIdx = items.length - 1 - i;
        const lift = i === 0 && isHighlighted ? Math.sin(localT * Math.PI * 3) * 8 + 14 : 0;
        const y = scaleTopY - 24 - (revIdx + 1) * boxH - revIdx * boxGap - lift;

        drawRoundRect(ctx, cx - boxW / 2, y, boxW, boxH, 9);
        const cg = ctx.createLinearGradient(0, y, 0, y + boxH);
        cg.addColorStop(0, crateColors[c]);
        cg.addColorStop(1, crateDark[c]);
        ctx.fillStyle = cg;
        ctx.fill();

        if (i === 0 && isHighlighted) {
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = '#FCD34D';
          ctx.stroke();
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.font = '700 24px "JetBrains Mono", monospace';
        ctx.fillText(String(items[i]), cx, y + 30);
      }
    }

    // Floor scale box
    drawRoundRect(ctx, cx - 96, scaleTopY, 192, 54, 12);
    ctx.fillStyle = isEqual ? '#064E3B' : isZero ? '#4C0519' : isHighlighted ? '#451A03' : '#1E293B';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = isEqual ? '#34D399' : isZero ? '#FB7185' : isHighlighted ? '#FBBF24' : '#475569';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = isEqual ? '#6EE7B7' : isZero ? '#FDA4AF' : isHighlighted ? '#FDE68A' : '#E2E8F0';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText(`sum ${scene.sums[c]}`, cx, scaleTopY + 35);
  }
  ctx.restore();

  // Caption divider
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(110, 528);
  ctx.lineTo(W - 110, 528);
  ctx.stroke();

  // Headline + narration subtitle
  ctx.save();
  ctx.globalAlpha = enterAlpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 40px "Bricolage Grotesque", "Noto Sans Devanagari", system-ui, sans-serif';
  ctx.fillText(scene.label[lang], W / 2, 584, W - 120);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 23px "Plus Jakarta Sans", "Noto Sans Devanagari", system-ui, sans-serif';
  const subLines = wrapTextLines(ctx, scene.voiceText[lang], W - 200);
  subLines.slice(0, 2).forEach((ln, idx) => {
    ctx.fillText(ln, W / 2, 626 + idx * 30, W - 140);
  });
  ctx.restore();

  // Bottom progress bar
  const barX = 56;
  const barW = W - 112;
  const barY = H - 30;
  drawRoundRect(ctx, barX, barY, barW, 8, 4);
  ctx.fillStyle = '#1E293B';
  ctx.fill();

  const progW = Math.max(8, (elapsedSec / TEASER_TOTAL_SECONDS) * barW);
  const pg = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  pg.addColorStop(0, '#3B82F6');
  pg.addColorStop(0.5, '#F59E0B');
  pg.addColorStop(1, '#10B981');
  drawRoundRect(ctx, barX, barY, progW, 8, 4);
  ctx.fillStyle = pg;
  ctx.fill();
}

export interface VideoExportController {
  cancel: () => void;
}

export function pickSupportedMimeType(): string | null {
  if (typeof MediaRecorder === 'undefined') return null;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent.toLowerCase() : '';
  const isAppleSafari =
    /safari/.test(ua) && !/chrome|crios|chromium|edg|edgios|fxios|firefox|opr|opera/.test(ua);

  const candidates = isAppleSafari
    ? [
        'video/mp4;codecs=avc1',
        'video/mp4',
        'video/webm;codecs=vp9,opus',
        'video/webm',
      ]
    : [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
        'video/mp4',
      ];
  for (const type of candidates) {
    if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return null;
}

/**
 * Generates and downloads a real 30-second HD WebM/MP4 animated intro video
 * in English or Hindi with synchronized subtitles, scene transition chimes,
 * and Powered By Kapil branding. Runs 100% client-side.
 */
export function exportIntroVideo(
  lang: TeaserLang,
  onProgress: (percent: number) => void,
  onDone: (filename: string) => void,
  onError: (msg: string) => void,
  signal: AbortSignal
): void {
  const mimeType = pickSupportedMimeType();
  if (!mimeType) {
    onError('Video recording is not supported in this browser. Try Chrome, Edge, or Firefox.');
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof canvas.captureStream !== 'function') {
    onError('Canvas video capture is unavailable in this browser.');
    return;
  }

  const stream = canvas.captureStream(30);

  // Add subtle harmonic chime soundtrack into the recorded stream
  let audioCtx: AudioContext | null = null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      const dest = audioCtx.createMediaStreamDestination();
      const master = audioCtx.createGain();
      master.gain.value = 0.08;
      master.connect(dest);

      // Gentle pentatonic chime at each 5s scene change
      const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
      notes.forEach((freq, idx) => {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'triangle';
        const t = audioCtx.currentTime + idx * 5;
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.8, t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + 1.2);
      });

      dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
    }
  } catch {
    // Proceed with video-only track gracefully if audio context is blocked
  }

  const chunks: BlobPart[] = [];
  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2_500_000 });
  } catch {
    recorder = new MediaRecorder(stream);
  }

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  let rafId = 0;
  let cancelled = false;

  const cleanup = () => {
    if (rafId) cancelAnimationFrame(rafId);
    stream.getTracks().forEach((t) => t.stop());
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  };

  signal.addEventListener('abort', () => {
    cancelled = true;
    try {
      if (recorder.state !== 'inactive') recorder.stop();
    } catch {
      // ignore
    }
    cleanup();
  });

  recorder.onstop = () => {
    cleanup();
    if (cancelled) return;
    const resolvedType = (recorder.mimeType || mimeType || 'video/mp4').toLowerCase();
    const ext = resolvedType.includes('mp4') ? 'mp4' : 'webm';
    const filename = `equilibrium-intro-${lang === 'hi' ? 'hindi' : 'english'}.${ext}`;
    const blob = new Blob(chunks, { type: resolvedType.split(';')[0] });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    onProgress(100);
    onDone(filename);
  };

  recorder.onerror = () => {
    cleanup();
    onError('Video recording failed. Please try again in Chrome or Edge.');
  };

  const startedAt = performance.now();
  drawTeaserFrame(ctx, canvas.width, canvas.height, 0, lang);
  recorder.start(200);

  const tick = (now: number) => {
    if (cancelled) return;
    const elapsedSec = (now - startedAt) / 1000;
    const clamped = Math.min(TEASER_TOTAL_SECONDS, elapsedSec);
    drawTeaserFrame(ctx, canvas.width, canvas.height, clamped, lang);
    onProgress(Math.min(99, Math.round((clamped / TEASER_TOTAL_SECONDS) * 100)));

    if (elapsedSec >= TEASER_TOTAL_SECONDS) {
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch {
        // ignore
      }
      return;
    }
    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
}

/** Downloads the full bilingual voiceover script as a clean .txt file */
export function downloadTeaserScript(lang: TeaserLang): void {
  const header =
    lang === 'hi'
      ? 'Equilibrium — 30 Second Intro Script (Hindi)\nPowered By Kapil\n\n'
      : 'Equilibrium — 30 Second Intro Script (English)\nPowered By Kapil\n\n';
  const body = TEASER_SCENES.map(
    (s, idx) =>
      `[${s.startSec}s - ${s.endSec}s] Scene ${idx + 1}: ${s.label[lang]}\nVoiceover: ${s.voiceText[lang]}`
  ).join('\n\n');
  const blob = new Blob([header + body], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `equilibrium-intro-script-${lang === 'hi' ? 'hindi' : 'english'}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
