import React, { useState } from 'react';
import { Download, PlusSquare, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'button' | 'row';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'button' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;
  if (!isInstallable && !isIOS) return null;

  const handleClick = () => {
    if (isIOS) {
      setShowIOSGuide(true);
    } else {
      void install();
    }
  };

  return (
    <>
      {variant === 'header' ? (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Install SHANDE UP"
          title="Install SHANDE UP"
          className="h-8 px-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold flex items-center gap-1 shrink-0 active:scale-95 transition-all"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Install</span>
        </button>
      ) : variant === 'row' ? (
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
        >
          <span className="flex items-center gap-3 text-sm font-medium">
            <Download className="w-4 h-4 text-[#FE2C55]" />
            <span>Install SHANDE UP App</span>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#FE2C55] text-white text-xs font-bold">
            Install
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FE2C55] hover:brightness-105 text-white text-xs font-bold transition-all active:scale-95"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Install App</span>
        </button>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white dark:bg-[#14141B] text-[#161823] dark:text-[#F5F5F7] rounded-3xl p-5 space-y-4 shadow-2xl border border-zinc-200 dark:border-zinc-800"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="SHANDE UP"
                  className="w-9 h-9 rounded-xl object-cover"
                />
                <div>
                  <h3 className="font-display font-extrabold text-sm">Install SHANDE UP</h3>
                  <p className="text-[11px] text-[#52545E] dark:text-zinc-400">
                    Add to your iPhone or iPad Home Screen
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close install instructions"
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-3 text-xs text-[#52545E] dark:text-zinc-300">
              <li className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900">
                <span className="w-6 h-6 rounded-full bg-[#FE2C55] text-white font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <span className="flex-1">
                  Tap the <Share className="inline w-3.5 h-3.5 mx-0.5 text-[#25F4EE]" /> Share button in Safari&apos;s toolbar
                </span>
              </li>
              <li className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900">
                <span className="w-6 h-6 rounded-full bg-[#FE2C55] text-white font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <span className="flex-1">
                  Scroll down and tap <PlusSquare className="inline w-3.5 h-3.5 mx-0.5" /> <strong>Add to Home Screen</strong>
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full h-10 rounded-xl bg-[#161823] dark:bg-white text-white dark:text-[#161823] font-display font-bold text-xs"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[60] px-3.5 py-1.5 rounded-full bg-amber-500 text-black text-xs font-bold flex items-center gap-1.5 shadow-lg pointer-events-none"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline mode — cached content ready</span>
    </div>
  );
};
