import brandLogoSrc from '../assets/images/brand_logo_clean.jpg';
import {
  BONUS_BADGES,
  extractKeyStrengths,
  formatDateTime,
  FOUNDER_NAME,
  FOUNDER_NOTE_CERTIFICATE,
  FOUNDER_TITLE,
  generateCredentialId,
  getBadgeTier,
  type AssessmentRecord,
} from './assessmentData';
import { buildVerificationUrl, drawQrCodeOnCanvas } from './verification';

let cachedLogoImg: HTMLImageElement | null = null;
let logoLoadPromise: Promise<HTMLImageElement | null> | null = null;

/**
 * Loads and caches the official Equilibrium brand logo for synchronous
 * canvas rendering inside Badges, Certificates, and Letters of Recommendation.
 */
export function ensureBrandLogoLoaded(): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  if (cachedLogoImg && cachedLogoImg.complete && cachedLogoImg.naturalWidth > 0) {
    return Promise.resolve(cachedLogoImg);
  }
  if (logoLoadPromise) return logoLoadPromise;

  logoLoadPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      cachedLogoImg = img;
      resolve(img);
    };
    img.onerror = () => {
      resolve(null);
    };
    img.src = brandLogoSrc;
  });

  return logoLoadPromise;
}

function drawRoundedRect(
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

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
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

function drawOfficialBrandLogo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  sizePx: number,
  borderHex: string,
  logoImg?: HTMLImageElement | null
) {
  const img = logoImg ?? cachedLogoImg;
  const half = sizePx / 2;
  const radius = Math.round(sizePx * 0.22);

  ctx.save();
  // Soft frame ring behind logo
  drawRoundedRect(ctx, cx - half - 4, cy - half - 4, sizePx + 8, sizePx + 8, radius + 3);
  ctx.fillStyle = '#0E1624';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = borderHex;
  ctx.stroke();

  if (img && img.complete && img.naturalWidth > 0) {
    drawRoundedRect(ctx, cx - half, cy - half, sizePx, sizePx, radius);
    ctx.clip();
    ctx.drawImage(img, cx - half, cy - half, sizePx, sizePx);
  } else {
    // Crisp matching vector fallback while raster logo decodes
    drawRoundedRect(ctx, cx - half, cy - half, sizePx, sizePx, radius);
    ctx.fillStyle = '#0E1624';
    ctx.fill();

    const s = sizePx / 64;
    ctx.translate(cx - half, cy - half);
    ctx.scale(s, s);
    drawRoundedRect(ctx, 11, 18, 11, 24, 2.5);
    ctx.fillStyle = '#2563EB';
    ctx.fill();
    drawRoundedRect(ctx, 26.5, 18, 11, 24, 2.5);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    drawRoundedRect(ctx, 42, 18, 11, 24, 2.5);
    ctx.fillStyle = '#0D9488';
    ctx.fill();
    drawRoundedRect(ctx, 9, 45, 46, 6, 3);
    ctx.fillStyle = '#10B981';
    ctx.fill();
  }
  ctx.restore();
}

/** Crisp stylized signature stroke for Kapil */
function drawKapilSignature(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baselineY: number,
  scale = 1,
  color = '#0F172A'
) {
  ctx.save();
  ctx.translate(cx, baselineY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Expressive executive script flourish representing "Kapil"
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  // K vertical + diagonal strokes
  ctx.moveTo(-64, -28);
  ctx.lineTo(-70, 2);
  ctx.moveTo(-42, -26);
  ctx.quadraticCurveTo(-56, -12, -67, -10);
  ctx.quadraticCurveTo(-54, -8, -46, 2);
  // Flowing 'apil' cursive ribbon
  ctx.moveTo(-42, -6);
  ctx.bezierCurveTo(-34, -18, -22, -16, -24, -4);
  ctx.bezierCurveTo(-26, 4, -14, 0, -10, -10);
  ctx.bezierCurveTo(-8, -20, -2, -14, -4, 6);
  ctx.moveTo(-2, -8);
  ctx.bezierCurveTo(6, -20, 18, -14, 12, -2);
  ctx.bezierCurveTo(18, 2, 24, -4, 28, -12);
  ctx.bezierCurveTo(30, -16, 32, -2, 36, 0);
  ctx.bezierCurveTo(44, 2, 54, -14, 58, -28);
  ctx.bezierCurveTo(60, -34, 52, -10, 56, 0);
  ctx.bezierCurveTo(60, 4, 70, 0, 78, -4);
  ctx.stroke();

  // Dot on 'i'
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(30, -21, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Under-flourish swoop
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(29, 78, 216, 0.72)';
  ctx.beginPath();
  ctx.moveTo(-68, 9);
  ctx.quadraticCurveTo(4, 15, 76, 5);
  ctx.stroke();

  ctx.restore();
}

export function renderCertificateCanvas(
  canvas: HTMLCanvasElement,
  record: AssessmentRecord,
  logoImg?: HTMLImageElement | null
): void {
  const W = 1600;
  const H = 1130;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const tier = getBadgeTier(record.percent);
  const credentialId = record.isDemo
    ? record.id
    : generateCredentialId(record.learnerName, record.score, record.issuedAtIso);

  // Background — crisp studio white/platinum gradient
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#FFFFFF');
  bgGrad.addColorStop(0.55, '#F8FAFC');
  bgGrad.addColorStop(1, '#F1F5F9');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.03)';
  ctx.lineWidth = 1;
  for (let gx = 40; gx < W; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 40);
    ctx.lineTo(gx, H - 40);
    ctx.stroke();
  }
  for (let gy = 40; gy < H; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(40, gy);
    ctx.lineTo(W - 40, gy);
    ctx.stroke();
  }

  // Outer Frame Border
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 24);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#0F172A';
  ctx.stroke();

  // Inner Tier Accent Border
  drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 16);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = tier.primaryHex;
  ctx.stroke();

  // Corner Geometric Accents
  const corners = [
    [56, 56, 1, 1],
    [W - 56, 56, -1, 1],
    [56, H - 56, 1, -1],
    [W - 56, H - 56, -1, -1],
  ];
  corners.forEach(([x, y, dx, dy]) => {
    ctx.fillStyle = tier.accentHex;
    ctx.fillRect(x, y, dx * 28, dy * 6);
    ctx.fillRect(x, y, dx * 6, dy * 28);
  });

  // Official Bespoke Equilibrium Brand Logo
  drawOfficialBrandLogo(ctx, W / 2, 134, 98, tier.accentHex, logoImg);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('EQUILIBRIUM  ·  GREEDY ALGORITHM MASTERY  ·  POWERED BY KAPIL', W / 2, 218);

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 60px "Bricolage Grotesque", Georgia, serif';
  ctx.fillText('Certificate of Achievement', W / 2, 294);

  // Subtle divider line
  ctx.strokeStyle = tier.primaryHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 170, 324);
  ctx.lineTo(W / 2 + 170, 324);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('This certifies that', W / 2, 372);

  // Learner Name (auto-scaled if long)
  const displayName = record.learnerName.trim() || 'Learner';
  let nameSize = 68;
  ctx.font = `700 ${nameSize}px "Bricolage Grotesque", Georgia, serif`;
  while (ctx.measureText(displayName).width > W - 260 && nameSize > 34) {
    nameSize -= 4;
    ctx.font = `700 ${nameSize}px "Bricolage Grotesque", Georgia, serif`;
  }
  ctx.fillStyle = '#0F172A';
  ctx.fillText(displayName, W / 2, 456);

  // Name underline
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 360, 480);
  ctx.lineTo(W / 2 + 360, 480);
  ctx.stroke();

  if (record.learnerOrg) {
    ctx.fillStyle = '#64748B';
    ctx.font = '500 21px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(record.learnerOrg, W / 2, 514, W - 240);
  }

  // Achievement Body Copy
  ctx.fillStyle = '#334155';
  ctx.font = '400 23px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    'has successfully completed the 25-Question Industry-Standard Assessment on',
    W / 2,
    record.learnerOrg ? 560 : 546
  );

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    'Greedy Algorithm — Equal Stack Sum Problem & Java Implementation',
    W / 2,
    record.learnerOrg ? 600 : 586
  );

  // Score & Tier Strip Box
  const stripY = 642;
  drawRoundedRect(ctx, 190, stripY, W - 380, 118, 16);
  ctx.fillStyle = '#0F172A';
  ctx.fill();

  const metrics = [
    { label: 'SCORE', value: `${record.score} / ${record.total} (${record.percent}%)` },
    { label: 'BADGE EARNED', value: tier.title },
    {
      label: 'COMPLETION TIME',
      value: `${Math.floor(record.durationSec / 60)}m ${record.durationSec % 60}s`,
    },
  ];
  metrics.forEach((m, idx) => {
    const mx = 190 + ((W - 380) / 3) * (idx + 0.5);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillText(m.label, mx, stripY + 40);

    ctx.fillStyle = idx === 1 ? '#FCD34D' : '#FFFFFF';
    ctx.font =
      idx === 1
        ? '700 25px "Bricolage Grotesque", sans-serif'
        : '700 28px "JetBrains Mono", monospace';
    ctx.fillText(m.value, mx, stripY + 84, (W - 380) / 3 - 36);

    if (idx < 2) {
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.5;
      const sx = 190 + ((W - 380) / 3) * (idx + 1);
      ctx.beginPath();
      ctx.moveTo(sx, stripY + 26);
      ctx.lineTo(sx, stripY + 92);
      ctx.stroke();
    }
  });

  // Founder Note From Kapil callout strip
  const noteY = 788;
  drawRoundedRect(ctx, 190, noteY, W - 380, 88, 12);
  ctx.fillStyle = '#F1F5F9';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Accent bar on left of Founder Note
  drawRoundedRect(ctx, 190, noteY, 8, 88, 4);
  ctx.fillStyle = tier.primaryHex;
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#1E293B';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText('FOUNDER NOTE FROM KAPIL', W / 2, noteY + 28);

  ctx.fillStyle = '#334155';
  ctx.font = 'italic 500 19px "Plus Jakarta Sans", Georgia, serif';
  ctx.fillText(FOUNDER_NOTE_CERTIFICATE, W / 2, noteY + 62, W - 440);

  // Footer: Issued Timestamp · Signed by Kapil · Credential ID
  const footY = 988;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748B';
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.fillText('ISSUED ON (DATE & TIME)', 110, footY - 32);
  ctx.fillStyle = '#0F172A';
  ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(formatDateTime(record.issuedAtIso), 110, footY, 440);

  // Signature center
  drawKapilSignature(ctx, W / 2, footY - 22, 0.92, '#0F172A');
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 150, footY - 4);
  ctx.lineTo(W / 2 + 150, footY - 4);
  ctx.stroke();
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 22px "Bricolage Grotesque", sans-serif';
  ctx.fillText(`${FOUNDER_NAME}  ·  Powered By Kapil`, W / 2, footY + 26);
  ctx.fillStyle = '#64748B';
  ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Founder & Program Director', W / 2, footY + 48);

  // Verified QR Code & Credential ID on bottom-right
  const certVerifyUrl = buildVerificationUrl(record, 'certificate');
  const qrSize = 114;
  const qrX = W - 110 - qrSize;
  const qrY = footY - 82;
  drawRoundedRect(ctx, qrX - 6, qrY - 6, qrSize + 12, qrSize + 12, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  drawQrCodeOnCanvas(ctx, certVerifyUrl, qrX, qrY, qrSize, { radius: 8, paddingModules: 2 });

  ctx.textAlign = 'center';
  ctx.fillStyle = record.isDemo ? '#BE123C' : '#047857';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillText(record.isDemo ? 'SAMPLE QR' : 'SCAN TO VERIFY', qrX + qrSize / 2, qrY + qrSize + 21);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText('CREDENTIAL ID', qrX - 24, footY - 32);
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(credentialId, qrX - 24, footY, 240);
  ctx.fillStyle = record.isDemo ? '#BE123C' : '#047857';
  ctx.font = '600 12px "JetBrains Mono", monospace';
  ctx.fillText(record.isDemo ? 'DEMO PREVIEW ONLY' : 'SHA-256 VERIFIED', qrX - 24, footY + 24);

  // Diagonal Demo Watermark so sample previews cannot be mistaken for issued credentials
  if (record.isDemo) {
    ctx.save();
    ctx.translate(W / 2, H / 2 - 20);
    ctx.rotate(-Math.PI / 10);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(225, 29, 72, 0.11)';
    ctx.font = '800 104px "Bricolage Grotesque", sans-serif';
    ctx.fillText('DEMO PREVIEW', 0, 0);
    ctx.font = '700 32px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(225, 29, 72, 0.16)';
    ctx.fillText('SAMPLE ONLY · SCORE 60%+ TO EARN REAL CERTIFICATE', 0, 56);
    ctx.restore();

    ctx.save();
    drawRoundedRect(ctx, W - 308, 76, 224, 48, 12);
    ctx.fillStyle = '#BE123C';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText('DEMO SAMPLE', W - 196, 107);
    ctx.restore();
  }
}

export function renderBadgeCanvas(
  canvas: HTMLCanvasElement,
  record: AssessmentRecord,
  logoImg?: HTMLImageElement | null
): void {
  const S = 900;
  canvas.width = S;
  canvas.height = S;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const tier = getBadgeTier(record.percent);
  const credentialId = record.isDemo
    ? record.id
    : generateCredentialId(record.learnerName, record.score, record.issuedAtIso);

  ctx.clearRect(0, 0, S, S);

  // Dark studio card
  drawRoundedRect(ctx, 24, 24, S - 48, S - 48, 48);
  ctx.fillStyle = '#0F172A';
  ctx.fill();

  const cx = S / 2;
  const cy = 342;

  // Outer shield ring
  ctx.beginPath();
  ctx.arc(cx, cy, 240, 0, Math.PI * 2);
  const ringGrad = ctx.createLinearGradient(cx - 240, cy - 240, cx + 240, cy + 240);
  ringGrad.addColorStop(0, tier.accentHex);
  ringGrad.addColorStop(0.5, tier.primaryHex);
  ringGrad.addColorStop(1, tier.secondaryHex);
  ctx.fillStyle = ringGrad;
  ctx.fill();

  // Inner circle
  ctx.beginPath();
  ctx.arc(cx, cy, 208, 0, Math.PI * 2);
  ctx.fillStyle = '#141A23';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, 192, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Official Bespoke Equilibrium Brand Logo inside badge medallion
  drawOfficialBrandLogo(ctx, cx, cy - 68, 114, tier.accentHex, logoImg);

  ctx.textAlign = 'center';
  ctx.fillStyle = record.isDemo ? '#FB7185' : '#FCD34D';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(record.isDemo ? 'DEMO PREVIEW' : 'VERIFIED BADGE', cx, cy + 44);

  ctx.fillStyle = '#FFFFFF';
  let titleSize = 34;
  ctx.font = `700 ${titleSize}px "Bricolage Grotesque", sans-serif`;
  while (ctx.measureText(tier.title).width > 320 && titleSize > 22) {
    titleSize -= 2;
    ctx.font = `700 ${titleSize}px "Bricolage Grotesque", sans-serif`;
  }
  ctx.fillText(tier.title, cx, cy + 92);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText(`${record.score}/${record.total} · ${record.percent}%`, cx, cy + 138);

  // Subtle horizontal divider above authenticated footer strip
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(68, 628);
  ctx.lineTo(S - 68, 628);
  ctx.stroke();

  // Left: Learner Name, Timestamp, Powered By Kapil + Credential ID
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  let nameSize = 38;
  ctx.font = `700 ${nameSize}px "Bricolage Grotesque", sans-serif`;
  while (ctx.measureText(record.learnerName).width > 560 && nameSize > 22) {
    nameSize -= 2;
    ctx.font = `700 ${nameSize}px "Bricolage Grotesque", sans-serif`;
  }
  ctx.fillText(record.learnerName, 76, 700, 560);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(formatDateTime(record.issuedAtIso), 76, 744, 560);

  ctx.fillStyle = '#F59E0B';
  ctx.font = '700 20px "Bricolage Grotesque", sans-serif';
  ctx.fillText(`Powered By Kapil  ·  ${credentialId}`, 76, 788, 560);

  ctx.fillStyle = record.isDemo ? '#FB7185' : '#34D399';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText(
    record.isDemo ? 'SAMPLE PREVIEW ONLY' : 'AUTHENTIC · SHA-256 SEALED',
    76,
    820,
    560
  );

  // Right: Scannable Verified QR Code plate
  const badgeVerifyUrl = buildVerificationUrl(record, 'badge');
  const bQrSize = 136;
  const bQrX = S - 76 - bQrSize;
  const bQrY = 656;
  drawQrCodeOnCanvas(ctx, badgeVerifyUrl, bQrX, bQrY, bQrSize, {
    radius: 12,
    paddingModules: 2,
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = record.isDemo ? '#FDA4AF' : '#6EE7B7';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillText(record.isDemo ? 'SAMPLE QR' : 'SCAN TO VERIFY', bQrX + bQrSize / 2, bQrY + bQrSize + 24);

  if (record.isDemo) {
    ctx.save();
    drawRoundedRect(ctx, S / 2 - 125, 58, 250, 44, 12);
    ctx.fillStyle = '#BE123C';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText('SAMPLE ONLY', cx, 87);
    ctx.restore();
  }
}

/**
 * Renders a personalized Letter of Recommendation (1600×2070 portrait PNG,
 * US Letter / print-ready proportion) signed by Kapil with exact assessment
 * scores, auto-computed key strengths, bonus honors, and official brand logo.
 */
export function renderLorCanvas(
  canvas: HTMLCanvasElement,
  record: AssessmentRecord,
  logoImg?: HTMLImageElement | null
): void {
  const W = 1600;
  const H = 2070;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const tier = getBadgeTier(record.percent);
  const credentialId = record.isDemo
    ? record.id
    : generateCredentialId(record.learnerName, record.score, record.issuedAtIso);
  const { strengths, growthAreas } = extractKeyStrengths(record.categoryScores, 4);
  const earnedBonuses = BONUS_BADGES.filter((b) => record.bonusBadgeIds.includes(b.id));
  const learnerName = record.learnerName.trim() || 'Learner';
  const durationLabel = `${Math.floor(record.durationSec / 60)}m ${record.durationSec % 60}s`;

  // Crisp executive white paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Subtle top brand accent bar
  const topGrad = ctx.createLinearGradient(0, 0, W, 0);
  topGrad.addColorStop(0, '#0F172A');
  topGrad.addColorStop(0.5, tier.primaryHex);
  topGrad.addColorStop(1, '#F59E0B');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, 20);

  // Outer fine frame
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  // Letterhead: Official Equilibrium Brand Logo + Title + Reference ID
  drawOfficialBrandLogo(ctx, 148, 152, 98, tier.accentHex, logoImg);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 38px "Bricolage Grotesque", sans-serif';
  ctx.fillText('Equilibrium', 224, 142);

  ctx.fillStyle = '#475569';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Greedy Algorithm Engineering Studio  ·  Powered By Kapil', 224, 174);

  ctx.fillStyle = tier.primaryHex;
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText('INDUSTRY-STANDARD COMPETENCY & CERTIFICATION TRACK', 224, 200);

  // Right-aligned reference block
  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.fillText(`REF: ${credentialId}`, W - 98, 136);
  ctx.fillText('OFFICIAL RECOMMENDATION', W - 98, 162);
  ctx.fillStyle = '#0F172A';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(formatDateTime(record.issuedAtIso), W - 98, 192, 420);

  // Letterhead divider
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(98, 238);
  ctx.lineTo(W - 98, 238);
  ctx.stroke();

  // Document Title Banner
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 48px "Bricolage Grotesque", Georgia, serif';
  ctx.fillText('Letter of Recommendation', 98, 326);

  ctx.fillStyle = tier.primaryHex;
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `Verified Endorsement  ·  ${tier.title}${record.learnerOrg ? `  ·  ${record.learnerOrg}` : ''}`,
    98,
    364,
    W - 196
  );

  // Formal Salutation
  let y = 436;
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('To Whom It May Concern,', 98, y);

  // Paragraph 1
  y += 50;
  ctx.fillStyle = '#1E293B';
  ctx.font = '400 23px "Plus Jakarta Sans", system-ui, sans-serif';
  const tierPraise =
    record.percent >= 92
      ? 'extraordinary command of algorithmic rigor, production Java awareness, and invariant proofs'
      : record.percent >= 80
      ? 'strong analytical discipline, dependable trace accuracy, and solid complexity intuition'
      : record.percent >= 60
      ? 'verified proficiency in core greedy problem-solving and clean linear-time reasoning'
      : 'committed initiative in tackling structured algorithmic evaluation and identifying growth areas';

  const p1 = `It is my pleasure to recommend ${learnerName}${
    record.learnerOrg ? ` (${record.learnerOrg})` : ''
  } based on their evaluated performance in the Equilibrium 25-Question Industry-Standard Assessment on the Greedy Algorithm (Equal Stack Sum Problem & Java Implementation). Achieving a verified score of ${
    record.score
  } out of ${record.total} (${record.percent}%) in ${durationLabel}, ${learnerName} demonstrated ${tierPraise}, earning the distinction of ${
    tier.title
  }.`;

  for (const ln of wrapLines(ctx, p1, W - 196)) {
    ctx.fillText(ln, 98, y);
    y += 37;
  }

  // Executive Metric Strip
  y += 28;
  const boxH = 122;
  drawRoundedRect(ctx, 98, y, W - 196, boxH, 14);
  ctx.fillStyle = '#0F172A';
  ctx.fill();

  const stats = [
    { label: 'VERIFIED SCORE', value: `${record.score}/${record.total} (${record.percent}%)` },
    { label: 'CREDENTIAL TIER', value: tier.title },
    { label: 'ASSESSMENT TIME', value: durationLabel },
    { label: 'CREDENTIAL ID', value: credentialId },
  ];
  const colW = (W - 196) / stats.length;
  stats.forEach((s, idx) => {
    const sx = 98 + colW * (idx + 0.5);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText(s.label, sx, y + 40);

    ctx.fillStyle = idx === 1 ? '#FCD34D' : '#FFFFFF';
    ctx.font =
      idx === 1
        ? '700 21px "Bricolage Grotesque", sans-serif'
        : '700 23px "JetBrains Mono", monospace';
    ctx.fillText(s.value, sx, y + 84, colW - 24);

    if (idx < stats.length - 1) {
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.5;
      const dx = 98 + colW * (idx + 1);
      ctx.beginPath();
      ctx.moveTo(dx, y + 26);
      ctx.lineTo(dx, y + 96);
      ctx.stroke();
    }
  });

  // Key Strengths Section
  y += boxH + 58;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 26px "Bricolage Grotesque", sans-serif';
  ctx.fillText('Demonstrated Key Strengths', 98, y);

  y += 18;
  ctx.strokeStyle = tier.primaryHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(98, y);
  ctx.lineTo(310, y);
  ctx.stroke();

  y += 28;
  strengths.forEach((st) => {
    drawRoundedRect(ctx, 98, y, W - 196, 86, 12);
    ctx.fillStyle = '#F8FAFC';
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Left accent dot bar
    drawRoundedRect(ctx, 98, y, 8, 86, 4);
    ctx.fillStyle = st.percent >= 90 ? '#059669' : st.percent >= 75 ? '#1D4ED8' : '#0F766E';
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(st.category, 128, y + 34);

    ctx.fillStyle = '#475569';
    ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(st.insight.charAt(0).toUpperCase() + st.insight.slice(1), 128, y + 65, W - 430);

    // Right score badge + mini bar
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 21px "JetBrains Mono", monospace';
    ctx.fillText(`${st.correct}/${st.total} (${st.percent}%)`, W - 126, y + 38);

    const barW = 180;
    const barX = W - 126 - barW;
    drawRoundedRect(ctx, barX, y + 54, barW, 10, 5);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
    drawRoundedRect(ctx, barX, y + 54, Math.max(10, (st.percent / 100) * barW), 10, 5);
    ctx.fillStyle = st.percent >= 90 ? '#059669' : st.percent >= 75 ? '#1D4ED8' : '#0F766E';
    ctx.fill();

    y += 102;
  });

  // Bonus Honors Row (when earned)
  if (earnedBonuses.length > 0) {
    y += 12;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 20px "Bricolage Grotesque", sans-serif';
    ctx.fillText(
      `Additional Mastery Honors: ${earnedBonuses.map((b) => b.title).join('  ·  ')}`,
      98,
      y + 20,
      W - 196
    );
    y += 46;
  } else {
    y += 18;
  }

  // Closing Endorsement Paragraph
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1E293B';
  ctx.font = '400 22px "Plus Jakarta Sans", system-ui, sans-serif';
  const growthClause =
    growthAreas.length > 0
      ? ` Continued focus on ${growthAreas.map((g) => g.category).join(' and ')} will further elevate their engineering depth.`
      : ' They achieved consistently strong accuracy across all seven evaluated engineering domains.';

  const p2 = `Through the Equilibrium platform, candidates are evaluated against industry-style problem constraints (n ≤ 10⁴, positive integer weights up to 10⁵), invariant proofs, Java memory/overflow hygiene, and production-scale design tradeoffs.${growthClause} Based on their evaluated record, I confidently endorse ${learnerName} for internships, software engineering roles, and advanced DSA coursework aligned with Google and Microsoft problem-solving standards.`;

  for (const ln of wrapLines(ctx, p2, W - 196)) {
    ctx.fillText(ln, 98, y);
    y += 35;
  }

  // Executive Sign-Off Footer Area (anchored cleanly at bottom)
  const sigTopY = Math.max(y + 52, 1620);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#475569';
  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Sincerely,', 98, sigTopY);

  drawKapilSignature(ctx, 206, sigTopY + 86, 1.32, '#0F172A');

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(98, sigTopY + 114);
  ctx.lineTo(470, sigTopY + 114);
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 28px "Bricolage Grotesque", sans-serif';
  ctx.fillText(FOUNDER_NAME, 98, sigTopY + 150);

  ctx.fillStyle = '#334155';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(FOUNDER_TITLE, 98, sigTopY + 180);

  ctx.fillStyle = '#64748B';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText('Equilibrium — Greedy Algorithm Mastery Platform', 98, sigTopY + 208);

  // Right-side official Verified Seal Box with Brand Logo + Scannable QR Code
  const sealBoxW = 556;
  const sealBoxH = 204;
  const sealBoxX = W - 98 - sealBoxW;
  const sealBoxY = sigTopY + 10;
  drawRoundedRect(ctx, sealBoxX, sealBoxY, sealBoxW, sealBoxH, 16);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  drawOfficialBrandLogo(ctx, sealBoxX + 64, sealBoxY + 86, 78, tier.accentHex, logoImg);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText('BY KAPIL', sealBoxX + 64, sealBoxY + 150);

  ctx.textAlign = 'left';
  ctx.fillStyle = record.isDemo ? '#BE123C' : '#047857';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillText(record.isDemo ? 'DEMO SAMPLE SEAL' : 'VERIFIED SEAL', sealBoxX + 124, sealBoxY + 54);

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 20px "Bricolage Grotesque", sans-serif';
  ctx.fillText('Equilibrium Certified', sealBoxX + 124, sealBoxY + 86);

  ctx.fillStyle = '#334155';
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.fillText(credentialId, sealBoxX + 124, sealBoxY + 116, 226);

  ctx.fillStyle = '#64748B';
  ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    record.isDemo ? 'Sample Preview · Scan QR' : 'SHA-256 Sealed · Scan QR',
    sealBoxX + 124,
    sealBoxY + 144,
    230
  );

  // Authentic QR Code inside LOR seal box
  const lorVerifyUrl = buildVerificationUrl(record, 'lor');
  const lQrSize = 136;
  const lQrX = sealBoxX + sealBoxW - lQrSize - 24;
  const lQrY = sealBoxY + 22;
  drawRoundedRect(ctx, lQrX - 5, lQrY - 5, lQrSize + 10, lQrSize + 10, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  drawQrCodeOnCanvas(ctx, lorVerifyUrl, lQrX, lQrY, lQrSize, {
    radius: 8,
    paddingModules: 2,
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = record.isDemo ? '#BE123C' : '#047857';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillText(record.isDemo ? 'SAMPLE QR' : 'SCAN TO VERIFY', lQrX + lQrSize / 2, lQrY + lQrSize + 21);

  // Bottom legal/integrity footer strip
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(98, H - 106);
  ctx.lineTo(W - 98, H - 106);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748B';
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillText(
    `EQUILIBRIUM OFFICIAL LOR  ·  CREDENTIAL ID: ${credentialId}  ·  POWERED BY KAPIL  ·  ISSUED ${formatDateTime(
      record.issuedAtIso
    ).toUpperCase()}`,
    W / 2,
    H - 72,
    W - 210
  );

  // Diagonal Demo Watermark if sample preview
  if (record.isDemo) {
    ctx.save();
    ctx.translate(W / 2, H / 2 - 40);
    ctx.rotate(-Math.PI / 8);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(225, 29, 72, 0.095)';
    ctx.font = '800 116px "Bricolage Grotesque", sans-serif';
    ctx.fillText('DEMO PREVIEW', 0, 0);
    ctx.font = '700 34px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(225, 29, 72, 0.15)';
    ctx.fillText('SAMPLE ONLY · COMPLETE 25-MCQ TEST TO EARN REAL LOR', 0, 60);
    ctx.restore();

    ctx.save();
    drawRoundedRect(ctx, W - 320, 48, 224, 48, 12);
    ctx.fillStyle = '#BE123C';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText('DEMO SAMPLE', W - 208, 79);
    ctx.restore();
  }
}

export function downloadCanvasAsPng(canvas: HTMLCanvasElement, filename: string): void {
  const triggerDataUrlFallback = () => {
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  if (typeof canvas.toBlob === 'function') {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          triggerDataUrlFallback();
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = filename;
        link.href = url;
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      },
      'image/png',
      1
    );
    return;
  }

  triggerDataUrlFallback();
}
