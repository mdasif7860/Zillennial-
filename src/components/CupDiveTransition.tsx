import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import StarfieldCanvas from './StarfieldCanvas';
import SteamCanvas from './SteamCanvas';

gsap.registerPlugin(ScrollTrigger);

export default function CupDiveTransition() {
  const sectionRef = useRef<HTMLElement>(null);
  const starProgressRef = useRef(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      starProgressRef.current = 1;
      gsap.set('.dive-night-veil, .dive-horizon-glow, .dive-night-caption', {
        opacity: 1,
        y: 0,
        scale: 1,
      });
      gsap.set('.dive-cup-wrap, .dive-intro-copy, .dive-steam', { opacity: 0 });
      return;
    }

    const isMobile = window.innerWidth < 768;

    const ctx = gsap.context(() => {
      // Native CSS sticky handles pinning on the compositor thread — zero pin-switch lag scrolling up or down
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            starProgressRef.current = Math.min(
              1,
              Math.max(0, (self.progress - 0.3) / 0.55)
            );
          },
        },
      });

      // Step 1: Intro caption lifts away as the dive starts
      tl.fromTo(
        '.dive-intro-copy',
        { opacity: 1, y: 0 },
        { opacity: 0, y: -32, duration: 0.24, ease: 'power2.in' },
        0.02
      )
        // Fade steam out early so canvas stays light on reverse entry
        .fromTo(
          '.dive-steam',
          { opacity: 1 },
          { opacity: 0, duration: 0.22, ease: 'power1.out' },
          0.04
        )
        // Step 2: Moderate GPU-friendly zoom into the coffee cup (never triggers giant SVG re-rasterization)
        .fromTo(
          '.dive-cup-wrap',
          { scale: 1, rotate: 0, opacity: 1 },
          {
            scale: isMobile ? 3.8 : 4.4,
            rotate: 8,
            opacity: 0,
            duration: 0.68,
            ease: 'power2.in',
          },
          0.04
        )
        // Dark espresso-to-night core veil seamlessly fills viewport as cup zooms past
        .fromTo(
          '.dive-night-veil',
          { opacity: 0 },
          { opacity: 1, duration: 0.52, ease: 'power1.inOut' },
          0.26
        )
        // Soft moonlight horizon glow emerges gently
        .fromTo(
          '.dive-horizon-glow',
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 0.4, ease: 'power2.out' },
          0.5
        )
        // Night chapter title arrives inside the starry sky
        .fromTo(
          '.dive-night-caption',
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' },
          0.66
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="dive"
      aria-label="Scroll transition diving into the coffee cup"
      className="relative h-[180svh] w-full bg-[#160A06] text-[#F6EFE4] sm:h-[225svh]"
    >
      {/* Native sticky viewport frame — buttery smooth forward and backward */}
      <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden">
        <div
          aria-hidden="true"
          className="cinema-grain pointer-events-none absolute inset-0 opacity-65"
        />

        {/* Deep starry night layer revealed as we dive into the espresso */}
        <div
          aria-hidden="true"
          className="dive-night-veil pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_68%,#131F42_0%,#090E21_48%,#060812_100%)] opacity-0 will-change-[opacity]"
        />

        {/* Desert moonlight glow on the horizon */}
        <div
          aria-hidden="true"
          className="dive-horizon-glow pointer-events-none absolute bottom-[-10%] left-1/2 h-[32rem] w-[52rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(56,96,184,0.28)_0%,rgba(196,137,77,0.14)_45%,transparent_72%)] opacity-0 will-change-transform"
        />

        {/* Live twinkling Canvas starfield */}
        <StarfieldCanvas
          progressRef={starProgressRef}
          density={1}
          className="absolute inset-0 h-full w-full"
        />

        {/* Top whispered lead before diving */}
        <div className="dive-intro-copy pointer-events-none absolute top-[12%] left-1/2 z-20 w-full max-w-lg -translate-x-1/2 px-6 text-center will-change-transform">
          <p className="text-[11px] font-medium tracking-[0.26em] text-[#E0B583] uppercase">
            Chapter 02
          </p>
          <h2 className="mt-3 font-serif text-[clamp(2rem,4vw,3.1rem)] leading-tight font-normal text-[#F6EFE4]">
            One sip and you&apos;re in it.
          </h2>
        </div>

        {/* Aerial coffee cup centerpiece (GPU-isolated for instant reverse playback) */}
        <div
          style={{
            transform: 'translateZ(0)',
            backfaceVisibility: 'hidden',
            contain: 'layout style',
          }}
          className="dive-cup-wrap relative z-10 flex items-center justify-center will-change-transform"
        >
          {/* Soft ambient cup shadow & steam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -m-10 rounded-full bg-[radial-gradient(circle,rgba(196,137,77,0.24)_0%,transparent_68%)]"
          />

          <SteamCanvas
            intensity={0.9}
            tint="caramel"
            className="dive-steam absolute -top-24 left-1/2 z-20 h-32 w-56 -translate-x-1/2 will-change-[opacity]"
          />

          {/* Saucer + handle + ceramic rim + glossy crema + dark obsidian core */}
          <div className="relative h-[250px] w-[250px] sm:h-[330px] sm:w-[330px] lg:h-[380px] lg:w-[380px]">
            <svg
              viewBox="0 0 400 400"
              className="h-full w-full"
              aria-hidden="true"
            >
            <defs>
              <radialGradient id="saucerGrad" cx="45%" cy="40%" r="58%">
                <stop offset="0%" stopColor="#3D2116" />
                <stop offset="72%" stopColor="#23100A" />
                <stop offset="100%" stopColor="#120704" />
              </radialGradient>
              <radialGradient id="cremaRing" cx="50%" cy="50%" r="50%">
                <stop offset="68%" stopColor="#080A14" />
                <stop offset="82%" stopColor="#281209" />
                <stop offset="91%" stopColor="#9C652F" />
                <stop offset="96%" stopColor="#E0B583" />
                <stop offset="100%" stopColor="#C4894D" />
              </radialGradient>
              <radialGradient id="espressoCore" cx="48%" cy="44%" r="52%">
                <stop offset="0%" stopColor="#0A0F24" />
                <stop offset="52%" stopColor="#0D0809" />
                <stop offset="84%" stopColor="#220F07" />
                <stop offset="100%" stopColor="#5C321A" />
              </radialGradient>
            </defs>

            {/* Outer saucer */}
            <circle
              cx="200"
              cy="200"
              r="188"
              fill="url(#saucerGrad)"
              stroke="#E0B583"
              strokeOpacity="0.24"
              strokeWidth="1.5"
            />
            <circle
              cx="200"
              cy="200"
              r="172"
              fill="none"
              stroke="#E0B583"
              strokeOpacity="0.1"
              strokeWidth="1"
            />

            {/* Cup handle */}
            <path
              d="M326 178 C362 178 368 222 326 222"
              fill="none"
              stroke="#E8DCCB"
              strokeWidth="18"
              strokeLinecap="round"
            />
            <path
              d="M326 178 C358 178 363 222 326 222"
              fill="none"
              stroke="#C4894D"
              strokeOpacity="0.35"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Ceramic cup rim */}
            <circle cx="200" cy="200" r="134" fill="#F2E7D5" />
            <circle cx="200" cy="200" r="123" fill="url(#cremaRing)" />

            {/* Deep dark coffee center — camera dives straight into here */}
            <circle cx="200" cy="200" r="112" fill="url(#espressoCore)" />

            {/* Delicate caramel crema swirl arc */}
            <path
              d="M126 184 C146 132 232 118 264 166 C284 196 266 244 226 254 C194 262 154 246 144 214"
              fill="none"
              stroke="#E0B583"
              strokeOpacity="0.36"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M150 202 C164 164 218 156 238 188"
              fill="none"
              stroke="#C4894D"
              strokeOpacity="0.3"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Crescent moonlight highlight inside the espresso */}
            <path
              d="M118 164 A96 96 0 0 1 192 108"
              fill="none"
              stroke="#F6EFE4"
              strokeOpacity="0.28"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

        {/* Night sky caption arriving after dive */}
        <div className="dive-night-caption pointer-events-none absolute inset-x-0 z-20 px-6 text-center opacity-0 will-change-transform">
          <p className="text-[11px] font-medium tracking-[0.28em] text-[#E0B583] uppercase">
            The one to order
          </p>
          <p className="mt-3 font-serif text-[clamp(2.8rem,7vw,5.4rem)] leading-[0.98] font-light tracking-[-0.01em] text-[#F6EFE4]">
            Arabian Night
          </p>
          <p className="mt-3 text-xs tracking-[0.18em] text-[#9AB593] uppercase">
            Keep scrolling
          </p>
        </div>
      </div>
    </section>
  );
}
