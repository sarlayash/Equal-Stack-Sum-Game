import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Download,
  Laptop,
  Share,
  Smartphone,
  Volume2,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { BrandLogo } from './BrandLogo';

type GuideTab = 'iphone' | 'mac' | 'other';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'compact';
  forceGuideLabel?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'primary',
  forceGuideLabel,
}) => {
  const { isInstallable, isInstalled, isIOS, isMac, isInAppBrowser, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [tab, setTab] = useState<GuideTab>('iphone');

  useEffect(() => {
    if (isIOS) setTab('iphone');
    else if (isMac) setTab('mac');
    else setTab('other');
  }, [isIOS, isMac]);

  if (isInstalled && !forceGuideLabel) {
    return null;
  }

  const handleClick = async () => {
    if (forceGuideLabel) {
      setShowGuide(true);
      return;
    }
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  const buttonLabel =
    forceGuideLabel ??
    (isInstallable
      ? 'Install App'
      : isIOS
      ? 'iPhone / iPad App'
      : isMac
      ? 'MacBook App'
      : 'iPhone / Mac / Mobile');

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'compact'
            ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0'
            : 'inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0'
        }
      >
        {isInstallable && !forceGuideLabel ? (
          <Download className="w-4 h-4 text-blue-700" />
        ) : isMac ? (
          <Laptop className="w-4 h-4 text-blue-700" />
        ) : (
          <Smartphone className="w-4 h-4 text-blue-700" />
        )}
        <span>{buttonLabel}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install Equilibrium on iPhone, iPad, MacBook, Android, or Windows"
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md max-h-[90vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <BrandLogo size="md" />
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-950 leading-tight">
                    Install Equilibrium
                  </h3>
                  <p className="text-xs text-slate-500">
                    Works on iPhone, iPad, MacBook, Android &amp; PC · Powered By Kapil
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Platform Tabs */}
            <div className="px-5 pt-3.5 shrink-0">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setTab('iphone')}
                  className={`py-2 rounded-lg transition-colors cursor-pointer ${
                    tab === 'iphone'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  iPhone / iPad
                </button>
                <button
                  type="button"
                  onClick={() => setTab('mac')}
                  className={`py-2 rounded-lg transition-colors cursor-pointer ${
                    tab === 'mac'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  MacBook
                </button>
                <button
                  type="button"
                  onClick={() => setTab('other')}
                  className={`py-2 rounded-lg transition-colors cursor-pointer ${
                    tab === 'other'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  Android / PC
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div className="p-5 overflow-y-auto space-y-4 text-sm text-slate-700">
              {isInAppBrowser && (
                <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 flex items-start gap-2.5 text-xs text-amber-950">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    You opened this link inside an in-app browser. Tap the menu and choose{' '}
                    <strong>Open in Safari</strong> (or Chrome) first to install the app and save
                    PNG certificates cleanly.
                  </p>
                </div>
              )}

              {tab === 'iphone' && (
                <div className="space-y-3.5">
                  <p className="text-xs font-semibold text-blue-800">
                    Add as a Full-Screen App on iPhone &amp; iPad (Safari):
                  </p>
                  <ol className="text-xs sm:text-sm space-y-2.5 list-decimal pl-5 leading-relaxed">
                    <li>
                      Open this link in <strong>Safari</strong> (required by iOS for Home Screen
                      apps).
                    </li>
                    <li>
                      Tap the <strong>Share</strong> button{' '}
                      <Share className="inline w-3.5 h-3.5 text-blue-700 -mt-0.5" /> at the bottom
                      of Safari on iPhone (or top toolbar on iPad).
                    </li>
                    <li>
                      Scroll down and tap <strong>Add to Home Screen</strong>.
                    </li>
                    <li>
                      Keep <strong>Equilibrium</strong> as the name and tap <strong>Add</strong>.
                      The app icon appears right on your Home Screen and works offline.
                    </li>
                  </ol>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-[11px] text-slate-600">
                    <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 text-slate-600" />
                      <span>iPhone Audio, Voice &amp; Downloads Tips</span>
                    </p>
                    <p>
                      • Turn off the side <strong>Silent / Ring switch</strong> to hear game chimes.
                    </p>
                    <p>
                      • For <strong>Hindi / English voice</strong>, go to{' '}
                      <em>Settings → Accessibility → Spoken Content → Voices</em> and download Hindi
                      if silent.
                    </p>
                    <p>
                      • Certificate PNGs and intro videos save directly to the{' '}
                      <strong>Files → Downloads</strong> folder in Safari.
                    </p>
                  </div>
                </div>
              )}

              {tab === 'mac' && (
                <div className="space-y-3.5">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-blue-800">
                      Option A — Safari on MacBook (macOS Sonoma or newer):
                    </p>
                    <ol className="text-xs sm:text-sm space-y-2 list-decimal pl-5 leading-relaxed">
                      <li>Open Equilibrium in <strong>Safari</strong> on your MacBook.</li>
                      <li>
                        In the top menu bar, click <strong>File → Add to Dock…</strong> (or click
                        the <strong>Share</strong> icon → <strong>Add to Dock</strong>).
                      </li>
                      <li>
                        Click <strong>Add</strong>. Equilibrium launches as its own standalone Mac
                        window right from your Dock.
                      </li>
                    </ol>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-200">
                    <p className="text-xs font-semibold text-slate-900">
                      Option B — Chrome / Edge on any MacBook:
                    </p>
                    <ol className="text-xs sm:text-sm space-y-2 list-decimal pl-5 leading-relaxed">
                      <li>Open this link in <strong>Google Chrome</strong> or <strong>Edge</strong>.</li>
                      <li>
                        Click the <strong>Install</strong> icon on the right side of the address bar
                        (or menu → <em>Save and share → Install page as app…</em>).
                      </li>
                      <li>
                        Click <strong>Install</strong> to add it to Applications / Launchpad.
                      </li>
                    </ol>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-[11px] text-slate-600">
                    <p className="font-semibold text-slate-800">MacBook Shortcuts &amp; Audio</p>
                    <p>
                      • Use keys <strong>1, 2, 3</strong> to pop stacks, <strong>Z</strong> to undo,{' '}
                      <strong>H</strong> for hint, <strong>Space</strong> to auto-step, and{' '}
                      <strong>R</strong> to reset.
                    </p>
                    <p>
                      • For Hindi voiceover, enable voices in{' '}
                      <em>System Settings → Accessibility → Spoken Content → System Voice</em>.
                    </p>
                    <p>
                      • Exported 84s intro videos save as <strong>MP4</strong> (QuickTime-ready on
                      Safari) or <strong>WebM</strong> (Chrome/Edge) with audible soundtrack &amp; chimes.
                    </p>
                  </div>
                </div>
              )}

              {tab === 'other' && (
                <div className="space-y-3.5">
                  <p className="text-xs font-semibold text-blue-800">
                    Install on Android Phones, Chromebooks &amp; Windows PC:
                  </p>
                  <ol className="text-xs sm:text-sm space-y-2.5 list-decimal pl-5 leading-relaxed">
                    <li>
                      Open this site in <strong>Google Chrome</strong> or{' '}
                      <strong>Microsoft Edge</strong>.
                    </li>
                    <li>
                      Tap the browser menu (<strong>⋮</strong>) or click the address-bar install
                      icon.
                    </li>
                    <li>
                      Select <strong>Install app</strong> / <strong>Add to Home screen</strong>.
                    </li>
                  </ol>
                  {isInstallable && (
                    <button
                      type="button"
                      onClick={async () => {
                        await install();
                        setShowGuide(false);
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-600 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Install Now</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 shrink-0">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
