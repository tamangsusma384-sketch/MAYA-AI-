import React, { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { MAYA_PORTRAITS } from '../data/catalog';
import { Lock, Mic, Heart, BookOpen } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

export const AuthGate: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in could not be completed.';
      if (msg.includes('popup-closed-by-user')) {
        setError('Sign-in popup was closed before completing.');
      } else {
        setError('Google sign-in failed. Please allow popups and try again.');
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F2] text-[#231B18] flex items-center justify-center p-4 sm:p-8 lg:p-12">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Left: Portrait editorial anchor */}
        <div className="lg:col-span-6 relative overflow-hidden rounded-3xl aspect-[4/5] lg:aspect-auto lg:min-h-[580px] bg-[#EFE3D8]">
          <img
            src={MAYA_PORTRAITS.defaultStudio}
            alt="Maya AI portrait"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-top"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#231B18]/78 via-[#231B18]/18 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
            <p className="text-xs tracking-wide text-white/80">
              Hinglish · English · Hindi · Nepali
            </p>
            <p className="mt-2 font-display text-2xl sm:text-3xl font-semibold leading-snug text-balance">
              &ldquo;Main yahin hoon — pyaari baatein, voice chats, ya tumhara daily plan, saath
              karte hain.&rdquo;
            </p>
          </div>
        </div>

        {/* Right: Clean sign-in panel */}
        <div className="lg:col-span-6 flex flex-col justify-center py-2 lg:py-8">
          <div className="flex items-center justify-between gap-4 mb-6">
            <span className="font-display text-2xl font-semibold tracking-tight text-[#231B18]">
              MAYA AI
            </span>
            <PWAInstallButton compact />
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.12] text-balance text-[#231B18]">
            Your warm, intelligent companion.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-[#6C5F58] max-w-[46ch]">
            Natural Hinglish conversations, expressive female voice, private long-term memory, and
            live outfit customization — built to feel close on every device.
          </p>

          <div className="mt-8 space-y-3.5 border-t border-[#E7DDD4] pt-6">
            <div className="flex items-start gap-3">
              <Heart className="h-4 w-4 text-[#8B2D47] mt-1 shrink-0" />
              <p className="text-sm text-[#231B18]">
                <span className="font-medium">Six companion modes</span>
                <span className="text-[#6C5F58]"> · Girlfriend, Best Friend, Assistant, Study, Support &amp; Gaming</span>
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Mic className="h-4 w-4 text-[#8B2D47] mt-1 shrink-0" />
              <p className="text-sm text-[#231B18]">
                <span className="font-medium">Emotional female voice</span>
                <span className="text-[#6C5F58]"> · Romantic, Happy, Caring, Playful, Sleepy &amp; more</span>
              </p>
            </div>
            <div className="flex items-start gap-3">
              <BookOpen className="h-4 w-4 text-[#8B2D47] mt-1 shrink-0" />
              <p className="text-sm text-[#231B18]">
                <span className="font-medium">Honest, user-controlled memory</span>
                <span className="text-[#6C5F58]"> · Edit or delete anything anytime</span>
              </p>
            </div>
          </div>

          <div className="mt-8">
            <button
              onClick={() => void handleGoogleSignIn()}
              disabled={loading}
              className="w-full min-h-[50px] px-6 py-3 rounded-xl bg-[#8B2D47] text-white text-sm font-semibold hover:bg-[#722138] disabled:opacity-60 transition-colors flex items-center justify-center gap-3 cursor-pointer"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1H12v2.92h5.36c-.23 1.24-.94 2.29-2 2.99v2.48h3.23c1.89-1.74 2.98-4.3 2.98-7.34 0-.36-.03-.71-.09-1.05H21.35zM12 21c2.7 0 4.96-.9 6.62-2.43l-3.23-2.48c-.9.6-2.05.96-3.39.96-2.61 0-4.82-1.76-5.61-4.13H3.06v2.56C4.71 18.77 8.09 21 12 21zm-5.61-8.08A5.99 5.99 0 016.07 12c0-.32.06-.63.12-.92V8.52H3.06A9.01 9.01 0 003 12c0 1.45.35 2.82.96 4.04l2.43-3.12zM12 6.95c1.47 0 2.79.51 3.83 1.5l2.87-2.87C16.95 3.96 14.69 3 12 3 8.09 3 4.71 5.23 3.06 8.52l3.33 2.56C7.18 8.71 9.39 6.95 12 6.95z"
                />
              </svg>
              <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
            </button>

            {error && (
              <p className="mt-3 text-xs font-medium text-[#8B2D47]">{error}</p>
            )}

            <p className="mt-4 flex items-center gap-2 text-xs text-[#6C5F58]">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>Private account storage — only you can access your chats and memories.</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
