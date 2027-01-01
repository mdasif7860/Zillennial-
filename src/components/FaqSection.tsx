import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, MessageCircle, Plus } from 'lucide-react';
import { CONTACT } from '../data/cafeData';

gsap.registerPlugin(ScrollTrigger);

interface FaqItem {
  q: string;
  a: string;
  link?: { label: string; href: string; external?: boolean };
}

const FAQS: FaqItem[] = [
  {
    q: 'What are your opening hours and locations?',
    a: 'Both of our Lucknow cafés — Opp. BBD University (Atif Vihar, Faizabad Road) and Jankipuram Extension (Janki Vihar, Front of V2 Kart, 60 Feet Road) — are open daily from 10:00 AM to 10:00 PM.',
    link: { label: 'View map & directions', href: '#find-us' },
  },
  {
    q: 'Do you offer home delivery and what are the charges?',
    a: 'Yes! We deliver directly within 5 km of either branch when you order on WhatsApp. Delivery is ₹40 on orders below ₹500 and completely free on orders of ₹500 or more. You can also order via Zomato.',
    link: { label: 'Browse the menu', href: '#menu' },
  },
  {
    q: 'Is everything on the menu vegetarian?',
    a: 'Yes — every coffee, cold brew, pasta, thin-crust pizza, sandwich, subway, burger, snack, and dessert on our menu is vegetarian and prepared fresh to order.',
  },
  {
    q: 'How does payment and order confirmation work on WhatsApp?',
    a: 'You can pick a 50% UPI advance on WhatsApp so our kitchen starts preparing right away, or choose Pay on Delivery / at the café after a quick confirmation call from our team.',
  },
  {
    q: 'Can I book a table for a birthday, date, or celebration?',
    a: 'Of course. Use the reservation form above to pick Birthday Table, Anniversary / Date, Friends Hangout, or Work / Study. You can also request balloons/decor, bringing a cake, or a corner/window seat — our team confirms availability and setup on WhatsApp with no fixed online fee.',
    link: { label: 'Reserve a table', href: '#visit' },
  },
  {
    q: 'Can I bring my laptop to study or work?',
    a: 'Yes, students and remote workers are always welcome at both branches (especially our BBD University spot). For evening rush or a preferred window/corner table, we recommend reserving in advance.',
  },
  {
    q: 'Are the website menu prices the same as in the café?',
    a: 'Yes — every single item and Student & Squad Combo listed on this website is priced exactly the same as our printed in-café menu, with no extra app commission markups.',
  },
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.faq-reveal',
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 82%', once: true },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="faq"
      aria-label="Frequently asked questions"
      className="relative border-t border-[#28130B]/10 bg-[#FBF7F1] py-20 text-[#28130B] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left editorial sticky intro + direct WhatsApp helper card */}
          <div className="faq-reveal lg:sticky lg:top-28 lg:col-span-5">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#476242] uppercase">
              Good to know
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.4rem,4.6vw,3.9rem)] leading-[1.03] font-normal text-[#28130B]">
              Frequently asked <em className="italic text-[#9C652F]">questions</em>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#5A3424] sm:text-base">
              Quick answers about timings, delivery, menu prices, and celebrations
              at our two Lucknow cafés.
            </p>

            <div className="mt-8 rounded-2xl border border-[#28130B]/12 bg-[#28130B] p-6 text-[#F6EFE4] shadow-[0_24px_56px_-28px_rgba(40,19,11,0.55)]">
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#E0B583] uppercase">
                Still have a question?
              </p>
              <p className="mt-2 font-serif text-2xl leading-snug font-normal text-[#F6EFE4]">
                Talk straight to our team
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#F6EFE4]/72">
                Planning a custom cake, big group, or quick takeaway? Message us on
                WhatsApp and we&apos;ll reply right away.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={CONTACT.whatsappDefault}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen inline-flex items-center gap-2 rounded-full bg-[#C4894D] px-5 py-2.5 text-[11px] font-semibold tracking-[0.1em] text-[#140905] uppercase transition-colors hover:bg-[#E0B583]"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ask on WhatsApp</span>
                </a>
                <a
                  href={CONTACT.phoneHref}
                  className="text-xs font-medium text-[#E0B583] underline decoration-[#E0B583]/45 underline-offset-4 transition-colors hover:text-[#F6EFE4]"
                >
                  {CONTACT.phoneDisplay}
                </a>
              </div>
            </div>
          </div>

          {/* Right editorial hairline accordion */}
          <div className="faq-reveal lg:col-span-7">
            <div className="divide-y divide-[#28130B]/12 border-y border-[#28130B]/12">
              {FAQS.map((item, idx) => {
                const isOpen = openIdx === idx;
                const panelId = `faq-panel-${idx}`;
                const triggerId = `faq-trigger-${idx}`;
                return (
                  <div key={item.q} className="group">
                    <h3 className="m-0 font-sans">
                      <button
                        id={triggerId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenIdx(isOpen ? null : idx)}
                        className="flex w-full cursor-pointer items-start justify-between gap-4 py-5 text-left transition-colors sm:py-6"
                      >
                        <span className="flex min-w-0 items-baseline gap-4">
                          <span className="shrink-0 text-[11px] font-semibold tracking-[0.16em] text-[#9C652F] tabular-nums">
                            0{idx + 1}
                          </span>
                          <span
                            className={`font-serif text-[21px] leading-snug font-medium transition-colors sm:text-[24px] ${
                              isOpen
                                ? 'text-[#28130B]'
                                : 'text-[#28130B]/88 group-hover:text-[#9C652F]'
                            }`}
                          >
                            {item.q}
                          </span>
                        </span>

                        <span
                          aria-hidden="true"
                          className={`mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ease-out ${
                            isOpen
                              ? 'rotate-45 border-[#28130B] bg-[#28130B] text-[#E0B583]'
                              : 'border-[#28130B]/20 text-[#28130B] group-hover:border-[#C4894D] group-hover:text-[#9C652F]'
                          }`}
                        >
                          <Plus className="h-4 w-4" />
                        </span>
                      </button>
                    </h3>

                    {/* Smooth GPU-friendly grid row accordion */}
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="pb-6 pl-9 pr-4 sm:pr-12">
                          <p className="text-sm leading-relaxed text-[#5A3424] sm:text-[15px]">
                            {item.a}
                          </p>
                          {item.link && (
                            <a
                              href={item.link.href}
                              target={item.link.external ? '_blank' : undefined}
                              rel={
                                item.link.external ? 'noopener noreferrer' : undefined
                              }
                              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold tracking-[0.08em] text-[#476242] uppercase underline decoration-[#476242]/40 underline-offset-4 transition-colors hover:text-[#28130B]"
                            >
                              <span>{item.link.label}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
