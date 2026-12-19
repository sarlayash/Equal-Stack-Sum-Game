export type TeaserLang = 'en' | 'hi';
export type TeaserExportLang = 'en' | 'hi' | 'both';

export type TeaserVisualMode = 'stacks' | 'prep' | 'certificate';

export interface TeaserScene {
  startSec: number;
  endSec: number;
  label: Record<TeaserLang, string>;
  voiceText: Record<TeaserLang, string>;
  sums: [number, number, number];
  stacks: [number[], number[], number[]];
  highlightCol: 0 | 1 | 2 | 'equal' | 'zero';
  visualMode?: TeaserVisualMode;
  chordHz: [number, number, number, number];
}

/** 7 scenes × 12s = 84s (1:24) — squarely in the 60s–90s target range */
export const TEASER_SCENE_DURATION = 12;
export const TEASER_TOTAL_SECONDS = 84;

export const TEASER_SCENES: TeaserScene[] = [
  {
    startSec: 0,
    endSec: 12,
    label: {
      en: 'Three weighted stacks. One mission.',
      hi: 'तीन भारी स्टैक। एक लक्ष्य।',
    },
    voiceText: {
      en: 'Welcome to Equilibrium, Powered by Kapil. Three weighted cargo stacks stand before you, and your goal is one exact equal sum.',
      hi: 'इक्विलिब्रियम में आपका स्वागत है। तीन वज़न वाले स्टैक आपके सामने हैं, और आपका लक्ष्य है एक सटीक समान योग पाना।',
    },
    stacks: [
      [3, 2, 1, 1, 1],
      [4, 3, 2],
      [1, 1, 4, 1],
    ],
    sums: [8, 9, 7],
    highlightCol: 1,
    visualMode: 'stacks',
    chordHz: [261.63, 329.63, 392.0, 493.88], // Cmaj7
  },
  {
    startSec: 12,
    endSec: 24,
    label: {
      en: 'Pop only from the top of any stack.',
      hi: 'केवल किसी भी स्टैक के ऊपर से बॉक्स हटाएँ।',
    },
    voiceText: {
      en: 'You may only remove boxes from the top of a stack. Rearranging or reinserting boxes is never allowed.',
      hi: 'आप केवल स्टैक के सबसे ऊपर वाला बॉक्स हटा सकते हैं। क्रम बदलना या बॉक्स वापस रखना मना है।',
    },
    stacks: [
      [3, 2, 1, 1, 1],
      [3, 2],
      [1, 1, 4, 1],
    ],
    sums: [8, 5, 7],
    highlightCol: 0,
    visualMode: 'stacks',
    chordHz: [220.0, 261.63, 329.63, 392.0], // Am7
  },
  {
    startSec: 24,
    endSec: 36,
    label: {
      en: 'Greedy rule: trim the largest sum.',
      hi: 'ग्रीडी नियम: सबसे ज़्यादा योग से हटाएँ।',
    },
    voiceText: {
      en: 'Follow the greedy invariant: at every step, pop from the stack with the largest total sum to protect the highest match.',
      hi: 'ग्रीडी नियम याद रखें: हर कदम पर उस स्टैक से हटाएँ जिसका कुल योग सबसे बड़ा हो, ताकि अधिकतम समान योग सुरक्षित रहे।',
    },
    stacks: [
      [2, 1, 1, 1],
      [3, 2],
      [1, 1, 4, 1],
    ],
    sums: [5, 5, 7],
    highlightCol: 2,
    visualMode: 'stacks',
    chordHz: [174.61, 220.0, 261.63, 329.63], // Fmaj7
  },
  {
    startSec: 36,
    endSec: 48,
    label: {
      en: 'Sample 0 locks at maximum sum 5.',
      hi: 'सैंपल 0 अधिकतम समान योग 5 पर लॉक।',
    },
    voiceText: {
      en: 'Watch Sample Zero settle cleanly at five across all three stacks — the highest equal height achievable in linear time.',
      hi: 'देखिए, सैंपल ज़ीरो तीनों स्टैक में पाँच पर लॉक हो गया। यही सबसे बड़ा समान योग है जो संभव है।',
    },
    stacks: [
      [2, 1, 1, 1],
      [3, 2],
      [4, 1],
    ],
    sums: [5, 5, 5],
    highlightCol: 'equal',
    visualMode: 'stacks',
    chordHz: [196.0, 246.94, 293.66, 392.0], // G
  },
  {
    startSec: 48,
    endSec: 60,
    label: {
      en: 'No positive match? Answer is 0.',
      hi: 'कोई समान योग नहीं? सही उत्तर 0 है।',
    },
    voiceText: {
      en: 'If any stack becomes empty before all three sums agree, no positive balance exists, so the exact optimal output is zero.',
      hi: 'यदि मिलान से पहले कोई स्टैक खाली हो जाए, तो कोई सकारात्मक संतुलन संभव नहीं होता और सही उत्तर शून्य होता है।',
    },
    stacks: [[], [4, 5], [2, 1]],
    sums: [0, 9, 3],
    highlightCol: 'zero',
    visualMode: 'stacks',
    chordHz: [220.0, 261.63, 329.63, 440.0], // Am
  },
  {
    startSec: 60,
    endSec: 72,
    label: {
      en: 'Placement Blueprint, 4-Lang IDE & 70 MCQs.',
      hi: 'प्लेसमेंट ब्लूप्रिंट, 4-भाषा IDE और 70 MCQs।',
    },
    voiceText: {
      en: 'Practice in the interactive Java, C, C++, and Python IDE, study company flowcharts, and test yourself with seventy unique placement questions.',
      hi: 'जावा, सी, सी प्लस प्लस और पायथन IDE में अभ्यास करें, कंपनी फ्लोचार्ट समझें और सत्तर अनूठे प्रश्नों के साथ तैयारी करें।',
    },
    stacks: [
      [2, 1, 1, 1],
      [3, 2],
      [4, 1],
    ],
    sums: [5, 5, 5],
    highlightCol: 'equal',
    visualMode: 'prep',
    chordHz: [174.61, 220.0, 261.63, 392.0], // Fadd9
  },
  {
    startSec: 72,
    endSec: 84,
    label: {
      en: 'Verified QR Certificate, Badge & LOR.',
      hi: 'सत्यापित QR सर्टिफिकेट, बैज और LOR।',
    },
    voiceText: {
      en: 'Sign in with Google, clear the assessment, and download your QR-verified certificate, badge, and signed letter of recommendation. Powered by Kapil.',
      hi: 'गूगल से साइन इन करें, परीक्षा पास करें और अपना QR-सत्यापित सर्टिफिकेट, बैज और हस्ताक्षरित LOR डाउनलोड करें। पावर्ड बाय कपिल।',
    },
    stacks: [
      [2, 1, 1, 1],
      [3, 2],
      [4, 1],
    ],
    sums: [5, 5, 5],
    highlightCol: 'equal',
    visualMode: 'certificate',
    chordHz: [261.63, 329.63, 392.0, 523.25], // C major resolution
  },
];

export function formatTeaserTime(seconds: number): string {
  const clamped = Math.max(0, Math.min(TEASER_TOTAL_SECONDS, Math.floor(seconds)));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function getTeaserSceneIndex(elapsedSec: number): number {
  const t = Math.max(0, Math.min(TEASER_TOTAL_SECONDS - 0.001, elapsedSec));
  const idx = TEASER_SCENES.findIndex((s) => t >= s.startSec && t < s.endSec);
  return idx >= 0 ? idx : TEASER_SCENES.length - 1;
}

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

function drawStacksVisual(
  ctx: CanvasRenderingContext2D,
  W: number,
  scene: TeaserScene,
  localT: number,
  enterAlpha: number
) {
  const colsX = [W * 0.26, W * 0.5, W * 0.74];
  const scaleTopY = 432;
  const crateColors = ['#2563EB', '#D97706', '#0D9488'];
  const crateDark = ['#1E3A8A', '#92400E', '#115E59'];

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
        const lift = i === 0 && isHighlighted ? Math.sin(localT * Math.PI * 6) * 7 + 14 : 0;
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

    // Floor scale readout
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
}

function drawPrepVisual(
  ctx: CanvasRenderingContext2D,
  W: number,
  localT: number,
  enterAlpha: number
) {
  const cards = [
    {
      accent: '#3B82F6',
      bg: '#172554',
      title: '4-Language IDE',
      sub: 'Java · C · C++ · Python',
      metric: '12 / 12 Tests',
    },
    {
      accent: '#F59E0B',
      bg: '#451A03',
      title: 'Placement Blueprint',
      sub: 'Flowchart · Hints · Logic',
      metric: 'Company Archive',
    },
    {
      accent: '#10B981',
      bg: '#064E3B',
      title: '70 Unique MCQs',
      sub: '3 Mock Exams + Final Test',
      metric: 'Zero Repeats',
    },
  ];

  const cardW = 330;
  const cardH = 216;
  const gap = 42;
  const startX = (W - (cardW * 3 + gap * 2)) / 2;
  const baseY = 195;

  ctx.save();
  cards.forEach((c, i) => {
    const floatY = Math.sin(localT * Math.PI * 4 + i * 1.1) * 6;
    const x = startX + i * (cardW + gap);
    const y = baseY + floatY;
    ctx.globalAlpha = Math.max(0.15, Math.min(1, enterAlpha * 1.15 - i * 0.1));

    drawRoundRect(ctx, x, y, cardW, cardH, 20);
    ctx.fillStyle = '#111827';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = c.accent;
    ctx.stroke();

    drawRoundRect(ctx, x + 24, y + 24, cardW - 48, 44, 10);
    ctx.fillStyle = c.bg;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = c.accent;
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText(c.metric, x + cardW / 2, y + 52);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 26px "Bricolage Grotesque", system-ui, sans-serif';
    ctx.fillText(c.title, x + cardW / 2, y + 124);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 19px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(c.sub, x + cardW / 2, y + 162);

    // Mini progress accent bar
    drawRoundRect(ctx, x + 44, y + 186, cardW - 88, 6, 3);
    ctx.fillStyle = '#1E293B';
    ctx.fill();
    drawRoundRect(ctx, x + 44, y + 186, (cardW - 88) * Math.min(1, localT * 1.6 + 0.15), 6, 3);
    ctx.fillStyle = c.accent;
    ctx.fill();
  });
  ctx.restore();
}

function drawCertificateVisual(
  ctx: CanvasRenderingContext2D,
  W: number,
  localT: number,
  enterAlpha: number
) {
  const cardW = 860;
  const cardH = 264;
  const x = (W - cardW) / 2;
  const y = 172;
  const pulse = 0.92 + Math.sin(localT * Math.PI * 5) * 0.08;

  ctx.save();
  ctx.globalAlpha = enterAlpha;

  drawRoundRect(ctx, x, y, cardW, cardH, 24);
  const bg = ctx.createLinearGradient(x, y, x + cardW, y + cardH);
  bg.addColorStop(0, '#0F172A');
  bg.addColorStop(0.55, '#172554');
  bg.addColorStop(1, '#064E3B');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#FCD34D';
  ctx.stroke();

  // Left: Stylized Certificate & Badge lines
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FCD34D';
  ctx.font = '700 17px "JetBrains Mono", monospace';
  ctx.fillText('GOOGLE SIGN-IN VERIFIED  ·  SHA-256 QR', x + 44, y + 54);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 38px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Certificate · Badge · Signed LOR', x + 44, y + 114);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Personalized scores, key strengths & instant QR authenticity check', x + 44, y + 158);

  const items = ['Verified Name', 'Real Timestamp', 'Signed by Kapil'];
  items.forEach((txt, idx) => {
    const px = x + 44 + idx * 195;
    drawRoundRect(ctx, px, y + 190, 180, 42, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(252,211,77,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FDE68A';
    ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(txt, px + 90, y + 217);
  });

  // Right: Crisp stylized QR seal
  const qSize = 136;
  const qx = x + cardW - qSize - 44;
  const qy = y + (cardH - qSize) / 2;
  ctx.save();
  ctx.translate(qx + qSize / 2, qy + qSize / 2);
  ctx.scale(pulse, pulse);
  drawRoundRect(ctx, -qSize / 2, -qSize / 2, qSize, qSize, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  const cell = 12;
  const offset = -qSize / 2 + 16;
  ctx.fillStyle = '#0F172A';
  const pattern = [
    '11101101',
    '10100101',
    '11101010',
    '00011011',
    '10110100',
    '11101101',
    '10100011',
    '11101010',
  ];
  pattern.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      if (row[c] === '1') {
        ctx.fillRect(offset + c * cell, offset + r * cell, cell - 1, cell - 1);
      }
    }
  });
  ctx.restore();

  ctx.restore();
}

export function drawTeaserFrame(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  elapsedSec: number,
  lang: TeaserExportLang
) {
  const clampedElapsed = Math.max(0, Math.min(TEASER_TOTAL_SECONDS, elapsedSec));
  const sceneIdx = getTeaserSceneIndex(clampedElapsed);
  const scene = TEASER_SCENES[sceneIdx];
  const duration = Math.max(1, scene.endSec - scene.startSec);
  const localT = Math.max(0, Math.min(1, (clampedElapsed - scene.startSec) / duration));
  const enterAlpha = Math.min(1, localT / 0.1);

  // Deep atmospheric background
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

  // Soft ambient glow tied to scene
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.42, 460);
  glow.addColorStop(
    0,
    scene.visualMode === 'certificate'
      ? 'rgba(16, 185, 129, 0.14)'
      : scene.visualMode === 'prep'
      ? 'rgba(59, 130, 246, 0.14)'
      : 'rgba(245, 158, 11, 0.08)'
  );
  glow.addColorStop(1, 'rgba(9, 15, 27, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Header bar
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Equilibrium', 56, 62);

  ctx.fillStyle = '#FCD34D';
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('·  Powered By Kapil', 226, 60);

  // Tiny animated audio waveform indicator next to scene status
  const waveX = W - 56 - 355;
  for (let b = 0; b < 5; b++) {
    const bh = 6 + Math.abs(Math.sin(clampedElapsed * 5.2 + b * 0.9)) * 14;
    ctx.fillStyle = b % 2 === 0 ? '#34D399' : '#FBBF24';
    drawRoundRect(ctx, waveX + b * 6, 54 - bh / 2, 3.5, bh, 2);
    ctx.fill();
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  const langTag = lang === 'hi' ? 'HINDI' : lang === 'both' ? 'EN + HI' : 'ENGLISH';
  ctx.fillText(
    `${langTag}  ·  SCENE ${sceneIdx + 1}/${TEASER_SCENES.length}  ·  ${formatTeaserTime(clampedElapsed)} / ${formatTeaserTime(TEASER_TOTAL_SECONDS)}`,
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

  // Visual stage per scene mode
  if (scene.visualMode === 'prep') {
    drawPrepVisual(ctx, W, localT, enterAlpha);
  } else if (scene.visualMode === 'certificate') {
    drawCertificateVisual(ctx, W, localT, enterAlpha);
  } else {
    drawStacksVisual(ctx, W, scene, localT, enterAlpha);
  }

  // Caption divider
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(96, 514);
  ctx.lineTo(W - 96, 514);
  ctx.stroke();

  // Headline + synchronized narration subtitle(s)
  ctx.save();
  ctx.globalAlpha = enterAlpha;
  ctx.textAlign = 'center';

  if (lang === 'both') {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 33px "Bricolage Grotesque", "Noto Sans Devanagari", system-ui, sans-serif';
    ctx.fillText(scene.label.en, W / 2, 558, W - 120);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(scene.voiceText.en, W / 2, 594, W - 120);

    ctx.fillStyle = '#FCD34D';
    ctx.font = '600 25px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(scene.label.hi, W / 2, 634, W - 120);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '500 18px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(scene.voiceText.hi, W / 2, 666, W - 120);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 39px "Bricolage Grotesque", "Noto Sans Devanagari", system-ui, sans-serif';
    ctx.fillText(scene.label[lang], W / 2, 570, W - 120);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 22px "Plus Jakarta Sans", "Noto Sans Devanagari", system-ui, sans-serif';
    const subLines = wrapTextLines(ctx, scene.voiceText[lang], W - 190);
    subLines.slice(0, 2).forEach((ln, idx) => {
      ctx.fillText(ln, W / 2, 616 + idx * 30, W - 130);
    });
  }
  ctx.restore();

  // Bottom progress bar with scene ticks
  const barX = 56;
  const barW = W - 112;
  const barY = H - 28;
  drawRoundRect(ctx, barX, barY, barW, 8, 4);
  ctx.fillStyle = '#1E293B';
  ctx.fill();

  const progW = Math.max(8, (clampedElapsed / TEASER_TOTAL_SECONDS) * barW);
  const pg = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  pg.addColorStop(0, '#3B82F6');
  pg.addColorStop(0.5, '#F59E0B');
  pg.addColorStop(1, '#10B981');
  drawRoundRect(ctx, barX, barY, progW, 8, 4);
  ctx.fillStyle = pg;
  ctx.fill();

  // Scene notch markers
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  for (let s = 1; s < TEASER_SCENES.length; s++) {
    const nx = barX + (TEASER_SCENES[s].startSec / TEASER_TOTAL_SECONDS) * barW;
    ctx.fillRect(nx - 1, barY, 2, 8);
  }
}

export function pickSupportedMimeType(): string | null {
  if (typeof MediaRecorder === 'undefined') return null;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent.toLowerCase() : '';
  const isAppleSafari =
    /safari/.test(ua) && !/chrome|crios|chromium|edg|edgios|fxios|firefox|opr|opera/.test(ua);

  // Pair video AND audio codecs explicitly so Safari/Chrome never drop the audio track
  const candidates = isAppleSafari
    ? [
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/mp4;codecs=avc1,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ]
    : [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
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
 * Schedules a warm, clearly audible 84-second stereo Web Audio soundtrack
 * (evolving chord pad + subtle rhythmic marimba pulse + per-scene chime)
 * directly into the destination node for MediaRecorder or live preview.
 */
function scheduleIntroSoundtrack(
  audioCtx: AudioContext,
  target: AudioNode,
  startTimeOffset = 0
): void {
  const t0 = audioCtx.currentTime + 0.05;

  const compressor = audioCtx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-16, t0);
  compressor.knee.setValueAtTime(18, t0);
  compressor.ratio.setValueAtTime(4, t0);
  compressor.attack.setValueAtTime(0.01, t0);
  compressor.release.setValueAtTime(0.2, t0);

  const master = audioCtx.createGain();
  master.gain.setValueAtTime(0.36, t0);
  master.connect(compressor);
  compressor.connect(target);

  TEASER_SCENES.forEach((scene, sceneIdx) => {
    const sStart = scene.startSec - startTimeOffset;
    const sEnd = scene.endSec - startTimeOffset;
    if (sEnd <= 0) return;

    const clipStart = Math.max(0, sStart);
    const clipDur = sEnd - clipStart;
    const absStart = t0 + clipStart;

    // 1. Warm evolving chord pad across the full scene so audio is never silent
    scene.chordHz.forEach((freq, noteIdx) => {
      const osc = audioCtx.createOscillator();
      const padFilter = audioCtx.createBiquadFilter();
      const g = audioCtx.createGain();

      osc.type = noteIdx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(noteIdx === 0 ? freq * 0.5 : freq, absStart);

      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(950, absStart);

      const peak = noteIdx === 0 ? 0.16 : 0.085;
      g.gain.setValueAtTime(0.0001, absStart);
      g.gain.linearRampToValueAtTime(peak, absStart + Math.min(0.6, clipDur * 0.25));
      g.gain.setValueAtTime(peak * 0.9, absStart + Math.max(0.6, clipDur - 0.8));
      g.gain.exponentialRampToValueAtTime(0.0001, absStart + clipDur);

      osc.connect(padFilter);
      padFilter.connect(g);
      g.connect(master);
      osc.start(absStart);
      osc.stop(absStart + clipDur + 0.05);
    });

    // 2. Crisp scene transition chime (double bell arpeggio)
    if (sStart >= -0.05) {
      const chimeStart = t0 + Math.max(0, sStart);
      [scene.chordHz[1], scene.chordHz[3]].forEach((chimeFreq, k) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'triangle';
        const nt = chimeStart + k * 0.14;
        osc.frequency.setValueAtTime(chimeFreq * (sceneIdx === TEASER_SCENES.length - 1 ? 1.5 : 1), nt);
        g.gain.setValueAtTime(0.0001, nt);
        g.gain.linearRampToValueAtTime(0.28, nt + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, nt + 1.45);
        osc.connect(g);
        g.connect(master);
        osc.start(nt);
        osc.stop(nt + 1.55);
      });
    }

    // 3. Gentle rhythmic pulse every 1.5s to give momentum
    const pulseStep = 1.5;
    for (let p = 0.75; p < scene.endSec - scene.startSec - 0.3; p += pulseStep) {
      const absPulse = t0 + (scene.startSec + p - startTimeOffset);
      if (absPulse < t0) continue;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      const noteFreq = scene.chordHz[Math.floor(p / pulseStep) % scene.chordHz.length];
      osc.type = 'sine';
      osc.frequency.setValueAtTime(noteFreq, absPulse);
      g.gain.setValueAtTime(0.0001, absPulse);
      g.gain.linearRampToValueAtTime(0.11, absPulse + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, absPulse + 0.55);
      osc.connect(g);
      g.connect(master);
      osc.start(absPulse);
      osc.stop(absPulse + 0.6);
    }
  });
}

export interface ExportVideoResult {
  filename: string;
  hasAudioTrack: boolean;
  mimeType: string;
}

/**
 * Generates and downloads an 84-second (1:24) 720p MP4/WebM animated intro video
 * in English, Hindi, or Bilingual (EN + HI subtitles) with a continuous audible
 * Web Audio soundtrack, scene chimes, and Powered By Kapil branding.
 */
export async function exportIntroVideo(
  lang: TeaserExportLang,
  onProgress: (percent: number) => void,
  onDone: (result: ExportVideoResult) => void,
  onError: (msg: string) => void,
  signal: AbortSignal,
  existingAudioCtx?: AudioContext | null
): Promise<void> {
  const mimeType = pickSupportedMimeType();
  if (!mimeType) {
    onError('Video recording is not supported in this browser. Try Chrome, Edge, or Safari.');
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
  let audioCtx: AudioContext | null = null;
  let ownsAudioCtx = false;
  let hasAudioTrack = false;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (existingAudioCtx && existingAudioCtx.state !== 'closed') {
      audioCtx = existingAudioCtx;
    } else if (AudioCtx) {
      audioCtx = new AudioCtx();
      ownsAudioCtx = true;
    }

    if (audioCtx) {
      // Must await resume BEFORE creating/starting MediaRecorder so audio is never silent
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      const dest = audioCtx.createMediaStreamDestination();
      scheduleIntroSoundtrack(audioCtx, dest, 0);
      const tracks = dest.stream.getAudioTracks();
      tracks.forEach((tr) => stream.addTrack(tr));
      hasAudioTrack = tracks.length > 0;
    }
  } catch {
    hasAudioTrack = false;
  }

  if (signal.aborted) {
    stream.getTracks().forEach((t) => t.stop());
    if (ownsAudioCtx && audioCtx) audioCtx.close().catch(() => {});
    return;
  }

  const chunks: BlobPart[] = [];
  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 2_500_000,
      audioBitsPerSecond: 128_000,
    });
  } catch {
    try {
      recorder = new MediaRecorder(stream, { mimeType });
    } catch {
      recorder = new MediaRecorder(stream);
    }
  }

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  let rafId = 0;
  let backupTimer = 0;
  let cancelled = false;
  let stopped = false;

  const cleanup = () => {
    if (rafId) cancelAnimationFrame(rafId);
    if (backupTimer) window.clearInterval(backupTimer);
    stream.getTracks().forEach((t) => t.stop());
    if (ownsAudioCtx && audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  };

  const stopRecorder = () => {
    if (stopped) return;
    stopped = true;
    try {
      if (recorder.state !== 'inactive') recorder.stop();
    } catch {
      // ignore
    }
  };

  signal.addEventListener('abort', () => {
    cancelled = true;
    stopRecorder();
    cleanup();
  });

  recorder.onstop = () => {
    cleanup();
    if (cancelled) return;
    const resolvedType = (recorder.mimeType || mimeType || 'video/mp4').toLowerCase();
    const ext = resolvedType.includes('mp4') ? 'mp4' : 'webm';
    const suffix = lang === 'hi' ? 'hindi' : lang === 'both' ? 'bilingual-en-hi' : 'english';
    const filename = `equilibrium-intro-84s-${suffix}.${ext}`;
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
    onDone({ filename, hasAudioTrack, mimeType: resolvedType });
  };

  recorder.onerror = () => {
    cleanup();
    onError('Video recording failed. Please try again in Chrome, Edge, or Safari.');
  };

  const startedAt = performance.now();
  drawTeaserFrame(ctx, canvas.width, canvas.height, 0, lang);
  recorder.start(250);

  const renderStep = () => {
    if (cancelled || stopped) return;
    const elapsedSec = (performance.now() - startedAt) / 1000;
    const clamped = Math.min(TEASER_TOTAL_SECONDS, elapsedSec);
    drawTeaserFrame(ctx, canvas.width, canvas.height, clamped, lang);
    onProgress(Math.min(99, Math.round((clamped / TEASER_TOTAL_SECONDS) * 100)));

    if (elapsedSec >= TEASER_TOTAL_SECONDS) {
      stopRecorder();
      return;
    }
    rafId = requestAnimationFrame(renderStep);
  };

  rafId = requestAnimationFrame(renderStep);
  // Keep video recording moving smoothly if tab frame rate dips
  backupTimer = window.setInterval(() => {
    if (cancelled || stopped) return;
    const elapsedSec = (performance.now() - startedAt) / 1000;
    if (elapsedSec >= TEASER_TOTAL_SECONDS) {
      stopRecorder();
    }
  }, 500);
}

/** Downloads the full 84-second (1:24) voiceover script as a clean .txt file */
export function downloadTeaserScript(lang: TeaserExportLang): void {
  const label =
    lang === 'hi' ? 'Hindi' : lang === 'both' ? 'Bilingual (English + Hindi)' : 'English';
  const header = `Equilibrium — 84 Second (1:24) Intro Script (${label})\nPowered By Kapil\n\n`;
  const body = TEASER_SCENES.map((s, idx) => {
    const range = `[${formatTeaserTime(s.startSec)} - ${formatTeaserTime(s.endSec)}] Scene ${idx + 1}`;
    if (lang === 'both') {
      return `${range}\nEN: ${s.label.en}\nVoiceover (EN): ${s.voiceText.en}\nHI: ${s.label.hi}\nVoiceover (HI): ${s.voiceText.hi}`;
    }
    return `${range}: ${s.label[lang]}\nVoiceover: ${s.voiceText[lang]}`;
  }).join('\n\n');

  const blob = new Blob([header + body], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const suffix = lang === 'hi' ? 'hindi' : lang === 'both' ? 'bilingual' : 'english';
  a.download = `equilibrium-intro-script-84s-${suffix}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
