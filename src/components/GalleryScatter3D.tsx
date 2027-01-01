import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GALLERY_PHOTOS } from '../data/cafeData';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

gsap.registerPlugin(ScrollTrigger);

// Deterministic 3D scatter offsets for desktop before settling into collage
const SCATTER_OFFSETS = [
  { x: -120, y: -60, r: -14, z: 80, s: 0.88 },
  { x: 40, y: -110, r: 9, z: -40, s: 0.82 },
  { x: 140, y: -50, r: 12, z: 60, s: 0.9 },
  { x: -150, y: 20, r: 11, z: -60, s: 0.84 },
  { x: -20, y: -30, r: -7, z: 110, s: 0.92 },
  { x: 160, y: 40, r: -12, z: -30, s: 0.86 },
  { x: -100, y: 95, r: -8, z: 40, s: 0.85 },
  { x: 30, y: 120, r: 10, z: -50, s: 0.88 },
  { x: 130, y: 85, r: 6, z: 90, s: 0.82 },
  { x: -135, y: 65, r: 13, z: -40, s: 0.86 },
  { x: 10, y: 75, r: -9, z: 60, s: 0.84 },
  { x: 110, y: 110, r: -11, z: -20, s: 0.9 },
];

export default function GalleryScatter3D() {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const grid = gridRef.current;
    if (!section || !grid) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop: scatter in 3D space and settle gracefully into the collage on ONE shared ScrollTrigger timeline
      mm.add('(min-width: 1024px)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('.scatter-card');
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: grid,
            start: 'top 92%',
            end: 'center 52%',
            scrub: true,
          },
        });
        cards.forEach((card, i) => {
          const offset = SCATTER_OFFSETS[i % SCATTER_OFFSETS.length];
          tl.fromTo(
            card,
            {
              x: offset.x,
              y: offset.y,
              rotationZ: offset.r,
              scale: offset.s,
              opacity: 0.6,
            },
            {
              x: 0,
              y: 0,
              rotationZ: 0,
              scale: 1,
              opacity: 1,
              ease: 'power2.out',
            },
            0
          );
        });
      });

      // Mobile / Tablet: lighter smooth reveal
      mm.add('(max-width: 1023px)', () => {
        gsap.fromTo(
          '.scatter-card',
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.05,
            ease: 'power3.out',
            scrollTrigger: { trigger: grid, start: 'top 85%', once: true },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useBodyScrollLock(lightboxIdx !== null);

  // Keyboard lightbox navigation
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? 0 : (i + 1) % GALLERY_PHOTOS.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? 0 : (i - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIdx]);

  const activePhoto = lightboxIdx !== null ? GALLERY_PHOTOS[lightboxIdx] : null;

  return (
    <section
      ref={sectionRef}
      id="gallery"
      aria-label="Cafe photo gallery"
      className="relative overflow-hidden bg-[#160A06] py-20 text-[#F6EFE4] sm:py-28 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="cinema-grain pointer-events-none absolute inset-0 opacity-60"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 border-b border-[#F6EFE4]/12 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#E0B583] uppercase">
              Inside Zillennial
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.4rem,5vw,4.1rem)] leading-[1.03] font-normal text-[#F6EFE4]">
              A space built for slow mornings
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed font-light text-[#F6EFE4]/74 sm:text-base">
            Hanging greens, warm wood, a wall of little frames — here&apos;s a
            peek before you visit.
          </p>
        </div>

        {/* 3D scatter-to-collage grid containing all 12 remaining photos */}
        <div
          ref={gridRef}
          id="galleryGrid"
          style={{ perspective: 1400 }}
          className="mt-14 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4"
        >
          {GALLERY_PHOTOS.map((photo, idx) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              aria-label={`Open photo: ${photo.alt}`}
              className="scatter-card group relative block w-full overflow-hidden rounded-2xl border border-[#F6EFE4]/14 bg-[#28130B] text-left shadow-[0_18px_40px_-22px_rgba(0,0,0,0.75)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4894D]"
            >
              <div className="aspect-[4/5] w-full overflow-hidden">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#140905]/85 via-[#140905]/25 to-transparent px-4 pt-10 pb-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              >
                <span className="font-serif text-base text-[#F6EFE4] sm:text-lg">
                  {photo.caption}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Click-to-enlarge Lightbox */}
      {activePhoto && lightboxIdx !== null && (
        <div
          id="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption}
          data-lenis-prevent
          onClick={() => setLightboxIdx(null)}
          onWheel={(e) => e.stopPropagation()}
          className="fixed inset-0 z-[110] flex touch-none items-center justify-center overscroll-contain bg-[#0C0705]/94 p-4 backdrop-blur-md sm:p-8"
        >
          <button
            type="button"
            id="lightboxClose"
            aria-label="Close photo viewer"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 right-5 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F6EFE4]/25 bg-[#28130B]/80 text-[#F6EFE4] transition-colors hover:border-[#E0B583] hover:text-[#E0B583]"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx(
                (lightboxIdx - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
              );
            }}
            className="absolute left-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F6EFE4]/25 bg-[#28130B]/80 text-[#F6EFE4] transition-colors hover:border-[#E0B583] hover:text-[#E0B583] sm:left-6"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <figure
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] max-w-4xl flex-col items-center gap-4"
          >
            <img
              id="lightboxImg"
              src={activePhoto.src}
              alt={activePhoto.alt}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-auto rounded-2xl border border-[#F6EFE4]/15 object-contain shadow-2xl"
            />
            <figcaption className="text-center">
              <p className="font-serif text-xl text-[#F6EFE4]">
                {activePhoto.caption}
              </p>
              <p className="mt-1 text-xs text-[#E0B583]/80 tabular-nums">
                {lightboxIdx + 1} / {GALLERY_PHOTOS.length}
              </p>
            </figcaption>
          </figure>

          <button
            type="button"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx + 1) % GALLERY_PHOTOS.length);
            }}
            className="absolute right-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F6EFE4]/25 bg-[#28130B]/80 text-[#F6EFE4] transition-colors hover:border-[#E0B583] hover:text-[#E0B583] sm:right-6"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
}
