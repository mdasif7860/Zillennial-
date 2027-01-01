import { useEffect, useState } from 'react';
import { LocateFixed, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { BRANCHES, CONTACT } from '../data/cafeData';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { useCafeStatus } from '../hooks/useCafeStatus';

export interface OrderCartItem {
  key: string;
  name: string;
  variant?: string;
  price: number;
  qty: number;
}

interface MenuOrderCartProps {
  items: OrderCartItem[];
  onChangeQty: (key: string, delta: number) => void;
  onClear: () => void;
}

type OrderType = 'Dine-in' | 'Pickup' | 'Delivery';
type PaymentMode = 'upi-advance' | 'pay-later';

const ARRIVAL_PRESETS = ['15 mins', '30 mins', '45 mins', '1 hour'];

const MAX_DELIVERY_KM = 5;
const DELIVERY_FEE = 40;
const FREE_DELIVERY_THRESHOLD = 500;

const BRANCH_COORDS: Record<string, { lat: number; lng: number }> = {
  [BRANCHES[0].optionValue]: { lat: 26.8905587, lng: 81.0584071 },
  [BRANCHES[1].optionValue]: { lat: 26.9320855, lng: 80.945985 },
};

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const CUSTOMER_STORAGE_KEY = 'zillennial_customer_v1';

function loadSavedCustomer(): {
  branch: string;
  orderType: OrderType;
  customerName: string;
  phone: string;
  address: string;
  landmark: string;
} {
  const defaults = {
    branch: BRANCHES[0].optionValue,
    orderType: 'Delivery' as OrderType,
    customerName: '',
    phone: '',
    address: '',
    landmark: '',
  };
  try {
    const raw = window.localStorage.getItem(CUSTOMER_STORAGE_KEY);
    if (!raw) return defaults;
    const p = JSON.parse(raw);
    const validBranch = BRANCHES.some((b) => b.optionValue === p?.branch)
      ? p.branch
      : defaults.branch;
    const validType: OrderType =
      p?.orderType === 'Pickup' || p?.orderType === 'Dine-in' || p?.orderType === 'Delivery'
        ? p.orderType
        : defaults.orderType;
    return {
      branch: validBranch,
      orderType: validType,
      customerName: typeof p?.customerName === 'string' ? p.customerName : '',
      phone: typeof p?.phone === 'string' ? p.phone : '',
      address: typeof p?.address === 'string' ? p.address : '',
      landmark: typeof p?.landmark === 'string' ? p.landmark : '',
    };
  } catch {
    return defaults;
  }
}

export default function MenuOrderCart({
  items,
  onChangeQty,
  onClear,
}: MenuOrderCartProps) {
  const cafeStatus = useCafeStatus();
  const [saved] = useState(loadSavedCustomer);
  const [open, setOpen] = useState(false);
  const [branch, setBranch] = useState(saved.branch);
  const [orderType, setOrderType] = useState<OrderType>(saved.orderType);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('upi-advance');
  const [customerName, setCustomerName] = useState(saved.customerName);
  const [phone, setPhone] = useState(saved.phone);
  const [address, setAddress] = useState(saved.address);
  const [landmark, setLandmark] = useState(saved.landmark);
  const [arrivalTime, setArrivalTime] = useState('');
  const [guests, setGuests] = useState('');
  const [note, setNote] = useState('');
  const [locationUrl, setLocationUrl] = useState('');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locStatus, setLocStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [formError, setFormError] = useState('');

  // Save customer contact/address quietly for faster repeat orders
  useEffect(() => {
    try {
      window.localStorage.setItem(
        CUSTOMER_STORAGE_KEY,
        JSON.stringify({ branch, orderType, customerName, phone, address, landmark })
      );
    } catch {
      // Ignore storage quota/private-mode errors
    }
  }, [branch, orderType, customerName, phone, address, landmark]);

  const totalItems = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const isDelivery = orderType === 'Delivery';
  const deliveryCharge =
    isDelivery && subtotal < FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0;
  const grandTotal = subtotal + deliveryCharge;
  const amountForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const advanceAmount = Math.ceil(grandTotal / 2);
  const balanceAmount = grandTotal - advanceAmount;

  useBodyScrollLock(open);

  // Close drawer cleanly on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Auto-close sheet if user removes last item
  useEffect(() => {
    if (totalItems === 0 && open) setOpen(false);
  }, [totalItems, open]);

  if (totalItems === 0) return null;

  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      setLocStatus('error');
      return;
    }
    setLocStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserCoords({ lat, lng });
        setLocationUrl(`https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`);
        setLocStatus('ok');
      },
      () => {
        setLocStatus('error');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const branchCoord = BRANCH_COORDS[branch];
  const approxKm =
    userCoords && branchCoord
      ? distanceKm(userCoords.lat, userCoords.lng, branchCoord.lat, branchCoord.lng)
      : null;
  const isOutsideRange = approxKm !== null && approxKm > MAX_DELIVERY_KM;

  const missingReason = (() => {
    if (!customerName.trim()) return 'Please enter your name so the café can reach you.';
    if (phone.replace(/\D/g, '').length < 10)
      return 'Please enter a valid 10-digit phone number.';
    if (orderType === 'Delivery' && !address.trim())
      return 'Please enter your full delivery address.';
    if ((orderType === 'Pickup' || orderType === 'Dine-in') && !arrivalTime.trim())
      return `Please select or enter your expected ${orderType === 'Pickup' ? 'pickup' : 'arrival'} time.`;
    return '';
  })();

  const waOrderUrl = (() => {
    const lines = [
      "Hi Zillennial Coffee Cafe! I'd like to place an order.",
      '',
      ...items.map(
        (item) =>
          `• ${item.name}${item.variant ? ` (${item.variant})` : ''} × ${item.qty} = ₹${item.price * item.qty}`
      ),
      '',
      `Subtotal: ₹${subtotal}`,
      ...(isDelivery
        ? [
            `Delivery Charge: ${
              deliveryCharge > 0
                ? `₹${deliveryCharge} (free on orders ₹${FREE_DELIVERY_THRESHOLD}+)`
                : 'FREE'
            }`,
          ]
        : []),
      `Total: ₹${grandTotal}`,
      `Payment: ${
        paymentMode === 'upi-advance'
          ? `50% Advance via UPI on WhatsApp (₹${advanceAmount} advance, ₹${balanceAmount} remaining)`
          : `Pay ${isDelivery ? 'on Delivery' : 'at Café'} (after call confirmation)`
      }`,
      `Order Type: ${orderType}`,
      `Branch: ${branch}`,
      '',
      `Name: ${customerName.trim()}`,
      `Phone: ${phone.trim()}`,
    ];

    if (orderType === 'Delivery') {
      lines.push(`Address: ${address.trim()}`);
      if (landmark.trim()) lines.push(`Landmark: ${landmark.trim()}`);
      if (approxKm !== null) lines.push(`Approx. Distance: ~${approxKm.toFixed(1)} km`);
      if (locationUrl) lines.push(`Map Pin: ${locationUrl}`);
    } else if (orderType === 'Pickup') {
      lines.push(`Reaching in / Pickup Time: ${arrivalTime.trim()}`);
    } else if (orderType === 'Dine-in') {
      lines.push(`Arrival Time: ${arrivalTime.trim()}`);
      if (guests.trim()) lines.push(`Guests: ${guests.trim()}`);
    }

    if (note.trim()) lines.push(`Note: ${note.trim()}`);
    return `${CONTACT.whatsappBase}?text=${encodeURIComponent(lines.join('\n'))}`;
  })();

  const handleSendClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (missingReason) {
      e.preventDefault();
      setFormError(missingReason);
      return;
    }
    setFormError('');
  };

  const inputClass =
    'w-full rounded-xl border border-[#28130B]/15 bg-[#F6EFE4]/80 px-3 py-2.5 text-sm text-[#28130B] placeholder:text-[#5A3424]/50 focus:border-[#C4894D] focus:bg-[#FBF7F1] focus:outline-none';

  return (
    <>
      {/* Slim floating order bar — leaves space on right for the WhatsApp chat button */}
      {!open && (
        <div className="fixed bottom-5 left-4 right-[88px] z-40 sm:bottom-7 sm:left-1/2 sm:right-auto sm:w-full sm:max-w-md sm:-translate-x-1/2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex w-full items-center justify-between gap-3 rounded-full border border-[#E0B583]/40 bg-[#1B0C07] px-4 py-3 text-[#F6EFE4] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.75)] transition-colors hover:bg-[#28130B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4894D] sm:px-5"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#C4894D] text-[#140905]">
                <ShoppingBag className="h-3.5 w-3.5" />
              </span>
              <span className="truncate text-xs font-medium tracking-[0.02em] tabular-nums sm:text-sm">
                {totalItems} {totalItems === 1 ? 'item' : 'items'} · ₹{subtotal}
              </span>
            </span>

            <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold tracking-[0.12em] text-[#E0B583] uppercase">
              View Order →
            </span>
          </button>
        </div>
      )}

      {/* Lightweight slide-up order sheet — data-lenis-prevent locks background scroll completely */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Your WhatsApp order"
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className="fixed inset-0 z-[105] flex items-end justify-center sm:items-center sm:p-6"
        >
          {/* Separate backdrop so touch drags outside never scroll the page behind */}
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="absolute inset-0 touch-none bg-[#0C0705]/72"
          />

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 flex max-h-[90svh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[#28130B]/15 bg-[#FBF7F1] text-[#28130B] shadow-2xl sm:rounded-3xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[#28130B]/12 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#476242] uppercase">
                  Quick Order Booking
                </p>
                <h3 className="font-serif text-2xl font-medium text-[#28130B]">
                  Your bag ({totalItems})
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClear}
                  className="inline-flex items-center gap-1 rounded-full border border-[#28130B]/15 px-3 py-1.5 text-[11px] font-medium text-[#5A3424] hover:border-[#28130B]/35 hover:text-[#28130B]"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Clear</span>
                </button>
                <button
                  type="button"
                  aria-label="Close order bag"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#28130B]/15 text-[#28130B] hover:border-[#28130B]/40"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable body — isolated from Lenis wheel listener */}
            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              className="flex-1 overflow-y-auto overscroll-contain touch-pan-y px-5 py-4 sm:px-6"
            >
              <ul className="divide-y divide-[#28130B]/10">
                {items.map((item) => (
                  <li
                    key={item.key}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#28130B]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#5A3424] tabular-nums">
                        {item.variant ? `${item.variant} · ` : ''}₹{item.price}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <div className="inline-flex items-center rounded-full border border-[#28130B]/18 bg-[#F6EFE4]">
                        <button
                          type="button"
                          aria-label={`Remove one ${item.name}`}
                          onClick={() => onChangeQty(item.key, -1)}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#28130B] hover:text-[#9C652F]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center text-xs font-semibold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Add one more ${item.name}`}
                          onClick={() => onChangeQty(item.key, 1)}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#28130B] hover:text-[#9C652F]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="w-12 text-right font-serif text-base font-semibold text-[#28130B] tabular-nums">
                        ₹{item.price * item.qty}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Customer contact & delivery details */}
              <div className="mt-5 space-y-3 border-t border-[#28130B]/12 pt-4">
                <div className="grid grid-cols-3 gap-2">
                  {(['Delivery', 'Pickup', 'Dine-in'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setOrderType(type);
                        setFormError('');
                      }}
                      className={`rounded-xl border px-2 py-2 text-xs font-semibold transition-colors ${
                        orderType === type
                          ? 'border-[#28130B] bg-[#28130B] text-[#F6EFE4]'
                          : 'border-[#28130B]/15 bg-[#F6EFE4]/70 text-[#5A3424] hover:border-[#28130B]/35'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <div>
                  <label
                    htmlFor="orderBranch"
                    className="mb-1 block text-[11px] font-medium text-[#5A3424]"
                  >
                    Branch
                  </label>
                  <select
                    id="orderBranch"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className={inputClass}
                  >
                    {BRANCHES.map((b) => (
                      <option key={b.id} value={b.optionValue}>
                        {b.optionValue}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="orderName"
                      className="mb-1 block text-[11px] font-medium text-[#5A3424]"
                    >
                      Full name *
                    </label>
                    <input
                      id="orderName"
                      type="text"
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="Your name"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="orderPhone"
                      className="mb-1 block text-[11px] font-medium text-[#5A3424]"
                    >
                      Phone number *
                    </label>
                    <input
                      id="orderPhone"
                      type="tel"
                      inputMode="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="+91 98765 43210"
                      className={inputClass}
                    />
                  </div>
                </div>

                {orderType === 'Delivery' ? (
                  <div className="space-y-2.5">
                    <p className="rounded-xl border border-[#476242]/28 bg-[#476242]/10 px-3 py-2 text-xs font-medium text-[#334830]">
                      Delivery available within {MAX_DELIVERY_KM} km of the selected branch. ₹
                      {DELIVERY_FEE} delivery charge on orders below ₹{FREE_DELIVERY_THRESHOLD} (free
                      at ₹{FREE_DELIVERY_THRESHOLD}+).
                    </p>

                    <div>
                      <label
                        htmlFor="orderAddress"
                        className="mb-1 block text-[11px] font-medium text-[#5A3424]"
                      >
                        Full delivery address *
                      </label>
                      <textarea
                        id="orderAddress"
                        rows={2}
                        value={address}
                        onChange={(e) => {
                          setAddress(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="House / hostel / flat no., street, area"
                        className={inputClass}
                      />
                    </div>

                    <input
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="Nearby landmark (optional)"
                      className={inputClass}
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleShareLocation}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition-colors ${
                          locStatus === 'ok'
                            ? isOutsideRange
                              ? 'border-[#9C652F] bg-[#C4894D]/16 text-[#5A3424]'
                              : 'border-[#476242] bg-[#476242]/12 text-[#334830]'
                            : 'border-[#28130B]/20 bg-[#F6EFE4] text-[#28130B] hover:border-[#28130B]/45'
                        }`}
                      >
                        <LocateFixed className="h-3.5 w-3.5" />
                        <span>
                          {locStatus === 'loading'
                            ? 'Getting location…'
                            : locStatus === 'ok'
                              ? `Map pin attached${approxKm !== null ? ` (~${approxKm.toFixed(1)} km)` : ''} ✓`
                              : 'Attach current location pin'}
                        </span>
                      </button>

                      {locStatus === 'error' && (
                        <span className="text-[11px] text-[#9C652F]">
                          Allow location access or type address above.
                        </span>
                      )}
                    </div>

                    {isOutsideRange && (
                      <p className="rounded-lg border border-[#9C652F]/35 bg-[#C4894D]/14 px-3 py-2 text-[11px] leading-relaxed font-medium text-[#5A3424]">
                        You appear to be ~{approxKm.toFixed(1)} km away (over our 5 km delivery
                        range). Consider switching to Pickup or Dine-in, or confirm with the café
                        on WhatsApp.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div>
                      <label
                        htmlFor="orderArrival"
                        className="mb-1.5 block text-[11px] font-medium text-[#5A3424]"
                      >
                        {orderType === 'Pickup'
                          ? 'How soon will you reach to pick up? *'
                          : 'When will you arrive at the café? *'}
                      </label>

                      <div className="mb-2 flex flex-wrap gap-1.5">
                        {ARRIVAL_PRESETS.map((preset) => {
                          const selected = arrivalTime === preset;
                          return (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => {
                                setArrivalTime(preset);
                                if (formError) setFormError('');
                              }}
                              className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                                selected
                                  ? 'border-[#28130B] bg-[#28130B] text-[#F6EFE4]'
                                  : 'border-[#28130B]/18 bg-[#F6EFE4]/80 text-[#5A3424] hover:border-[#28130B]/45'
                              }`}
                            >
                              {preset}
                            </button>
                          );
                        })}
                      </div>

                      <input
                        id="orderArrival"
                        type="text"
                        value={arrivalTime}
                        onChange={(e) => {
                          setArrivalTime(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="Or type a custom time, e.g. 6:30 PM"
                        className={inputClass}
                      />
                    </div>

                    {orderType === 'Dine-in' && (
                      <div>
                        <label
                          htmlFor="orderGuests"
                          className="mb-1 block text-[11px] font-medium text-[#5A3424]"
                        >
                          Number of guests (optional)
                        </label>
                        <input
                          id="orderGuests"
                          type="text"
                          value={guests}
                          onChange={(e) => setGuests(e.target.value)}
                          placeholder="e.g. 2 guests"
                          className={inputClass}
                        />
                      </div>
                    )}
                  </div>
                )}

                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Note, e.g. less sugar, extra spicy (optional)"
                  className={inputClass}
                />

                {/* Payment confirmation options (prevents no-shows & food waste) */}
                <div className="space-y-2 border-t border-[#28130B]/12 pt-3">
                  <p className="text-[11px] font-medium text-[#5A3424]">
                    Payment confirmation
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMode('upi-advance')}
                      className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        paymentMode === 'upi-advance'
                          ? 'border-[#334830] bg-[#476242]/12 text-[#28130B]'
                          : 'border-[#28130B]/15 bg-[#F6EFE4]/70 text-[#5A3424] hover:border-[#28130B]/35'
                      }`}
                    >
                      <span className="block text-xs font-semibold text-[#28130B]">
                        50% UPI Advance (₹{advanceAmount})
                      </span>
                      <span className="mt-0.5 block text-[10px] leading-snug text-[#334830]">
                        Recommended · fastest confirmation
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMode('pay-later')}
                      className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        paymentMode === 'pay-later'
                          ? 'border-[#28130B] bg-[#28130B]/8 text-[#28130B]'
                          : 'border-[#28130B]/15 bg-[#F6EFE4]/70 text-[#5A3424] hover:border-[#28130B]/35'
                      }`}
                    >
                      <span className="block text-xs font-semibold text-[#28130B]">
                        {orderType === 'Delivery' ? 'Pay on Delivery' : 'Pay at Café'}
                      </span>
                      <span className="mt-0.5 block text-[10px] leading-snug text-[#5A3424]">
                        After quick call confirmation
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer CTA */}
            <div className="border-t border-[#28130B]/12 bg-[#F6EFE4] px-5 py-4 sm:px-6">
              {formError && (
                <p
                  role="alert"
                  className="mb-2.5 rounded-lg border border-[#9C652F]/35 bg-[#C4894D]/14 px-3 py-2 text-xs font-medium text-[#5A3424]"
                >
                  {formError}
                </p>
              )}

              {!cafeStatus.isOpen && (
                <p className="mb-2.5 rounded-lg border border-[#B84A39]/25 bg-[#B84A39]/8 px-3 py-2 text-[11px] font-medium text-[#7A3227]">
                  Closed now (open 10 AM – 10 PM). You can still send your order request — we&apos;ll
                  confirm as soon as we open.
                </p>
              )}

              <p className="mb-2.5 text-[11px] leading-snug text-[#5A3424]">
                Your order is sent as a request — our kitchen starts preparing only after we
                confirm on WhatsApp
                {paymentMode === 'upi-advance'
                  ? ` (50% advance: ₹${advanceAmount} via UPI, remaining ₹${balanceAmount} later).`
                  : '.'}
              </p>

              {isDelivery && (
                <div className="mb-2.5 space-y-1 border-b border-[#28130B]/10 pb-2 text-xs text-[#5A3424]">
                  <div className="flex items-center justify-between">
                    <span>Items subtotal</span>
                    <span className="tabular-nums">₹{subtotal}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>
                      Delivery charge
                      {deliveryCharge > 0
                        ? ` (free at ₹${FREE_DELIVERY_THRESHOLD}+)`
                        : ''}
                    </span>
                    <span
                      className={`font-semibold tabular-nums ${
                        deliveryCharge === 0 ? 'text-[#334830]' : 'text-[#28130B]'
                      }`}
                    >
                      {deliveryCharge > 0 ? `₹${deliveryCharge}` : 'FREE'}
                    </span>
                  </div>
                  {deliveryCharge > 0 && (
                    <p className="text-[11px] font-medium text-[#334830]">
                      Add ₹{amountForFreeDelivery} more for free delivery.
                    </p>
                  )}
                </div>
              )}

              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-xs font-medium tracking-[0.06em] text-[#5A3424] uppercase">
                  Estimated Total
                </span>
                <span className="font-serif text-2xl font-semibold text-[#28130B] tabular-nums">
                  ₹{grandTotal}
                </span>
              </div>

              <a
                href={waOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleSendClick}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#334830] px-5 py-3 text-xs font-semibold tracking-[0.08em] text-[#F6EFE4] uppercase transition-colors hover:bg-[#476242]"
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
                <span>Send Order on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
