import React, { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, Download, Maximize2, RotateCcw, X } from 'lucide-react';

interface QrShareCardProps {
  defaultUrl?: string;
}

export const QrShareCard: React.FC<QrShareCardProps> = ({ defaultUrl }) => {
  const getInitialUrl = () => {
    if (defaultUrl) return defaultUrl;
    if (typeof window !== 'undefined' && window.location?.href) {
      return window.location.href.split('#')[0].split('?')[0];
    }
    return 'https://example.com';
  };

  const [initialUrl] = useState<string>(getInitialUrl);
  const [url, setUrl] = useState<string>(getInitialUrl);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftUrl, setDraftUrl] = useState<string>(getInitialUrl);
  const svgWrapRef = useRef<HTMLDivElement | null>(null);

  const safeUrl = url.trim() || initialUrl;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(safeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be blocked in restricted iframes
    }
  };

  const handleDownloadSvg = () => {
    const svg = svgWrapRef.current?.querySelector('svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = 'equilibrium-qr.svg';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(blobUrl);
  };

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftUrl.trim();
    if (!trimmed) return;
    setUrl(trimmed);
    setEditing(false);
  };

  return (
    <>
      <section
        aria-label="Scan QR code to open game on mobile"
        className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5"
      >
        {/* Crisp Scannable QR Code */}
        <button
          type="button"
          onClick={() => setExpanded(true)}
          title="Click to enlarge QR code"
          className="group relative shrink-0 p-2.5 rounded-xl bg-white border border-slate-200 shadow-xs hover:border-blue-500 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <div ref={svgWrapRef}>
            <QRCodeSVG
              value={safeUrl}
              size={104}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#14181F"
            />
          </div>
          <span className="sr-only">Enlarge QR code</span>
          <span
            aria-hidden="true"
            className="absolute bottom-1.5 right-1.5 p-1 rounded bg-white/95 border border-slate-200 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity shadow-xs"
          >
            <Maximize2 className="w-3 h-3" />
          </span>
        </button>

        {/* Copy & Controls */}
        <div className="flex-1 min-w-0 w-full space-y-2.5">
          <div>
            <h2 className="font-display font-semibold text-base text-slate-950">
              Scan to play on mobile
            </h2>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              Point any phone camera at the QR code to open Equilibrium directly, or enlarge it
              for classroom and projector sharing.
            </p>
          </div>

          {!editing ? (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 truncate max-w-full sm:max-w-[340px]">
                {safeUrl}
              </span>
              <button
                type="button"
                onClick={() => {
                  setDraftUrl(safeUrl);
                  setEditing(true);
                }}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer whitespace-nowrap px-1"
              >
                Edit link
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveUrl} className="flex flex-wrap items-center gap-2">
              <input
                type="url"
                value={draftUrl}
                onChange={(e) => setDraftUrl(e.target.value)}
                placeholder="https://your-live-url.com"
                className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-md border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-md bg-blue-700 text-white text-xs font-semibold hover:bg-blue-600 cursor-pointer whitespace-nowrap"
              >
                Update
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraftUrl(initialUrl);
                  setUrl(initialUrl);
                  setEditing(false);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </form>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Enlarge</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy link'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download QR</span>
            </button>
          </div>
        </div>
      </section>

      {/* Projector / Full-Size QR Modal */}
      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged QR code"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setExpanded(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display font-bold text-lg text-slate-950">
                Scan to play Equilibrium
              </h3>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close enlarged QR code"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="inline-flex p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <QRCodeSVG
                value={safeUrl}
                size={240}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#14181F"
              />
            </div>

            <p className="text-xs font-mono text-slate-600 break-all px-2">{safeUrl}</p>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download SVG</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
