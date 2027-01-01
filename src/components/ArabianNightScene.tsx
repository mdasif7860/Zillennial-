import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ASSETS } from '../data/cafeData';
import StarfieldCanvas from './StarfieldCanvas';
import SteamCanvas from './SteamCanvas';

gsap.registerPlugin(ScrollTrigger);

const STORY_LINES = [
  {
    text: 'Every masterpiece has a story, and so does this glass.',
    style: 'font-serif text-[clamp(1.6rem,3vw,2.35rem)] leading-[1.32] font-normal text-[#F6EFE4]',
  },
  {
    text: 'We named it “Arabian Night” because it captures the magic of nights under starlit desert skies —',
    style: 'font-serif text-[clamp(1.5rem,2.7vw,2.15rem)] leading-[1.38] font-light italic text-[#E0B583]',
  },
  {
    text: 'bold espresso beneath, golden crema like moonlight on top.',
    style: 'font-serif text-[clamp(1.55rem,2.8vw,2.2rem)] leading-[1.36] font-normal text-[#F6EFE4]',
  },
  {
    text: "It's not just a coffee, it's a tale of strength, mystery and midnight magic —",
    style: 'font-sans text-base sm:text-lg leading-relaxed font-light text-[#F6EFE4]/86',
  },
  {
    text: "one sip and you're in it.",
    style: 'font-serif text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.25] italic text-[#E0B583]',
  },
];

export default function ArabianNightScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const starProgressRef = useRef(0.18);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      starProgressRef.current = 1;
      gsap.set('.an-line, .an-price-reveal, .an-title-reveal', {
        opacity: 1,
        y: 0,
      });
      return;
    }

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop: full pinned cinematic night reveal
      mm.add('(min-width: 1024px)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=190%',
            scrub: true,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              starProgressRef.current = Math.min(1, 0.16 + self.progress * 0.84);
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${self.progress})`;
              }
            },
          },
        });

        tl.fromTo(
          '.an-title-reveal',
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.18, ease: 'power3.out' },
          0
        )
          .fromTo(
            '.an-glass-frame',
            { y: 26, scale: 0.96 },
            { y: -14, scale: 1.03, duration: 1, ease: 'none' },
            0
          )
          .fromTo(
            '.an-dune-layer',
            { y: 22 },
            { y: -10, duration: 1, ease: 'none' },
            0
          );

        STORY_LINES.forEach((_, idx) => {
          const startAt = 0.14 + idx * 0.14;
          tl.fromTo(
            `.an-line-${idx}`,
            { opacity: 0.14, y: 24 },
            { opacity: 1, y: 0, duration: 0.18, ease: 'power2.out' },
            startAt
          );
        });

        tl.fromTo(
          '.an-price-reveal',
          { opacity: 0, y: 22, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.2, ease: 'power3.out' },
          0.82
        );
      });

      // Mobile / Tablet: natural scrolling with crisp fade-up reveals (zero clipping on short phones)
      mm.add('(max-width: 1023px)', () => {
        starProgressRef.current = 0.9;
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = 'scaleX(1)';
        }
        gsap.fromTo(
          '.an-title-reveal, .an-line, .an-price-reveal',
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: { trigger: section, start: 'top 78%', once: true },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="arabian-night"
      aria-label="Arabian Night signature story"
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden bg-[linear-gradient(180deg,#060812_0%,#0B1329_44%,#17111A_78%,#24120B_100%)] text-[#F6EFE4]"
    >
      {/* Subtle moonlight atmospheric glow behind IMG_6516 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-[24%] h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(36,92,196,0.28)_0%,rgba(196,137,77,0.12)_48%,transparent_72%)]"
      />

      {/* Gradually appearing twinkling starfield */}
      <StarfieldCanvas
        progressRef={starProgressRef}
        density={1.15}
        showHorizon
        className="absolute inset-0 h-full w-full"
      />

      {/* Silhouetted desert dune horizon */}
      <div
        aria-hidden="true"
        className="an-dune-layer pointer-events-none absolute inset-x-0 bottom-0 z-[2] will-change-transform"
      >
        <svg
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          className="block h-24 w-full sm:h-36 lg:h-44"
        >
          <path
            d="M0,128 C260,72 520,174 820,118 C1080,68 1280,148 1440,104 L1440,200 L0,200 Z"
            fill="#140C09"
            fillOpacity="0.65"
          />
          <path
            d="M0,152 C220,120 480,188 760,144 C1020,104 1240,164 1440,136 L1440,200 L0,200 Z"
            fill="#140905"
          />
        </svg>
      </div>

      {/* Pinned cinematic composition */}
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 pt-20 pb-14 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14">
          {/* Left: Arched portal displaying IMG_6516.PNG */}
          <div className="flex justify-center lg:col-span-5">
            <div className="an-glass-frame relative w-full max-w-[230px] will-change-transform sm:max-w-[310px] lg:max-w-[400px]">
              {/* Whisper-thin rising steam above the glass */}
              <SteamCanvas
                intensity={0.75}
                tint="cream"
                className="absolute -top-20 left-1/2 z-20 h-32 w-48 -translate-x-1/2"
              />

              <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[1.75rem] border border-[#E0B583]/32 bg-[#070914] p-2 shadow-[0_36px_90px_-24px_rgba(0,0,0,0.92),0_0_70px_-24px_rgba(44,104,218,0.45)] sm:p-2.5">
                <div className="overflow-hidden rounded-t-[999px] rounded-b-[1.35rem]">
                  <img
                    src={ASSETS.arabianNight}
                    alt="Arabian Night signature Americano glowing deep blue beneath golden crema in a stemmed wine glass before a starry arched doorway"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="aspect-[2/3] w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Story reveals line by line */}
          <div className="lg:col-span-7">
            <div className="an-title-reveal border-b border-[#F6EFE4]/15 pb-5">
              <p className="text-[11px] font-medium tracking-[0.26em] text-[#E0B583] uppercase">
                The one to order
              </p>
              <h2 className="mt-2 font-serif text-[clamp(2.2rem,4.6vw,3.9rem)] leading-[1.03] font-normal text-[#F6EFE4]">
                Arabian Night, our signature Americano
              </h2>
            </div>

            <div className="mt-6 space-y-4 sm:mt-8 sm:space-y-5">
              {STORY_LINES.map((line, idx) => (
                <p
                  key={idx}
                  className={`an-line an-line-${idx} will-change-transform ${line.style}`}
                >
                  {line.text}
                </p>
              ))}
            </div>

            <div className="an-price-reveal mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-[#E0B583]/22 pt-6">
              <div>
                <span className="block text-[11px] font-medium tracking-[0.2em] text-[#9AB593] uppercase">
                  Signature Americano
                </span>
                <span className="mt-1 block font-serif text-5xl font-medium text-[#E0B583] tabular-nums sm:text-6xl">
                  ₹199
                </span>
              </div>

              <p className="max-w-xs text-xs leading-relaxed text-[#F6EFE4]/65">
                Hand-crafted fresh at both Zillennial Coffee Cafe branches in
                Lucknow — open daily, 10 AM to 10 PM.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Hairline scroll progress track */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-[#F6EFE4]/10"
      >
        <div
          ref={progressBarRef}
          className="h-full origin-left bg-gradient-to-r from-[#C4894D] via-[#E0B583] to-[#7C9D75]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </section>
  );
}
