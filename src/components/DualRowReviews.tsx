import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { BRANCHES, REVIEWS } from '../data/cafeData';

const RESUME_DELAY_MS = 1600;

function ReviewCard({
  stars,
  quote,
  name,
  source,
  initial,
}: (typeof REVIEWS)[number]) {
  return (
    <article className="flex w-[80vw] max-w-[300px] shrink-0 flex-col justify-between rounded-2xl border border-[#28130B]/12 bg-[#FBF7F1] p-5 shadow-[0_14px_38px_-26px_rgba(40,19,11,0.34)] transition-colors duration-200 hover:border-[#C4894D]/60 sm:w-[390px] sm:max-w-none sm:p-7">
      <div>
        <div
          className="text-xs tracking-[0.22em] text-[#C4894D]"
          aria-label={`${stars} out of 5 stars`}
        >
          {'★'.repeat(stars) + '☆'.repeat(5 - stars)}
        </div>
        <p className="mt-4 font-serif text-[21px] leading-[1.42] font-normal text-[#28130B]">
          &ldquo;{quote}&rdquo;
        </p>
      </div>

      <div className="mt-6 flex items-center gap-3 border-t border-[#28130B]/10 pt-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#28130B] font-serif text-base text-[#E0B583]">
          {initial}
        </div>
        <div>
          <b className="block text-sm font-semibold text-[#28130B]">{name}</b>
          <span className="text-xs text-[#476242]">{source}</span>
        </div>
      </div>
    </article>
  );
}

interface SwipeableReviewRowProps {
  reviews: (typeof REVIEWS)[number][];
  speedPxPerSec: number; // positive = drift left, negative = drift right
  userPausedRef: MutableRefObject<boolean>;
  rowKey: string;
  scrollerRef: MutableRefObject<HTMLDivElement | null>;
  groupRef: MutableRefObject<HTMLDivElement | null>;
  resumeAtRef: MutableRefObject<number>;
}

function SwipeableReviewRow({
  reviews,
  speedPxPerSec,
  userPausedRef,
  rowKey,
  scrollerRef,
  groupRef,
  resumeAtRef,
}: SwipeableReviewRowProps) {
  const [isDragging, setIsDragging] = useState(false);
  const hoverRef = useRef(false);
  const interactingRef = useRef(false);
  const inViewRef = useRef(false);
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0 });

  const groupItems = [...reviews, ...reviews];

  useEffect(() => {
    const el = scrollerRef.current;
    const group = groupRef.current;
    if (!el || !group) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let pos = speedPxPerSec < 0 ? group.offsetWidth : el.scrollLeft;
    if (speedPxPerSec < 0) el.scrollLeft = pos;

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
        pos = wrap(pos + speedPxPerSec * dt);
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
  }, [speedPxPerSec, userPausedRef, scrollerRef, groupRef, resumeAtRef]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;
    dragRef.current = { active: true, startX: e.clientX, startScroll: el.scrollLeft };
    interactingRef.current = true;
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollLeft = dragRef.current.startScroll - (e.clientX - dragRef.current.startX);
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
      className={`no-scrollbar w-full overflow-x-auto overscroll-x-contain select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      <div className="flex w-max">
        <div
          ref={groupRef}
          className="flex shrink-0 gap-4 pr-4 sm:gap-6 sm:pr-6"
        >
          {groupItems.map((review, i) => (
            <ReviewCard key={`${rowKey}-a-${i}-${review.name}`} {...review} />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="flex shrink-0 gap-4 pr-4 sm:gap-6 sm:pr-6"
        >
          {groupItems.map((review, i) => (
            <ReviewCard key={`${rowKey}-b-${i}-${review.name}`} {...review} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function DualRowReviews() {
  const [userPaused, setUserPaused] = useState(false);
  const userPausedRef = useRef(false);

  const rowAScroller = useRef<HTMLDivElement | null>(null);
  const rowAGroup = useRef<HTMLDivElement | null>(null);
  const rowAResume = useRef(0);

  const rowBScroller = useRef<HTMLDivElement | null>(null);
  const rowBGroup = useRef<HTMLDivElement | null>(null);
  const rowBResume = useRef(0);

  useEffect(() => {
    userPausedRef.current = userPaused;
  }, [userPaused]);

  const stepBothRows = (dir: -1 | 1) => {
    const pairs = [
      { el: rowAScroller.current, group: rowAGroup.current, resume: rowAResume },
      { el: rowBScroller.current, group: rowBGroup.current, resume: rowBResume },
    ];
    const now = performance.now();

    pairs.forEach(({ el, group, resume }) => {
      if (!el || !group) return;
      const half = group.offsetWidth;
      const step = Math.min(400, Math.max(280, Math.round(el.clientWidth * 0.65)));

      if (dir < 0 && el.scrollLeft < step && half > 0) {
        el.scrollLeft += half;
      } else if (dir > 0 && el.scrollLeft > half * 1.4 && half > 0) {
        el.scrollLeft -= half;
      }

      resume.current = now + RESUME_DELAY_MS;
      el.scrollBy({ left: dir * step, behavior: 'smooth' });
    });
  };

  const rowA = REVIEWS.slice(0, 3);
  const rowB = REVIEWS.slice(3, 6);

  return (
    <section
      id="reviews"
      aria-label="Customer reviews"
      className="relative overflow-hidden bg-[#F6EFE4] py-20 text-[#28130B] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-4 border-b border-[#28130B]/12 pb-10 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#476242] uppercase">
              From our regulars
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.4rem,5vw,4.1rem)] leading-[1.03] font-normal text-[#28130B]">
              Kind words, unfiltered
            </h2>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <p className="max-w-sm text-sm leading-relaxed text-[#5A3424] sm:text-base md:text-right">
              A few notes from people who&apos;ve pulled up a chair.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous reviews"
                onClick={() => stepBothRows(-1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#28130B]/20 bg-[#FBF7F1] text-[#28130B] transition-colors hover:border-[#C4894D] hover:bg-[#C4894D] hover:text-[#140905]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next reviews"
                onClick={() => stepBothRows(1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#28130B]/20 bg-[#FBF7F1] text-[#28130B] transition-colors hover:border-[#C4894D] hover:bg-[#C4894D] hover:text-[#140905]"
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
                    : 'border-[#28130B]/20 bg-[#FBF7F1] text-[#28130B] hover:border-[#C4894D]'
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

      {/* Opposite-drifting double marquee (swipe by finger, click-drag by mouse, arrows & viewport-gated) */}
      <div className="mt-12 space-y-6">
        <SwipeableReviewRow
          rowKey="row-a"
          reviews={rowA}
          speedPxPerSec={32}
          userPausedRef={userPausedRef}
          scrollerRef={rowAScroller}
          groupRef={rowAGroup}
          resumeAtRef={rowAResume}
        />
        <SwipeableReviewRow
          rowKey="row-b"
          reviews={rowB}
          speedPxPerSec={-28}
          userPausedRef={userPausedRef}
          scrollerRef={rowBScroller}
          groupRef={rowBGroup}
          resumeAtRef={rowBResume}
        />
      </div>

      {/* One-Tap Google Review Boost */}
      <div className="mx-auto mt-12 max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-[#28130B]/14 bg-[#FBF7F1] p-6 shadow-[0_14px_38px_-28px_rgba(40,19,11,0.3)] sm:p-7 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <div
              aria-hidden="true"
              className="text-xs tracking-[0.22em] text-[#C4894D]"
            >
              ★★★★★
            </div>
            <h3 className="mt-1.5 font-serif text-2xl leading-tight font-medium text-[#28130B] sm:text-[28px]">
              Loved your visit? Rate us on Google
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#5A3424] sm:text-sm">
              Takes 10 seconds — helps more Lucknow coffee lovers discover your
              neighbourhood spot.
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-2.5 sm:w-auto">
            <a
              href="https://www.google.com/maps/search/?api=1&query=Zillennial+Coffee+Cafe+Atif+Vihar+Uattardhona+Lucknow"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sheen inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#28130B] px-5 py-2.5 text-[11px] font-semibold tracking-[0.1em] text-[#F6EFE4] uppercase transition-colors hover:bg-[#C4894D] hover:text-[#140905] sm:flex-initial"
            >
              <span>Review BBD Univ.</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={BRANCHES[1].directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#28130B]/25 bg-[#F6EFE4] px-5 py-2.5 text-[11px] font-semibold tracking-[0.1em] text-[#28130B] uppercase transition-colors hover:border-[#C4894D] hover:bg-[#C4894D] hover:text-[#140905] sm:flex-initial"
            >
              <span>Review Jankipuram</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
