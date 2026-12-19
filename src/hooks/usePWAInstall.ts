import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type InstallPlatform = 'ios' | 'macos-safari' | 'macos-other' | 'other';

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [platform, setPlatform] = useState<InstallPlatform>('other');
  const [isInAppBrowser, setIsInAppBrowser] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const maxTouchPoints = window.navigator.maxTouchPoints || 0;

    // Detect iPhone, iPod, iPad, and iPadOS 13+ (which reports as Macintosh with touch points)
    const isIOSDevice =
      /iphone|ipad|ipod/.test(ua) || (/macintosh/.test(ua) && maxTouchPoints > 1);
    const isMacOS = /macintosh|mac os x/.test(ua) && !isIOSDevice;
    const isSafari =
      /safari/.test(ua) && !/chrome|crios|chromium|edg|edgios|fxios|firefox|opr|opera/.test(ua);
    const inApp = /linkedinapp|instagram|fban|fbav|whatsapp|snapchat|twitter|line\//.test(ua);

    setIsInAppBrowser(inApp);

    if (isIOSDevice) {
      setPlatform('ios');
    } else if (isMacOS && isSafari) {
      setPlatform('macos-safari');
    } else if (isMacOS) {
      setPlatform('macos-other');
    } else {
      setPlatform('other');
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS: platform === 'ios',
    isMac: platform === 'macos-safari' || platform === 'macos-other',
    isInAppBrowser,
    platform,
    install,
  };
}
