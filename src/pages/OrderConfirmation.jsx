import { useState, useEffect } from 'react';
import { AuthDB } from '../lib/auth';
import { ProductDB } from '../lib/database';
import AnimatedIcon from '../components/AnimatedIcon';
import './OrderConfirmation.css';

const formatPrice = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2 });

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
          // For guest users, check localStorage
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

  if (loading) {
    return (
      <div className="order-confirmation-page" role="main">
        <div className="order-confirmation__loading">
          <div className="order-confirmation__spinner" aria-hidden="true"></div>
          <p>Loading your order details…</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-confirmation-page" role="main">
        <div className="order-confirmation__error">
          <AnimatedIcon name="error" size={64} />
          <h2>Order Not Found</h2>
          <p>{error || 'We couldn\'t find an order with that ID.'}</p>
          <button type="button" className="btn btn--primary btn--large" onClick={() => onNavigate('home')}>
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  const currentStage = ORDER_STAGES[currentStageIndex] || ORDER_STAGES[0];

  return (
    <div className="order-confirmation-page" role="main">
      <header className="order-confirmation__header">
        <div className="order-confirmation__header-inner">
          <a href="#/" className="order-confirmation__logo" onClick={(e) => { e.preventDefault(); onNavigate('home'); }}>
            <span className="brand__mark">ALKEN</span>
          </a>
        </div>
      </header>

      <main className="order-confirmation__main">
        <div className="order-confirmation__card">
          <header className="order-confirmation__success">
            <div className="order-confirmation__icon">
              <AnimatedIcon name="success" size={40} />
            </div>
            <h1 className="order-confirmation__title">Order Successfully Placed!</h1>
            <p className="order-confirmation__message">Thank you for your order. We've sent a confirmation to your email.</p>
          </header>

          <div className="order-confirmation__order-id">
            <span className="order-confirmation__order-label">Order ID</span>
            <span className="order-confirmation__order-value">{order.orderId}</span>
          </div>

          {/* Visual Timeline */}
          <section className="order-confirmation__timeline" aria-labelledby="timeline-heading">
            <h2 id="timeline-heading" className="order-confirmation__timeline-title">Order Progress</h2>
            <ol className="order-confirmation__timeline-track">
              {ORDER_STAGES.map((stage, index) => {
                const isCompleted = index < currentStageIndex;
                const isCurrent = index === currentStageIndex;
                const isFuture = index > currentStageIndex;
                const isCancelled = order.status === 'Cancelled';
                const isOnHold = order.status === 'On Hold';
                const iconName = isCompleted ? 'check' : stage.icon;
                const iconColor = isCompleted ? '#120F17' : undefined;

                return (
                  <li
                    key={stage.id}
                    className={`order-confirmation__timeline-item ${isCompleted ? 'is-completed' : ''} ${isCurrent ? 'is-current' : ''} ${isFuture ? 'is-future' : ''} ${isCancelled ? 'is-cancelled' : ''} ${isOnHold ? 'is-on-hold' : ''}`}
                  >
                    <div className="order-confirmation__timeline-marker">
                      <span className="order-confirmation__timeline-icon" aria-hidden="true">
                        <AnimatedIcon name={iconName} size={18} color={iconColor} />
                      </span>
                      {index < ORDER_STAGES.length - 1 && (
                        <span className="order-confirmation__timeline-line" aria-hidden="true" />
                      )}
                    </div>
                    <div className="order-confirmation__timeline-content">
                      <span className="order-confirmation__timeline-label">{stage.label}</span>
                      {isCompleted && order.statusHistory && order.statusHistory[index] && (
                        <span className="order-confirmation__timeline-date">
                          {new Date(order.statusHistory[index].timestamp).toLocaleString('en-US', {
                            month: 'short', day: 'numeric'
                          })}
                        </span>
                      )}
                      {isCurrent && !order.statusHistory && (
                        <span className="order-confirmation__timeline-date">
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

          <div className="order-confirmation__details-grid">
            <article className="order-confirmation__detail-card">
              <h3 className="order-confirmation__detail-title">Order Summary</h3>
              <div className="order-confirmation__detail-content">
                <div className="order-confirmation__detail-row">
                  <span className="order-confirmation__detail-label">Order Date</span>
                  <span className="order-confirmation__detail-value">
                    {new Date(order.placedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                </div>
                <div className="order-confirmation__detail-row">
                  <span className="order-confirmation__detail-label">Payment Status</span>
                  <span className="order-confirmation__detail-value order-confirmation__status--payment">
                    {paymentStatus || (order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Pending')}
                  </span>
                </div>
                <div className="order-confirmation__detail-row">
                  <span className="order-confirmation__detail-label">Payment Method</span>
                  <span className="order-confirmation__detail-value">
                    {order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod?.toUpperCase() || '—'}
                  </span>
                </div>
                <div className="order-confirmation__detail-row">
                  <span className="order-confirmation__detail-label">Order Status</span>
                  <span className="order-confirmation__detail-value order-confirmation__status--order">
                    {order.status}
                  </span>
                </div>
              </div>
            </article>

            <article className="order-confirmation__detail-card">
              <h3 className="order-confirmation__detail-title">Delivery Details</h3>
              <div className="order-confirmation__detail-content">
                <div className="order-confirmation__detail-row">
                  <span className="order-confirmation__detail-label">Method</span>
                  <span className="order-confirmation__detail-value">
                    {order.shippingInfo?.method === 'pickup' ? 'Store Pickup' : 'Home Delivery'}
                  </span>
                </div>
                {order.shippingInfo?.method !== 'pickup' && (
                  <>
                    <div className="order-confirmation__detail-row">
                      <span className="order-confirmation__detail-label">Address</span>
                      <span className="order-confirmation__detail-value">
                        {order.shipping?.address}, {order.shipping?.city}, {order.shippingInfo?.district}, {order.shippingInfo?.division}
                      </span>
                    </div>
                    {order.shippingInfo?.apartment && (
                      <div className="order-confirmation__detail-row">
                        <span className="order-confirmation__detail-label">Apt/Building</span>
                        <span className="order-confirmation__detail-value">{order.shippingInfo.apartment}</span>
                      </div>
                    )}
                    {order.shippingInfo?.instructions && (
                      <div className="order-confirmation__detail-row">
                        <span className="order-confirmation__detail-label">Instructions</span>
                        <span className="order-confirmation__detail-value">{order.shippingInfo.instructions}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </article>

            <article className="order-confirmation__detail-card">
              <h3 className="order-confirmation__detail-title">Products</h3>
              <div className="order-confirmation__items">
                {order.items?.map((item) => (
                  <div key={item.id} className="order-confirmation__item">
                    <img className="order-confirmation__item-img" src={item.imageUrl || ProductDB.getById(item.id)?.imageUrl} alt={item.title} loading="lazy" width="56" height="56" />
                    <div className="order-confirmation__item-info">
                      <span className="order-confirmation__item-name">{item.title}</span>
                      <span className="order-confirmation__item-qty">× {item.qty}</span>
                    </div>
                    <span className="order-confirmation__item-price">{formatPrice(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="order-confirmation__detail-card">
              <h3 className="order-confirmation__detail-title">Financial Summary</h3>
              <div className="order-confirmation__detail-content">
                <div className="order-confirmation__detail-row">
                  <span className="order-confirmation__detail-label">Subtotal</span>
                  <span className="order-confirmation__detail-value">{formatPrice(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="order-confirmation__detail-row order-confirmation__detail-row--discount">
                    <span className="order-confirmation__detail-label">Discount</span>
                    <span className="order-confirmation__detail-value">-{formatPrice(order.discount)}</span>
                  </div>
                )}
                <div className="order-confirmation__detail-row">
                  <span className="order-confirmation__detail-label">Delivery</span>
                  <span className="order-confirmation__detail-value">{order.shippingInfo?.method === 'pickup' ? 'Free' : formatPrice(order.total - order.subtotal + (order.discount || 0))}</span>
                </div>
                <div className="order-confirmation__detail-row order-confirmation__detail-row--total">
                  <span className="order-confirmation__detail-label">Total</span>
                  <span className="order-confirmation__detail-value">{formatPrice(order.total)}</span>
                </div>
              </div>
            </article>
          </div>

          <div className="order-confirmation__actions">
            <button type="button" className="btn btn--primary btn--large" onClick={() => onNavigate('track-order', order?.orderId)}>
              <AnimatedIcon name="info" size={18} />
              Track My Order
            </button>
            <button type="button" className="btn btn--ghost btn--large" onClick={() => onNavigate('home')}>
              <AnimatedIcon name="arrowUp" size={18} />
              Continue Shopping
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}