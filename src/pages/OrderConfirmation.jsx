import { useState, useEffect } from 'react';
import { AuthDB } from '../lib/auth';
import { ProductDB } from '../lib/database';
import AnimatedIcon from '../components/AnimatedIcon';

import { formatPrice } from '../lib/format';

const ORDER_STAGES = [
  { id: 'placed', label: 'Placed', icon: 'document' },
  { id: 'confirmed', label: 'Confirmed', icon: 'success' },
  { id: 'processing', label: 'Processing', icon: 'settings' },
  { id: 'ready', label: 'Ready', icon: 'suitcase' },
  { id: 'shipped', label: 'Shipped', icon: 'delivery' },
  { id: 'delivered', label: 'Delivered', icon: 'success' },
];

export default function OrderConfirmation({ orderId, onNavigate, onClose }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('pending');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const user = AuthDB.currentUser();
        let orders = [];

        if (user) {
          orders = AuthDB.myOrders();
        } else {
          try {
            const stored = localStorage.getItem('alken_orders');
            if (stored) {
              orders = JSON.parse(stored);
            }
          } catch (_) {
            orders = [];
          }
        }

        const found = orders.find(o => o.orderId === orderId);
        if (found) {
          setOrder(found);
          setPaymentStatus(found.paymentStatus || 'pending');
        } else {
          setError('Order not found');
        }
      } catch (e) {
        setError('Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    if (!orderId) {
      setError('Order not found');
      setLoading(false);
      return;
    }

    fetchOrder();
  }, [orderId]);

  const getCurrentStage = (status) => {
    const statusMap = {
      'Processing': 2,
      'Confirmed': 1,
      'Ready for Dispatch': 3,
      'Shipped': 4,
      'Out for Delivery': 4,
      'Delivered': 5,
      'Cancelled': -1,
      'On Hold': 2,
    };
    return statusMap[status] || 0;
  };

  const currentStageIndex = order ? getCurrentStage(order.status) : 0;

  const centerState =
    'flex flex-1 flex-col items-center justify-center gap-4 px-gutter py-16 text-center min-h-[calc(100dvh-2rem)]';

  if (loading) {
    return (
      <div className="relative z-[1] flex min-h-dvh min-h-screen w-full flex-col bg-porcelain text-charcoal" role="main">
        <div className={centerState}>
          <div
            className="h-10 w-10 animate-spin rounded-full border-2 border-divider-strong border-t-accent motion-reduce:animate-none"
            aria-hidden="true"
          />
          <p className="m-0 max-w-[36ch] text-[0.95rem] text-charcoal-soft">Loading your order details…</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="relative z-[1] flex min-h-dvh min-h-screen w-full flex-col bg-porcelain text-charcoal" role="main">
        <div className={centerState}>
          <AnimatedIcon name="error" size={64} />
          <h2 className="m-0 text-[1.75rem] font-bold text-charcoal">Order Not Found</h2>
          <p className="m-0 max-w-[36ch] text-[0.95rem] text-charcoal-soft">{error || 'We couldn\'t find an order with that ID.'}</p>
          <button type="button" className="btn btn--primary btn--large mt-3" onClick={() => onNavigate('home')}>
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-[1] flex min-h-dvh min-h-screen w-full flex-col bg-porcelain text-charcoal" role="main">
      <header className="sticky top-0 z-[100] h-[72px] border-b border-divider bg-porcelain">
        <div className="mx-auto flex h-full max-w-[960px] items-center px-gutter">
          <a
            href="#/"
            className="text-inherit no-underline"
            onClick={(e) => { e.preventDefault(); onNavigate('home'); }}
          >
            <span className="text-base font-bold tracking-[0.18em]">ALKEN</span>
          </a>
        </div>
      </header>

      <main className="mx-auto box-border w-full max-w-[960px] flex-1 px-gutter pb-16 pt-10">
        <div className="box-border w-full rounded-xl border border-divider-strong bg-surface p-8 min-[520px]:px-10 min-[520px]:py-12">
          <header className="mb-8 text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-accent/30 bg-accent/12 text-accent">
              <AnimatedIcon name="success" size={40} />
            </div>
            <h1 className="mb-2 text-[clamp(1.5rem,2.5vw,1.85rem)] font-bold text-charcoal">Order Successfully Placed!</h1>
            <p className="mx-auto m-0 max-w-[42ch] text-[0.95rem] leading-relaxed text-charcoal-soft">
              Thank you for your order. We&apos;ve sent a confirmation to your email.
            </p>
          </header>

          <div className="mb-8 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-[10px] border border-divider bg-porcelain px-5 py-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-charcoal-mute">Order ID</span>
            <span className="break-all font-mono text-[0.95rem] font-bold text-accent">{order.orderId}</span>
          </div>

          <section className="mb-8" aria-labelledby="timeline-heading">
            <h2 id="timeline-heading" className="mb-5 text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-charcoal-mute">
              Order Progress
            </h2>
            <ol className="m-0 flex w-full list-none items-start overflow-x-auto overscroll-x-contain p-0 pb-1">
              {ORDER_STAGES.map((stage, index) => {
                const isCompleted = index < currentStageIndex;
                const isCurrent = index === currentStageIndex;
                const isFuture = index > currentStageIndex;
                const isCancelled = order.status === 'Cancelled';
                const isOnHold = order.status === 'On Hold';
                const iconName = isCompleted ? 'check' : stage.icon;
                const iconColor = isCompleted ? '#120F17' : undefined;

                let iconRing =
                  'border-divider-strong bg-porcelain text-charcoal-mute';
                if (isCompleted) {
                  iconRing = 'border-accent bg-accent text-porcelain';
                } else if (isCurrent) {
                  iconRing = 'border-accent text-accent shadow-[0_0_0_4px_rgba(27,187,197,0.15)]';
                } else if (isCancelled) {
                  iconRing = 'border-error text-error';
                } else if (isOnHold) {
                  iconRing = 'border-[#d4a017] text-[#d4a017]';
                }

                let labelColor = 'text-charcoal-soft';
                if (isCurrent) labelColor = 'text-charcoal';
                if (isFuture) labelColor = 'text-charcoal-mute';

                return (
                  <li
                    key={stage.id}
                    className="relative flex min-w-[4.25rem] flex-1 flex-col items-center gap-[0.55rem] text-center min-[640px]:min-w-[4.5rem]"
                  >
                    <div className="relative flex h-9 w-full items-center">
                      <span
                        className={`relative z-[1] mx-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${iconRing}`}
                        aria-hidden="true"
                      >
                        <AnimatedIcon name={iconName} size={18} color={iconColor} />
                      </span>
                      {index < ORDER_STAGES.length - 1 && (
                        <span
                          className={`absolute top-1/2 right-[calc(-50%+18px)] left-[calc(50%+18px)] z-0 h-0.5 -translate-y-1/2 rounded-sm ${
                            isCompleted ? 'bg-accent' : 'bg-divider'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="flex flex-col items-center gap-[0.15rem] px-[0.15rem]">
                      <span className={`text-[0.65rem] font-semibold leading-snug tracking-wide min-[640px]:text-[0.72rem] ${labelColor}`}>
                        {stage.label}
                      </span>
                      {isCompleted && order.statusHistory && order.statusHistory[index] && (
                        <span className="text-[0.68rem] text-charcoal-mute">
                          {new Date(order.statusHistory[index].timestamp).toLocaleString('en-US', {
                            month: 'short', day: 'numeric'
                          })}
                        </span>
                      )}
                      {isCurrent && !order.statusHistory && (
                        <span className="text-[0.68rem] text-charcoal-mute">
                          {new Date(order.placedAt).toLocaleString('en-US', {
                            month: 'short', day: 'numeric'
                          })}
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <div className="mb-8 grid grid-cols-1 gap-4 min-[720px]:grid-cols-2">
            <article className="min-w-0 rounded-[10px] border border-divider bg-porcelain p-5">
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-mute">Order Summary</h3>
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-4">
                  <span className="shrink-0 text-[0.85rem] text-charcoal-mute">Order Date</span>
                  <span className="text-right text-[0.85rem] font-semibold break-words text-charcoal">
                    {new Date(order.placedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="shrink-0 text-[0.85rem] text-charcoal-mute">Payment Status</span>
                  <span className="text-right text-[0.85rem] font-semibold text-accent">
                    {paymentStatus || (order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Pending')}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="shrink-0 text-[0.85rem] text-charcoal-mute">Payment Method</span>
                  <span className="text-right text-[0.85rem] font-semibold break-words text-charcoal">
                    {order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod?.toUpperCase() || '—'}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="shrink-0 text-[0.85rem] text-charcoal-mute">Order Status</span>
                  <span className="text-right text-[0.85rem] font-semibold text-accent">{order.status}</span>
                </div>
              </div>
            </article>

            <article className="min-w-0 rounded-[10px] border border-divider bg-porcelain p-5">
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-mute">Delivery Details</h3>
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-4">
                  <span className="shrink-0 text-[0.85rem] text-charcoal-mute">Method</span>
                  <span className="text-right text-[0.85rem] font-semibold break-words text-charcoal">
                    {order.shippingInfo?.method === 'pickup' ? 'Store Pickup' : 'Home Delivery'}
                  </span>
                </div>
                {order.shippingInfo?.method !== 'pickup' && (
                  <>
                    <div className="flex items-start justify-between gap-4">
                      <span className="shrink-0 text-[0.85rem] text-charcoal-mute">Address</span>
                      <span className="text-right text-[0.85rem] font-semibold break-words text-charcoal">
                        {order.shipping?.address}, {order.shipping?.city}, {order.shippingInfo?.district}, {order.shippingInfo?.division}
                      </span>
                    </div>
                    {order.shippingInfo?.apartment && (
                      <div className="flex items-start justify-between gap-4">
                        <span className="shrink-0 text-[0.85rem] text-charcoal-mute">Apt/Building</span>
                        <span className="text-right text-[0.85rem] font-semibold break-words text-charcoal">{order.shippingInfo.apartment}</span>
                      </div>
                    )}
                    {order.shippingInfo?.instructions && (
                      <div className="flex items-start justify-between gap-4">
                        <span className="shrink-0 text-[0.85rem] text-charcoal-mute">Instructions</span>
                        <span className="text-right text-[0.85rem] font-semibold break-words text-charcoal">{order.shippingInfo.instructions}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </article>

            <article className="min-w-0 rounded-[10px] border border-divider bg-porcelain p-5">
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-mute">Products</h3>
              <div className="flex flex-col gap-[0.85rem]">
                {order.items?.map((item) => (
                  <div key={item.id} className="grid grid-cols-[56px_1fr_auto] items-center gap-[0.85rem]">
                    <img
                      className="h-14 w-14 rounded-lg border border-divider bg-surface object-cover"
                      src={item.imageUrl || ProductDB.getById(item.id)?.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      width="56"
                      height="56"
                    />
                    <div className="flex min-w-0 flex-col gap-[0.15rem]">
                      <span className="truncate text-sm font-semibold text-charcoal">{item.title}</span>
                      <span className="text-[0.8rem] text-charcoal-mute">× {item.qty}</span>
                    </div>
                    <span className="whitespace-nowrap text-sm font-bold text-charcoal">{formatPrice(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="min-w-0 rounded-[10px] border border-divider bg-porcelain p-5">
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-mute">Financial Summary</h3>
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-4">
                  <span className="shrink-0 text-[0.85rem] text-charcoal-mute">Subtotal</span>
                  <span className="text-right text-[0.85rem] font-semibold text-charcoal">{formatPrice(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex items-start justify-between gap-4">
                    <span className="shrink-0 text-[0.85rem] text-charcoal-mute">Discount</span>
                    <span className="text-right text-[0.85rem] font-semibold text-ok-text">-{formatPrice(order.discount)}</span>
                  </div>
                )}
                <div className="flex items-start justify-between gap-4">
                  <span className="shrink-0 text-[0.85rem] text-charcoal-mute">Delivery</span>
                  <span className="text-right text-[0.85rem] font-semibold text-charcoal">
                    {order.shippingInfo?.method === 'pickup' ? 'Free' : formatPrice(order.total - order.subtotal + (order.discount || 0))}
                  </span>
                </div>
                <div className="mt-1 flex items-start justify-between gap-4 border-t border-divider pt-3">
                  <span className="shrink-0 text-base font-bold text-charcoal">Total</span>
                  <span className="text-right text-base font-bold text-charcoal">{formatPrice(order.total)}</span>
                </div>
              </div>
            </article>
          </div>

          <div className="flex flex-col gap-3 min-[520px]:flex-row min-[520px]:justify-center">
            <button
              type="button"
              className="btn btn--primary btn--large min-[520px]:max-w-[280px] min-[520px]:flex-1 min-[520px]:justify-center"
              onClick={() => onNavigate('track-order', order?.orderId)}
            >
              <AnimatedIcon name="info" size={18} />
              Track My Order
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--large min-[520px]:max-w-[280px] min-[520px]:flex-1 min-[520px]:justify-center"
              onClick={() => onNavigate('home')}
            >
              <AnimatedIcon name="arrowUp" size={18} />
              Continue Shopping
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}