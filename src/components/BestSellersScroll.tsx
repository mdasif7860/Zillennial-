import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { BEST_SELLERS } from '../data/cafeData';

// Pair each best seller with a real photo from the project assets
const BEST_SELLER_MEDIA = [
  {
    src: '/src/assets/site/IMG_6516.webp',
    alt: 'Arabian Night signature Americano glowing deep blue beneath golden crema',
  },
  {
    src: '/src/assets/site/unnamed__11_.webp',
    alt: 'Chocolate-swirled cold coffee frappe topped with whipped cream and sprinkles',
  },
  {
    src: '/src/assets/site/unnamed.webp',
    alt: 'Inside Zillennial Coffee Cafe with hanging greens leading to the glowing bar counter',
  },
  {
    src: '/src/assets/site/unnamed__4_.webp',
    alt: 'Tall cold coffee frappe drizzled with chocolate syrup in front of the Zillennial counter',
  },
  {
    src: '/src/assets/site/IMG_1489.JPG.jpeg',
    alt: 'Warm seating corner with white oval tables and guitar wall inside Zillennial',
  },
  {
    src: '/src/assets/site/unamed_54_.jpg.jpeg',
    alt: 'Veggie burger and seasoned fries served on Zillennial parchment paper',
  },
  {
    src: '/src/assets/site/unnamed__14_.webp',
    alt: 'Two layered iced froth coffees alongside a dark chocolate croissant',
  },
];

const AUTO_SCROLL_SPEED_PX = 38; // Smooth gentle glide (px/sec)
const RESUME_DELAY_MS = 1600; // Reading pause after drag/swipe/arrow step

function BestSellerCard({
  item,
  media,
  duplicate = false,
}: {
  item: (typeof BEST_SELLERS)[number];
  media: (typeof BEST_SELLER_MEDIA)[number];
  duplicate?: boolean;
}) {
  return (
    <article className="group relative flex w-[78vw] max-w-[330px] shrink-0 flex-col justify-between overflow-hidden rounded-[1.8rem] border border-[#F6EFE4]/12 bg-[#28130B] p-5 shadow-[0_28px_70px_-28px_rgba(0,0,0,0.8)] transition-colors duration-300 hover:border-[#C4894D]/45 sm:w-[360px] sm:max-w-none sm:p-6 lg:w-[390px]">
      {/* Huge background numeral */}
      <div className="flex items-start justify-between gap-4">
        <span className="font-serif text-[4.8rem] leading-[0.8] font-light tracking-[-0.04em] text-[#C4894D]/45 tabular-nums transition-colors duration-300 group-hover:text-[#E0B583]/75 sm:text-[5.2rem]">
          {item.rank}
        </span>
        <span className="pt-2 text-[11px] font-medium tracking-[0.16em] text-[#9AB593] uppercase">
          {item.badge}
        </span>
      </div>

      {/* Photo window */}
      <div className="my-5 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#F6EFE4]/10 bg-[#140905]">
        <img
          src={media.src}
          alt={media.alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          referrerPolicy="no-referrer"
          className="h-full w-full select-none object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>

      {/* Verbatim card copy */}
      <div>
        <h3 className="font-serif text-[28px] leading-tight font-medium text-[#F6EFE4] sm:text-[30px]">
          {item.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed font-light text-[#F6EFE4]/78">
          {item.description}
        </p>
        <a
          href="#menu"
          tabIndex={duplicate ? -1 : undefined}
          draggable={false}
          className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#E0B583] uppercase transition-colors hover:text-[#F6EFE4]"
        >
          <span>See on menu</span>
          <span
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-1"
          >
            →
          </span>
        </a>
      </div>
    </article>
  );
}

export default function BestSellersScroll() {
  const [userPaused, setUserPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);

  // Refs avoid re-rendering during scroll/hover/touch/drag
  const userPausedRef = useRef(false);
  const hoverRef = useRef(false);
  const interactingRef = useRef(false);
  const inViewRef = useRef(false);
  const resumeAtRef = useRef(0);
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0, moved: false });

  useEffect(() => {
    userPausedRef.current = userPaused;
  }, [userPaused]);

  // Lightweight viewport-gated auto-scroll loop that yields instantly to swipe, drag, wheel & arrows
  useEffect(() => {
    const el = scrollerRef.current;
    const group = groupRef.current;
    if (!el || !group) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let pos = el.scrollLeft;
    let rafId: number | null = null;
    let lastTime = 0;

    const wrap = (value: number) => {
      const half = group.offsetWidth;
      if (half <= 0) return value;
      if (value >= half) return value - half;
      if (value < 0) return value + half;
      return value;
    };

    const tick = (now: number) => {
      if (!inViewRef.current) {
        rafId = null;
        return;
      }

      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
      lastTime = now;

      const blocked =
        userPausedRef.current ||
        hoverRef.current ||
        interactingRef.current ||
        now < resumeAtRef.current;

      if (!blocked && dt > 0) {
        pos = wrap(pos + AUTO_SCROLL_SPEED_PX * dt);
        el.scrollLeft = pos;
      } else {
        const current = el.scrollLeft;
        const wrapped = wrap(current);
        if (wrapped !== current) {
          el.scrollLeft = wrapped;
        }
        pos = wrapped;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const ensureRunning = () => {
      if (rafId === null && inViewRef.current) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries.some((e) => e.isIntersecting);
        if (inViewRef.current) ensureRunning();
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const stepCards = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    const group = groupRef.current;
    if (!el || !group) return;
    const half = group.offsetWidth;
    const step = Math.min(400, Math.max(280, Math.round(el.clientWidth * 0.72)));

    // Keep seamless loop when clicking past either edge
    if (dir < 0 && el.scrollLeft < step && half > 0) {
      el.scrollLeft += half;
    } else if (dir > 0 && el.scrollLeft > half * 1.4 && half > 0) {
      el.scrollLeft -= half;
    }

    resumeAtRef.current = performance.now() + RESUME_DELAY_MS;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScroll: el.scrollLeft,
      moved: false,
    };
    interactingRef.current = true;
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const el = scrollerRef.current;
    if (!el) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 5) dragRef.current.moved = true;
    el.scrollLeft = dragRef.current.startScroll - dx;
  };

  const endMouseDrag = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    interactingRef.current = false;
    resumeAtRef.current = performance.now() + RESUME_DELAY_MS;
    setIsDragging(false);
  };

  const handleTouchEnd = () => {
    interactingRef.current = false;
    resumeAtRef.current = performance.now() + RESUME_DELAY_MS;
  };

  return (
    <section
      id="bestsellers"
      aria-label="Best sellers"
      className="relative overflow-hidden bg-[#1D0F0A] py-20 text-[#F6EFE4] sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="cinema-grain pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/4 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(196,137,77,0.16)_0%,transparent_70%)]"
      />

      {/* Section header */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-4 border-b border-[#F6EFE4]/12 pb-7 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#E0B583] uppercase">
              What everyone orders
            </p>
            <h2 className="mt-2 font-serif text-[clamp(2.3rem,4.6vw,3.9rem)] leading-[1.03] font-normal text-[#F6EFE4]">
              The table&apos;s usual suspects
            </h2>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <p className="max-w-sm text-sm leading-relaxed font-light text-[#F6EFE4]/74 md:text-right">
              Seven dishes and drinks our regulars can&apos;t stop ordering — start
              here if it&apos;s your first visit.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous best sellers"
                onClick={() => stepCards(-1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E0B583]/35 bg-[#28130B] text-[#E0B583] transition-colors hover:border-[#E0B583] hover:bg-[#C4894D] hover:text-[#140905]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next best sellers"
                onClick={() => stepCards(1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E0B583]/35 bg-[#28130B] text-[#E0B583] transition-colors hover:border-[#E0B583] hover:bg-[#C4894D] hover:text-[#140905]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-pressed={userPaused}
                onClick={() => setUserPaused((v) => !v)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3.5 text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors ${
                  userPaused
                    ? 'border-[#C4894D] bg-[#C4894D] text-[#140905]'
                    : 'border-[#E0B583]/35 bg-[#28130B] text-[#E0B583] hover:border-[#E0B583]'
                }`}
              >
                {userPaused ? (
                  <>
                    <Play className="h-3 w-3 fill-current" />
                    <span>Play</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3 fill-current" />
                    <span>Pause to read</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Native horizontal scroll strip (swipe by finger, click-drag by mouse, arrows, trackpad wheel & smooth auto-glide) */}
      <div
        ref={scrollerRef}
        onMouseEnter={() => {
          hoverRef.current = true;
        }}
        onMouseLeave={() => {
          hoverRef.current = false;
          endMouseDrag();
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={endMouseDrag}
        onClickCapture={(e) => {
          if (dragRef.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            dragRef.current.moved = false;
          }
        }}
        onWheel={(e) => {
          if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
            resumeAtRef.current = performance.now() + RESUME_DELAY_MS;
          }
        }}
        onFocusCapture={() => {
          hoverRef.current = true;
        }}
        onBlurCapture={() => {
          hoverRef.current = false;
        }}
        onTouchStart={() => {
          interactingRef.current = true;
        }}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className={`no-scrollbar relative z-10 mt-10 w-full overflow-x-auto overscroll-x-contain select-none sm:mt-12 ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div className="flex w-max">
          {/* Group 1 (measured for seamless wrap) */}
          <div
            ref={groupRef}
            className="flex shrink-0 gap-5 pr-5 sm:gap-7 sm:pr-7"
          >
            {BEST_SELLERS.map((item, idx) => (
              <BestSellerCard
                key={`bs-a-${item.rank}`}
                item={item}
                media={BEST_SELLER_MEDIA[idx] ?? BEST_SELLER_MEDIA[0]}
              />
            ))}
          </div>

          {/* Group 2 (exact duplicate for seamless loop) */}
          <div
            aria-hidden="true"
            className="flex shrink-0 gap-5 pr-5 sm:gap-7 sm:pr-7"
          >
            {BEST_SELLERS.map((item, idx) => (
              <BestSellerCard
                key={`bs-b-${item.rank}`}
                item={item}
                media={BEST_SELLER_MEDIA[idx] ?? BEST_SELLER_MEDIA[0]}
                duplicate
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
