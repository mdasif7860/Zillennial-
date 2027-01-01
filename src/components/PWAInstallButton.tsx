import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

type Variant = 'navbar' | 'drawer' | 'card';

interface PWAInstallButtonProps {
  variant?: Variant;
  onAction?: () => void;
}

export default function PWAInstallButton({
  variant = 'navbar',
  onAction,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useBodyScrollLock(showGuide);

  useEffect(() => {
    if (!showGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showGuide]);

  // Suppress completely when already running as an installed standalone app
  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      const result = await install();
      if (result === 'accepted') {
        onAction?.();
        return;
      }
      if (result === 'dismissed') {
        return;
      }
    }
    // Open the clear step-by-step guide modal immediately on iOS or when native prompt is unavailable
    setShowGuide(true);
    onAction?.();
  };

  const modal = showGuide
    ? createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className="fixed inset-0 z-[120] flex items-center justify-center p-4"
        >
          {/* Separate backdrop so touch drags outside never scroll the page behind */}
          <div
            aria-hidden="true"
            onClick={() => setShowGuide(false)}
            className="absolute inset-0 touch-none bg-[#0C0A0D]/82 backdrop-blur-sm"
          />

          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 max-h-[88svh] w-full max-w-sm overflow-y-auto overscroll-contain rounded-2xl border border-[#E0B583]/30 bg-[#1B0C07] p-6 text-[#F6EFE4] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Zillennial Coffee Cafe app icon"
                  className="h-12 w-12 shrink-0 rounded-xl border border-[#E0B583]/30"
                />
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-[#E0B583] uppercase">
                    Home Screen App
                  </p>
                  <h3
                    id="pwa-guide-title"
                    className="font-serif text-2xl leading-tight font-medium text-[#F6EFE4]"
                  >
                    Save Zillennial
                  </h3>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close install instructions"
                onClick={() => setShowGuide(false)}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F6EFE4]/15 text-[#F6EFE4]/75 transition-colors hover:border-[#E0B583] hover:text-[#E0B583]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#F6EFE4]/75">
              Pin Zillennial to your home screen for one-tap WhatsApp ordering and instant
              access to the menu — even on slow connections.
            </p>

            {isIOS ? (
              <ol className="mt-5 space-y-3 text-sm text-[#F6EFE4]/90">
                <li className="flex items-start gap-3 rounded-xl border border-[#F6EFE4]/10 bg-[#28130B]/70 px-3.5 py-2.5">
                  <Share className="mt-0.5 h-4 w-4 shrink-0 text-[#E0B583]" />
                  <span>
                    Tap the <strong className="font-semibold text-[#F6EFE4]">Share</strong>{' '}
                    icon in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-3 rounded-xl border border-[#F6EFE4]/10 bg-[#28130B]/70 px-3.5 py-2.5">
                  <PlusSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#E0B583]" />
                  <span>
                    Scroll down and tap{' '}
                    <strong className="font-semibold text-[#F6EFE4]">
                      Add to Home Screen
                    </strong>
                    .
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-5 space-y-3 text-sm text-[#F6EFE4]/90">
                <li className="flex items-start gap-3 rounded-xl border border-[#F6EFE4]/10 bg-[#28130B]/70 px-3.5 py-2.5">
                  <MoreVertical className="mt-0.5 h-4 w-4 shrink-0 text-[#E0B583]" />
                  <span>
                    Open the live site in Chrome and tap the menu{' '}
                    <strong className="font-semibold text-[#F6EFE4]">(⋮)</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-3 rounded-xl border border-[#F6EFE4]/10 bg-[#28130B]/70 px-3.5 py-2.5">
                  <Download className="mt-0.5 h-4 w-4 shrink-0 text-[#E0B583]" />
                  <span>
                    Tap{' '}
                    <strong className="font-semibold text-[#F6EFE4]">
                      Install app
                    </strong>{' '}
                    or{' '}
                    <strong className="font-semibold text-[#F6EFE4]">
                      Add to Home screen
                    </strong>
                    .
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="btn-sheen mt-6 w-full rounded-full bg-[#C4894D] py-2.5 text-xs font-semibold tracking-[0.12em] text-[#140905] uppercase transition-colors hover:bg-[#E0B583]"
            >
              Got it
            </button>
          </div>
        </div>,
        document.body
      )
    : null;

  if (variant === 'drawer') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#E0B583]/35 bg-[#28130B]/80 px-5 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-[#E0B583] uppercase transition-colors hover:border-[#E0B583] hover:bg-[#28130B]"
        >
          <Smartphone className="h-3.5 w-3.5" />
          <span>{isInstallable ? 'Install App' : 'Add to Home Screen'}</span>
        </button>
        {modal}
      </>
    );
  }

  if (variant === 'card') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          className="connect-card btn-sheen group flex w-full items-center justify-between gap-4 rounded-2xl border border-[#E0B583]/30 bg-[#1B0C07]/90 px-5 py-4 text-left hover:-translate-y-0.5 hover:border-[#E0B583]/70 hover:shadow-[0_18px_40px_-22px_rgba(0,0,0,0.85)] sm:px-6 sm:py-5"
        >
          <div className="relative z-10 flex min-w-0 items-center gap-4">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E0B583]/35 bg-[#28130B] transition-transform duration-300 group-hover:scale-105">
              <img
                src="/pwa-192x192.png"
                alt=""
                aria-hidden="true"
                className="h-full w-full object-cover"
              />
            </span>
            <div className="min-w-0">
              <span className="block text-[10px] font-semibold tracking-[0.18em] text-[#E0B583]/85 uppercase">
                One-tap WhatsApp ordering
              </span>
              <span className="mt-0.5 block font-serif text-xl leading-tight font-medium text-[#F6EFE4] sm:text-2xl">
                {isInstallable ? 'Install Zillennial App' : 'Add App to Home Screen'}
              </span>
            </div>
          </div>
          <span
            aria-hidden="true"
            className="relative z-10 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E0B583]/30 text-[#E0B583] transition-all duration-300 group-hover:border-[#E0B583] group-hover:bg-[#E0B583] group-hover:text-[#140905]"
          >
            <Download className="h-4 w-4" />
          </span>
        </button>
        {modal}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install Zillennial app on your device"
        title="Add Zillennial to your home screen"
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E0B583]/30 bg-[#1B0C07]/60 px-3.5 py-2 text-[11px] font-semibold tracking-[0.1em] text-[#E0B583] uppercase transition-colors hover:border-[#E0B583] hover:bg-[#28130B]"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Get App</span>
      </button>
      {modal}
    </>
  );
}
