import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';

interface PourIntroProps {
  onComplete: () => void;
}

export default function PourIntro({ onComplete }: PourIntroProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const finishedRef = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    tlRef.current?.kill();
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) {
      finish();
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKeyDown);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => finish(),
      });
      tlRef.current = tl;

      // 1. Glossy espresso stream pours from top to bottom
      tl.fromTo(
        '.pour-stream',
        { scaleY: 0, transformOrigin: 'top center', opacity: 1 },
        { scaleY: 1, duration: 0.48, ease: 'power3.in' }
      )
        // Splash shimmer
        .fromTo(
          '.pour-ripple',
          { scaleX: 0.2, opacity: 0 },
          { scaleX: 1, opacity: 0.8, duration: 0.3, ease: 'power2.out' },
          '-=0.08'
        )
        // 2. Espresso + caramel crema wave rises to fill entire viewport
        .fromTo(
          '.pour-fill',
          { yPercent: 100 },
          { yPercent: 0, duration: 0.92, ease: 'power2.inOut' },
          '-=0.22'
        )
        // Fade the vertical stream out once full
        .to(
          '.pour-stream, .pour-ripple',
          { opacity: 0, duration: 0.22, ease: 'power1.out' },
          '-=0.25'
        )
        // Quietly reveal chapter subtitle inside the dark coffee fill
        .fromTo(
          '.pour-caption',
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out' },
          '-=0.32'
        )
        .to('.pour-caption', {
          opacity: 0,
          y: -12,
          duration: 0.32,
          delay: 0.28,
          ease: 'power2.in',
        })
        // 3. Coffee drains smoothly downward to unveil the Hero
        .to(
          '.pour-fill',
          { yPercent: 108, duration: 0.72, ease: 'power3.inOut' },
          '-=0.14'
        )
        .to(
          '.pour-backdrop',
          { opacity: 0, duration: 0.35, ease: 'power2.out' },
          '-=0.52'
        );
    }, rootRef);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      ctx.revert();
    };
  }, [finish]);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-label="Opening animation — One night at Zillennial"
      className="fixed inset-0 z-[100] overflow-hidden"
    >
      {/* Cream studio backdrop that makes the espresso pour dramatic */}
      <div className="pour-backdrop absolute inset-0 bg-[#F6EFE4]">
        <div className="cinema-grain pointer-events-none absolute inset-0 opacity-60" />
      </div>

      {/* Glossy falling coffee stream */}
      <div
        aria-hidden="true"
        className="pour-stream pointer-events-none absolute top-0 left-1/2 h-full w-4 -translate-x-1/2 rounded-b-full bg-gradient-to-b from-[#140804] via-[#2F160C] to-[#1A0B06] shadow-[0_0_24px_rgba(40,19,11,0.55)] sm:w-5"
      >
        <div className="mx-auto h-full w-[2px] bg-gradient-to-b from-[#E0B583]/45 via-[#C4894D]/25 to-transparent" />
      </div>

      {/* Bottom splash ripple */}
      <div
        aria-hidden="true"
        className="pour-ripple pointer-events-none absolute bottom-0 left-1/2 h-16 w-[60vw] -translate-x-1/2 rounded-t-full bg-[radial-gradient(ellipse_at_50%_100%,rgba(58,27,14,0.45)_0%,transparent_72%)]"
      />

      {/* Rising & draining espresso layer with caramel crema crest */}
      <div
        aria-hidden="true"
        className="pour-fill pointer-events-none absolute inset-x-0 -top-24 bottom-[-6rem] will-change-transform"
      >
        {/* Wave crema edge */}
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-24 w-full sm:h-28"
        >
          <path
            d="M0,74 C180,18 360,118 540,62 C720,8 900,106 1080,52 C1260,2 1380,82 1440,56 L1440,120 L0,120 Z"
            fill="#C4894D"
          />
          <path
            d="M0,88 C200,38 380,118 580,74 C780,30 960,110 1160,64 C1320,30 1390,90 1440,70 L1440,120 L0,120 Z"
            fill="#3B1D12"
          />
          <path
            d="M0,98 C220,56 420,122 640,86 C860,50 1040,116 1240,80 C1350,60 1405,98 1440,86 L1440,120 L0,120 Z"
            fill="#160A06"
          />
        </svg>

        {/* Deep espresso body */}
        <div className="relative h-full w-full bg-gradient-to-b from-[#160A06] via-[#210F09] to-[#120704]">
          <div className="cinema-grain absolute inset-0 opacity-70" />
        </div>
      </div>

      {/* Centered quiet story title during fill */}
      <div className="pour-caption pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center opacity-0">
        <p className="text-[11px] font-medium tracking-[0.28em] text-[#E0B583] uppercase">
          One night at
        </p>
        <p className="mt-2 font-serif text-[clamp(2.6rem,7vw,5rem)] font-light tracking-[0.14em] text-[#F6EFE4] uppercase">
          Zillennial
        </p>
      </div>

      {/* Skip intro button (always accessible) */}
      <button
        type="button"
        onClick={finish}
        className="btn-sheen absolute top-5 right-5 z-10 inline-flex items-center rounded-full border border-[#28130B]/25 bg-[#F6EFE4]/90 px-5 py-2 text-[11px] font-semibold tracking-[0.14em] text-[#28130B] uppercase backdrop-blur-sm transition-colors hover:border-[#C4894D] hover:bg-[#28130B] hover:text-[#F6EFE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4894D] sm:top-7 sm:right-8"
      >
        Skip intro
      </button>
    </div>
  );
}
