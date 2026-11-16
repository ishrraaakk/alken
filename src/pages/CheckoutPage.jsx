import { useState, useEffect, useRef } from 'react';
import { CartState } from '../lib/cart';
import { AuthDB } from '../lib/auth';
import { ProductDB } from '../lib/database';

const formatPrice = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2 });

const STEPS = [
  { id: 'information', label: 'Information', shortLabel: 'Info' },
  { id: 'delivery-payment', label: 'Delivery & Payment', shortLabel: 'Delivery' },
  { id: 'review', label: 'Review & Confirm', shortLabel: 'Review' },
];

const BANGLADESH_DIVISIONS = [
  'Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'
];

const DISTRICTS_BY_DIVISION = {
  Dhaka: ['Dhaka', 'Faridpur', 'Gazipur', 'Gopalganj', 'Kishoreganj', 'Madaripur', 'Manikganj', 'Munshiganj', 'Narayanganj', 'Narsingdi', 'Rajbari', 'Shariatpur', 'Tangail'],
  Chattogram: ['Bandarban', 'Brahmanbaria', 'Chandpur', 'Chattogram', "Cox's Bazar", 'Cumilla', 'Feni', 'Khagrachhari', 'Lakshmipur', 'Noakhali', 'Rangamati'],
  Rajshahi: ['Bogura', 'Joypurhat', 'Naogaon', 'Natore', 'Nawabganj', 'Pabna', 'Rajshahi', 'Sirajganj'],
  Khulna: ['Bagerhat', 'Chuadanga', 'Jashore', 'Jhenaidah', 'Khulna', 'Kushtia', 'Magura', 'Meherpur', 'Narail', 'Satkhira'],
  Barishal: ['Barguna', 'Barishal', 'Bhola', 'Jhalokati', 'Patuakhali', 'Pirojpur'],
  Sylhet: ['Habiganj', 'Moulvibazar', 'Sunamganj', 'Sylhet'],
  Rangpur: ['Dinajpur', 'Gaibandha', 'Kurigram', 'Lalmonirhat', 'Nilphamari', 'Panchagarh', 'Rangpur', 'Thakurgaon'],
  Mymensingh: ['Jamalpur', 'Mymensingh', 'Netrokona', 'Sherpur'],
};

const DELIVERY_METHODS = [
  { id: 'home', label: 'Home Delivery', description: 'Delivered to your address', charge: 80 },
  { id: 'pickup', label: 'Store Pickup', description: 'Collect from Alken Tech Services store', charge: 0 },
];

const PAYMENT_METHODS = [
  { id: 'cod', label: 'Cash on Delivery', description: 'Pay when your order arrives', icon: '💵', online: false },
  { id: 'bkash', label: 'bKash', description: 'Pay via bKash mobile banking', icon: '📱', online: true },
  { id: 'nagad', label: 'Nagad', description: 'Pay via Nagad mobile banking', icon: '📲', online: true },
  { id: 'card', label: 'Card Payment', description: 'Visa / Mastercard via secure gateway', icon: '💳', online: true },
];

export default function CheckoutPage({ onNavigate, onClose }) {
  const [step, setStep] = useState(0);
  const [lines, setLines] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [total, setTotal] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    deliveryMethod: 'home',
    division: '',
    district: '',
    area: '',
    streetAddress: '',
    apartment: '',
    deliveryInstructions: '',
    paymentMethod: 'cod',
    termsAccepted: false,
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(null);
  const [orderError, setOrderError] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [cartLoaded, setCartLoaded] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const formRef = useRef(null);

  // Sync cart state
  useEffect(() => {
    const unsub = CartState.subscribe(() => {
      const l = CartState.details();
      const s = CartState.subtotal();
      const ship = s >= 500 || s === 0 ? 0 : 80;
      setLines(l);
      setSubtotal(s);
      setShipping(ship);
      setTotal(s + ship - discount);
    });
    return () => unsub?.();
  }, [discount]);

  // Initial load
  useEffect(() => {
    const l = CartState.details();
    const s = CartState.subtotal();
    const ship = s >= 500 || s === 0 ? 0 : 80;
    setLines(l);
    setSubtotal(s);
    setShipping(ship);
    setTotal(s + ship);
    setCartLoaded(true);
  }, []);

  // Pre-fill user info if logged in
  useEffect(() => {
    const user = AuthDB.currentUser();
    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: user.name || '',
        phone: user.phone || '',
        email: user.email || '',
      }));
    }
  }, []);

  // Update shipping when delivery method changes
  useEffect(() => {
    const ship = formData.deliveryMethod === 'pickup' ? 0 : (subtotal >= 500 ? 0 : 80);
    setShipping(ship);
    setTotal(subtotal + ship - discount);
  }, [formData.deliveryMethod, subtotal, discount]);

  const validateStep = (stepIndex) => {
    const newErrors = {};

    if (stepIndex === 0) {
      if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
      if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
      else if (!/^(\+8801|01)[0-9]{9}$/.test(formData.phone.replace(/[\s-]/g, ''))) newErrors.phone = 'Enter a valid Bangladeshi mobile number';
      if (!formData.email.trim()) newErrors.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Enter a valid email address';
      if (!formData.division) newErrors.division = 'Division is required';
      if (!formData.district) newErrors.district = 'District is required';
      if (!formData.area.trim()) newErrors.area = 'Area/Thana is required';
      if (!formData.streetAddress.trim()) newErrors.streetAddress = 'Street address is required';
    } else if (stepIndex === 1) {
      if (formData.deliveryMethod === 'home') {
        if (!formData.division) newErrors.division = 'Division is required';
        if (!formData.district) newErrors.district = 'District is required';
        if (!formData.area.trim()) newErrors.area = 'Area/Thana is required';
        if (!formData.streetAddress.trim()) newErrors.streetAddress = 'Street address is required';
      }
      if (!formData.paymentMethod) newErrors.paymentMethod = 'Select a payment method';
    } else if (stepIndex === 2) {
      if (!formData.termsAccepted) newErrors.terms = 'You must accept the Terms & Conditions';
      if (!formData.email.trim()) newErrors.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
    }
    if (field === 'coupon') setCouponError('');
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const nextStep = () => {
    if (validateStep(step)) {
      if (step < STEPS.length - 1) {
        setStep(step + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const prevStep = () => {
    if (step > 0) {
      setStep(step - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const applyCoupon = () => {
    const code = formData.coupon?.trim().toUpperCase();
    if (!code) { setCouponError('Enter a coupon code'); return; }

    const coupons = {
      'WELCOME10': { type: 'percent', value: 10, minOrder: 100 },
      'SAVE50': { type: 'fixed', value: 50, minOrder: 200 },
      'TECH20': { type: 'percent', value: 20, minOrder: 500 },
    };

    const coupon = coupons[code];
    if (!coupon) { setCouponError('Invalid or expired coupon code'); return; }
    if (subtotal < coupon.minOrder) { setCouponError(`Minimum order of $${coupon.minOrder} required`); return; }

    const disc = coupon.type === 'percent' ? Math.round(subtotal * coupon.value / 100) : coupon.value;
    setDiscount(disc);
    setAppliedCoupon({ code, ...coupon, discount: disc });
    setCouponError('');
    setFormData(prev => ({ ...prev, coupon: '' }));
    setTotal(subtotal + shipping - disc);
  };

  const removeCoupon = () => {
    setDiscount(0);
    setAppliedCoupon(null);
    setTotal(subtotal + shipping);
  };

  const placeOrder = async () => {
    if (!validateStep(2)) return;
    setLoading(true);
    setOrderError(null);

    try {
      if (!AuthDB.isAuthed()) {
        await AuthDB.signIn({ email: 'demo@crouton-alpha.example', password: 'demo1234' });
      }

      const order = await AuthDB.placeOrder({
        items: lines.map(l => ({ id: l.id, qty: l.qty })),
        subtotal,
        total,
        discount,
        shipping,
        paymentMethod: formData.paymentMethod,
        shipping: {
          firstName: formData.fullName.split(' ')[0] || '',
          lastName: formData.fullName.split(' ').slice(1).join(' ') || '',
          email: formData.email,
          phone: formData.phone,
          address: formData.streetAddress,
          city: formData.area,
          zip: '',
          country: 'Bangladesh',
        },
        shippingInfo: {
          district: formData.district,
          division: formData.division,
          apartment: formData.apartment,
          instructions: formData.deliveryInstructions,
          method: formData.deliveryMethod,
        },
        coupon: appliedCoupon?.code || null,
      });

      setOrderPlaced(order);
      setShowSuccessModal(true);
      CartState.clear();
      setLoading(false);
    } catch (e) {
      setOrderError(e.message || 'Failed to place order. Please try again.');
      setLoading(false);
    }
  };

  const handleModalClose = () => {
    setShowSuccessModal(false);
    onNavigate('order-confirmation', orderPlaced?.orderId);
  };

  const handleModalTrackOrder = () => {
    setShowSuccessModal(false);
    onNavigate('track-order', orderPlaced?.orderId);
  };

  // Only show empty cart if no order was placed, cart is empty, and cart has been loaded
  if (!orderPlaced && lines.length === 0 && cartLoaded) return null;

  const currentStep = STEPS[step];
  const progress = ((step) / (STEPS.length - 1)) * 100;

  return (
    <div className="checkout-page" role="main">
      {/* Global header is rendered by App.jsx - don't duplicate */}

      {/* Checkout Introduction */}
      <section className="checkout-intro" aria-labelledby="checkout-heading">
        <nav className="checkout-intro__breadcrumb" aria-label="Breadcrumb">
          <a href="#/" onClick={(e) => { e.preventDefault(); onNavigate('home'); }}>Home</a>
          <span className="separator" aria-hidden="true">/</span>
          <a href="#cart" onClick={(e) => { e.preventDefault(); onNavigate('cart'); }}>Cart</a>
          <span className="separator" aria-hidden="true">/</span>
          <span className="current">Checkout</span>
        </nav>

        <div className="checkout-intro__eyebrow">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          <span>Secure Checkout</span>
        </div>

        <h1 id="checkout-heading" className="checkout-intro__heading">Complete your order</h1>
        <p className="checkout-intro__description">Enter your details to arrange delivery and confirm your purchase.</p>

        <div className="checkout-intro__actions">
          <button type="button" className="checkout-intro__back" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <line x1="19" y1="12" x2="5" y2="12"/>
              <polyline points="12 19 5 12 12 5"/>
            </svg>
            <span>Back to Cart</span>
          </button>
        </div>
      </section>

      {/* Checkout Stepper Bar */}
      <nav className="checkout-stepper" aria-label="Checkout progress" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={STEPS.length}>
        <ol className="checkout-stepper__list">
          {STEPS.map((s, i) => (
            <li key={s.id} className={`checkout-stepper__item ${i < step ? 'is-complete' : ''} ${i === step ? 'is-active' : ''} ${i > step ? 'is-pending' : ''}`}>
              <div className="checkout-stepper__marker">
                <span className="checkout-stepper__circle" aria-hidden="true">
                  {i < step ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  ) : (
                    <span className="checkout-stepper__number">{i + 1}</span>
                  )}
                </span>
                {i < STEPS.length - 1 && (
                  <span className="checkout-stepper__line" aria-hidden="true" />
                )}
              </div>
              <span className="checkout-stepper__label">{s.label}</span>
            </li>
          ))}
        </ol>
      </nav>

      <main className="checkout-main">
        {orderPlaced && (
          <div className="checkout-success" role="status" aria-live="polite">
            <div className="checkout-success__card">
              <div className="checkout-success__icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="16 8 12 12 8 16"/>
                </svg>
              </div>
              <h1 className="checkout-success__title">Order Successfully Placed!</h1>
              <p className="checkout-success__message">Thank you for your order. We&apos;ve sent a confirmation to your email.</p>

              <div className="checkout-success__details">
                <div className="checkout-success__row">
                  <span className="checkout-success__label">Order ID</span>
                  <span className="checkout-success__value">{orderPlaced.orderId}</span>
                </div>
                <div className="checkout-success__row">
                  <span className="checkout-success__label">Order Date</span>
                  <span className="checkout-success__value">{new Date(orderPlaced.placedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="checkout-success__row">
                  <span className="checkout-success__label">Payment Status</span>
                  <span className="checkout-success__value checkout-success__status--paid">{orderPlaced.paymentStatus || 'Paid'}</span>
                </div>
                <div className="checkout-success__row">
                  <span className="checkout-success__label">Payment Method</span>
                  <span className="checkout-success__value">{formData.paymentMethod === 'cod' ? 'Cash on Delivery' : formData.paymentMethod.toUpperCase()}</span>
                </div>
                <div className="checkout-success__row">
                  <span className="checkout-success__label">Order Total</span>
                  <span className="checkout-success__value checkout-success__total">{formatPrice(orderPlaced?.total || 0)}</span>
                </div>
                <div className="checkout-success__row">
                  <span className="checkout-success__label">Delivery</span>
                  <span className="checkout-success__value">{formData.deliveryMethod === 'pickup' ? 'Store Pickup' : `${formData.area}, ${formData.district}, ${formData.division}`}</span>
                </div>
              </div>

              <div className="checkout-success__actions">
                <button type="button" className="btn btn--primary btn--large" onClick={() => onNavigate('home')}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <line x1="12" y1="19" x2="12" y2="5"/>
                    <polyline points="5 12 12 5 19 12"/>
                  </svg>
                  Continue Shopping
                </button>
                <button type="button" className="btn btn--ghost btn--large" onClick={() => onNavigate('account')}>
                  Track Your Order
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Order Success Modal */}
        {showSuccessModal && orderPlaced && (
          <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-container">
              <div className="modal-icon">
                <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              <h2 id="modal-title" className="modal-title">Order Confirmed!</h2>
              <p className="modal-subtext">Thank you for your purchase. We sent a receipt to <strong>{formData.email}</strong>.</p>

              <div className="modal-details">
                <div className="modal-detail-row">
                  <span className="modal-detail-label">Order ID:</span>
                  <div className="modal-detail-value">
                    <span className="modal-order-id">{orderPlaced.orderId}</span>
                    <button className="btn-copy" onClick={() => { navigator.clipboard.writeText(orderPlaced.orderId); }}>
                      Copy
                    </button>
                  </div>
                </div>
                <div className="modal-divider"></div>
                <div className="modal-detail-row">
                  <span className="modal-detail-label">Total Paid:</span>
                  <span className="modal-detail-value modal-total">{formatPrice(orderPlaced?.total || 0)}</span>
                </div>
              </div>

              <div className="modal-actions">
                <button className="btn btn--primary btn--large" onClick={handleModalTrackOrder}>
                  Track Order Details
                </button>
                <button className="btn btn--ghost btn--large" onClick={handleModalClose}>
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}

        {!orderPlaced && lines.length === 0 && (
          <div className="checkout-empty">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <circle cx="9" cy="21" r="1"/>
              <circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            <h2>Your Cart is Empty</h2>
            <p>Add some products before checking out.</p>
            <button type="button" className="btn btn--primary btn--large" onClick={() => onNavigate('shop')}>
              Explore Catalog
            </button>
          </div>
        )}

        {!orderPlaced && lines.length > 0 && (
          <div className="checkout-grid">
            {/* Left Column - Form Steps */}
            <section className="checkout-form-section" aria-labelledby={`step-${currentStep.id}-heading`}>
              {step === 0 && (
                <article className="checkout-step" aria-labelledby="step-info-heading">
                  <header className="checkout-step__header">
                    <h2 id="step-info-heading" className="checkout-step__title">Customer Information</h2>
                    <p className="checkout-step__subtitle">Enter your contact details and delivery address.</p>
                  </header>

                  <div className="checkout-form">
                    <div className="field-group">
                      <div className="field">
                        <label htmlFor="fullName">Full Name <span className="required" aria-hidden="true">*</span></label>
                        <input
                          type="text"
                          id="fullName"
                          name="fullName"
                          value={formData.fullName}
                          onChange={(e) => handleChange('fullName', e.target.value)}
                          onBlur={() => handleBlur('fullName')}
                          placeholder="John Doe"
                          autoComplete="name"
                          aria-invalid={!!errors.fullName}
                          aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                        />
                        {errors.fullName && <span id="fullName-error" className="field__error">{errors.fullName}</span>}
                      </div>

                      <div className="field-row">
                        <div className="field">
                          <label htmlFor="phone">Phone Number <span className="required" aria-hidden="true">*</span></label>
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
                          />
                          {errors.phone && <span id="phone-error" className="field__error">{errors.phone}</span>}
                          <span id="phone-hint" className="field__hint">Bangladeshi mobile number</span>
                        </div>

                        <div className="field">
                          <label htmlFor="email">Email Address <span className="required" aria-hidden="true">*</span></label>
                          <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            onBlur={() => handleBlur('email')}
                            placeholder="john@example.com"
                            autoComplete="email"
                            aria-invalid={!!errors.email}
                            aria-describedby={errors.email ? 'email-error' : undefined}
                          />
                          {errors.email && <span id="email-error" className="field__error">{errors.email}</span>}
                        </div>
                      </div>
                    </div>

                    {/* Delivery Address Section */}
                    <div className="field-group">
                      <legend className="field-group__legend">Delivery Address</legend>

                      <div className="field">
                        <label htmlFor="streetAddress">Address Line <span className="required" aria-hidden="true">*</span></label>
                        <input
                          type="text"
                          id="streetAddress"
                          name="streetAddress"
                          value={formData.streetAddress}
                          onChange={(e) => handleChange('streetAddress', e.target.value)}
                          onBlur={() => handleBlur('streetAddress')}
                          placeholder="House 12, Road 45"
                          aria-invalid={!!errors.streetAddress}
                          aria-describedby={errors.streetAddress ? 'streetAddress-error' : undefined}
                        />
                        {errors.streetAddress && <span id="streetAddress-error" className="field__error">{errors.streetAddress}</span>}
                      </div>

                      <div className="field-row">
                        <div className="field">
                          <label htmlFor="area">Area / Locality <span className="required" aria-hidden="true">*</span></label>
                          <input
                            type="text"
                            id="area"
                            name="area"
                            value={formData.area}
                            onChange={(e) => handleChange('area', e.target.value)}
                            onBlur={() => handleBlur('area')}
                            placeholder="Gulshan / Dhanmondi"
                            aria-invalid={!!errors.area}
                            aria-describedby={errors.area ? 'area-error' : undefined}
                          />
                          {errors.area && <span id="area-error" className="field__error">{errors.area}</span>}
                        </div>

                        <div className="field">
                          <label htmlFor="city">City <span className="required" aria-hidden="true">*</span></label>
                          <input
                            type="text"
                            id="city"
                            name="city"
                            value={formData.city || formData.area}
                            onChange={(e) => handleChange('city', e.target.value)}
                            onBlur={() => handleBlur('city')}
                            placeholder="City"
                            aria-invalid={!!errors.city}
                          />
                          {errors.city && <span className="field__error">{errors.city}</span>}
                        </div>
                      </div>

                      <div className="field-row">
                        <div className="field">
                          <label htmlFor="district">District <span className="required" aria-hidden="true">*</span></label>
                          <select
                            id="district"
                            name="district"
                            value={formData.district}
                            onChange={(e) => handleChange('district', e.target.value)}
                            onBlur={() => handleBlur('district')}
                            disabled={!formData.division}
                            aria-invalid={!!errors.district}
                          >
                            <option value="">Select District</option>
                            {formData.division && DISTRICTS_BY_DIVISION[formData.division]?.map(d => <option key={d} value={d}>{d}</option>)}
                          </select>
                          {errors.district && <span className="field__error">{errors.district}</span>}
                        </div>

                        <div className="field">
                          <label htmlFor="division">Division <span className="required" aria-hidden="true">*</span></label>
                          <select
                            id="division"
                            name="division"
                            value={formData.division}
                            onChange={(e) => handleChange('division', e.target.value)}
                            onBlur={() => handleBlur('division')}
                            aria-invalid={!!errors.division}
                          >
                            <option value="">Select Division</option>
                            {BANGLADESH_DIVISIONS.map(d => <option key={d} value={d}>{d}</option>)}
                          </select>
                          {errors.division && <span className="field__error">{errors.division}</span>}
                        </div>
                      </div>

                      <div className="field-row">
                        <div className="field">
                          <label htmlFor="postcode">Postcode <span className="required" aria-hidden="true">*</span></label>
                          <input
                            type="text"
                            id="postcode"
                            name="postcode"
                            value={formData.postcode}
                            onChange={(e) => handleChange('postcode', e.target.value)}
                            onBlur={() => handleBlur('postcode')}
                            placeholder="1212"
                            aria-invalid={!!errors.postcode}
                          />
                          {errors.postcode && <span className="field__error">{errors.postcode}</span>}
                        </div>

                        <div className="field">
                          <label htmlFor="apartment">Apartment / Floor / Building (Optional)</label>
                          <input
                            type="text"
                            id="apartment"
                            name="apartment"
                            value={formData.apartment}
                            onChange={(e) => handleChange('apartment', e.target.value)}
                            placeholder="Apt 3B, 5th Floor"
                          />
                        </div>
                      </div>

                      <div className="field">
                        <label htmlFor="deliveryInstructions">Delivery Instructions (Optional)</label>
                        <textarea
                          id="deliveryInstructions"
                          name="deliveryInstructions"
                          value={formData.deliveryInstructions}
                          onChange={(e) => handleChange('deliveryInstructions', e.target.value)}
                          rows={2}
                          placeholder="e.g., Call before delivery, leave at reception"
                        />
                      </div>
                    </div>

                    <footer className="checkout-step__actions">
                      <button type="button" className="btn btn--primary btn--large" onClick={nextStep}>
                        Continue to Delivery
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <line x1="5" y1="12" x2="19" y2="12"/>
                          <polyline points="12 5 19 12 12 19"/>
                        </svg>
                      </button>
                    </footer>
                  </div>
                </article>
              )}

              {step === 1 && (
                <article className="checkout-step" aria-labelledby="step-delivery-heading">
                  <header className="checkout-step__header">
                    <h2 id="step-delivery-heading" className="checkout-step__title">Delivery & Payment</h2>
                    <p className="checkout-step__subtitle">Choose your delivery method and payment option.</p>
                  </header>

                  <div className="checkout-form">
                    {/* Delivery Method */}
                    <fieldset className="field-group">
                      <legend className="field-group__legend">Delivery Method</legend>
                      <div className="delivery-options" role="radiogroup" aria-label="Delivery method">
                        {DELIVERY_METHODS.map((method) => (
                          <label key={method.id} className={`delivery-option ${formData.deliveryMethod === method.id ? 'is-selected' : ''}`}>
                            <input
                              type="radio"
                              name="deliveryMethod"
                              value={method.id}
                              checked={formData.deliveryMethod === method.id}
                              onChange={(e) => handleChange('deliveryMethod', e.target.value)}
                              aria-label={method.label}
                            />
                            <div className="delivery-option__content">
                              <div className="delivery-option__icon">{method.id === 'home' ? '📦' : '🏪'}</div>
                              <div className="delivery-option__text">
                                <strong>{method.label}</strong>
                                <span>{method.description}</span>
                              </div>
                              <div className="delivery-option__charge">
                                {method.charge === 0 ? 'Free' : formatPrice(method.charge)}
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    {/* Payment Method */}
                    <fieldset className="field-group">
                      <legend className="field-group__legend">Payment Method</legend>
                      <div className="payment-options" role="radiogroup" aria-label="Payment method">
                        {PAYMENT_METHODS.map((method) => (
                          <label key={method.id} className={`payment-option ${formData.paymentMethod === method.id ? 'is-selected' : ''}`}>
                            <input
                              type="radio"
                              name="paymentMethod"
                              value={method.id}
                              checked={formData.paymentMethod === method.id}
                              onChange={(e) => handleChange('paymentMethod', e.target.value)}
                              aria-label={method.label}
                            />
                            <div className="payment-option__content">
                              <div className="payment-option__icon" aria-hidden="true">{method.icon}</div>
                              <div className="payment-option__text">
                                <strong>{method.label}</strong>
                                <span>{method.description}</span>
                              </div>
                              {method.online && <span className="payment-option__badge">Online</span>}
                              {!method.online && <span className="payment-option__badge payment-option__badge--offline">Pay on Delivery</span>}
                            </div>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <footer className="checkout-step__actions">
                      <button type="button" className="btn btn--ghost btn--large" onClick={prevStep}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <line x1="19" y1="12" x2="5" y2="12"/>
                          <polyline points="12 19 5 12 12 5"/>
                        </svg>
                        Back
                      </button>
                      <button type="button" className="btn btn--primary btn--large" onClick={nextStep}>
                        Review Order
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <line x1="5" y1="12" x2="19" y2="12"/>
                          <polyline points="12 5 19 12 12 19"/>
                        </svg>
                      </button>
                    </footer>
                  </div>
                </article>
              )}

              {step === 2 && (
                <article className="checkout-step" aria-labelledby="step-review-heading">
                  <header className="checkout-step__header">
                    <h2 id="step-review-heading" className="checkout-step__title">Review & Confirm</h2>
                    <p className="checkout-step__subtitle">Review your order details before placing the order.</p>
                  </header>

                  <div className="review-sections">
                    <div className="review-card">
                      <h3 className="review-card__title">Customer Information</h3>
                      <div className="review-card__content">
                        <p><strong>Name:</strong> {formData.fullName}</p>
                        <p><strong>Phone:</strong> {formData.phone}</p>
                        <p><strong>Email:</strong> {formData.email || <span className="field__error">Email is required</span>}</p>
                      </div>
                      {errors.email && <span className="field__error">{errors.email}</span>}
                      <button type="button" className="review-card__edit" onClick={() => setStep(0)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                        Edit
                      </button>
                    </div>

                    <div className="review-card">
                      <h3 className="review-card__title">Delivery Address</h3>
                      <div className="review-card__content">
                        {formData.deliveryMethod === 'pickup' ? (
                          <p><strong>Method:</strong> Store Pickup (Free)</p>
                        ) : (
                          <>
                            <p><strong>Method:</strong> Home Delivery ({formatPrice(shipping || 0)})</p>
                            <p><strong>Address:</strong> {formData.streetAddress}, {formData.area}, {formData.city || formData.area}, {formData.district}, {formData.division}</p>
                            {formData.postcode && <p><strong>Postcode:</strong> {formData.postcode}</p>}
                            {formData.apartment && <p><strong>Apt/Building:</strong> {formData.apartment}</p>}
                            {formData.deliveryInstructions && <p><strong>Instructions:</strong> {formData.deliveryInstructions}</p>}
                          </>
                        )}
                      </div>
                      <button type="button" className="review-card__edit" onClick={() => setStep(1)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                        Edit
                      </button>
                    </div>

                    <div className="review-card">
                      <h3 className="review-card__title">Delivery Method</h3>
                      <div className="review-card__content">
                        {(() => {
                          const delivery = DELIVERY_METHODS.find(m => m.id === formData.deliveryMethod);
                          return (
                            <>
                              <p><strong>{delivery?.label || formData.deliveryMethod}</strong></p>
                              <p>{delivery?.description}</p>
                              <p><strong>Cost:</strong> {delivery?.charge === 0 ? 'Free' : formatPrice(delivery?.charge)}</p>
                            </>
                          );
                        })()}
                      </div>
                      <button type="button" className="review-card__edit" onClick={() => setStep(1)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                        Edit
                      </button>
                    </div>

                    <div className="review-card">
                      <h3 className="review-card__title">Payment Method</h3>
                      <div className="review-card__content">
                        {(() => {
                          const payment = PAYMENT_METHODS.find(m => m.id === formData.paymentMethod);
                          return (
                            <>
                              <p><strong>{payment?.label || formData.paymentMethod}</strong></p>
                              <p>{payment?.description}</p>
                            </>
                          );
                        })()}
                      </div>
                      <button type="button" className="review-card__edit" onClick={() => setStep(1)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                        Edit
                      </button>
                    </div>
                  </div>

                  {/* Terms & Conditions */}
                  <div className="field terms-field">
                    <label className="terms-label">
                      <input
                        type="checkbox"
                        checked={formData.termsAccepted}
                        onChange={(e) => handleChange('termsAccepted', e.target.checked)}
                        onBlur={() => handleBlur('termsAccepted')}
                        aria-invalid={!!errors.terms}
                      />
                      <span className="terms-text">
                        I accept the <a href="#/terms" target="_blank" rel="noopener">Terms & Conditions</a> and <a href="#/returns" target="_blank" rel="noopener">Return / Refund Policy</a>
                        <span className="required" aria-hidden="true">*</span>
                      </span>
                    </label>
                    {errors.terms && <span className="field__error">{errors.terms}</span>}
                  </div>

                  <footer className="checkout-step__actions checkout-step__actions--final">
                    <button type="button" className="btn btn--ghost btn--large" onClick={() => setStep(1)}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <line x1="19" y1="12" x2="5" y2="12"/>
                        <polyline points="12 19 5 12 12 5"/>
                      </svg>
                      Back
                    </button>
                    <button
                      type="button"
                      className="btn btn--primary btn--large btn--checkout-final"
                      onClick={placeOrder}
                      disabled={loading}
                      aria-busy={loading}
                    >
                      {loading ? (
                        <>
                          <svg className="btn__spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <circle cx="12" cy="12" r="10" strokeOpacity="0.25"/>
                            <path d="M12 2a10 10 0 0 1 10 10" strokeOpacity="1">
                              <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/>
                            </path>
                          </svg>
                          Placing Order...
                        </>
                      ) : (
                        <>
                          Place Order
                          <span className="btn__total">{formatPrice(total || 0)}</span>
                        </>
                      )}
                    </button>
                  </footer>
                </article>
              )}
            </section>

            {/* Right Column - Order Summary */}
            <aside className="checkout-summary" aria-label="Order Summary">
              <div className="checkout-summary__card">
                <h2 className="checkout-summary__title">Order Summary <span className="checkout-summary__count">({lines.reduce((s, l) => s + l.qty, 0)} items)</span></h2>

                <div className="checkout-summary__items">
                  {lines.map((item) => (
                    <div key={item.id} className="checkout-summary__item">
                      <img className="checkout-summary__item-img" src={item.imageUrl} alt={item.title} loading="lazy" width="64" height="64" />
                      <div className="checkout-summary__item-info">
                        <span className="checkout-summary__item-name">{item.title}</span>
                        <span className="checkout-summary__item-qty">× {item.qty}</span>
                      </div>
                      <span className="checkout-summary__item-price">{formatPrice(item.lineTotal)}</span>
                    </div>
                  ))}
                </div>

                <div className="checkout-summary__coupon">
                  <label className="checkout-summary__coupon-label">Discount Code</label>
                  {appliedCoupon ? (
                    <div className="coupon-applied">
                      <span className="coupon-applied__code">{appliedCoupon.code}</span>
                      <span className="coupon-applied__discount">-{formatPrice(appliedCoupon.discount)}</span>
                      <button type="button" className="coupon-applied__remove" onClick={removeCoupon} aria-label="Remove coupon">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="18" y1="6" x2="6" y2="18"/>
                          <line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <div className="coupon-input-group">
                      <input
                        type="text"
                        name="coupon"
                        value={formData.coupon || ''}
                        onChange={(e) => handleChange('coupon', e.target.value)}
                        placeholder="Coupon code"
                        aria-label="Coupon code"
                      />
                      <button type="button" className="btn btn--sm" onClick={applyCoupon}>Apply</button>
                      {couponError && <span className="coupon-error">{couponError}</span>}
                    </div>
                  )}
                </div>

                <div className="checkout-summary__breakdown">
                  <div className="summary-line">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="summary-line summary-line--discount">
                      <span>Discount</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="summary-line">
                    <span>Delivery</span>
                    <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
                  </div>
                  <div className="summary-line summary-total">
                    <span>Total</span>
                    <span>{formatPrice(total || 0)}</span>
                  </div>
                </div>

                <p className="checkout-summary__note">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 16v-4M12 8h.01"/>
                  </svg>
                  Free delivery over $500 · Secure payment · 30-day returns
                </p>

                {orderError && (
                  <div className="checkout-summary__error" role="alert">
                    {orderError}
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}