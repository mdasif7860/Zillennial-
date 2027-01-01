import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown } from 'lucide-react';
import { ASSETS } from '../data/cafeData';
import MagneticButton from './MagneticButton';
import SteamCanvas from './SteamCanvas';
import { useCafeStatus } from '../hooks/useCafeStatus';

interface NightHeroProps {
  ready: boolean;
}

const BRAND_LETTERS = 'ZILLENNIAL'.split('');

export default function NightHero({ ready }: NightHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const wordLayerRef = useRef<HTMLDivElement>(null);
  const cafeStatus = useCafeStatus();

  // Entrance sequence: giant letters rise one by one, drink emblem floats in
  useEffect(() => {
    if (!ready || !heroRef.current) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set('.hero-letter, .hero-drink-stage, .hero-meta-el', {
          opacity: 1,
          y: 0,
          scale: 1,
        });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      tl.fromTo(
        '.hero-letter',
        { yPercent: 112, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.95, stagger: 0.048 }
      )
        .fromTo(
          '.hero-drink-stage',
          { opacity: 0, y: 42, scale: 0.9 },
          { opacity: 1, y: 0, scale: 1, duration: 1.05, ease: 'power3.out' },
          '-=0.72'
        )
        .fromTo(
          '.hero-meta-el',
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.72, stagger: 0.08, ease: 'power3.out' },
          '-=0.62'
        );
    }, heroRef);

    return () => ctx.revert();
  }, [ready]);

  // Gentle mouse reactivity on floating drink & counter-parallax on giant typography
  useEffect(() => {
    const section = heroRef.current;
    const drink = floatRef.current;
    const word = wordLayerRef.current;
    if (!section || !drink || !word) return;

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reduced) return;

    const dX = gsap.quickTo(drink, 'x', { duration: 0.9, ease: 'power3.out' });
    const dY = gsap.quickTo(drink, 'y', { duration: 0.9, ease: 'power3.out' });
    const dRotY = gsap.quickTo(drink, 'rotateY', { duration: 0.9, ease: 'power3.out' });
    const dRotX = gsap.quickTo(drink, 'rotateX', { duration: 0.9, ease: 'power3.out' });

    const wX = gsap.quickTo(word, 'x', { duration: 1.2, ease: 'power3.out' });
    const wY = gsap.quickTo(word, 'y', { duration: 1.2, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      dX(nx * 26);
      dY(ny * 18);
      dRotY(nx * 10);
      dRotX(-ny * 8);

      wX(-nx * 18);
      wY(-ny * 10);
    };

    const onLeave = () => {
      dX(0);
      dY(0);
      dRotY(0);
      dRotX(0);
      wX(0);
      wY(0);
    };

    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerleave', onLeave);
    return () => {
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#160A06] px-5 pt-24 pb-8 text-[#F6EFE4] sm:px-8 sm:pt-28 sm:pb-10 lg:px-12"
    >
      {/* Subtle cinema film grain + layered espresso/caramel/leaf atmospheric glow */}
      <div
        aria-hidden="true"
        className="cinema-grain pointer-events-none absolute inset-0 opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[38rem] w-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(196,137,77,0.22)_0%,rgba(71,98,66,0.08)_44%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-8rem] bottom-[-8rem] h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(71,98,66,0.18)_0%,transparent_70%)]"
      />

      {/* Top quiet eyebrow bar */}
      <div className="hero-meta-el relative z-20 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 pt-2 text-[11px] font-medium tracking-[0.2em] text-[#E0B583]/90 uppercase opacity-0">
        <span>One night at Zillennial</span>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>Lucknow · Two locations</span>
          <span aria-hidden="true" className="text-[#7C9D75]">
            /
          </span>
          <span
            className={`inline-flex items-center gap-2 ${
              cafeStatus.isOpen ? 'text-[#9AB593]' : 'text-[#E59E8C]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                cafeStatus.isOpen ? 'bg-[#7C9D75]' : 'bg-[#D97762]'
              }`}
            />
            {cafeStatus.label}
          </span>
        </div>
      </div>

      {/* Centerpiece monument: Giant rising letters + floating IMG_0887 + Canvas steam */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center py-6 sm:py-8">
        {/* Giant background wordmark — letters rise one by one */}
        <div
          ref={wordLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-center overflow-hidden select-none will-change-transform"
        >
          <div className="flex items-baseline justify-center font-serif text-[clamp(2.4rem,13.6vw,15.5rem)] leading-[0.86] font-semibold tracking-[-0.03em] text-[#F6EFE4]/92">
            {BRAND_LETTERS.map((char, i) => (
              <span
                key={`${char}-${i}`}
                className="inline-block overflow-hidden py-2"
              >
                <span className="hero-letter inline-block opacity-0 will-change-transform">
                  {char}
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Floating drink emblem in front of giant letters */}
        <div
          ref={floatRef}
          style={{ perspective: 1100 }}
          className="hero-drink-stage relative z-20 opacity-0 will-change-transform"
        >
          <div className="emblem-float relative mx-auto w-[196px] sm:w-[270px] lg:w-[330px]">
            {/* Canvas rising steam emerging directly above the steaming Z cup */}
            <SteamCanvas
              intensity={1.1}
              tint="cream"
              className="absolute -top-24 left-1/2 z-30 h-36 w-52 -translate-x-1/2 sm:-top-28 sm:h-44 sm:w-64"
            />

            <div className="relative overflow-hidden rounded-[2.2rem] border border-[#E0B583]/32 bg-[#28130B] shadow-[0_40px_100px_-24px_rgba(0,0,0,0.92),0_0_60px_-20px_rgba(196,137,77,0.38)]">
              <img
                src={ASSETS.hero}
                alt="Zillennial Coffee Cafe glowing brand emblem with a steaming Z cup surrounded by roasted coffee beans on espresso brown"
                fetchPriority="high"
                decoding="async"
                className="aspect-[3/4] w-full object-contain p-2.5 sm:p-3.5"
                referrerPolicy="no-referrer"
              />
              {/* Subtle warm vignette blending edges seamlessly */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[2.2rem] ring-1 ring-inset ring-[#F6EFE4]/10"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom editorial metadata corners */}
      <div className="hero-meta-el relative z-20 mx-auto grid w-full max-w-[1440px] grid-cols-1 items-end gap-8 border-t border-[#F6EFE4]/12 pt-6 opacity-0 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h1 className="font-serif text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[1.08] font-normal text-[#F6EFE4]">
            Crafted for <em className="italic text-[#E0B583]">coffee lovers.</em>
          </h1>
          <p className="mt-2.5 max-w-lg text-sm leading-relaxed font-light text-[#F6EFE4]/78 sm:text-[15px]">
            Where Millennial nostalgia meets GenZ energy — hand-brewed coffee,
            all-day comfort food, and a corner booth that&apos;s always waiting
            for you.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3.5">
            <MagneticButton
              href="#menu"
              cursorLabel="Menu"
              className="rounded-full bg-[#C4894D] px-6 py-3 text-[11px] font-semibold tracking-[0.12em] text-[#140905] uppercase hover:bg-[#E0B583]"
            >
              View Full Menu
            </MagneticButton>
            <MagneticButton
              href="#visit"
              cursorLabel="Book"
              className="rounded-full border border-[#F6EFE4]/28 px-6 py-3 text-[11px] font-semibold tracking-[0.12em] text-[#F6EFE4] uppercase hover:border-[#E0B583] hover:text-[#E0B583]"
            >
              Reserve a Table
            </MagneticButton>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-6 lg:col-span-6 lg:justify-end">
          <div className="grid w-full grid-cols-3 gap-3 sm:flex sm:w-auto sm:items-center sm:gap-x-8">
            <div>
              <span className="block font-serif text-[17px] leading-tight text-[#F6EFE4] tabular-nums sm:text-2xl">
                10 AM – 10 PM
              </span>
              <span
                className={`mt-0.5 inline-flex items-center gap-1.5 text-[10px] tracking-[0.1em] uppercase sm:text-[11px] sm:tracking-[0.14em] ${
                  cafeStatus.isOpen ? 'text-[#9AB593]' : 'text-[#E59E8C]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    cafeStatus.isOpen ? 'bg-[#7C9D75]' : 'bg-[#D97762]'
                  }`}
                />
                {cafeStatus.shortLabel}
              </span>
            </div>
            <div className="border-l border-[#F6EFE4]/15 pl-3 sm:pl-6">
              <span className="block font-serif text-[17px] leading-tight text-[#F6EFE4] tabular-nums sm:text-2xl">
                2
              </span>
              <span className="mt-0.5 block text-[10px] tracking-[0.1em] text-[#E0B583]/80 uppercase sm:text-[11px] sm:tracking-[0.14em]">
                Locations
              </span>
            </div>
            <div className="border-l border-[#F6EFE4]/15 pl-3 sm:pl-6">
              <span className="block font-serif text-[17px] leading-tight text-[#F6EFE4] tabular-nums sm:text-2xl">
                4.8★
              </span>
              <span className="mt-0.5 block text-[10px] tracking-[0.1em] text-[#E0B583]/80 uppercase sm:text-[11px] sm:tracking-[0.14em]">
                Loved by regulars
              </span>
            </div>
          </div>

          <a
            href="#dive"
            aria-label="Scroll to dive into the coffee cup"
            className="scroll-cue-drift hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E0B583]/35 text-[#E0B583] transition-colors hover:border-[#E0B583] hover:bg-[#E0B583]/10 lg:inline-flex"
          >
            <ArrowDown className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
