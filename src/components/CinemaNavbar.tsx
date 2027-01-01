import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ASSETS } from '../data/cafeData';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import MagneticButton from './MagneticButton';
import PWAInstallButton from './PWAInstallButton';

const NAV_LINKS = [
  { href: '#bestsellers', label: 'Best Sellers' },
  { href: '#menu', label: 'Menu' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#visit', label: 'Reserve' },
  { href: '#find-us', label: 'Find Us' },
];

export default function CinemaNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useBodyScrollLock(mobileOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-out ${
          scrolled
            ? 'border-b border-[#F6EFE4]/10 bg-[#140905]/95 py-2.5'
            : 'border-b border-transparent bg-transparent py-5'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-6 sm:px-8 lg:px-12">
          {/* Zone 1: Single clean brand wordmark + logo */}
          <a
            href="#hero"
            className="flex min-w-0 shrink-0 items-center gap-2.5 whitespace-nowrap text-[#F6EFE4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C4894D] sm:gap-3"
          >
            <img
              src={ASSETS.logo}
              alt="Zillennial Coffee Cafe logo"
              referrerPolicy="no-referrer"
              className={`shrink-0 rounded-full border border-[#E0B583]/30 object-cover transition-all duration-300 ${
                scrolled ? 'h-8 w-8' : 'h-9 w-9 sm:h-10 sm:w-10'
              }`}
            />
            <span className="font-serif text-base font-medium tracking-[0.14em] text-[#F6EFE4] sm:text-xl sm:tracking-[0.18em]">
              ZILLENNIAL
            </span>
          </a>

          {/* Zone 2: Section navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-[11px] font-medium tracking-[0.14em] text-[#F6EFE4]/82 uppercase lg:flex xl:gap-8"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="link-sweep shrink-0 whitespace-nowrap transition-colors hover:text-[#E0B583]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Install App pill + single magnetic primary CTA (desktop/tablet) + mobile menu trigger */}
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="hidden xl:block">
              <PWAInstallButton variant="navbar" />
            </div>

            <div className="hidden sm:block">
              <MagneticButton
                href="#visit"
                cursorLabel="Book"
                className="rounded-full border border-[#E0B583]/45 bg-[#1B0C07]/60 px-5 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-[#F6EFE4] uppercase transition-colors hover:border-[#E0B583] hover:bg-[#C4894D] hover:text-[#140905]"
              >
                Reserve a Table
              </MagneticButton>
            </div>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F6EFE4]/20 text-[#F6EFE4] transition-colors hover:border-[#E0B583] lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-over drawer */}
      <div
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-[60] touch-none bg-[#0C0A0D]/75 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <aside
        aria-label="Mobile menu"
        data-lenis-prevent
        onWheel={(e) => e.stopPropagation()}
        className={`fixed top-0 right-0 z-[70] flex h-dvh w-[78vw] max-w-xs flex-col justify-between gap-6 overflow-y-auto overscroll-contain touch-pan-y border-l border-[#F6EFE4]/12 bg-[#160A06] p-6 text-[#F6EFE4] transition-transform duration-300 lg:hidden ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-[#F6EFE4]/12 pb-5">
            <span className="font-serif text-lg tracking-[0.18em]">ZILLENNIAL</span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F6EFE4]/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <nav className="mt-8 flex flex-col gap-1">
            {NAV_LINKS.map((link, i) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-baseline justify-between border-b border-[#F6EFE4]/10 py-3.5 font-serif text-2xl font-normal text-[#F6EFE4] hover:text-[#E0B583]"
              >
                <span>{link.label}</span>
                <span className="text-xs font-sans tracking-[0.14em] text-[#C4894D]">
                  0{i + 1}
                </span>
              </a>
            ))}
          </nav>
        </div>

        <div className="space-y-2.5">
          <PWAInstallButton variant="drawer" onAction={() => setMobileOpen(false)} />
          <a
            href="#visit"
            onClick={() => setMobileOpen(false)}
            className="btn-sheen flex w-full items-center justify-center rounded-full bg-[#C4894D] px-5 py-3 text-xs font-semibold tracking-[0.12em] text-[#140905] uppercase"
          >
            Reserve a Table
          </a>
        </div>
      </aside>
    </>
  );
}
