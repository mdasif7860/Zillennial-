import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Minus, Plus, Search, X } from 'lucide-react';
import { MENU_DATA, type MenuGroup } from '../data/cafeData';
import MenuOrderCart, { type OrderCartItem } from './MenuOrderCart';
import { useCafeStatus } from '../hooks/useCafeStatus';

gsap.registerPlugin(ScrollTrigger);

function rupee(n: number | null | undefined): string {
  return n == null ? '—' : `₹${n}`;
}

const FEATURED_COMBOS = [
  {
    tag: 'Study Fuel',
    title: 'Cappuccino + Cheese Garlic Bread',
    note: 'Solo study favourite near BBD University',
    price: 149,
    regularPrice: 158,
  },
  {
    tag: 'Most Popular',
    title: 'Classic Froth Coffee + Burger + Fries',
    note: 'Cold coffee with ice cream + burger + fries',
    price: 249,
    regularPrice: 297,
  },
  {
    tag: 'Hangout Box',
    title: 'Mocktail + Margherita + Choco Lava Cake',
    note: 'Refreshing mocktail, thin-crust pizza & warm cake',
    price: 299,
    regularPrice: 317,
  },
];

interface VariantAddControlProps {
  label: string;
  price: number;
  qty: number;
  onAdd: () => void;
  onChangeQty: (delta: number) => void;
  itemName: string;
}

function VariantAddControl({
  label,
  price,
  qty,
  onAdd,
  onChangeQty,
  itemName,
}: VariantAddControlProps) {
  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 transition-colors ${
        qty > 0
          ? 'border-[#334830]/45 bg-[#476242]/8'
          : 'border-[#28130B]/10 bg-[#F6EFE4]/55'
      }`}
    >
      <div className="flex min-w-0 items-baseline gap-2.5">
        <span className="text-[11px] font-semibold tracking-[0.12em] text-[#5A3424] uppercase">
          {label}
        </span>
        <span className="font-serif text-[18px] leading-none font-semibold text-[#28130B] tabular-nums">
          {rupee(price)}
        </span>
      </div>

      {qty === 0 ? (
        <button
          type="button"
          aria-label={`Add ${itemName} (${label}) to order`}
          onClick={onAdd}
          className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[#C4894D] bg-[#C4894D]/14 px-2.5 text-[10px] font-bold tracking-[0.1em] text-[#28130B] uppercase transition-colors hover:bg-[#C4894D] hover:text-[#140905] active:bg-[#9C652F] active:text-[#F6EFE4]"
        >
          <span>Add</span>
          <Plus className="h-3 w-3" />
        </button>
      ) : (
        <div className="inline-flex h-7 shrink-0 items-center overflow-hidden rounded-md bg-[#334830] text-[#F6EFE4] shadow-sm">
          <button
            type="button"
            aria-label={`Remove one ${itemName} (${label})`}
            onClick={() => onChangeQty(-1)}
            className="inline-flex h-full w-7 cursor-pointer items-center justify-center transition-colors hover:bg-[#476242]"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="min-w-[18px] text-center text-[11px] font-bold tabular-nums">
            {qty}
          </span>
          <button
            type="button"
            aria-label={`Add one more ${itemName} (${label})`}
            onClick={() => onChangeQty(1)}
            className="inline-flex h-full w-7 cursor-pointer items-center justify-center transition-colors hover:bg-[#476242]"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}

const CART_STORAGE_KEY = 'zillennial_order_bag_v1';

function loadSavedCart(): OrderCartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i): i is OrderCartItem =>
        i &&
        typeof i.key === 'string' &&
        typeof i.name === 'string' &&
        typeof i.price === 'number' &&
        typeof i.qty === 'number' &&
        i.qty > 0
    );
  } catch {
    return [];
  }
}

export default function PrintedMenu() {
  const cafeStatus = useCafeStatus();
  const [activeIdx, setActiveIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [popularOnly, setPopularOnly] = useState(false);
  const [cart, setCart] = useState<OrderCartItem[]>(loadSavedCart);
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFiltering = normalizedQuery.length > 0 || popularOnly;

  const displayedGroups: Array<MenuGroup & { categoryTab?: string }> = isFiltering
    ? MENU_DATA.flatMap((cat) =>
        cat.groups
          .map((group) => ({
            ...group,
            categoryTab: cat.tab,
            items: group.items.filter((item) => {
              if (popularOnly && !item.star) return false;
              if (!normalizedQuery) return true;
              return (
                item.name.toLowerCase().includes(normalizedQuery) ||
                (item.sub?.toLowerCase().includes(normalizedQuery) ?? false) ||
                group.title.toLowerCase().includes(normalizedQuery) ||
                cat.tab.toLowerCase().includes(normalizedQuery)
              );
            }),
          }))
          .filter((group) => group.items.length > 0)
      )
    : MENU_DATA[activeIdx].groups;

  const activeCategory = MENU_DATA[activeIdx];

  // Persist order bag quietly so refreshing doesn't lose selected items
  useEffect(() => {
    try {
      if (cart.length === 0) {
        window.localStorage.removeItem(CART_STORAGE_KEY);
      } else {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      }
    } catch {
      // Ignore storage quota/private-mode errors
    }
  }, [cart]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const getQty = (key: string) => cart.find((i) => i.key === key)?.qty ?? 0;

  const addItem = useCallback((key: string, name: string, price: number, variant?: string) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { key, name, variant, price, qty: 1 }];
    });
    setAddedToast(`Added ${name}${variant ? ` (${variant})` : ''}`);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setAddedToast(null), 1500);
  }, []);

  const changeQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.pm-reveal',
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.78,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 78%', once: true },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Smooth printed-page turn transition on category switch
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.fromTo(
      sheet,
      { opacity: 0, y: 14, rotateX: -2 },
      { opacity: 1, y: 0, rotateX: 0, duration: 0.42, ease: 'power3.out' }
    );
  }, [activeIdx]);

  return (
    <section
      ref={sectionRef}
      id="menu"
      aria-label="Full cafe menu"
      className="relative bg-[#EBE0CF] py-20 text-[#28130B] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        {/* Heading */}
        <div className="pm-reveal mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#476242] uppercase">
            Crafted for coffee lovers
          </p>
          <h2 className="mt-3 font-serif text-[clamp(2.5rem,5vw,4.2rem)] leading-[1.03] font-normal text-[#28130B]">
            The full menu
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5A3424] sm:text-base">
            From espresso to Arrabiata — every price on this menu is exactly what
            you&apos;ll pay in-cafe. Tap <span className="font-semibold text-[#9C652F]">Add +</span>{' '}
            to build a quick WhatsApp order (delivery available within 5 km).
          </p>
        </div>

        {/* Student & Squad Combos — real Combo Deal prices with one-tap WhatsApp bag add */}
        {!isFiltering && (
          <div className="pm-reveal mt-10">
            <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#476242] uppercase">
                Student &amp; Squad Combos · BBD &amp; Jankipuram
              </p>
              <p className="text-xs text-[#5A3424]">
                Save more with our café combos — tap once to add to your bag
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
              {FEATURED_COMBOS.map((combo) => {
                const key = `${combo.title}__single`;
                const qty = getQty(key);
                const savings = combo.regularPrice - combo.price;
                return (
                  <article
                    key={combo.title}
                    className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 transition-colors ${
                      qty > 0
                        ? 'border-[#334830]/60 bg-[#FBF7F1] shadow-[0_14px_34px_-24px_rgba(51,72,48,0.45)]'
                        : 'border-[#28130B]/14 bg-[#FBF7F1]/90 shadow-[0_14px_34px_-26px_rgba(40,19,11,0.3)] hover:border-[#C4894D]/70'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold tracking-[0.16em] text-[#9C652F] uppercase">
                          {combo.tag}
                        </span>
                        <span className="rounded-full bg-[#476242]/12 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.04em] text-[#334830]">
                          Save ₹{savings}
                        </span>
                      </div>
                      <h3 className="mt-2 font-serif text-[21px] leading-snug font-semibold text-[#28130B]">
                        {combo.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#5A3424]">
                        {combo.note}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-[#28130B]/10 pt-3.5">
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span className="font-serif text-2xl leading-none font-semibold text-[#28130B]">
                          ₹{combo.price}
                        </span>
                        <span className="text-xs text-[#5A3424]/70 line-through">
                          ₹{combo.regularPrice}
                        </span>
                      </div>

                      {qty === 0 ? (
                        <button
                          type="button"
                          aria-label={`Add combo ${combo.title} to order`}
                          onClick={() => addItem(key, combo.title, combo.price)}
                          className="inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-md border border-[#C4894D] bg-[#C4894D]/16 px-3 text-[10px] font-bold tracking-[0.1em] text-[#28130B] uppercase transition-colors hover:bg-[#C4894D] hover:text-[#140905] active:bg-[#9C652F] active:text-[#F6EFE4]"
                        >
                          <span>Add Combo</span>
                          <Plus className="h-3 w-3" />
                        </button>
                      ) : (
                        <div className="inline-flex h-8 items-center overflow-hidden rounded-md bg-[#334830] text-[#F6EFE4] shadow-sm">
                          <button
                            type="button"
                            aria-label={`Remove one ${combo.title}`}
                            onClick={() => changeQty(key, -1)}
                            className="inline-flex h-full w-8 cursor-pointer items-center justify-center transition-colors hover:bg-[#476242]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[1.5rem] text-center text-[11px] font-bold tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Add one more ${combo.title}`}
                            onClick={() => changeQty(key, 1)}
                            className="inline-flex h-full w-8 cursor-pointer items-center justify-center transition-colors hover:bg-[#476242]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* Lightweight search & ★ Popular filter bar */}
        <div className="pm-reveal mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-center gap-2.5 sm:flex-nowrap">
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5A3424]/60"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search coffee, biscoff, pasta…"
              aria-label="Search menu items"
              className="w-full rounded-full border border-[#28130B]/18 bg-[#FBF7F1] py-2.5 pr-9 pl-10 text-sm text-[#28130B] placeholder:text-[#5A3424]/55 focus:border-[#C4894D] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#5A3424]/70 hover:text-[#28130B]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            aria-pressed={popularOnly}
            onClick={() => setPopularOnly((v) => !v)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors ${
              popularOnly
                ? 'border-[#C4894D] bg-[#C4894D] text-[#140905]'
                : 'border-[#28130B]/18 bg-[#FBF7F1] text-[#5A3424] hover:border-[#C4894D]/70 hover:text-[#28130B]'
            }`}
          >
            <span aria-hidden="true">★</span>
            <span>Popular</span>
          </button>
        </div>

        {/* Printed folio tabs — all 7 categories immediately visible on mobile & desktop */}
        <div
          id="menuTabs"
          role="tablist"
          aria-label="Menu categories"
          className="pm-reveal mt-6 flex flex-wrap items-center justify-center gap-2 border-b border-[#28130B]/18 pb-5 sm:gap-2.5"
        >
          {MENU_DATA.map((cat, idx) => {
            const active = !isFiltering && idx === activeIdx;
            return (
              <button
                key={cat.tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSearchQuery('');
                  setPopularOnly(false);
                  setActiveIdx(idx);
                }}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-[11px] font-medium tracking-[0.02em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4894D] sm:px-5 sm:py-2.5 sm:text-xs sm:tracking-[0.04em] ${
                  active
                    ? 'border border-[#28130B] bg-[#28130B] text-[#F6EFE4] shadow-sm'
                    : 'border border-[#28130B]/16 bg-[#FBF7F1]/80 text-[#5A3424] hover:border-[#28130B]/35 hover:bg-[#FBF7F1] hover:text-[#28130B]'
                }`}
              >
                {cat.tab}
              </button>
            );
          })}
        </div>

        {/* Printed-menu paper sheet */}
        <div
          ref={sheetRef}
          id="menuPanels"
          role="tabpanel"
          style={{ perspective: 1200 }}
          className="mt-10 rounded-[1.75rem] border border-[#28130B]/16 bg-[#FBF7F1] p-3 shadow-[0_28px_70px_-34px_rgba(40,19,11,0.38)] sm:p-5"
        >
          {/* Inner double-hairline frame inspired by fine printed menus */}
          <div className="rounded-[1.25rem] border border-[#28130B]/12 px-4 py-6 sm:px-10 sm:py-12 lg:px-14">
            <div className="mb-10 flex flex-col items-center justify-between gap-2 border-b border-double border-[#28130B]/25 pb-6 text-center sm:flex-row sm:text-left">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.26em] text-[#9C652F] uppercase">
                  Zillennial Coffee Cafe · Lucknow
                </span>
                <h3 className="mt-1 font-serif text-3xl font-medium italic text-[#28130B] sm:text-4xl">
                  {isFiltering
                    ? normalizedQuery
                      ? `Search: “${searchQuery.trim()}”`
                      : 'House favourites ★'
                    : activeCategory.tab}
                </h3>
              </div>
              <span className="text-xs font-medium tracking-[0.14em] text-[#476242] uppercase tabular-nums">
                {isFiltering
                  ? `${displayedGroups.reduce((s, g) => s + g.items.length, 0)} matching`
                  : `Page 0${activeIdx + 1} / 0${MENU_DATA.length}`}
              </span>
            </div>

            {displayedGroups.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-serif text-2xl text-[#28130B]">
                  No items matched &ldquo;{searchQuery.trim()}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPopularOnly(false);
                  }}
                  className="mt-4 rounded-full border border-[#C4894D] bg-[#C4894D]/14 px-5 py-2 text-xs font-semibold text-[#28130B] transition-colors hover:bg-[#C4894D]"
                >
                  Show full menu
                </button>
              </div>
            ) : (
            <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-x-16">
              {displayedGroups.map((group) => (
                <div key={`${group.categoryTab ?? activeCategory.tab}-${group.title}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#28130B]/20 pb-3">
                    <h4 className="font-serif text-2xl font-semibold tracking-[0.02em] text-[#28130B] sm:text-[26px]">
                      {group.title}
                    </h4>
                    {(group.categoryTab || group.note) && (
                      <span className="text-xs italic text-[#476242]">
                        {isFiltering ? group.categoryTab : group.note}
                      </span>
                    )}
                  </div>

                  <ul className="mt-4 space-y-5">
                    {group.items.map((item) => (
                      <li key={item.name} className="group">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="min-w-0 text-[15px] leading-snug font-medium text-[#28130B]">
                            {item.name}
                            {item.star && (
                              <span
                                aria-label="Popular"
                                title="Popular choice"
                                className="ml-1.5 text-xs text-[#C4894D]"
                              >
                                ★
                              </span>
                            )}
                          </span>

                          {/* Classic printed-menu dot leader on wider screens */}
                          <span
                            aria-hidden="true"
                            className="hidden flex-1 border-b border-dotted border-[#28130B]/25 sm:block"
                          />

                          {group.type === 'single' && typeof item.price === 'number' ? (() => {
                            const key = `${item.name}__single`;
                            const qty = getQty(key);
                            return (
                              <div className="flex shrink-0 items-center gap-2.5">
                                <span className="font-serif text-lg font-semibold text-[#28130B] tabular-nums">
                                  {rupee(item.price)}
                                </span>
                                {qty === 0 ? (
                                  <button
                                    type="button"
                                    aria-label={`Add ${item.name} to order`}
                                    onClick={() => addItem(key, item.name, item.price as number)}
                                    className="inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-md border border-[#C4894D] bg-[#C4894D]/14 px-2.5 text-[10px] font-bold tracking-[0.1em] text-[#28130B] uppercase transition-colors hover:bg-[#C4894D] hover:text-[#140905] active:bg-[#9C652F] active:text-[#F6EFE4]"
                                  >
                                    <span>Add</span>
                                    <Plus className="h-3 w-3" />
                                  </button>
                                ) : (
                                  <div className="inline-flex h-7 items-center overflow-hidden rounded-md bg-[#334830] text-[#F6EFE4] shadow-sm">
                                    <button
                                      type="button"
                                      aria-label={`Remove one ${item.name}`}
                                      onClick={() => changeQty(key, -1)}
                                      className="inline-flex h-full w-7 cursor-pointer items-center justify-center transition-colors hover:bg-[#476242]"
                                    >
                                      <Minus className="h-3 w-3" />
                                    </button>
                                    <span className="min-w-[18px] text-center text-[11px] font-bold tabular-nums">
                                      {qty}
                                    </span>
                                    <button
                                      type="button"
                                      aria-label={`Add one more ${item.name}`}
                                      onClick={() => changeQty(key, 1)}
                                      className="inline-flex h-full w-7 cursor-pointer items-center justify-center transition-colors hover:bg-[#476242]"
                                    >
                                      <Plus className="h-3 w-3" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })() : null}
                        </div>

                        {item.sub && (
                          <p className="mt-0.5 text-xs italic text-[#5A3424]/80">
                            {item.sub}
                          </p>
                        )}

                        {group.type === 'hoticed' && (
                          <div className="mt-2.5 grid grid-cols-[repeat(auto-fit,minmax(185px,1fr))] gap-2">
                            {typeof item.hot === 'number' ? (() => {
                              const key = `${item.name}__hot`;
                              return (
                                <VariantAddControl
                                  label="Hot"
                                  price={item.hot}
                                  qty={getQty(key)}
                                  itemName={item.name}
                                  onAdd={() => addItem(key, item.name, item.hot as number, 'Hot')}
                                  onChangeQty={(d) => changeQty(key, d)}
                                />
                              );
                            })() : (
                              <div className="flex items-center justify-between rounded-lg border border-dashed border-[#28130B]/12 px-3 py-2 text-[11px] text-[#5A3424]/55">
                                <span className="tracking-[0.12em] uppercase">Hot</span>
                                <span>—</span>
                              </div>
                            )}
                            {typeof item.iced === 'number' ? (() => {
                              const key = `${item.name}__iced`;
                              return (
                                <VariantAddControl
                                  label="Iced"
                                  price={item.iced}
                                  qty={getQty(key)}
                                  itemName={item.name}
                                  onAdd={() => addItem(key, item.name, item.iced as number, 'Iced')}
                                  onChangeQty={(d) => changeQty(key, d)}
                                />
                              );
                            })() : (
                              <div className="flex items-center justify-between rounded-lg border border-dashed border-[#28130B]/12 px-3 py-2 text-[11px] text-[#5A3424]/55">
                                <span className="tracking-[0.12em] uppercase">Iced</span>
                                <span>—</span>
                              </div>
                            )}
                          </div>
                        )}

                        {group.type === 'withwithout' && (
                          <div className="mt-2.5 grid grid-cols-[repeat(auto-fit,minmax(215px,1fr))] gap-2">
                            {typeof item.without === 'number' ? (() => {
                              const key = `${item.name}__without`;
                              return (
                                <VariantAddControl
                                  label="W/o cheese"
                                  price={item.without}
                                  qty={getQty(key)}
                                  itemName={item.name}
                                  onAdd={() =>
                                    addItem(key, item.name, item.without as number, 'W/o cheese')
                                  }
                                  onChangeQty={(d) => changeQty(key, d)}
                                />
                              );
                            })() : null}
                            {typeof item.withc === 'number' ? (() => {
                              const key = `${item.name}__withc`;
                              return (
                                <VariantAddControl
                                  label="W/ cheese"
                                  price={item.withc}
                                  qty={getQty(key)}
                                  itemName={item.name}
                                  onAdd={() =>
                                    addItem(key, item.name, item.withc as number, 'W/ cheese')
                                  }
                                  onChangeQty={(d) => changeQty(key, d)}
                                />
                              );
                            })() : null}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            )}

            {!isFiltering && (
            <div className="mt-10 flex items-center justify-between gap-2 border-t border-[#28130B]/18 pt-6">
              <button
                type="button"
                onClick={() => {
                  const next = (activeIdx - 1 + MENU_DATA.length) % MENU_DATA.length;
                  setActiveIdx(next);
                  sheetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#28130B]/20 bg-[#F6EFE4] px-3.5 py-2 text-[11px] font-medium text-[#28130B] transition-colors hover:border-[#28130B]/45 hover:bg-[#EBE0CF] sm:px-4 sm:text-xs"
              >
                <span aria-hidden="true">←</span>
                <span className="sm:hidden">Prev</span>
                <span className="hidden sm:inline">
                  {MENU_DATA[(activeIdx - 1 + MENU_DATA.length) % MENU_DATA.length].tab}
                </span>
              </button>

              <span className="shrink-0 text-[11px] font-medium tracking-[0.12em] text-[#476242] tabular-nums">
                {activeIdx + 1} / {MENU_DATA.length}
              </span>

              <button
                type="button"
                onClick={() => {
                  const next = (activeIdx + 1) % MENU_DATA.length;
                  setActiveIdx(next);
                  sheetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#28130B] bg-[#28130B] px-3.5 py-2 text-[11px] font-medium text-[#F6EFE4] transition-colors hover:bg-[#3D2116] sm:px-4 sm:text-xs"
              >
                <span className="sm:hidden">Next</span>
                <span className="hidden sm:inline">
                  {MENU_DATA[(activeIdx + 1) % MENU_DATA.length].tab}
                </span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#28130B]/10 pt-4 text-[11px] text-[#5A3424]/80">
              <span>★ House favourites ordered most by our regulars</span>
              <span className="inline-flex flex-wrap items-center gap-2">
                <span>Served fresh daily · 10:00 AM – 10:00 PM</span>
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    cafeStatus.isOpen ? 'text-[#334830]' : 'text-[#9E4234]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      cafeStatus.isOpen ? 'bg-[#476242]' : 'bg-[#B84A39]'
                    }`}
                  />
                  {cafeStatus.shortLabel}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tiny 1.5s confirmation pill when an item is added */}
      {addedToast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#7C9D75]/45 bg-[#334830] px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#F6EFE4] shadow-lg sm:bottom-24"
        >
          ✓ {addedToast}
        </div>
      )}

      {/* Floating WhatsApp order bag (only mounts when items are added) */}
      <MenuOrderCart
        items={cart}
        onChangeQty={changeQty}
        onClear={clearCart}
      />
    </section>
  );
}
