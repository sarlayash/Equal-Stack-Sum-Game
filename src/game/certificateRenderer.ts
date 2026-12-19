import {
  formatDateTime,
  generateCredentialId,
  getBadgeTier,
  type AssessmentRecord,
} from './assessmentData';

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

function drawEquilibriumCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Dark graphite circle medallion
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fillStyle = '#14181F';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#F59E0B';
  ctx.stroke();

  // Three balanced cargo bars (Cobalt, Amber, Teal)
  const bars = [
    { x: -24, color: '#2563EB' },
    { x: -6, color: '#F59E0B' },
    { x: 12, color: '#0D9488' },
  ];
  bars.forEach((b) => {
    drawRoundedRect(ctx, b.x, -18, 12, 28, 3);
    ctx.fillStyle = b.color;
    ctx.fill();
  });

  // Emerald lock baseline
  drawRoundedRect(ctx, -27, 14, 54, 6, 3);
  ctx.fillStyle = '#10B981';
  ctx.fill();

  ctx.restore();
}

export function renderCertificateCanvas(
  canvas: HTMLCanvasElement,
  record: AssessmentRecord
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

  // Background — warm studio parchment-white
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#FFFFFF');
  bgGrad.addColorStop(0.5, '#F8FAFC');
  bgGrad.addColorStop(1, '#F1F5F9');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(20, 24, 31, 0.035)';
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
  ctx.strokeStyle = '#14181F';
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

  // Top Header Ribbon
  drawEquilibriumCrest(ctx, W / 2, 152, 1.15);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('EQUILIBRIUM  ·  GREEDY ALGORITHM MASTERY', W / 2, 246);

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 64px "Bricolage Grotesque", Georgia, serif';
  ctx.fillText('Certificate of Achievement', W / 2, 330);

  // Subtle divider line
  ctx.strokeStyle = tier.primaryHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 180, 366);
  ctx.lineTo(W / 2 + 180, 366);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('This certifies that', W / 2, 424);

  // Learner Name (auto-scaled if very long)
  const displayName = record.learnerName.trim() || 'Learner';
  let nameSize = 72;
  ctx.font = `700 ${nameSize}px "Bricolage Grotesque", Georgia, serif`;
  while (ctx.measureText(displayName).width > W - 260 && nameSize > 36) {
    nameSize -= 4;
    ctx.font = `700 ${nameSize}px "Bricolage Grotesque", Georgia, serif`;
  }
  ctx.fillStyle = '#0F172A';
  ctx.fillText(displayName, W / 2, 514);

  // Name underline
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 360, 540);
  ctx.lineTo(W / 2 + 360, 540);
  ctx.stroke();

  if (record.learnerOrg) {
    ctx.fillStyle = '#64748B';
    ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(record.learnerOrg, W / 2, 578);
  }

  // Achievement Body Copy
  ctx.fillStyle = '#334155';
  ctx.font = '400 25px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    'has successfully completed the 25-Question Industry-Standard Assessment on',
    W / 2,
    record.learnerOrg ? 632 : 614
  );

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    'Greedy Algorithm — Equal Stack Sum Problem & Java Implementation',
    W / 2,
    record.learnerOrg ? 676 : 658
  );

  // Score & Tier Strip Box
  const stripY = 728;
  drawRoundedRect(ctx, 210, stripY, W - 420, 128, 16);
  ctx.fillStyle = '#0F172A';
  ctx.fill();

  // 3 Metrics inside strip
  const metrics = [
    { label: 'SCORE', value: `${record.score} / ${record.total} (${record.percent}%)` },
    { label: 'BADGE EARNED', value: tier.title },
    { label: 'COMPLETION TIME', value: `${Math.floor(record.durationSec / 60)}m ${record.durationSec % 60}s` },
  ];
  metrics.forEach((m, idx) => {
    const mx = 210 + ((W - 420) / 3) * (idx + 0.5);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 16px "JetBrains Mono", monospace';
    ctx.fillText(m.label, mx, stripY + 42);

    ctx.fillStyle = idx === 1 ? '#FCD34D' : '#FFFFFF';
    ctx.font = idx === 1 ? '700 26px "Bricolage Grotesque", sans-serif' : '700 30px "JetBrains Mono", monospace';
    ctx.fillText(m.value, mx, stripY + 88);

    if (idx < 2) {
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.5;
      const sx = 210 + ((W - 420) / 3) * (idx + 1);
      ctx.beginPath();
      ctx.moveTo(sx, stripY + 28);
      ctx.lineTo(sx, stripY + 100);
      ctx.stroke();
    }
  });

  // Footer: Issued Timestamp · Powered By Kapil Signature · Credential ID
  const footY = 980;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748B';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText('ISSUED ON (DATE & TIME)', 110, footY - 34);
  ctx.fillStyle = '#0F172A';
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(formatDateTime(record.issuedAtIso), 110, footY, 470);

  ctx.textAlign = 'center';
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 140, footY - 12);
  ctx.lineTo(W / 2 + 140, footY - 12);
  ctx.stroke();
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 24px "Bricolage Grotesque", sans-serif';
  ctx.fillText('Powered By Kapil', W / 2, footY + 22);
  ctx.fillStyle = '#64748B';
  ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Program Authority & Assessment Director', W / 2, footY + 46);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText('CREDENTIAL ID', W - 110, footY - 34);
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(credentialId, W - 110, footY, 320);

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

    // Crisp corner sample ribbon badge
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

export function renderBadgeCanvas(canvas: HTMLCanvasElement, record: AssessmentRecord): void {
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

  // Soft studio backdrop card
  drawRoundedRect(ctx, 24, 24, S - 48, S - 48, 48);
  ctx.fillStyle = '#0F172A';
  ctx.fill();

  // Outer shield ring
  const cx = S / 2;
  const cy = 370;

  ctx.beginPath();
  ctx.arc(cx, cy, 245, 0, Math.PI * 2);
  const ringGrad = ctx.createLinearGradient(cx - 245, cy - 245, cx + 245, cy + 245);
  ringGrad.addColorStop(0, tier.accentHex);
  ringGrad.addColorStop(0.5, tier.primaryHex);
  ringGrad.addColorStop(1, tier.secondaryHex);
  ctx.fillStyle = ringGrad;
  ctx.fill();

  // Inner circle
  ctx.beginPath();
  ctx.arc(cx, cy, 214, 0, Math.PI * 2);
  ctx.fillStyle = '#141A23';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, 198, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Balanced blocks icon
  drawEquilibriumCrest(ctx, cx, cy - 58, 1.45);

  ctx.textAlign = 'center';
  ctx.fillStyle = record.isDemo ? '#FB7185' : '#FCD34D';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(record.isDemo ? 'DEMO PREVIEW' : 'VERIFIED BADGE', cx, cy + 48);

  ctx.fillStyle = '#FFFFFF';
  let titleSize = 36;
  ctx.font = `700 ${titleSize}px "Bricolage Grotesque", sans-serif`;
  while (ctx.measureText(tier.title).width > 330 && titleSize > 24) {
    titleSize -= 2;
    ctx.font = `700 ${titleSize}px "Bricolage Grotesque", sans-serif`;
  }
  ctx.fillText(tier.title, cx, cy + 96);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillText(`${record.score}/${record.total} · ${record.percent}%`, cx, cy + 144);

  // Learner Name & Footer
  ctx.fillStyle = '#FFFFFF';
  let nameSize = 42;
  ctx.font = `700 ${nameSize}px "Bricolage Grotesque", sans-serif`;
  while (ctx.measureText(record.learnerName).width > 740 && nameSize > 24) {
    nameSize -= 2;
    ctx.font = `700 ${nameSize}px "Bricolage Grotesque", sans-serif`;
  }
  ctx.fillText(record.learnerName, cx, 692);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText(formatDateTime(record.issuedAtIso), cx, 740, 760);

  ctx.fillStyle = '#F59E0B';
  ctx.font = '700 22px "Bricolage Grotesque", sans-serif';
  ctx.fillText(`Powered By Kapil  ·  ${credentialId}`, cx, 804, 760);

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
