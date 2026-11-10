import { useState, useEffect } from 'react';
import { AuthDB } from '../auth';
import { ProductDB } from '../database';

const formatPrice = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2 });

const TRACKING_STAGES = [
  { id: 'placed', label: 'Order Placed', description: 'Your order has been received' },
  { id: 'confirmed', label: 'Order Confirmed', description: 'Our team has confirmed your order' },
  { id: 'processing', label: 'Processing', description: 'Your items are being prepared' },
  { id: 'ready', label: 'Ready for Dispatch', description: 'Order is packed and ready to ship' },
  { id: 'shipped', label: 'Shipped / Out for Delivery', description: 'Order is on its way to you' },
  { id: 'delivered', label: 'Delivered', description: 'Order has been delivered' },
];

const STAGE_DESCRIPTIONS = {
  placed: 'Your order has been received and is awaiting confirmation from our team.',
  confirmed: 'Your order has been confirmed and is being prepared for processing.',
  processing: 'Your items are being picked, packed, and prepared for shipment.',
  ready: 'Your order is packed and ready for dispatch from our warehouse.',
  shipped: 'Your order has been shipped and is on its way to you.',
  delivered: 'Your order has been successfully delivered.',
};

export default function TrackOrder({ onNavigate, orderId }) {
  const [formData, setFormData] = useState({
    orderId: orderId || '',
    phone: '',
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSearching, setIsSearching] = useState(false);
  const [order, setOrder] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Normalize to '01XXXXXXXXX': '+8801...' or '8801...' → '01...'; keep '01...' as-is.
  const normalizePhone = (raw) => {
    const digits = String(raw || '').replace(/\D/g, '');
    if (digits.startsWith('880')) return '0' + digits.slice(3);
    if (digits.startsWith('01')) return digits;
    if (digits.length >= 10) return '0' + digits.slice(-10);
    return digits;
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.orderId.trim()) newErrors.orderId = 'Order ID is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    else if (!/^01[0-9]{9}$/.test(normalizePhone(formData.phone))) newErrors.phone = 'Enter a valid Bangladeshi mobile number';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
    }
    if (notFound || searchError) {
      setNotFound(false);
      setSearchError(null);
    }
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const searchOrder = async () => {
    if (!validateForm()) return;
    setIsSearching(true);
    setNotFound(false);
    setSearchError(null);

    try {
      const user = AuthDB.currentUser();
      let orders = [];

      if (user) {
        orders = AuthDB.myOrders();
      } else {
        try {
          const stored = localStorage.getItem('alken_orders');
          if (stored) {
            const allOrders = JSON.parse(stored);
            const normalizedPhone = normalizePhone(formData.phone.trim());
            orders = allOrders.filter(o =>
              o.orderId === formData.orderId.trim().toUpperCase() &&
              normalizePhone(o.shipping?.phone || '') === normalizedPhone
            );
          }
        } catch (_) {
          orders = [];
        }
      }

      const normalizedPhone = normalizePhone(formData.phone.trim());
      const found = orders.find(o =>
        o.orderId === formData.orderId.trim().toUpperCase() &&
        normalizePhone(o.shipping?.phone || '') === normalizedPhone
      );

      if (found) {
        setOrder(found);
        setNotFound(false);
      } else {
        setNotFound(true);
        setOrder(null);
      }
    } catch (e) {
      setSearchError('Failed to search for order. Please try again.');
      setOrder(null);
    } finally {
      setIsSearching(false);
    }
  };

  const refreshOrder = async () => {
    if (!order) return;
    setRefreshing(true);
    try {
      const stored = localStorage.getItem('alken_orders');
      if (stored) {
        const allOrders = JSON.parse(stored);
        const updated = allOrders.find(o => o.orderId === order.orderId);
        if (updated) {
          setOrder(updated);
        }
      }
    } catch (e) {
      console.error('Failed to refresh order:', e);
    } finally {
      setRefreshing(false);
    }
  };

  const clearSearch = () => {
    setFormData({ orderId: '', phone: '' });
    setOrder(null);
    setNotFound(false);
    setSearchError(null);
    setErrors({});
    setTouched({});
  };

  const getStageInfo = (status) => {
    const stageMap = {
      'Processing': { stage: 'processing', label: 'Processing' },
      'Confirmed': { stage: 'confirmed', label: 'Confirmed' },
      'Ready for Dispatch': { stage: 'ready', label: 'Ready for Dispatch' },
      'Shipped': { stage: 'shipped', label: 'Shipped' },
      'Out for Delivery': { stage: 'shipped', label: 'Shipped' },
      'Delivered': { stage: 'delivered', label: 'Delivered' },
      'Cancelled': { stage: 'cancelled', label: 'Cancelled' },
      'On Hold': { stage: 'on-hold', label: 'On Hold' },
    };
    return stageMap[status] || { stage: 'placed', label: 'Order Placed' };
  };

  const currentStageInfo = order ? getStageInfo(order.status) : { stage: 'placed', label: 'Order Placed' };
  const stageIndex = TRACKING_STAGES.findIndex(s => s.id === currentStageInfo.stage);

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  const formatCurrency = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2 });

  return (
    <div className="track-order-page" role="main">
      <header className="track-order__header">
        <div className="track-order__header-inner">
          <a href="#/" className="track-order__logo" onClick={(e) => { e.preventDefault(); onNavigate('home'); }}>
            <span className="brand__mark">ALKEN</span>
          </a>
        </div>
      </header>

      <main className="track-order__main">
        {!order && !notFound && (
          <section className="track-order__search" aria-labelledby="search-heading">
            <header className="track-order__search-header">
              <h1 id="search-heading" className="track-order__title">Track Your Order</h1>
              <p className="track-order__subtitle">Stay updated on your order, from confirmation to delivery.</p>
            </header>

            <form className="track-order__form" onSubmit={(e) => { e.preventDefault(); searchOrder(); }}>
              <div className="track-order__form-group">
                <label htmlFor="orderId" className="track-order__label">Order ID</label>
                <input
                  type="text"
                  id="orderId"
                  name="orderId"
                  value={formData.orderId}
                  onChange={(e) => handleChange('orderId', e.target.value.toUpperCase())}
                  onBlur={() => handleBlur('orderId')}
                  placeholder="CA-ABC123"
                  autoComplete="off"
                  aria-invalid={!!errors.orderId}
                  aria-describedby={errors.orderId ? 'orderId-error' : undefined}
                  disabled={isSearching}
                />
                {errors.orderId && <span id="orderId-error" className="track-order__error">{errors.orderId}</span>}
                <span className="track-order__hint">Example: CA-ABC123</span>
              </div>

              <div className="track-order__form-group">
                <label htmlFor="phone" className="track-order__label">Phone Number</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  onBlur={() => handleBlur('phone')}
                  placeholder="+880 1XXX XXXXXX"
                  autoComplete="tel"
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? 'phone-error' : 'phone-hint'}
                  disabled={isSearching}
                />
                {errors.phone && <span id="phone-error" className="track-order__error">{errors.phone}</span>}
                <span id="phone-hint" className="track-order__hint">Phone number used when placing the order</span>
              </div>

              <button
                type="submit"
                className="btn btn--primary btn--large track-order__submit"
                disabled={isSearching}
                aria-busy={isSearching}
              >
                {isSearching ? (
                  <>
                    <svg className="btn__spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" strokeOpacity="0.25"/>
                      <path d="M12 2a10 10 0 0 1 10 10" strokeOpacity="1">
                        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/>
                      </path>
                    </svg>
                    Searching...
                  </>
                ) : (
                  <>
                    Track Order
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="10"/>
                      <path d="M12 16v-4M12 8h.01"/>
                    </svg>
                  </>
                )}
              </button>

              {searchError && (
                <div className="track-order__error" role="alert">
                  {searchError}
                </div>
              )}
            </form>
          </section>
        )}

        {notFound && !order && (
          <section className="track-order__not-found" aria-labelledby="not-found-heading">
            <div className="track-order__not-found-card">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <circle cx="12" cy="12" r="10"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
              <h2 id="not-found-heading">Order Not Found</h2>
              <p>We couldn't find an order matching that Order ID and phone number.</p>
              <p className="track-order__not-found-hint">Please double-check your Order ID and phone number, then try again.</p>
              <button type="button" className="btn btn--ghost btn--large" onClick={clearSearch}>
                Search Again
              </button>
            </div>
          </section>
        )}

        {order && (
          <section className="track-order__result" aria-labelledby="result-heading">
            <header className="track-order__result-header">
              <div className="track-order__result-header-left">
                <h1 id="result-heading" className="track-order__result-title">Order Tracking</h1>
                <p className="track-order__result-subtitle">Real-time updates on your order <strong>{order.orderId}</strong></p>
              </div>
              <div className="track-order__result-header-right">
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={refreshOrder}
                  disabled={refreshing}
                  aria-busy={refreshing}
                >
                  {refreshing ? (
                    <>
                      <svg className="btn__spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" strokeOpacity="0.25"/>
                        <path d="M12 2a10 10 0 0 1 10 10" strokeOpacity="1">
                          <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/>
                        </path>
                      </svg>
                      Refreshing...
                    </>
                  ) : (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <polyline points="1 4 1 10 7 10"/>
                        <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
                      </svg>
                      Refresh
                    </>
                  )}
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={clearSearch}>
                  New Search
                </button>
              </div>
            </header>

            {/* Visual Timeline */}
            <section className="track-order__timeline" aria-labelledby="timeline-heading">
              <h2 id="timeline-heading" className="track-order__timeline-title">Order Progress</h2>
              <div className="track-order__timeline-track">
                {TRACKING_STAGES.map((stage, index) => {
                  const isCompleted = index < stageIndex;
                  const isCurrent = index === stageIndex;
                  const isFuture = index > stageIndex;
                  const isCancelled = order.status === 'Cancelled';
                  const isOnHold = order.status === 'On Hold';

                  return (
                    <div key={stage.id} className={`track-order__timeline-item ${isCompleted ? 'is-completed' : ''} ${isCurrent ? 'is-current' : ''} ${isFuture ? 'is-future' : ''} ${isCancelled ? 'is-cancelled' : ''} ${isOnHold ? 'is-on-hold' : ''}`}>
                      <div className="track-order__timeline-marker">
                        <span className="track-order__timeline-icon" aria-hidden="true">
                          {isCompleted ? (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                              <polyline points="20 6 9 17 4 12"/>
                            </svg>
                          ) : (
                            <span className="track-order__stage-number">{index + 1}</span>
                          )}
                        </span>
                        {index < TRACKING_STAGES.length - 1 && (
                          <span className="track-order__timeline-line" aria-hidden="true" />
                        )}
                      </div>
                      <div className="track-order__timeline-content">
                        <span className="track-order__timeline-label">{stage.label}</span>
                        <span className="track-order__timeline-description">{stage.description}</span>
                        {isCompleted && order.statusHistory && order.statusHistory[index] && (
                          <span className="track-order__timeline-date">
                            {formatDate(order.statusHistory[index].timestamp)}
                          </span>
                        )}
                        {isCurrent && !order.statusHistory && (
                          <span className="track-order__timeline-date">
                            {formatDate(order.placedAt)}
                          </span>
                        )}
                        {(isCompleted || isCurrent) && order.statusHistory && order.statusHistory[index]?.note && (
                          <span className="track-order__timeline-note">{order.statusHistory[index].note}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {order.status === 'Cancelled' && (
                <div className="track-order__cancelled-notice" role="alert">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="15" y1="9" x2="9" y2="15"/>
                    <line x1="9" y1="9" x2="15" y2="15"/>
                  </svg>
                  <span>This order has been cancelled.</span>
                  {order.cancellationReason && <p>Reason: {order.cancellationReason}</p>}
                </div>
              )}

              {order.status === 'On Hold' && (
                <div className="track-order__hold-notice" role="note">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="2" y="4" width="20" height="16" rx="2"/>
                    <line x1="10" y1="4" x2="10" y2="20"/>
                    <line x1="14" y1="4" x2="14" y2="20"/>
                  </svg>
                  <span>This order is currently on hold.</span>
                  {order.holdReason && <p>Reason: {order.holdReason}</p>}
                </div>
              )}

              {order.status === 'Delivered' && (
                <div className="track-order__delivered-notice" role="status">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="16 8 12 12 8 16"/>
                  </svg>
                  <span>Your order has been delivered successfully!</span>
                  {order.deliveredAt && <p>Delivered on {formatDate(order.deliveredAt)}</p>}
                </div>
              )}

              {!order.statusHistory && order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                <div className="track-order__pending-notice" role="note">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 16v-4M12 8h.01"/>
                  </svg>
                  <p>{STAGE_DESCRIPTIONS[currentStageInfo.stage]}</p>
                </div>
              )}
            </section>

            {/* Order Details Cards */}
            <section className="track-order__details" aria-labelledby="details-heading">
              <h2 id="details-heading" className="track-order__details-title">Order Details</h2>
              <div className="track-order__details-grid">
                <article className="track-order__detail-card">
                  <h3 className="track-order__detail-title">Order Summary</h3>
                  <div className="track-order__detail-content">
                    <div className="track-order__detail-row">
                      <span className="track-order__detail-label">Order ID</span>
                      <span className="track-order__detail-value">{order.orderId}</span>
                    </div>
                    <div className="track-order__detail-row">
                      <span className="track-order__detail-label">Order Date</span>
                      <span className="track-order__detail-value">{formatDate(order.placedAt)}</span>
                    </div>
                    <div className="track-order__detail-row">
                      <span className="track-order__detail-label">Payment Status</span>
                      <span className="track-order__detail-value track-order__status--payment">
                        {order.paymentStatus || (order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Pending')}
                      </span>
                    </div>
                    <div className="track-order__detail-row">
                      <span className="track-order__detail-label">Payment Method</span>
                      <span className="track-order__detail-value">
                        {order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod?.toUpperCase() || '—'}
                      </span>
                    </div>
                    <div className="track-order__detail-row">
                      <span className="track-order__detail-label">Order Status</span>
                      <span className="track-order__detail-value track-order__status--order">
                        {order.status}
                      </span>
                    </div>
                  </div>
                </article>

                <article className="track-order__detail-card">
                  <h3 className="track-order__detail-title">Delivery Details</h3>
                  <div className="track-order__detail-content">
                    <div className="track-order__detail-row">
                      <span className="track-order__detail-label">Method</span>
                      <span className="track-order__detail-value">
                        {order.shippingInfo?.method === 'pickup' ? 'Store Pickup' : 'Home Delivery'}
                      </span>
                    </div>
                    {order.shippingInfo?.method !== 'pickup' && (
                      <>
                        <div className="track-order__detail-row">
                          <span className="track-order__detail-label">Address</span>
                          <span className="track-order__detail-value">
                            {order.shipping?.address}, {order.shipping?.city}, {order.shippingInfo?.district}, {order.shippingInfo?.division}
                          </span>
                        </div>
                        {order.shippingInfo?.apartment && (
                          <div className="track-order__detail-row">
                            <span className="track-order__detail-label">Apt/Building</span>
                            <span className="track-order__detail-value">{order.shippingInfo.apartment}</span>
                          </div>
                        )}
                        {order.shippingInfo?.instructions && (
                          <div className="track-order__detail-row">
                            <span className="track-order__detail-label">Instructions</span>
                            <span className="track-order__detail-value">{order.shippingInfo.instructions}</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </article>

                <article className="track-order__detail-card">
                  <h3 className="track-order__detail-title">Products</h3>
                  <div className="track-order__items">
                    {order.items?.map((item) => (
                      <div key={item.id} className="track-order__item">
                        <img className="track-order__item-img" src={item.imageUrl || ProductDB.getById(item.id)?.imageUrl} alt={item.title} loading="lazy" width="56" height="56" />
                        <div className="track-order__item-info">
                          <span className="track-order__item-name">{item.title}</span>
                          <span className="track-order__item-qty">× {item.qty}</span>
                        </div>
                        <span className="track-order__item-price">{formatCurrency(item.price * item.qty)}</span>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="track-order__detail-card">
                  <h3 className="track-order__detail-title">Financial Summary</h3>
                  <div className="track-order__detail-content">
                    <div className="track-order__detail-row">
                      <span className="track-order__detail-label">Subtotal</span>
                      <span className="track-order__detail-value">{formatCurrency(order.subtotal)}</span>
                    </div>
                    {order.discount > 0 && (
                      <div className="track-order__detail-row track-order__detail-row--discount">
                        <span className="track-order__detail-label">Discount</span>
                        <span className="track-order__detail-value">-{formatCurrency(order.discount)}</span>
                      </div>
                    )}
                    <div className="track-order__detail-row">
                      <span className="track-order__detail-label">Delivery</span>
                      <span className="track-order__detail-value">{order.shippingInfo?.method === 'pickup' ? 'Free' : formatCurrency(order.total - order.subtotal + (order.discount || 0))}</span>
                    </div>
                    <div className="track-order__detail-row track-order__detail-row--total">
                      <span className="track-order__detail-label">Total</span>
                      <span className="track-order__detail-value">{formatCurrency(order.total)}</span>
                    </div>
                  </div>
                </article>
              </div>
            </section>

            {/* Actions */}
            <div className="track-order__actions">
              <button type="button" className="btn btn--primary btn--large" onClick={() => onNavigate('track-order')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"/>
                  <path d="M12 16v-4M12 8h.01"/>
                </svg>
                Track Another Order
              </button>
              <button type="button" className="btn btn--ghost btn--large" onClick={() => onNavigate('home')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <line x1="12" y1="19" x2="12" y2="5"/>
                  <polyline points="5 12 12 5 19 12"/>
                </svg>
                Continue Shopping
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}