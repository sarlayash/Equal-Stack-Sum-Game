import QRCode from 'qrcode';
import { generateCredentialId, type AssessmentRecord, type BadgeTier } from './assessmentData';

export type CredentialDocType = 'badge' | 'certificate' | 'lor';

export interface CompactCredentialPayload {
  v: 1;
  id: string;
  n: string; // learner name
  o?: string; // optional org
  s: number; // score
  t: number; // total
  p: number; // percent
  d: number; // durationSec
  i: string; // issuedAtIso
  b: BadgeTier['id']; // badgeTierId
  x: string[]; // bonusBadgeIds
  m: 0 | 1; // 1 if demo sample
}

export interface VerificationResult {
  status: 'VERIFIED' | 'DEMO_SAMPLE' | 'TAMPERED' | 'INVALID';
  docType: CredentialDocType;
  payload: CompactCredentialPayload | null;
  computedSignature: string | null;
  providedSignature: string | null;
  reason: string;
}

const DEFAULT_FALLBACK_URL = 'https://sarlayash.github.io/Equal-Stack-Sum-Game/';
const SEAL_DOMAIN = 'EQUILIBRIUM-VERIFY-V1|POWERED-BY-KAPIL';

// Standard SHA-256 constants (FIPS 180-4) — runs synchronously offline on all browsers & Node
const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

function utf8Bytes(str: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < str.length; i++) {
    let code = str.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(++i);
      code = 0x10000 + ((code - 0xd800) << 10) + (next - 0xdc00);
    }
    if (code < 0x80) bytes.push(code);
    else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code < 0x10000) {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    } else {
      bytes.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f)
      );
    }
  }
  return bytes;
}

export function sha256Hex(message: string): string {
  const bytes = utf8Bytes(message);
  const bitLen = bytes.length * 8;

  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);

  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  bytes.push(
    (highBits >>> 24) & 0xff,
    (highBits >>> 16) & 0xff,
    (highBits >>> 8) & 0xff,
    highBits & 0xff,
    (lowBits >>> 24) & 0xff,
    (lowBits >>> 16) & 0xff,
    (lowBits >>> 8) & 0xff,
    lowBits & 0xff
  );

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Array<number>(64);
  for (let offset = 0; offset < bytes.length; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] =
        (bytes[offset + i * 4] << 24) |
        (bytes[offset + i * 4 + 1] << 16) |
        (bytes[offset + i * 4 + 2] << 8) |
        bytes[offset + i * 4 + 3];
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) | 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) | 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) | 0;
    }

    h0 = (h0 + a) | 0;
    h1 = (h1 + b) | 0;
    h2 = (h2 + c) | 0;
    h3 = (h3 + d) | 0;
    h4 = (h4 + e) | 0;
    h5 = (h5 + f) | 0;
    h6 = (h6 + g) | 0;
    h7 = (h7 + h) | 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((n) => (n >>> 0).toString(16).padStart(8, '0'))
    .join('')
    .toUpperCase();
}

function toBase64Url(str: string): string {
  const bytes = utf8Bytes(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof btoa === 'function' ? btoa(bin) : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(b64url: string): string | null {
  try {
    const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const b64 = padded + '='.repeat(padLen);
    const bin =
      typeof atob === 'function'
        ? atob(b64)
        : Buffer.from(b64, 'base64').toString('binary');
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function computeCredentialSeal(encodedPayload: string, docChar: string): string {
  return sha256Hex(`${docChar}.${encodedPayload}|${SEAL_DOMAIN}`).slice(0, 16);
}

function docTypeToChar(docType: CredentialDocType): 'B' | 'C' | 'L' {
  if (docType === 'badge') return 'B';
  if (docType === 'lor') return 'L';
  return 'C';
}

function charToDocType(c: string): CredentialDocType | null {
  if (c === 'B') return 'badge';
  if (c === 'C') return 'certificate';
  if (c === 'L') return 'lor';
  return null;
}

export function buildCredentialPayload(record: AssessmentRecord): CompactCredentialPayload {
  const credentialId = record.isDemo
    ? record.id
    : generateCredentialId(record.learnerName, record.score, record.issuedAtIso);

  return {
    v: 1,
    id: credentialId,
    n: record.learnerName.trim() || 'Learner',
    ...(record.learnerOrg?.trim() ? { o: record.learnerOrg.trim().slice(0, 48) } : {}),
    s: record.score,
    t: record.total,
    p: record.percent,
    d: record.durationSec,
    i: record.issuedAtIso,
    b: record.badgeTierId,
    x: record.bonusBadgeIds,
    m: record.isDemo ? 1 : 0,
  };
}

export function createVerificationToken(
  record: AssessmentRecord,
  docType: CredentialDocType
): { token: string; seal: string; payload: CompactCredentialPayload } {
  const payload = buildCredentialPayload(record);
  const encoded = toBase64Url(JSON.stringify(payload));
  const docChar = docTypeToChar(docType);
  const seal = computeCredentialSeal(encoded, docChar);
  return {
    token: `${docChar}.${encoded}.${seal}`,
    seal,
    payload,
  };
}

export function getVerificationBaseUrl(): string {
  if (typeof window === 'undefined' || !window.location?.href) {
    return DEFAULT_FALLBACK_URL;
  }
  const clean = window.location.href.split('#')[0].split('?')[0];
  return clean.startsWith('http') ? clean : DEFAULT_FALLBACK_URL;
}

export function buildVerificationUrl(
  record: AssessmentRecord,
  docType: CredentialDocType
): string {
  const { token } = createVerificationToken(record, docType);
  return `${getVerificationBaseUrl()}#verify=${token}`;
}

export function extractVerifyTokenFromInput(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;
  const hashIdx = trimmed.indexOf('#verify=');
  if (hashIdx >= 0) {
    return trimmed.slice(hashIdx + '#verify='.length).split('&')[0];
  }
  if (trimmed.startsWith('verify=')) {
    return trimmed.slice('verify='.length).split('&')[0];
  }
  return trimmed;
}

export function verifyCredentialToken(rawInput: string): VerificationResult {
  const token = extractVerifyTokenFromInput(rawInput);
  if (!token) {
    return {
      status: 'INVALID',
      docType: 'certificate',
      payload: null,
      computedSignature: null,
      providedSignature: null,
      reason: 'No verification token provided.',
    };
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return {
      status: 'INVALID',
      docType: 'certificate',
      payload: null,
      computedSignature: null,
      providedSignature: null,
      reason: 'Malformed verification code format.',
    };
  }

  const [docChar, encodedPayload, providedSig] = parts;
  const docType = charToDocType(docChar);
  if (!docType) {
    return {
      status: 'INVALID',
      docType: 'certificate',
      payload: null,
      computedSignature: null,
      providedSignature: providedSig,
      reason: 'Unknown document type identifier.',
    };
  }

  const expectedSig = computeCredentialSeal(encodedPayload, docChar);
  if (providedSig.toUpperCase() !== expectedSig) {
    return {
      status: 'TAMPERED',
      docType,
      payload: null,
      computedSignature: expectedSig,
      providedSignature: providedSig.toUpperCase(),
      reason:
        'SHA-256 integrity seal mismatch. This QR payload appears modified or forged.',
    };
  }

  const decoded = fromBase64Url(encodedPayload);
  if (!decoded) {
    return {
      status: 'INVALID',
      docType,
      payload: null,
      computedSignature: expectedSig,
      providedSignature: providedSig.toUpperCase(),
      reason: 'Unable to decode credential payload.',
    };
  }

  try {
    const parsed = JSON.parse(decoded) as CompactCredentialPayload;
    if (
      parsed.v !== 1 ||
      typeof parsed.id !== 'string' ||
      typeof parsed.n !== 'string' ||
      typeof parsed.s !== 'number' ||
      typeof parsed.t !== 'number' ||
      typeof parsed.p !== 'number' ||
      typeof parsed.i !== 'string'
    ) {
      throw new Error('Schema mismatch');
    }

    // Double-check deterministic credential ID for non-demo issued records
    if (parsed.m !== 1) {
      const expectedId = generateCredentialId(parsed.n, parsed.s, parsed.i);
      if (parsed.id !== expectedId) {
        return {
          status: 'TAMPERED',
          docType,
          payload: parsed,
          computedSignature: expectedSig,
          providedSignature: providedSig.toUpperCase(),
          reason: 'Credential ID does not match the recorded learner, score, and timestamp.',
        };
      }
      return {
        status: 'VERIFIED',
        docType,
        payload: parsed,
        computedSignature: expectedSig,
        providedSignature: providedSig.toUpperCase(),
        reason: 'Authentic credential verified against SHA-256 integrity seal and Credential ID.',
      };
    }

    return {
      status: 'DEMO_SAMPLE',
      docType,
      payload: parsed,
      computedSignature: expectedSig,
      providedSignature: providedSig.toUpperCase(),
      reason:
        'Valid demo preview token. This is a watermarked sample only—complete the 25-MCQ assessment to earn a real credential.',
    };
  } catch {
    return {
      status: 'INVALID',
      docType,
      payload: null,
      computedSignature: expectedSig,
      providedSignature: providedSig.toUpperCase(),
      reason: 'Corrupted credential JSON payload.',
    };
  }
}

/**
 * Draws a crisp, pixel-aligned scannable QR code directly onto a 2D canvas
 * with clean white quiet zone border so iPhone/Android cameras scan instantly.
 */
export function drawQrCodeOnCanvas(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  sizePx: number,
  options?: { fg?: string; bg?: string; radius?: number; paddingModules?: number }
): void {
  const fg = options?.fg ?? '#0F172A';
  const bg = options?.bg ?? '#FFFFFF';
  const radius = options?.radius ?? 10;
  const quiet = options?.paddingModules ?? 2;

  try {
    const qr = QRCode.create(text, { errorCorrectionLevel: 'M' });
    const count = qr.modules.size;
    const totalModules = count + quiet * 2;
    const cell = sizePx / totalModules;

    ctx.save();
    // Rounded white backing plate
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + sizePx - radius, y);
    ctx.quadraticCurveTo(x + sizePx, y, x + sizePx, y + radius);
    ctx.lineTo(x + sizePx, y + sizePx - radius);
    ctx.quadraticCurveTo(x + sizePx, y + sizePx, x + sizePx - radius, y + sizePx);
    ctx.lineTo(x + radius, y + sizePx);
    ctx.quadraticCurveTo(x, y + sizePx, x, y + sizePx - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fillStyle = bg;
    ctx.fill();

    // Draw sharp dark modules (slight +0.3px overlap prevents subpixel anti-alias seams)
    ctx.fillStyle = fg;
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.modules.get(row, col)) {
          const mx = x + (col + quiet) * cell;
          const my = y + (row + quiet) * cell;
          ctx.fillRect(mx, my, cell + 0.3, cell + 0.3);
        }
      }
    }
    ctx.restore();
  } catch {
    // Graceful box fallback if QR generation fails
    ctx.save();
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, sizePx, sizePx);
    ctx.strokeStyle = fg;
    ctx.strokeRect(x + 2, y + 2, sizePx - 4, sizePx - 4);
    ctx.restore();
  }
}
