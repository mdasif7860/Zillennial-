import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, Clock, Copy, MapPin, Phone } from 'lucide-react';
import { BRANCHES, CONTACT } from '../data/cafeData';
import { useCafeStatus } from '../hooks/useCafeStatus';

gsap.registerPlugin(ScrollTrigger);

export default function FindUsSection() {
  const cafeStatus = useCafeStatus();
  const [selectedBranchId, setSelectedBranchId] = useState(BRANCHES[0].id);
  const [mapVisible, setMapVisible] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const mapWrapRef = useRef<HTMLDivElement>(null);

  // Only mount heavy Google Maps iframe once user scrolls near Find Us
  useEffect(() => {
    const target = mapWrapRef.current;
    if (!target || mapVisible) return;
    if (!('IntersectionObserver' in window)) {
      setMapVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMapVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px 0px' }
    );
    io.observe(target);
    return () => io.disconnect();
  }, [mapVisible]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopiedKey(key);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1600);
  };

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const activeBranch =
    BRANCHES.find((b) => b.id === selectedBranchId) ?? BRANCHES[0];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.find-reveal',
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 80%', once: true },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="find-us"
      className="border-t border-[#28130B]/10 bg-[#EBE0CF]/60 py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="find-reveal flex flex-col justify-between gap-6 border-b border-[#28130B]/12 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.18em] text-[#476242] uppercase">
              Two doors, one vibe
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.4rem,5vw,4rem)] leading-[1.04] font-normal text-[#28130B]">
              Find us in Lucknow
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#5A3424] sm:text-base">
            Both branches keep the same hours, menu and warmth — pick whichever
            is closer.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Map embed */}
          <div className="find-reveal flex flex-col gap-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              {BRANCHES.map((branch, idx) => (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => {
                    setSelectedBranchId(branch.id);
                    setMapVisible(true);
                  }}
                  className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                    selectedBranchId === branch.id
                      ? 'bg-[#28130B] text-[#F6EFE4]'
                      : 'border border-[#28130B]/18 bg-[#FBF7F1] text-[#5A3424] hover:border-[#28130B]/40 hover:text-[#28130B]'
                  }`}
                >
                  {idx === 0 ? 'BBD University' : 'Jankipuram Extension'}
                </button>
              ))}
            </div>

            <div
              ref={mapWrapRef}
              style={{ contain: 'layout paint' }}
              className="min-h-[280px] flex-1 overflow-hidden rounded-3xl border border-[#28130B]/12 bg-[#FBF7F1] shadow-[0_18px_50px_-30px_rgba(40,19,11,0.35)] sm:min-h-[360px] lg:min-h-[440px]"
            >
              {mapVisible ? (
                <iframe
                  key={activeBranch.embedUrl}
                  src={activeBranch.embedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={activeBranch.mapTitle}
                  className="h-full min-h-[280px] w-full border-0 sm:min-h-[360px] lg:min-h-[440px]"
                />
              ) : (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-4 bg-[#28130B] p-6 text-center text-[#F6EFE4] sm:min-h-[360px] lg:min-h-[440px]">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#C4894D]/20 text-[#E0B583]">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-serif text-2xl font-medium">
                      {activeBranch.label}
                    </p>
                    <p className="mt-1 max-w-sm text-xs text-[#F6EFE4]/75">
                      {activeBranch.address}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setMapVisible(true)}
                      className="rounded-full bg-[#C4894D] px-5 py-2.5 text-xs font-semibold tracking-[0.06em] text-[#140905] uppercase transition-colors hover:bg-[#E0B583]"
                    >
                      Load interactive map
                    </button>
                    <a
                      href={activeBranch.directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-[#E0B583]/40 px-4 py-2.5 text-xs font-medium text-[#E0B583] transition-colors hover:border-[#E0B583]"
                    >
                      Open in Maps →
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Info cards */}
          <div className="find-reveal flex flex-col justify-between gap-4 lg:col-span-5">
            {BRANCHES.map((branch) => (
              <div
                key={branch.id}
                className={`rounded-2xl border p-6 transition-colors ${
                  selectedBranchId === branch.id
                    ? 'border-[#C4894D]/55 bg-[#FBF7F1] shadow-[0_12px_30px_-20px_rgba(40,19,11,0.28)]'
                    : 'border-[#28130B]/10 bg-[#FBF7F1]/80'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#28130B] text-[#E0B583]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-serif text-2xl font-medium text-[#28130B]">
                      {branch.label}
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-[#5A3424]">
                      {branch.address}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <a
                        href={branch.directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.06em] text-[#476242] uppercase transition-colors hover:text-[#28130B]"
                      >
                        <span>Get directions</span>
                        <span aria-hidden="true">→</span>
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(`addr-${branch.id}`, `${branch.label}, ${branch.address}`)
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-[#28130B]/16 bg-[#F6EFE4]/75 px-2.5 py-1 text-[11px] font-medium text-[#5A3424] transition-colors hover:border-[#C4894D] hover:text-[#28130B]"
                      >
                        {copiedKey === `addr-${branch.id}` ? (
                          <>
                            <Check className="h-3 w-3 text-[#334830]" />
                            <span className="text-[#334830]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div className="rounded-2xl border border-[#28130B]/10 bg-[#FBF7F1] p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#28130B] text-[#E0B583]">
                  <Clock className="h-4 w-4" />
                </div>
                <div className="w-full">
                  <h4 className="font-serif text-2xl font-medium text-[#28130B]">
                    Opening hours
                  </h4>
                  <table className="mt-2 w-full text-sm text-[#5A3424]">
                    <tbody>
                      <tr className="flex justify-between gap-4">
                        <td>Monday – Sunday</td>
                        <td className="font-semibold text-[#28130B] tabular-nums">
                          10:00 AM – 10:00 PM
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <p
                    className={`mt-2.5 inline-flex items-center gap-2 text-xs font-semibold ${
                      cafeStatus.isOpen ? 'text-[#334830]' : 'text-[#9E4234]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full ${
                        cafeStatus.isOpen ? 'bg-[#476242]' : 'bg-[#B84A39]'
                      }`}
                    />
                    {cafeStatus.label}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#28130B]/10 bg-[#FBF7F1] p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#28130B] text-[#E0B583]">
                  <Phone className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-serif text-2xl font-medium text-[#28130B]">
                    Talk to us
                  </h4>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm text-[#5A3424]">
                    <a
                      href={CONTACT.phoneHref}
                      className="font-medium text-[#28130B] underline decoration-[#C4894D] underline-offset-4 hover:text-[#9C652F]"
                    >
                      {CONTACT.phoneDisplay}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy('phone', CONTACT.phoneDisplay)}
                      aria-label="Copy phone number"
                      className="inline-flex items-center gap-1 rounded-full border border-[#28130B]/16 bg-[#F6EFE4]/75 px-2 py-0.5 text-[10px] font-medium text-[#5A3424] transition-colors hover:border-[#C4894D] hover:text-[#28130B]"
                    >
                      {copiedKey === 'phone' ? (
                        <>
                          <Check className="h-3 w-3 text-[#334830]" />
                          <span className="text-[#334830]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <span aria-hidden="true">·</span>
                    <a
                      href={CONTACT.emailHref}
                      className="break-all font-medium text-[#28130B] underline decoration-[#C4894D] underline-offset-4 hover:text-[#9C652F]"
                    >
                      {CONTACT.email}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
