import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ASSETS, CONTACT } from '../data/cafeData';
import PWAInstallButton from './PWAInstallButton';

gsap.registerPlugin(ScrollTrigger);

export default function CoffeeFillFooter() {
  const footerRef = useRef<HTMLDivElement>(null);
  const liquidRef = useRef<SVGGElement>(null);
  const year = new Date().getFullYear();

  useEffect(() => {
    const footer = footerRef.current;
    const liquid = liquidRef.current;
    if (!footer || !liquid) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      gsap.set(liquid, { y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      // Fill the oversized ZILLENNIAL wordmark with glossy espresso & caramel as user reaches the bottom
      gsap.fromTo(
        liquid,
        { y: 195 },
        {
          y: 0,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: '.footer-wordmark-wrap',
            start: 'top 92%',
            end: 'bottom 88%',
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        '.connect-reveal',
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: '#connect', start: 'top 82%', once: true },
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={footerRef}>
      {/* Connect / Social / QR Codes — Editorial Split Showcase */}
      <section
        id="connect"
        aria-label="Social links and QR codes"
        className="relative overflow-hidden border-t border-[#F6EFE4]/10 bg-[#1D0D08] py-20 text-[#F6EFE4] sm:py-28 lg:py-32"
      >
        <div
          aria-hidden="true"
          className="cinema-grain pointer-events-none absolute inset-0 opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-0 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(196,137,77,0.14)_0%,transparent_70%)]"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left column: Headline + luxury interactive channel rows */}
            <div className="lg:col-span-7">
              <div className="connect-reveal">
                <p className="text-[11px] font-medium tracking-[0.24em] text-[#E0B583] uppercase">
                  Stay in the loop
                </p>
                <h2 className="mt-3 font-serif text-[clamp(2.5rem,5.2vw,4.35rem)] leading-[1.02] font-normal text-[#F6EFE4]">
                  Follow, order &amp; <em className="italic text-[#E0B583]">review</em>
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed font-light text-[#F6EFE4]/72 sm:text-base">
                  Catch fresh pours on our socials, order your favourites straight to
                  your doorstep, or scan our tabletop card to leave a quick Google review.
                </p>
              </div>

              {/* Three redesigned interactive cards with silky GPU hover sweeps */}
              <div className="connect-reveal mt-10 space-y-3.5">
                {/* Instagram */}
                <a
                  href={CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="connect-card connect-card--ig group flex items-center justify-between gap-4 rounded-2xl border border-[#F6EFE4]/14 bg-[#28120A]/78 px-5 py-4 hover:-translate-y-0.5 hover:border-[#E0B583]/58 hover:shadow-[0_18px_40px_-22px_rgba(0,0,0,0.85)] sm:px-6 sm:py-5"
                >
                  <div className="relative z-10 flex min-w-0 items-center gap-4">
                    <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E0B583]/28 bg-[#140905]/85 text-[#E0B583] transition-all duration-300 ease-out group-hover:scale-105 group-hover:-rotate-6 group-hover:border-[#E0B583]/70 group-hover:bg-[#E0B583]/16 group-hover:text-[#F6EFE4]">
                      <svg
                        viewBox="0 0 24 24"
                        width="20"
                        height="20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        aria-hidden="true"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r="1" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-semibold tracking-[0.18em] text-[#E0B583]/85 uppercase transition-colors duration-300 group-hover:text-[#E0B583]">
                        Daily pours &amp; reels
                      </span>
                      <span className="mt-0.5 block truncate font-serif text-2xl leading-tight font-medium text-[#F6EFE4] transition-transform duration-300 ease-out group-hover:translate-x-1 sm:text-[26px]">
                        Instagram @zillennial_cafe_
                      </span>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className="relative z-10 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F6EFE4]/18 text-sm text-[#E0B583] transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-0.5 group-hover:border-[#E0B583]/75 group-hover:bg-[#E0B583] group-hover:text-[#140905]"
                  >
                    ↗
                  </span>
                </a>

                {/* Facebook */}
                <a
                  href={CONTACT.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="connect-card connect-card--fb group flex items-center justify-between gap-4 rounded-2xl border border-[#F6EFE4]/14 bg-[#28120A]/78 px-5 py-4 hover:-translate-y-0.5 hover:border-[#E0B583]/58 hover:shadow-[0_18px_40px_-22px_rgba(0,0,0,0.85)] sm:px-6 sm:py-5"
                >
                  <div className="relative z-10 flex min-w-0 items-center gap-4">
                    <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E0B583]/28 bg-[#140905]/85 text-[#E0B583] transition-all duration-300 ease-out group-hover:scale-105 group-hover:rotate-6 group-hover:border-[#E0B583]/70 group-hover:bg-[#E0B583]/16 group-hover:text-[#F6EFE4]">
                      <svg
                        viewBox="0 0 24 24"
                        width="20"
                        height="20"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M22 12.06C22 6.51 17.52 2 12 2S2 6.51 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.87h2.78l-.44 2.9h-2.34V22c4.78-.79 8.44-4.94 8.44-9.94z" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-semibold tracking-[0.18em] text-[#E0B583]/85 uppercase transition-colors duration-300 group-hover:text-[#E0B583]">
                        Community &amp; updates
                      </span>
                      <span className="mt-0.5 block truncate font-serif text-2xl leading-tight font-medium text-[#F6EFE4] transition-transform duration-300 ease-out group-hover:translate-x-1 sm:text-[26px]">
                        Facebook Page
                      </span>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className="relative z-10 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F6EFE4]/18 text-sm text-[#E0B583] transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-0.5 group-hover:border-[#E0B583]/75 group-hover:bg-[#E0B583] group-hover:text-[#140905]"
                  >
                    ↗
                  </span>
                </a>

                {/* Zomato — featured caramel-gold fill sweep */}
                <a
                  href={CONTACT.zomatoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="connect-card connect-card--zomato group flex items-center justify-between gap-4 rounded-2xl border border-[#C4894D]/60 bg-[#C4894D]/14 px-5 py-4 hover:-translate-y-0.5 hover:border-[#E0B583] hover:shadow-[0_22px_48px_-22px_rgba(196,137,77,0.48)] sm:px-6 sm:py-5"
                >
                  <div className="relative z-10 flex min-w-0 items-center gap-4">
                    <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E0B583]/45 bg-[#C4894D] text-[#140905] transition-all duration-300 ease-out group-hover:scale-105 group-hover:-rotate-6 group-hover:border-[#140905]/25 group-hover:bg-[#140905] group-hover:text-[#E0B583]">
                      <svg
                        viewBox="0 0 24 24"
                        width="20"
                        height="20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        aria-hidden="true"
                      >
                        <path d="M4 12a8 8 0 1 1 16 0 8 8 0 0 1-16 0z" />
                        <path d="M9 15c1 1.2 2 1.5 3 1.5s2-.3 3-1.5M9 10h.01M15 10h.01" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-semibold tracking-[0.18em] text-[#E0B583] uppercase transition-colors duration-300 group-hover:text-[#28130B]">
                        Fresh delivery · Lucknow
                      </span>
                      <span className="mt-0.5 block truncate font-serif text-2xl leading-tight font-semibold text-[#F6EFE4] transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:text-[#140905] sm:text-[26px]">
                        Order on Zomato
                      </span>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className="relative z-10 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E0B583]/50 text-sm text-[#E0B583] transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-0.5 group-hover:border-[#140905] group-hover:bg-[#140905] group-hover:text-[#E0B583]"
                  >
                    ↗
                  </span>
                </a>

                {/* Install App / Add to Home Screen */}
                <PWAInstallButton variant="card" />
              </div>
            </div>

            {/* Right column: Gold-trimmed tabletop QR showcase card */}
            <div className="connect-reveal lg:col-span-5">
              <div className="group mx-auto max-w-[440px] rounded-[1.85rem] border border-[#E0B583]/28 bg-[#28120A] p-4 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.88)] transition-all duration-500 ease-out hover:-translate-y-1 hover:border-[#E0B583]/55 sm:p-5">
                {/* Inner double-hairline editorial mat */}
                <div className="rounded-[1.35rem] border border-[#E0B583]/18 p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#F6EFE4]/12 pb-3 text-[10px] font-semibold tracking-[0.2em] text-[#E0B583] uppercase">
                    <span>Scan at your table</span>
                    <span className="text-[#9AB593]">2 Branches · IG</span>
                  </div>

                  <div className="overflow-hidden rounded-xl bg-[#28120A]">
                    <img
                      src={ASSETS.qrSheet}
                      alt="QR codes to review Zillennial Coffee Cafe on Google and follow on Instagram"
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="mx-auto w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    />
                  </div>

                  <p className="mt-4 border-t border-[#F6EFE4]/12 pt-3 text-center text-xs leading-relaxed text-[#E0B583]/88">
                    Scan to review us on Google or follow along on Instagram
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Footer with oversized coffee-filling ZILLENNIAL wordmark */}
      <footer
        className="relative overflow-hidden border-t border-[#F6EFE4]/10 bg-[#140905] pt-16 pb-10 text-[#F6EFE4]/85"
      >
        <div
          aria-hidden="true"
          className="cinema-grain pointer-events-none absolute inset-0 opacity-60"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          {/* Original footer details */}
          <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
            <div className="md:col-span-6">
              <div className="flex items-center gap-3.5">
                <img
                  src={ASSETS.logo}
                  alt="Zillennial Coffee Cafe logo"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-full border border-[#E0B583]/30 object-cover"
                />
                <span className="font-serif text-2xl leading-tight text-[#F6EFE4]">
                  Zillennial
                  <br />
                  Coffee Cafe
                </span>
              </div>

              <div className="mt-5 space-y-1 text-xs text-[#E0B583]/90">
                <p>Date of commencement business:- 06/01/2023</p>
                <p>Founders: Sarfraz Khan &amp; Kamran Khan</p>
                <p>Legal Advisor:- Adv. Sartaj Khan</p>
              </div>

              <p className="mt-5 max-w-md text-sm leading-relaxed font-light text-[#F6EFE4]/75">
                Zillennial Coffee Cafe is where generations connect over coffee.
                Inspired by the energy of GenZ and the spirit of Millennials,
                we&apos;ve created a space for dreamers, creators, students,
                professionals, and coffee lovers to come together. Whether
                you&apos;re building ideas, sharing stories, or making memories,
                every cup at Zillennial is crafted to bring people closer.
              </p>
            </div>

            <div className="md:col-span-3">
              <h5 className="text-[11px] font-semibold tracking-[0.2em] text-[#E0B583] uppercase">
                Explore
              </h5>
              <ul className="mt-5 space-y-3 text-sm text-[#F6EFE4]/80">
                <li>
                  <a href="#menu" className="link-sweep transition-colors hover:text-[#E0B583]">
                    Full Menu
                  </a>
                </li>
                <li>
                  <a href="#gallery" className="link-sweep transition-colors hover:text-[#E0B583]">
                    Gallery
                  </a>
                </li>
                <li>
                  <a href="#reviews" className="link-sweep transition-colors hover:text-[#E0B583]">
                    Reviews
                  </a>
                </li>
                <li>
                  <a href="#visit" className="link-sweep transition-colors hover:text-[#E0B583]">
                    Reserve a Table
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h5 className="text-[11px] font-semibold tracking-[0.2em] text-[#E0B583] uppercase">
                Contact
              </h5>
              <ul className="mt-5 space-y-3 text-sm text-[#F6EFE4]/80">
                <li>
                  <a
                    href={CONTACT.phoneHref}
                    className="link-sweep transition-colors hover:text-[#E0B583]"
                  >
                    {CONTACT.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT.emailHref}
                    className="break-all transition-colors hover:text-[#E0B583]"
                  >
                    {CONTACT.email}
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-sweep transition-colors hover:text-[#E0B583]"
                  >
                    @zillennial_cafe_
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Oversized wordmark that fills with coffee on scroll */}
          <div className="footer-wordmark-wrap mt-14 border-t border-[#F6EFE4]/10 pt-10 pb-4">
            <svg
              viewBox="0 0 1200 190"
              className="block h-auto w-full select-none"
              role="img"
              aria-label="ZILLENNIAL"
            >
              <defs>
                <clipPath id="footer-brand-clip">
                  <text
                    x="600"
                    y="156"
                    textAnchor="middle"
                    fontFamily="'Cormorant Garamond', Georgia, serif"
                    fontWeight="600"
                    fontSize="168"
                    letterSpacing="14"
                  >
                    ZILLENNIAL
                  </text>
                </clipPath>
                <linearGradient id="footerCoffeeFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E0B583" />
                  <stop offset="16%" stopColor="#C4894D" />
                  <stop offset="52%" stopColor="#7A4424" />
                  <stop offset="100%" stopColor="#3B1D12" />
                </linearGradient>
              </defs>

              {/* Empty outline wordmark */}
              <text
                x="600"
                y="156"
                textAnchor="middle"
                fill="none"
                stroke="#F6EFE4"
                strokeOpacity="0.22"
                strokeWidth="1.4"
                fontFamily="'Cormorant Garamond', Georgia, serif"
                fontWeight="600"
                fontSize="168"
                letterSpacing="14"
              >
                ZILLENNIAL
              </text>

              {/* Rising liquid coffee wave clipped strictly inside the letters */}
              <g clipPath="url(#footer-brand-clip)">
                <g ref={liquidRef} style={{ transform: 'translateY(195px)' }}>
                  <path
                    d="M0,18 C140,-8 280,42 420,16 C560,-10 700,40 840,14 C980,-10 1100,34 1200,12 L1200,240 L0,240 Z"
                    fill="url(#footerCoffeeFill)"
                  />
                  <path
                    d="M0,18 C140,-8 280,42 420,16 C560,-10 700,40 840,14 C980,-10 1100,34 1200,12"
                    fill="none"
                    stroke="#F6EFE4"
                    strokeOpacity="0.5"
                    strokeWidth="2.5"
                  />
                </g>
              </g>
            </svg>
          </div>

          <div className="mt-4 flex flex-col items-start justify-between gap-3 border-t border-[#F6EFE4]/10 pt-6 pb-16 text-xs text-[#F6EFE4]/60 sm:flex-row sm:items-center sm:pr-20 sm:pb-0">
            <span>© {year} Zillennial Coffee Cafe. All rights reserved.</span>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="mailto:asifmd809064@gmail.com"
                title="Email Md Asif (asifmd809064@gmail.com)"
                aria-label="Crafted by Md Asif — send email to asifmd809064@gmail.com"
                className="btn-sheen group inline-flex items-center gap-2.5 rounded-full border border-[#E0B583]/28 bg-[#1E0E09] px-3.5 py-1.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E0B583]/70 hover:shadow-[0_10px_28px_-14px_rgba(196,137,77,0.5)]"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#C4894D] transition-colors duration-300 group-hover:bg-[#E0B583]"
                />
                <span className="text-[9px] font-semibold tracking-[0.2em] text-[#E0B583]/75 uppercase">
                  Crafted by
                </span>
                <span className="font-serif text-[16px] leading-none font-medium italic text-[#F6EFE4] transition-colors duration-300 group-hover:text-[#E0B583]">
                  Md Asif
                </span>
                <span
                  aria-hidden="true"
                  className="h-3 w-px bg-[#E0B583]/25 transition-colors duration-300 group-hover:bg-[#E0B583]/50"
                />
                <span
                  aria-hidden="true"
                  className="text-[11px] leading-none text-[#E0B583]/85 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E0B583]"
                >
                  ↗
                </span>
              </a>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1 rounded-full border border-[#E0B583]/30 px-3 py-1 text-[11px] font-medium text-[#E0B583] transition-colors hover:border-[#E0B583] hover:bg-[#E0B583] hover:text-[#140905]"
              >
                <span aria-hidden="true">↑</span>
                <span>Top</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp button */}
      <a
        id="waFloat"
        href={CONTACT.whatsappDefault}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="btn-sheen fixed right-5 bottom-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#334830] text-[#F6EFE4] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.65)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#476242] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B583] sm:right-7 sm:bottom-7"
      >
        <svg viewBox="0 0 24 24" width="25" height="25" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.87.5 3.62 1.44 5.13L2 22l5.14-1.5a9.87 9.87 0 0 0 4.9 1.29h.01c5.46 0 9.9-4.45 9.9-9.91C21.96 6.45 17.5 2 12.04 2zm0 17.9a8 8 0 0 1-4.08-1.12l-.29-.17-3.05.89.9-2.98-.19-.31a7.9 7.9 0 0 1-1.22-4.3c0-4.38 3.57-7.95 7.95-7.95 4.38 0 7.95 3.57 7.95 7.95 0 4.38-3.57 7.99-7.97 7.99zm4.36-5.96c-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.01-.37-1.92-1.18-.71-.63-1.19-1.41-1.33-1.65-.14-.24-.01-.37.11-.49.12-.12.28-.31.42-.47.14-.16.18-.27.28-.45.1-.18.05-.34-.02-.47-.07-.12-.6-1.44-.82-1.98-.22-.53-.44-.46-.6-.47-.16-.01-.34-.01-.52-.01-.18 0-.47.07-.72.33-.24.26-.94.92-.94 2.24s.97 2.6 1.1 2.78c.14.18 1.9 2.9 4.62 3.95 2.71 1.05 2.71.7 3.2.66.49-.05 1.58-.65 1.8-1.27.22-.62.22-1.15.16-1.27-.06-.11-.24-.18-.48-.3z" />
        </svg>
      </a>
    </div>
  );
}
