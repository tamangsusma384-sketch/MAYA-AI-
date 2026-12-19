import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        onClick={() => void install()}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B2D47] text-white font-medium hover:bg-[#722138] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-2 text-xs min-h-[38px]' : 'px-4 py-2.5 text-sm min-h-[44px]'
        }`}
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8CBBF] bg-white text-[#231B18] font-medium hover:bg-[#F2EAE2] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'px-3 py-2 text-xs min-h-[38px]' : 'px-4 py-2.5 text-sm min-h-[44px]'
          }`}
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>Add to Phone</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#231B18]/45 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 border border-[#E7DDD4]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-lg font-semibold text-[#231B18]">
                  Install MAYA AI
                </h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="h-9 w-9 flex items-center justify-center rounded-full hover:bg-[#F2EAE2] text-[#6C5F58] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm leading-relaxed text-[#6C5F58]">
                Tap the <strong className="text-[#231B18]">Share</strong> icon in your browser
                toolbar, then choose{' '}
                <strong className="text-[#231B18]">Add to Home Screen</strong> to launch MAYA AI
                like a native app.
              </p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#8B2D47] text-white text-sm font-medium hover:bg-[#722138] transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#231B18] px-3.5 py-2 text-xs font-medium text-[#FAF6F2]">
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>Offline mode — cached screens remain available</span>
    </div>
  );
};
