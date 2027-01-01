import { useEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Cake, Check, Coffee, Heart, Laptop, Users } from 'lucide-react';
import { BRANCHES, CONTACT } from '../data/cafeData';

gsap.registerPlugin(ScrollTrigger);

interface FormState {
  status: 'idle' | 'submitting' | 'success' | 'error';
  message: string;
}

const OCCASIONS = [
  {
    id: 'birthday',
    label: 'Birthday Table',
    badge: 'Celebration',
    defaultGuests: '5–6 guests',
    desc: 'Group seating, cake & decor friendly — make their day special.',
    image: '/src/assets/site/IMG_1489.JPG.jpeg',
    alt: 'Cozy seating area at Zillennial Coffee Cafe suitable for birthday celebrations',
    icon: Cake,
    needsAdvanceNote: true,
  },
  {
    id: 'anniversary',
    label: 'Anniversary / Date',
    badge: 'Cozy',
    defaultGuests: '2 guests',
    desc: 'Warm-lit corner booth with fresh pours and unhurried vibes.',
    image: '/src/assets/site/unnamed__14_.webp',
    alt: 'Two iced coffees and croissant on a table for an anniversary or date night',
    icon: Heart,
    needsAdvanceNote: true,
  },
  {
    id: 'friends',
    label: 'Friends Hangout',
    badge: 'Group',
    defaultGuests: '3–4 guests',
    desc: 'Spacious table for catching up over frappes, burgers and fries.',
    image: '/src/assets/site/unamed_54_.jpg.jpeg',
    alt: 'Sharing snacks and burgers served at Zillennial Coffee Cafe',
    icon: Users,
    needsAdvanceNote: false,
  },
  {
    id: 'study',
    label: 'Work / Study',
    badge: 'Quiet',
    defaultGuests: '1 guest',
    desc: 'Relaxed corner seat for laptops, assignments and good espresso.',
    image: '/src/assets/site/unnamed__3_.webp',
    alt: 'Quiet interior corner at Zillennial Coffee Cafe ideal for study or work',
    icon: Laptop,
    needsAdvanceNote: false,
  },
] as const;

type OccasionId = (typeof OCCASIONS)[number]['id'];

const SETUP_OPTIONS = [
  'Table decor / balloons',
  'Bringing a cake',
  'Corner / window seat',
] as const;

function getTodayIST(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export default function VisitSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const formCardRef = useRef<HTMLDivElement>(null);
  const todayIso = getTodayIST();

  // Reservation fields
  const [occasionId, setOccasionId] = useState<OccasionId>('friends');
  const [selectedSetups, setSelectedSetups] = useState<string[]>([]);
  const [rName, setRName] = useState('');
  const [rPhone, setRPhone] = useState('');
  const [rDate, setRDate] = useState('');
  const [rTime, setRTime] = useState('');
  const [rGuests, setRGuests] = useState('3–4 guests');
  const [rBranch, setRBranch] = useState(BRANCHES[0].optionValue);
  const [rNote, setRNote] = useState('');
  const [resState, setResState] = useState<FormState>({
    status: 'idle',
    message: '',
  });

  // Contact fields
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cMessage, setCMessage] = useState('');
  const [contactState, setContactState] = useState<FormState>({
    status: 'idle',
    message: '',
  });

  const activeOccasion =
    OCCASIONS.find((o) => o.id === occasionId) ?? OCCASIONS[2];
  const showSetupAdvanceNote =
    activeOccasion.needsAdvanceNote ||
    selectedSetups.includes('Table decor / balloons');

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.visit-reveal',
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 80%', once: true },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSelectOccasion = (occ: (typeof OCCASIONS)[number]) => {
    setOccasionId(occ.id);
    setRGuests(occ.defaultGuests);
    if (window.innerWidth < 1024) {
      formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const toggleSetup = (opt: string) => {
    setSelectedSetups((prev) =>
      prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt]
    );
  };

  const handleReservationSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setResState({ status: 'submitting', message: '' });

    try {
      const formData = new FormData(e.currentTarget);
      const res = await fetch(CONTACT.web3FormsEndpoint, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success !== false) {
        setResState({
          status: 'success',
          message:
            "Thank you! Your table request has been sent — we'll confirm shortly.",
        });
        setRName('');
        setRPhone('');
        setRDate('');
        setRTime('');
        setRGuests(activeOccasion.defaultGuests);
        setRBranch(BRANCHES[0].optionValue);
        setRNote('');
        setSelectedSetups([]);
      } else {
        throw new Error('Submission failed');
      }
    } catch {
      setResState({
        status: 'error',
        message:
          'We could not submit right now. Please tap "Send via WhatsApp" or call +91 90275 24874 to confirm your table.',
      });
    }
  };

  const whatsappReserveUrl = (() => {
    const name = rName.trim() || 'there';
    const lines = [
      "Hi Zillennial Coffee Cafe! I'd like to reserve a table.",
      `Occasion: ${activeOccasion.label}`,
      `Name: ${name}`,
      `Phone: ${rPhone}`,
      `Date: ${rDate}`,
      `Time: ${rTime}`,
      `Guests: ${rGuests}`,
      `Branch: ${rBranch}`,
    ];
    if (selectedSetups.length > 0) {
      lines.push(`Setup requests: ${selectedSetups.join(', ')}`);
    }
    if (rNote.trim()) {
      lines.push(`Note: ${rNote.trim()}`);
    }
    return `${CONTACT.whatsappBase}?text=${encodeURIComponent(lines.join('\n'))}`;
  })();

  const handleContactSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setContactState({ status: 'submitting', message: '' });

    try {
      const formData = new FormData(e.currentTarget);
      const res = await fetch(CONTACT.web3FormsEndpoint, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success !== false) {
        setContactState({
          status: 'success',
          message: "Thanks for writing in! We'll get back to you shortly.",
        });
        setCName('');
        setCEmail('');
        setCPhone('');
        setCMessage('');
      } else {
        throw new Error('Submission failed');
      }
    } catch {
      setContactState({
        status: 'error',
        message:
          'We could not send your message right now. Please email us directly at zillennialcoffeecafe@gmail.com.',
      });
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#28130B]/15 bg-[#F6EFE4]/70 px-4 py-3 text-sm text-[#28130B] placeholder:text-[#5A3424]/50 transition-colors focus:border-[#C4894D] focus:bg-[#FBF7F1] focus:outline-none focus:ring-2 focus:ring-[#C4894D]/20';
  const labelClass =
    'mb-1.5 block text-xs font-medium tracking-[0.06em] text-[#5A3424]';

  return (
    <section
      ref={sectionRef}
      id="visit"
      className="bg-[#F6EFE4] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Heading */}
        <div className="visit-reveal mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium tracking-[0.18em] text-[#476242] uppercase">
            Let&apos;s set a table
          </p>
          <h2 className="mt-3 font-serif text-[clamp(2.4rem,5vw,4rem)] leading-[1.04] font-normal text-[#28130B]">
            Reserve or reach out
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#5A3424] sm:text-base">
            Pick the occasion below — birthdays, anniversaries, friend hangouts
            or study sessions — and we&apos;ll confirm your slot by phone or
            WhatsApp.
          </p>
        </div>

        {/* 4 Occasion booking cards (reuse existing cafe photos — zero extra weight) */}
        <div className="visit-reveal mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OCCASIONS.map((occ) => {
            const Icon = occ.icon;
            const active = occ.id === occasionId;
            return (
              <button
                key={occ.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectOccasion(occ)}
                className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-300 ${
                  active
                    ? 'border-[#C4894D] bg-[#FBF7F1] shadow-[0_18px_38px_-22px_rgba(156,101,47,0.45)] ring-1 ring-[#C4894D]/40'
                    : 'border-[#28130B]/12 bg-[#FBF7F1]/75 hover:-translate-y-0.5 hover:border-[#C4894D]/55 hover:bg-[#FBF7F1]'
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#28130B]">
                  <img
                    src={occ.image}
                    alt={occ.alt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#140905]/65 via-transparent to-transparent"
                  />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#140905]/75 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#E0B583] uppercase">
                    <Icon className="h-3 w-3" />
                    <span>{occ.badge}</span>
                  </span>
                  {active && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#334830] px-2.5 py-1 text-[10px] font-semibold text-[#F6EFE4]">
                      <Check className="h-3 w-3" />
                      <span>Selected</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="font-serif text-[23px] leading-tight font-medium text-[#28130B]">
                      {occ.label}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5A3424]">
                      {occ.desc}
                    </p>
                  </div>
                  <span
                    className={`mt-3 inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.06em] uppercase ${
                      active ? 'text-[#334830]' : 'text-[#9C652F]'
                    }`}
                  >
                    {active ? 'Selected for booking' : 'Choose this table →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
          {/* Reservation form */}
          <div
            ref={formCardRef}
            className="visit-reveal rounded-3xl border border-[#28130B]/10 bg-[#FBF7F1] p-5 shadow-[0_18px_50px_-30px_rgba(40,19,11,0.3)] sm:p-10"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-3xl font-medium text-[#28130B]">
                Reserve a table
              </h3>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C4894D]/45 bg-[#C4894D]/12 px-3 py-1 text-[11px] font-semibold text-[#5A3424]">
                <Coffee className="h-3.5 w-3.5 text-[#9C652F]" />
                <span>{activeOccasion.label}</span>
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#5A3424]">
              Fill this in and we&apos;ll confirm your slot, or tap &ldquo;Send
              via WhatsApp&rdquo; for an instant reply.
            </p>

            <form
              id="reservationForm"
              action={CONTACT.web3FormsEndpoint}
              method="POST"
              onSubmit={handleReservationSubmit}
              className="mt-7 space-y-5"
            >
              <input
                type="hidden"
                name="access_key"
                value={CONTACT.web3FormsKey}
              />
              <input
                type="hidden"
                name="subject"
                value={`New ${activeOccasion.label} Reservation — Zillennial Coffee Cafe`}
              />
              <input type="hidden" name="occasion" value={activeOccasion.label} />
              <input
                type="hidden"
                name="setup_requests"
                value={selectedSetups.join(', ') || 'None'}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rName" className={labelClass}>
                    Full name
                  </label>
                  <input
                    id="rName"
                    name="name"
                    type="text"
                    placeholder="Your name"
                    required
                    value={rName}
                    onChange={(e) => setRName(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="rPhone" className={labelClass}>
                    Phone number
                  </label>
                  <input
                    id="rPhone"
                    name="phone"
                    type="tel"
                    placeholder="+91 00000 00000"
                    required
                    value={rPhone}
                    onChange={(e) => setRPhone(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rDate" className={labelClass}>
                    Date
                  </label>
                  <input
                    id="rDate"
                    name="date"
                    type="date"
                    min={todayIso}
                    required
                    value={rDate}
                    onChange={(e) => setRDate(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="rTime" className={labelClass}>
                    Time (10 AM – 10 PM)
                  </label>
                  <input
                    id="rTime"
                    name="time"
                    type="time"
                    min="10:00"
                    max="22:00"
                    required
                    value={rTime}
                    onChange={(e) => setRTime(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rGuests" className={labelClass}>
                    Guests
                  </label>
                  <select
                    id="rGuests"
                    name="guests"
                    value={rGuests}
                    onChange={(e) => setRGuests(e.target.value)}
                    className={inputClass}
                  >
                    <option>1 guest</option>
                    <option>2 guests</option>
                    <option>3–4 guests</option>
                    <option>5–6 guests</option>
                    <option>7+ guests / event</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="rBranch" className={labelClass}>
                    Preferred branch
                  </label>
                  <select
                    id="rBranch"
                    name="branch"
                    value={rBranch}
                    onChange={(e) => setRBranch(e.target.value)}
                    className={inputClass}
                  >
                    {BRANCHES.map((branch) => (
                      <option key={branch.id} value={branch.optionValue}>
                        {branch.optionValue}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Optional setup toggles (no fixed fake prices) */}
              <div>
                <p className={labelClass}>Optional setup requests</p>
                <div className="flex flex-wrap gap-2">
                  {SETUP_OPTIONS.map((opt) => {
                    const checked = selectedSetups.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleSetup(opt)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                          checked
                            ? 'border-[#334830] bg-[#334830] text-[#F6EFE4]'
                            : 'border-[#28130B]/18 bg-[#F6EFE4]/70 text-[#5A3424] hover:border-[#C4894D] hover:text-[#28130B]'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-[11px] leading-snug text-[#5A3424]/85">
                  Custom setup &amp; cake arrangements are confirmed on WhatsApp
                  (no fixed online fee).
                </p>
              </div>

              {showSetupAdvanceNote && (
                <p className="rounded-xl border border-[#C4894D]/40 bg-[#C4894D]/12 px-3.5 py-2.5 text-xs leading-relaxed font-medium text-[#5A3424]">
                  Decorated Birthday / Anniversary setups require a 50% advance
                  confirmed on WhatsApp so we can reserve and prepare your table.
                </p>
              )}

              <div>
                <label htmlFor="rNote" className={labelClass}>
                  Note (optional)
                </label>
                <textarea
                  id="rNote"
                  name="note"
                  rows={2}
                  placeholder="Name for cake, seating preference, allergies…"
                  value={rNote}
                  onChange={(e) => setRNote(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                <button
                  type="submit"
                  disabled={resState.status === 'submitting'}
                  className="inline-flex w-full items-center justify-center rounded-full bg-[#C4894D] px-6 py-3 text-xs font-semibold tracking-[0.08em] text-[#1B0C07] uppercase transition-colors hover:bg-[#E0B583] disabled:opacity-60 sm:w-auto"
                >
                  {resState.status === 'submitting'
                    ? 'Sending…'
                    : 'Confirm Reservation'}
                </button>
                <a
                  id="waReserveBtn"
                  href={whatsappReserveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#334830] px-6 py-3 text-xs font-semibold tracking-[0.06em] text-[#F6EFE4] transition-colors hover:bg-[#476242] sm:w-auto"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.87.5 3.62 1.44 5.13L2 22l5.14-1.5a9.87 9.87 0 0 0 4.9 1.29h.01c5.46 0 9.9-4.45 9.9-9.91C21.96 6.45 17.5 2 12.04 2zm0 17.9a8 8 0 0 1-4.08-1.12l-.29-.17-3.05.89.9-2.98-.19-.31a7.9 7.9 0 0 1-1.22-4.3c0-4.38 3.57-7.95 7.95-7.95 4.38 0 7.95 3.57 7.95 7.95 0 4.38-3.57 7.99-7.97 7.99zm4.36-5.96c-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.01-.37-1.92-1.18-.71-.63-1.19-1.41-1.33-1.65-.14-.24-.01-.37.11-.49.12-.12.28-.31.42-.47.14-.16.18-.27.28-.45.1-.18.05-.34-.02-.47-.07-.12-.6-1.44-.82-1.98-.22-.53-.44-.46-.6-.47-.16-.01-.34-.01-.52-.01-.18 0-.47.07-.72.33-.24.26-.94.92-.94 2.24s.97 2.6 1.1 2.78c.14.18 1.9 2.9 4.62 3.95 2.71 1.05 2.71.7 3.2.66.49-.05 1.58-.65 1.8-1.27.22-.62.22-1.15.16-1.27-.06-.11-.24-.18-.48-.3z" />
                  </svg>
                  <span>Send via WhatsApp</span>
                </a>
              </div>

              {resState.status === 'success' && (
                <p
                  id="reservationSuccess"
                  role="status"
                  className="rounded-xl border border-[#476242]/30 bg-[#476242]/10 px-4 py-3 text-sm text-[#334830]"
                >
                  {resState.message}
                </p>
              )}

              {resState.status === 'error' && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#9C652F]/35 bg-[#C4894D]/12 px-4 py-3 text-sm text-[#5A3424]"
                >
                  {resState.message}
                </p>
              )}

              <p className="text-xs text-[#5A3424]">
                Prefer to call? Ring us directly at{' '}
                <a
                  href={CONTACT.phoneHref}
                  className="font-semibold text-[#28130B] underline decoration-[#C4894D] underline-offset-4 hover:text-[#9C652F]"
                >
                  {CONTACT.phoneDisplay}
                </a>
                .
              </p>
            </form>
          </div>

          {/* Contact form */}
          <div className="visit-reveal flex flex-col justify-between rounded-3xl border border-[#28130B]/10 bg-[#FBF7F1] p-5 shadow-[0_18px_50px_-30px_rgba(40,19,11,0.3)] sm:p-10">
            <div>
              <h3 className="font-serif text-3xl font-medium text-[#28130B]">
                Send us a message
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5A3424]">
                Questions about catering, private bookings or feedback — write in
                and we&apos;ll respond within a day.
              </p>

              <form
                id="contactForm"
                action={CONTACT.web3FormsEndpoint}
                method="POST"
                onSubmit={handleContactSubmit}
                className="mt-7 space-y-5"
              >
                <input
                  type="hidden"
                  name="access_key"
                  value={CONTACT.web3FormsKey}
                />
                <input
                  type="hidden"
                  name="subject"
                  value="New Website Enquiry — Zillennial Coffee Cafe"
                />

                <div>
                  <label htmlFor="cName" className={labelClass}>
                    Full name
                  </label>
                  <input
                    id="cName"
                    name="name"
                    type="text"
                    placeholder="Your name"
                    required
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cEmail" className={labelClass}>
                      Email
                    </label>
                    <input
                      id="cEmail"
                      name="email"
                      type="email"
                      placeholder="you@email.com"
                      required
                      value={cEmail}
                      onChange={(e) => setCEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="cPhone" className={labelClass}>
                      Phone
                    </label>
                    <input
                      id="cPhone"
                      name="phone"
                      type="tel"
                      placeholder="+91 00000 00000"
                      value={cPhone}
                      onChange={(e) => setCPhone(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cMsg" className={labelClass}>
                    Message
                  </label>
                  <textarea
                    id="cMsg"
                    name="message"
                    rows={5}
                    placeholder="How can we help?"
                    required
                    value={cMessage}
                    onChange={(e) => setCMessage(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={contactState.status === 'submitting'}
                    className="inline-flex w-full items-center justify-center rounded-full bg-[#28130B] px-7 py-3 text-xs font-semibold tracking-[0.08em] text-[#F6EFE4] uppercase transition-colors hover:bg-[#3D2116] disabled:opacity-60 sm:w-auto"
                  >
                    {contactState.status === 'submitting'
                      ? 'Sending…'
                      : 'Send Message'}
                  </button>
                </div>

                {contactState.status === 'success' && (
                  <p
                    id="contactSuccess"
                    role="status"
                    className="rounded-xl border border-[#476242]/30 bg-[#476242]/10 px-4 py-3 text-sm text-[#334830]"
                  >
                    {contactState.message}
                  </p>
                )}

                {contactState.status === 'error' && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#9C652F]/35 bg-[#C4894D]/12 px-4 py-3 text-sm text-[#5A3424]"
                  >
                    {contactState.message}
                  </p>
                )}

                <p className="text-xs text-[#5A3424]">
                  Or email us directly at{' '}
                  <a
                    href={CONTACT.emailHref}
                    className="break-all font-semibold text-[#28130B] underline decoration-[#C4894D] underline-offset-4 hover:text-[#9C652F]"
                  >
                    {CONTACT.email}
                  </a>
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
