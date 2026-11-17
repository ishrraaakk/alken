import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthDB } from '../lib/auth';
import { ProductDB } from '../lib/database';

const STATUS_ORDER = [
  'New',
  'Awaiting Confirmation',
  'Confirmed',
  'Processing',
  'Ready for Dispatch',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'On Hold',
  'Cancelled'
];

const TRACKING_STEPS = [
  { key: 'placed', label: 'Order Placed', internal: ['New', 'Awaiting Confirmation', 'Confirmed'] },
  { key: 'processing', label: 'Processing', internal: ['Processing'] },
  { key: 'dispatched', label: 'Ready for Dispatch', internal: ['Ready for Dispatch'] },
  { key: 'shipped', label: 'Shipped', internal: ['Shipped'] },
  { key: 'transit', label: 'In Transit', internal: ['Out for Delivery'] },
  { key: 'delivered', label: 'Delivered', internal: ['Delivered'] }
];

const STATUS_COLORS = {
  new: { bg: 'rgba(27,187,197,0.15)', text: '#1BBBC5', border: '#1BBBC5' },
  confirmed: { bg: 'rgba(34,197,94,0.15)', text: '#22C55E', border: '#22C55E' },
  processing: { bg: 'rgba(249,115,22,0.15)', text: '#F97316', border: '#F97316' },
  dispatched: { bg: 'rgba(249,115,22,0.15)', text: '#F97316', border: '#F97316' },
  shipped: { bg: 'rgba(59,130,246,0.15)', text: '#3B82F6', border: '#3B82F6' },
  transit: { bg: 'rgba(59,130,246,0.15)', text: '#3B82F6', border: '#3B82F6' },
  delivered: { bg: 'rgba(34,197,94,0.15)', text: '#22C55E', border: '#22C55E' },
  'on-hold': { bg: 'rgba(249,115,22,0.15)', text: '#F97316', border: '#F97316' },
  cancelled: { bg: 'rgba(239,68,68,0.15)', text: '#EF4444', border: '#EF4444' }
};

function getStatusKey(status) {
  const s = String(status || '').toLowerCase().replace(/[^a-z]/g, '-');
  return s;
}

function mapStatusToStep(status) {
  const s = String(status || '');
  for (let i = 0; i < TRACKING_STEPS.length; i++) {
    if (TRACKING_STEPS[i].internal.includes(s)) return i;
  }
  return 0;
}

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch { return iso; }
}

function formatDateTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch { return iso; }
}

function getStatusColors(status) {
  return STATUS_COLORS[getStatusKey(status)] || STATUS_COLORS.new;
}

export default function TrackOrderPage({ onNavigate }) {
  const [orderIdInput, setOrderIdInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [activeOrder, setActiveOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [toast, setToast] = useState(null);
  const [focusedField, setFocusedField] = useState(null);
  const [viewState, setViewState] = useState('initial'); // initial, loading, error, not-found, verification, result
  const [lastLookup, setLastLookup] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const copyToClipboard = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    showToast('Tracking number copied to clipboard');
  }, [showToast]);

  const handleSearch = useCallback(async (e, targetId) => {
    if (e) e.preventDefault();
    const queryId = (targetId || orderIdInput).trim().toUpperCase();
    const queryPhone = phoneInput.trim();

    if (!queryId) {
      setErrorMsg('Please enter a valid Order ID');
      return;
    }

    setErrorMsg('');
    setIsLoading(true);
    setViewState('loading');

    try {
      // Simulate API delay
      await new Promise(r => setTimeout(r, 600));

      const result = AuthDB.lookupOrder(queryId, queryPhone);

      if (!result) {
        setViewState('not-found');
        setErrorMsg(`No order found for "${queryId}". Please check your Order ID and try again.`);
      } else if (result.verificationRequired) {
        setViewState('verification');
        setErrorMsg('Please enter the phone number associated with this order to view tracking details.');
      } else {
        setActiveOrder(result);
        setViewState('result');
        setLastLookup(queryId);
      }
    } catch (err) {
      setViewState('error');
      setErrorMsg('We couldn\'t retrieve your tracking information. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [orderIdInput, phoneInput]);

  const handleRetry = useCallback(() => {
    setViewState('initial');
    setErrorMsg('');
  }, []);

  return (
    <div className="tracking-page">
      {/* Global Header is rendered by App.jsx - do not duplicate */}

      {/* Main Content */}
      <main className="tracking-main">
        <div className="tracking-container">
          {/* Page Introduction */}
          <section className="tracking-intro" aria-labelledby="tracking-heading">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <ol>
                <li><a href="#/" onClick={(e) => { e.preventDefault(); onNavigate('home'); }}>Home</a></li>
                <li className="separator" aria-hidden="true">/</li>
                <li aria-current="page">Track Order</li>
              </ol>
            </nav>

            <span className="eyebrow">ORDER SUPPORT / PARCEL TRACKING</span>

            <h1 id="tracking-heading" className="tracking-title">
              Track your order.
            </h1>

            <p className="tracking-description">
              Stay informed about your shipment, from confirmation to delivery.
            </p>
          </section>

          {/* Lookup Form / Results */}
          <section className="tracking-form-section" aria-labelledby="lookup-heading">
            <AnimatePresence mode="popLayout">
              {(viewState === 'initial' || viewState === 'error' || viewState === 'not-found' || viewState === 'verification') && (
                <motion.div
                  key="lookup"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="tracking-lookup"
                >
                  <div className="tracking-lookup__header">
                    <h2 id="lookup-heading" className="tracking-lookup__title">Find your shipment</h2>
                    <p className="tracking-lookup__description">Enter your order details to check the latest delivery status.</p>
                  </div>

                  <form onSubmit={(e) => handleSearch(e)} className="tracking-lookup__form" noValidate>
                    <div className="form-row">
                      <div className="form-field">
                        <label htmlFor="order-id" className="form-label">
                          Order ID <span className="required" aria-hidden="true">*</span>
                        </label>
                        <input
                          id="order-id"
                          type="text"
                          placeholder="e.g. CA-DEMO01"
                          value={orderIdInput}
                          onChange={(e) => setOrderIdInput(e.target.value)}
                          onFocus={() => setFocusedField('orderId')}
                          onBlur={() => setFocusedField(null)}
                          className={`form-input ${focusedField === 'orderId' ? 'focused' : ''} ${errorMsg && viewState !== 'loading' ? 'error' : ''}`}
                          autoComplete="off"
                          autoCapitalize="characters"
                          disabled={isLoading}
                          aria-describedby={errorMsg && viewState !== 'loading' ? 'order-id-error' : undefined}
                        />
                        {errorMsg && viewState !== 'loading' && (
                          <p id="order-id-error" className="form-error" role="alert">{errorMsg}</p>
                        )}
                      </div>

                      <div className="form-field">
                        <label htmlFor="phone" className="form-label">
                          Phone Number <span className="optional">(Optional)</span>
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          placeholder="+880 1XXX XXXXXX"
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(e.target.value)}
                          onFocus={() => setFocusedField('phone')}
                          onBlur={() => setFocusedField(null)}
                          className={`form-input ${focusedField === 'phone' ? 'focused' : ''}`}
                          autoComplete="tel"
                          inputMode="tel"
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading || !orderIdInput.trim()}
                      className="btn btn--primary btn--track"
                    >
                      {isLoading ? (
                        <>
                          <svg className="btn__spinner" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Searching...
                        </>
                      ) : (
                        <>
                          <span>Track Order</span>
                          <svg className="btn__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M14 5l7 7m0 0l-7 7m7-7H3" />
                          </svg>
                        </>
                      )}
                    </button>
                  </form>

                  {viewState === 'not-found' && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="tracking-notice tracking-notice--error"
                      role="alert"
                    >
                      <svg className="notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      <div className="notice-content">
                        <p className="notice-title">Order Not Found</p>
                        <p className="notice-description">We couldn&apos;t find an order matching that ID. Please double-check your Order ID and try again.</p>
                      </div>
                    </motion.div>
                  )}

                  {viewState === 'error' && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="tracking-notice tracking-notice--error"
                      role="alert"
                    >
                      <svg className="notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      <div className="notice-content">
                        <p className="notice-title">Unable to Retrieve Tracking</p>
                        <p className="notice-description">We couldn&apos;t retrieve your tracking information right now. Please try again in a moment.</p>
                      </div>
                      <button type="button" onClick={handleRetry} className="btn btn--ghost btn--sm notice-retry">Try Again</button>
                    </motion.div>
                  )}

                  {viewState === 'verification' && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="tracking-notice tracking-notice--verification"
                      role="alert"
                    >
                      <svg className="notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="M9 12l2 2 4-4" />
                      </svg>
                      <div className="notice-content">
                        <p className="notice-title">Verification Required</p>
                        <p className="notice-description">For security, please enter the phone number associated with this order to view tracking details.</p>
                      </div>
                    </motion.div>
                  )}

                  {viewState === 'initial' && (
                    <div className="tracking-lookup__help">
                      <p>Your Order ID can be found in your order confirmation email.</p>
                      <a href="#contact" onClick={(e) => { e.preventDefault(); onNavigate('contact'); }} className="help-link">Contact support if you need assistance →</a>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Loading State */}
              {viewState === 'loading' && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="tracking-loading"
                  role="status"
                  aria-live="polite"
                >
                  <svg className="loading-spinner" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <p>Looking up your order...</p>
                </motion.div>
              )}

              {/* Results State */}
              {viewState === 'result' && activeOrder && (
                <motion.div
                  key={activeOrder.orderId}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="tracking-result"
                >
                  <TrackingResult
                    order={activeOrder}
                    onNewSearch={() => {
                      setActiveOrder(null);
                      setViewState('initial');
                      setOrderIdInput('');
                      setPhoneInput('');
                      setErrorMsg('');
                    }}
                    onNavigate={onNavigate}
                    copyToClipboard={copyToClipboard}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="toast toast--success"
            role="status"
            aria-live="polite"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Footer is rendered by App.jsx - do not duplicate */}
    </div>
  );
}

function TrackingResult({ order, onNewSearch, onNavigate, copyToClipboard }) {
  const stepIndex = mapStatusToStep(order.status);
  const colors = getStatusColors(order.status);
  const items = order.items || [];
  const statusHistory = order.statusHistory || [];
  const hasCarrier = order.trackingNumber && order.trackingNumber !== 'N/A';

  // Build timeline from statusHistory
  const timelineEvents = statusHistory
    .slice()
    .reverse()
    .map((h, i) => ({
      id: `event-${i}`,
      title: h.newStatus,
      description: h.note || '',
      timestamp: h.timestamp,
      isLatest: i === 0
    }));

  // If no history, create from status
  if (timelineEvents.length === 0) {
    timelineEvents.push({
      id: 'event-0',
      title: order.status,
      description: 'Order status updated',
      timestamp: order.statusUpdated || order.placedAt,
      isLatest: true
    });
  }

  return (
    <div className="tracking-result__wrapper">
      {/* Status Header */}
      <div className="tracking-result__header" style={{ '--status-color': colors.text, '--status-bg': colors.bg, '--status-border': colors.border }}>
        <div className="tracking-result__header-main">
          <div className="tracking-result__header-top">
            <span className="tracking-result__label">Tracking Result</span>
            <span className="tracking-result__status-badge" style={{ background: colors.bg, color: colors.text, borderColor: colors.border }}>
              {order.status}
            </span>
          </div>
          <h2 className="tracking-result__order-id">{order.orderId}</h2>
          <p className="tracking-result__meta">
            {hasCarrier && (
              <>
                Carrier: <strong>{order.carrier || 'Standard Express'}</strong>
                {' • '}
                Tracking: <code className="tracking-number" onClick={() => copyToClipboard(order.trackingNumber)} title="Click to copy">{order.trackingNumber}</code>
              </>
            )}
            {!hasCarrier && (
              <>
                <span className="no-carrier">No carrier assigned yet</span>
              </>
            )}
          </p>
        </div>

        {order.estimatedDelivery && (
          <div className="tracking-result__eta">
            <span className="eta-label">Estimated Delivery</span>
            <span className="eta-value">{formatDate(order.estimatedDelivery)}</span>
          </div>
        )}
      </div>

      {/* Progress Stepper */}
      <div className="tracking-result__progress">
        <div className="progress-stepper" role="list" aria-label="Shipment progress">
          {TRACKING_STEPS.map((step, idx) => {
            const isCompleted = idx < stepIndex;
            const isCurrent = idx === stepIndex && order.status !== 'Delivered' && order.status !== 'Cancelled';
            const isDelivered = order.status === 'Delivered' && idx === TRACKING_STEPS.length - 1;

            return (
              <div key={step.key} className={`progress-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''} ${isDelivered ? 'completed' : ''}`} role="listitem">
                <div className="progress-step__line">
                  {idx < TRACKING_STEPS.length - 1 && (
                    <span className="progress-step__connector" style={{ background: isCompleted ? 'var(--color-accent)' : 'var(--color-divider)' }} />
                  )}
                </div>
                <div className="progress-step__node">
                  {isCompleted ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  ) : isCurrent ? (
                    <span className="progress-step__pulse" />
                  ) : (
                    <span className="progress-step__number">{idx + 1}</span>
                  )}
                </div>
                <span className="progress-step__label">{step.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      <div className="tracking-result__grid">
        {/* Left: Timeline */}
        <div className="tracking-result__timeline">
          <h3 className="section-heading">Shipment Updates</h3>
          <p className="section-description">Follow the latest recorded updates for your order.</p>

          <div className="timeline" role="list" aria-label="Shipment timeline">
            {timelineEvents.map((event, idx) => (
              <motion.article
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + idx * 0.08, duration: 0.3 }}
                className={`timeline-event ${event.isLatest ? 'latest' : ''}`}
                role="listitem"
              >
                <div className="timeline-event__marker">
                  <span className="timeline-event__dot" style={{ background: event.isLatest ? 'var(--color-accent)' : 'var(--color-divider)' }} />
                  <span className="timeline-event__line" />
                </div>
                <div className="timeline-event__content">
                  <div className="timeline-event__header">
                    <h4 className="timeline-event__title">{event.title}</h4>
                    <time className="timeline-event__time" dateTime={event.timestamp}>{formatDateTime(event.timestamp)}</time>
                  </div>
                  {event.description && (
                    <p className="timeline-event__description">{event.description}</p>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Right: Details Sidebar */}
        <aside className="tracking-result__sidebar">
          {/* Shipment Details */}
          <section className="sidebar-card" aria-labelledby="shipment-details-heading">
            <h3 id="shipment-details-heading" className="sidebar-card__title">Shipment Details</h3>
            <dl className="sidebar-card__details">
              {hasCarrier && order.carrier && (
                <div className="detail-row">
                  <dt>Carrier</dt>
                  <dd>{order.carrier}</dd>
                </div>
              )}
              {hasCarrier && order.trackingNumber && (
                <div className="detail-row tracking-number-row">
                  <dt>Tracking Number</dt>
                  <dd>
                    <div className="tracking-number-copy">
                      <code onClick={() => copyToClipboard(order.trackingNumber)} title="Click to copy">{order.trackingNumber}</code>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(order.trackingNumber)}
                        className="copy-btn"
                        aria-label="Copy tracking number"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                          <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                        </svg>
                      </button>
                    </div>
                  </dd>
                </div>
              )}
              {order.shippedAt && (
                <div className="detail-row">
                  <dt>Dispatched</dt>
                  <dd>{formatDateTime(order.shippedAt)}</dd>
                </div>
              )}
              {order.estimatedDelivery && (
                <div className="detail-row">
                  <dt>Estimated Delivery</dt>
                  <dd><strong>{formatDate(order.estimatedDelivery)}</strong></dd>
                </div>
              )}
              {order.deliveredAt && (
                <div className="detail-row">
                  <dt>Delivered</dt>
                  <dd>{formatDateTime(order.deliveredAt)}</dd>
                </div>
              )}
              {order.shipping && (
                <div className="detail-row">
                  <dt>Delivery To</dt>
                  <dd>{order.shipping.city}, {order.shipping.country}</dd>
                </div>
              )}
            </dl>

            {hasCarrier && order.carrierTrackingUrl && (
              <a href={order.carrierTrackingUrl} target="_blank" rel="noopener noreferrer" className="sidebar-card__carrier-link">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
                Track on {order.carrier} website →
              </a>
            )}
          </section>

          {/* Order Summary */}
          <section className="sidebar-card" aria-labelledby="order-summary-heading">
            <h3 id="order-summary-heading" className="sidebar-card__title">Order Summary</h3>
            <div className="sidebar-card__items">
              {items.map((item, i) => (
                <article key={i} className="sidebar-item">
                  <img src={item.imageUrl} alt={item.title} className="sidebar-item__image" loading="lazy" />
                  <div className="sidebar-item__info">
                    <h4 className="sidebar-item__name">{item.title}</h4>
                    {item.variant && <p className="sidebar-item__variant">{item.variant}</p>}
                    <p className="sidebar-item__qty">Qty: {item.qty}</p>
                  </div>
                  <span className="sidebar-item__price">${item.price.toFixed(2)}</span>
                </article>
              ))}
            </div>
            <div className="sidebar-card__totals">
              <div className="total-row"><span>Subtotal</span><span>${order.subtotal.toFixed(2)}</span></div>
              <div className="total-row"><span>Shipping</span><span>${order.shippingCost?.toFixed(2) || '0.00'}</span></div>
              <div className="total-row"><span>Tax</span><span>${order.tax?.toFixed(2) || '0.00'}</span></div>
              <div className="total-row total-row--final"><span>Total</span><span>${order.total.toFixed(2)}</span></div>
            </div>
          </section>

          {/* Need Help */}
          <section className="sidebar-card sidebar-card--help" aria-labelledby="help-heading">
            <h3 id="help-heading" className="sidebar-card__title">Need Help?</h3>
            <p className="sidebar-card__help-text">Have a question about your delivery? Our support team is here to help.</p>
            <a href="#contact" onClick={(e) => { e.preventDefault(); onNavigate('contact'); }} className="btn btn--primary btn--block">Contact Support</a>
            <a href="https://wa.me/15550123456?text=Hi%20ALKEN%20TECH%20SERVICES" target="_blank" rel="noopener" className="btn btn--ghost btn--block">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              WhatsApp Support
            </a>
          </section>
        </aside>
      </div>

      {/* New Search */}
      <div className="tracking-result__new-search">
        <button type="button" onClick={onNewSearch} className="btn btn--ghost">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 19a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2z" />
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
          Track Another Order
        </button>
      </div>
    </div>
  );
}