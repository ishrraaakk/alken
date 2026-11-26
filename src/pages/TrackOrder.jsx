import { useState } from 'react';
import AnimatedIcon from '../components/AnimatedIcon';
import { formatPrice } from '../lib/format';
import { AuthDB } from '../lib/auth';
import { ProductDB } from '../lib/database';

const STEPS = [
  'Placed',
  'Confirmed',
  'Processing',
  'Out for Delivery',
  'Delivered',
];

const MOCK_ORDERS = {
  'CA-ABC123': {
    id: 'CA-ABC123',
    status: 'In Transit',
    currentStep: 3,
    estimatedDelivery: 'Nov 14, 2026',
    carrier: 'Pathao Courier',
    trackingNumber: 'ATH-8893021948',
    shippingAddress: '128 Dhanmondi Lake Rd, Dhaka, Bangladesh',
    items: [
      {
        name: 'Monolith 75 Mechanical Keyboard',
        variant: 'Linear Switches / Tri-Mode',
        qty: 1,
        price: 149,
        img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Custom Keycap Set - Cyber Cyan',
        variant: 'PBT Double-shot',
        qty: 1,
        price: 45,
        img: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=300&q=80',
      },
    ],
    timeline: [
      { title: 'Order Placed', date: 'Nov 09 · 10:24 AM', completed: true },
      { title: 'Payment Confirmed', date: 'Nov 09 · 10:26 AM', completed: true },
      { title: 'Processing & Packed', date: 'Nov 10 · 02:15 PM', completed: true },
      { title: 'Out for Delivery', date: 'Nov 11 · 08:30 AM', completed: true },
      { title: 'Delivered', date: 'Est. Nov 14', completed: false },
    ],
    subtotal: 194,
    shipping: 80,
    total: 274,
  },
  'CA-GWF4M8': {
    id: 'CA-GWF4M8',
    status: 'Delivered',
    currentStep: 4,
    estimatedDelivery: 'Nov 10, 2026',
    carrier: 'Sundarban Courier',
    trackingNumber: 'SUN-99401284',
    shippingAddress: '42 Agrabad C/A, Chittagong, Bangladesh',
    items: [
      {
        name: 'RTX 4070 Ti Super 16GB',
        variant: 'Triple Fan Thermal Design',
        qty: 1,
        price: 849,
        img: 'https://images.unsplash.com/photo-1591488328449-1d1ae441d47b?auto=format&fit=crop&w=300&q=80',
      },
    ],
    timeline: [
      { title: 'Order Placed', date: 'Nov 05 · 04:12 PM', completed: true },
      { title: 'Payment Confirmed', date: 'Nov 05 · 04:15 PM', completed: true },
      { title: 'Processing & Packed', date: 'Nov 06 · 11:00 AM', completed: true },
      { title: 'Out for Delivery', date: 'Nov 09 · 09:10 AM', completed: true },
      { title: 'Delivered', date: 'Nov 10 · 03:45 PM', completed: true },
    ],
    subtotal: 849,
    shipping: 0,
    total: 849,
  },
};

const QUICK_DEMOS = [
  { id: 'CA-ABC123', label: 'In Transit' },
  { id: 'CA-GWF4M8', label: 'Delivered' },
];

const STATUS_STEP = {
  Processing: 2,
  Confirmed: 1,
  'Ready for Dispatch': 3,
  Shipped: 3,
  'Out for Delivery': 3,
  'In Transit': 3,
  Delivered: 4,
  Cancelled: -1,
  'On Hold': 2,
};

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

function buildTimeline(currentStep, placedAt) {
  const placed = formatDate(placedAt);
  return STEPS.map((title, idx) => ({
    title,
    date: idx <= currentStep ? (idx === 0 ? placed : 'Updated') : 'Pending',
    completed: idx <= currentStep,
  }));
}

function normalizeStoredOrder(order) {
  const currentStep = STATUS_STEP[order.status] ?? 2;
  const items = (order.items || []).map((item) => {
    const product = ProductDB.getById?.(item.id);
    return {
      name: item.title || product?.title || item.id,
      variant: item.variant || product?.brand || 'Standard',
      qty: item.qty || 1,
      price: item.price ?? product?.price ?? 0,
      img: item.imageUrl || product?.imageUrl || '',
    };
  });

  const shippingAddress = order.shipping
    ? [order.shipping.address, order.shipping.city, order.shipping.country]
        .filter(Boolean)
        .join(', ') || 'Customer designated address'
    : 'Customer designated address';

  return {
    id: order.orderId,
    status: order.status || 'Processing',
    currentStep: Math.max(0, currentStep),
    estimatedDelivery: formatDate(order.placedAt),
    carrier: 'Alken Delivery',
    trackingNumber: order.orderId,
    shippingAddress,
    items,
    timeline: buildTimeline(Math.max(0, currentStep), order.placedAt),
    subtotal: order.subtotal ?? 0,
    shipping: typeof order.shipping === 'number' ? order.shipping : (order.shippingCost ?? 0),
    total: order.total ?? 0,
  };
}

function findStoredOrder(orderId) {
  try {
    if (AuthDB.isAuthed?.()) {
      const mine = AuthDB.myOrders?.() || [];
      const found = mine.find((o) => o.orderId?.toUpperCase() === orderId);
      if (found) return normalizeStoredOrder(found);
    }
  } catch {
    /* ignore */
  }

  try {
    const stored = localStorage.getItem('alken_orders');
    if (stored) {
      const orders = JSON.parse(stored);
      const found = Array.isArray(orders)
        ? orders.find((o) => o.orderId?.toUpperCase() === orderId)
        : null;
      if (found) return normalizeStoredOrder(found);
    }
  } catch {
    /* ignore */
  }

  return null;
}

const fieldInput =
  'box-border min-h-12 w-full rounded-[10px] border border-divider-strong bg-porcelain! px-[0.95rem] py-3 text-[0.9rem] text-charcoal! outline-none transition-[border-color,box-shadow] placeholder:text-charcoal-mute! focus:border-accent focus:shadow-[0_0_0_3px_rgba(27,187,197,0.18)]';

export default function TrackOrderPage({ onNavigate }) {
  const [orderIdInput, setOrderIdInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [activeOrder, setActiveOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const handleSearch = (e, targetId) => {
    if (e) e.preventDefault();
    const queryId = (targetId || orderIdInput).trim().toUpperCase();

    if (!queryId) {
      setErrorMsg('Please enter a valid Order ID');
      setActiveOrder(null);
      return;
    }

    setErrorMsg('');
    setIsLoading(true);
    if (targetId) setOrderIdInput(targetId);

    window.setTimeout(() => {
      setIsLoading(false);
      const found =
        MOCK_ORDERS[queryId] ||
        findStoredOrder(queryId);

      if (found) {
        setActiveOrder(found);
        return;
      }

      setActiveOrder({
        id: queryId,
        status: 'Processing',
        currentStep: 2,
        estimatedDelivery: 'Within 3–5 days',
        carrier: 'Standard Express',
        trackingNumber: `EXP-${Math.floor(100000 + Math.random() * 900000)}`,
        shippingAddress: 'Customer designated address',
        items: [
          {
            name: 'Order item',
            variant: 'Standard package',
            qty: 1,
            price: 99,
            img: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=300&q=80',
          },
        ],
        timeline: [
          { title: 'Order Placed', date: 'Confirmed', completed: true },
          { title: 'Payment Confirmed', date: 'Confirmed', completed: true },
          { title: 'Processing & Packed', date: 'In progress', completed: true },
          { title: 'Out for Delivery', date: 'Pending', completed: false },
          { title: 'Delivered', date: 'Pending', completed: false },
        ],
        subtotal: 99,
        shipping: 80,
        total: 179,
      });
    }, 450);
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Tracking number copied');
    } catch {
      showToast('Could not copy');
    }
  };

  return (
    <div className="box-border mx-auto w-full max-w-[960px] px-gutter pb-16 pt-10 text-charcoal" role="main">
      {toast && (
        <div
          className="fixed bottom-5 right-5 z-[1300] rounded-[10px] bg-accent px-[1.1rem] py-3 text-[0.85rem] font-bold text-porcelain shadow-[0_12px_30px_rgba(27,187,197,0.35)]"
          role="status"
        >
          {toast}
        </div>
      )}

      <header className="mx-auto mb-8 max-w-xl text-center">
        <span className="mb-3 inline-block rounded-full border border-accent/30 bg-accent/10 px-3 py-[0.3rem] text-[0.7rem] font-bold uppercase tracking-[0.14em] text-accent">
          Real-time logistics
        </span>
        <h1 className="mb-[0.55rem] text-[clamp(1.75rem,4vw,2.35rem)] font-extrabold leading-[1.15] text-charcoal">
          Track Your Order
        </h1>
        <p className="m-0 text-[0.95rem] leading-relaxed text-charcoal-soft">
          Stay updated on your shipment from confirmation to delivery.
        </p>
      </header>

      <section
        className="relative mb-7 overflow-hidden rounded-[14px] border border-divider-strong bg-surface p-5 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.45)] before:pointer-events-none before:absolute before:-top-12 before:-right-8 before:h-40 before:w-40 before:rounded-full before:bg-accent/8 before:blur-[28px]"
        aria-label="Order lookup"
      >
        <form
          className="relative grid grid-cols-1 items-end gap-4 min-[720px]:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] min-[720px]:gap-[0.85rem]"
          onSubmit={(e) => handleSearch(e)}
        >
          <div className="flex min-w-0 flex-col gap-[0.4rem]">
            <label htmlFor="track-order-id" className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-charcoal-soft">
              Order ID
              <span className="ml-[0.15rem] text-accent" aria-hidden="true">*</span>
            </label>
            <input
              id="track-order-id"
              type="text"
              className={fieldInput}
              placeholder="e.g. CA-ABC123"
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
              autoComplete="off"
              required
            />
          </div>

          <div className="flex min-w-0 flex-col gap-[0.4rem]">
            <label htmlFor="track-phone" className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-charcoal-soft">
              Phone Number
              <span className="ml-[0.35rem] font-medium normal-case tracking-wide text-charcoal-mute">(Optional)</span>
            </label>
            <input
              id="track-phone"
              type="tel"
              className={fieldInput}
              placeholder="+880 1XXX XXXXXX"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              autoComplete="tel"
            />
          </div>

          <button
            type="submit"
            className="btn btn--primary box-border h-12 min-h-12 w-full justify-center whitespace-nowrap py-0 min-[720px]:w-auto min-[720px]:min-w-[9.5rem]"
            disabled={isLoading}
          >
            {isLoading ? 'Searching…' : (
              <>
                Track Order
                <AnimatedIcon name="arrow" size={16} />
              </>
            )}
          </button>
        </form>

        {errorMsg && <p className="mt-[0.85rem] text-[0.82rem] text-error-text">{errorMsg}</p>}

        <div className="relative mt-[1.1rem] flex flex-wrap items-center gap-2 border-t border-divider pt-4 text-[0.78rem] text-charcoal-mute">
          <span>Try quick demos:</span>
          {QUICK_DEMOS.map((demo) => (
            <button
              key={demo.id}
              type="button"
              className="inline-flex cursor-pointer items-center gap-[0.35rem] rounded-lg border border-divider-strong bg-porcelain px-[0.7rem] py-[0.4rem] text-[0.75rem] font-semibold text-accent transition-[border-color,background,color] duration-[160ms] hover:border-accent hover:bg-accent/10 hover:text-charcoal"
              onClick={() => handleSearch(undefined, demo.id)}
            >
              {demo.id} — {demo.label}
            </button>
          ))}
        </div>
      </section>

      {activeOrder && (
        <div className="flex flex-col gap-[1.15rem]">
          <section className="box-border rounded-[14px] border border-divider-strong bg-surface p-5 min-[640px]:flex min-[640px]:flex-row min-[640px]:items-center min-[640px]:justify-between min-[640px]:gap-4">
            <div className="min-w-0">
              <div className="mb-[0.4rem] flex flex-wrap items-center gap-x-[0.7rem] gap-y-[0.55rem]">
                <h2 className="m-0 font-mono text-[1.2rem] font-bold tracking-wide text-charcoal">{activeOrder.id}</h2>
                <span
                  className={`inline-flex items-center rounded-full border px-[0.65rem] py-1 text-[0.72rem] font-bold uppercase tracking-wide ${
                    activeOrder.status === 'Delivered'
                      ? 'border-success/45 bg-success/12 text-ok-text'
                      : 'border-accent/40 bg-accent/12 text-accent'
                  }`}
                >
                  {activeOrder.status}
                </span>
              </div>
              <p className="m-0 text-[0.85rem] leading-snug text-charcoal-soft">
                Carrier: <strong className="font-semibold text-charcoal">{activeOrder.carrier}</strong>{' '}
                <button
                  type="button"
                  className="ml-[0.15rem] cursor-pointer border-none bg-transparent p-0 font-mono text-[0.82rem] text-accent underline underline-offset-2 hover:text-charcoal"
                  onClick={() => copyToClipboard(activeOrder.trackingNumber)}
                >
                  {activeOrder.trackingNumber}
                </button>
              </p>
            </div>
            <div className="text-left min-[640px]:shrink-0 min-[640px]:text-right">
              <span className="mb-[0.2rem] block text-[0.7rem] font-semibold uppercase tracking-widest text-charcoal-mute">
                Estimated delivery
              </span>
              <p className="m-0 text-[1.1rem] font-bold text-accent">{activeOrder.estimatedDelivery}</p>
            </div>
          </section>

          <section className="box-border rounded-[14px] border border-divider-strong bg-surface p-5" aria-label="Shipment progress">
            <h3 className="mb-[1.15rem] text-[0.75rem] font-bold uppercase tracking-[0.12em] text-charcoal-soft">
              Shipment Progress
            </h3>
            <div className="relative flex justify-between gap-[0.35rem] overflow-x-auto pb-1 [-webkit-overflow-scrolling:touch]">
              {STEPS.map((step, idx) => {
                const isDone = idx < activeOrder.currentStep || (
                  activeOrder.currentStep === STEPS.length - 1 && idx <= activeOrder.currentStep
                );
                const isCurrent = idx === activeOrder.currentStep && activeOrder.currentStep < STEPS.length - 1;

                return (
                  <div
                    key={step}
                    className={`relative flex min-w-[4.5rem] flex-1 flex-col items-center gap-2 text-center ${
                      isDone ? '' : isCurrent ? '' : ''
                    }`}
                  >
                    <div className="relative flex h-[34px] w-full items-center">
                      <span
                        className={`relative z-[1] mx-auto flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border-2 text-[0.72rem] font-bold ${
                          isDone
                            ? 'border-accent bg-accent text-porcelain'
                            : isCurrent
                              ? 'border-accent text-accent shadow-[0_0_0_4px_rgba(27,187,197,0.16)]'
                              : 'border-divider-strong bg-porcelain text-charcoal-mute'
                        }`}
                        aria-hidden="true"
                      >
                        {isDone ? (
                          <AnimatedIcon name="check" size={16} color="#120F17" />
                        ) : (
                          idx + 1
                        )}
                      </span>
                      {idx < STEPS.length - 1 && (
                        <span
                          className={`absolute top-1/2 right-[calc(-50%+17px)] left-[calc(50%+17px)] z-0 h-0.5 -translate-y-1/2 rounded-sm ${
                            isDone ? 'bg-accent' : 'bg-divider'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <span
                      className={`px-[0.15rem] text-[0.72rem] font-semibold leading-snug ${
                        isDone || isCurrent ? 'text-charcoal' : 'text-charcoal-mute'
                      }`}
                    >
                      {step}
                    </span>
                    <span className="max-w-[9ch] text-[0.65rem] leading-snug text-charcoal-mute">
                      {activeOrder.timeline[idx]?.date}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 gap-[1.15rem] min-[720px]:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <section className="box-border rounded-[14px] border border-divider-strong bg-surface p-5">
              <h3 className="mb-[1.15rem] text-[0.75rem] font-bold uppercase tracking-[0.12em] text-charcoal-soft">
                Items in Package
              </h3>
              <div className="flex flex-col">
                {activeOrder.items.map((item, i) => (
                  <article
                    key={`${item.name}-${i}`}
                    className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-[0.85rem] border-b border-divider py-[0.9rem] first:pt-0 last:border-b-0 last:pb-0"
                  >
                    {item.img ? (
                      <img
                        className="h-14 w-14 rounded-lg border border-divider bg-porcelain object-cover"
                        src={item.img}
                        alt=""
                      />
                    ) : (
                      <div className="h-14 w-14 rounded-lg border border-divider bg-porcelain" aria-hidden="true" />
                    )}
                    <div>
                      <h4 className="m-0 mb-[0.15rem] truncate text-[0.9rem] font-semibold text-charcoal">{item.name}</h4>
                      <p className="m-0 text-[0.78rem] text-charcoal-mute">{item.variant}</p>
                      <p className="m-0 mt-1 text-[0.75rem] font-semibold text-accent">Qty: {item.qty}</p>
                    </div>
                    <span className="whitespace-nowrap text-[0.9rem] font-bold text-charcoal">{formatPrice(item.price)}</span>
                  </article>
                ))}
              </div>
              <p className="mt-[0.85rem] border-t border-divider pt-[0.85rem] text-[0.82rem] leading-normal text-charcoal-soft">
                <strong className="mb-1 block text-[0.7rem] font-bold uppercase tracking-[0.08em] text-charcoal-mute">
                  Shipping address
                </strong>
                {activeOrder.shippingAddress}
              </p>
            </section>

            <section className="box-border rounded-[14px] border border-divider-strong bg-surface p-5">
              <h3 className="mb-[1.15rem] text-[0.75rem] font-bold uppercase tracking-[0.12em] text-charcoal-soft">
                Payment Summary
              </h3>
              <div className="flex flex-col gap-[0.55rem] text-[0.85rem]">
                <div className="flex justify-between gap-4 text-charcoal-soft">
                  <span>Subtotal</span>
                  <span>{formatPrice(activeOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between gap-4 text-charcoal-soft">
                  <span>Shipping</span>
                  <span>
                    {activeOrder.shipping === 0 || activeOrder.shipping === 'FREE'
                      ? 'Free'
                      : formatPrice(activeOrder.shipping)}
                  </span>
                </div>
                <div className="my-[0.35rem] h-px bg-divider" />
                <div className="flex justify-between gap-4 text-[0.95rem] font-bold text-charcoal">
                  <span>Total Paid</span>
                  <strong className="text-accent">{formatPrice(activeOrder.total)}</strong>
                </div>
              </div>
              <button
                type="button"
                className="btn btn--ghost mt-[1.1rem] w-full justify-center"
                onClick={() => showToast('Invoice download coming soon')}
              >
                Download Invoice (PDF)
              </button>
              {typeof onNavigate === 'function' && (
                <button
                  type="button"
                  className="btn btn--ghost mt-[0.65rem] w-full justify-center"
                  onClick={() => onNavigate('shop')}
                >
                  Continue Shopping
                </button>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}