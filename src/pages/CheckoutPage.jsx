import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CartState } from '../lib/cart';
import { AuthDB } from '../lib/auth';
import { ProductDB } from '../lib/database';
import AnimatedIcon from '../components/AnimatedIcon';
import { formatPrice } from '../lib/format';
const STEPS = [
  { id: 'information', label: 'Information', icon: '1' },
  { id: 'delivery-payment', label: 'Delivery & Payment', icon: '2' },
  { id: 'review', label: 'Review & Confirm', icon: '3' },
];

const BANGLADESH_DIVISIONS = [
  'Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'
];

const DISTRICTS_BY_DIVISION = {
  Dhaka: ['Dhaka', 'Faridpur', 'Gazipur', 'Gopalganj', 'Kishoreganj', 'Madaripur', 'Manikganj', 'Munshiganj', 'Narayanganj', 'Narsingdi', 'Rajbari', 'Shariatpur', 'Tangail'],
  Chattogram: ['Bandarban', 'Brahmanbaria', 'Chandpur', 'Chattogram', 'Cox\'s Bazar', 'Cumilla', 'Feni', 'Khagrachhari', 'Lakshmipur', 'Noakhali', 'Rangamati'],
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
  { id: 'cod', label: 'Cash on Delivery', description: 'Pay when your order arrives', icon: 'cash', online: false },
  { id: 'bkash', label: 'bKash', description: 'Pay via bKash mobile banking', logo: '/images/payments/bkash.svg', online: true },
  { id: 'nagad', label: 'Nagad', description: 'Pay via Nagad mobile banking', logo: '/images/payments/nagad.svg', online: true },
  { id: 'card', label: 'Card Payment', description: 'Visa / Mastercard via secure gateway', icon: 'creditCard', online: true },
];

const MOBILE_BANKING = {
  bkash: {
    id: 'bkash',
    label: 'bKash',
    logo: '/images/payments/bkash.svg',
    account: '01893768900',
    accountType: 'Agent',
    action: 'Send Money',
  },
  nagad: {
    id: 'nagad',
    label: 'Nagad',
    logo: '/images/payments/nagad.svg',
    account: '01893768900',
    accountType: 'Agent',
    action: 'Send Money',
  },
};

const MOBILE_BANKING_IDS = Object.keys(MOBILE_BANKING);

const fieldLabel =
  'flex items-center gap-[0.35rem] text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-charcoal-soft';
const fieldInput =
  'box-border h-12 w-full min-w-0 rounded border border-divider-strong bg-porcelain px-4 text-[0.95rem] text-charcoal transition-[border-color,box-shadow] placeholder:text-charcoal-mute placeholder:opacity-90 focus:border-accent focus:shadow-[0_0_0_2px_#1bbbc5] focus:outline-none aria-invalid:border-error aria-invalid:focus:shadow-[0_0_0_2px_#ef4444]';
const fieldSelect = `${fieldInput} appearance-none bg-[length:12px_8px] bg-[right_1rem_center] bg-no-repeat pr-10 [background-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D'http://www.w3.org/2000/svg'%20width%3D'12'%20height%3D'8'%20viewBox%3D'0%200%2012%208'%20fill%3D'none'%3E%3Cpath%20d%3D'M1%201.5L6%206.5L11%201.5'%20stroke%3D'%23B9B0C0'%20stroke-width%3D'1.6'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'/%3E%3C/svg%3E")]`;
const fieldTextarea =
  'box-border min-h-24 w-full resize-y rounded border border-divider-strong bg-porcelain px-4 py-3.5 text-[0.95rem] text-charcoal transition-[border-color,box-shadow] placeholder:text-charcoal-mute focus:border-accent focus:shadow-[0_0_0_2px_#1bbbc5] focus:outline-none aria-invalid:border-error';
const fieldWrap = 'mb-5 flex flex-col gap-2';
const fieldError = 'min-h-[1em] text-[0.78rem] text-error-text';
const stepActions =
  'mt-6 flex flex-col-reverse justify-end gap-3 border-t border-divider pt-6 max-[480px]:flex-col-reverse min-[481px]:flex-row [&_.btn]:w-full [&_.btn]:min-[481px]:min-w-[180px]';
const stepActionsFinal =
  'mt-6 flex flex-col-reverse justify-between gap-3 border-t border-divider pt-6 max-[480px]:flex-col-reverse min-[481px]:flex-row';
const optionBase =
  'relative block w-full min-w-0 cursor-pointer box-border rounded border border-divider-strong bg-porcelain px-5 py-4 transition-[border-color,background-color,box-shadow] hover:border-accent max-[560px]:px-4 max-[560px]:py-3.5';
const optionSelected = 'border-accent bg-accent/5 shadow-[0_0_0_1px_#1bbbc5]';

export default function CheckoutPage({ onNavigate, onClose }) {
  const [step, setStep] = useState(0);
  const [lines, setLines] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [total, setTotal] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [formData, setFormData] = useState({
    // Customer Information
    fullName: '',
    phone: '',
    email: '',
    // Delivery
    deliveryMethod: 'home',
    division: '',
    district: '',
    area: '',
    streetAddress: '',
    apartment: '',
    deliveryInstructions: '',
    // Payment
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
  const [showMobilePayModal, setShowMobilePayModal] = useState(false);
  const [showMobilePayConfirm, setShowMobilePayConfirm] = useState(false);
  const [mobilePayMethod, setMobilePayMethod] = useState('bkash');
  const [payerAccount, setPayerAccount] = useState('');
  const [trxId, setTrxId] = useState('');
  const [mobilePayErrors, setMobilePayErrors] = useState({});
  const [copiedAccount, setCopiedAccount] = useState(false);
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
      // Information step
      if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
      if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
      else if (!/^(\+8801|01)[0-9]{9}$/.test(formData.phone.replace(/[\s-]/g, ''))) newErrors.phone = 'Enter a valid Bangladeshi mobile number';
      if (!formData.email.trim()) newErrors.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Enter a valid email address';
    } else if (stepIndex === 1) {
      // Delivery & Payment step
      if (formData.deliveryMethod === 'home') {
        if (!formData.division) newErrors.division = 'Division is required';
        if (!formData.district) newErrors.district = 'District is required';
        if (!formData.area.trim()) newErrors.area = 'Area/Thana is required';
        if (!formData.streetAddress.trim()) newErrors.streetAddress = 'Street address is required';
      }
      if (!formData.paymentMethod) newErrors.paymentMethod = 'Select a payment method';
    } else if (stepIndex === 2) {
      // Review step - terms acceptance + ensure email is present
      if (!formData.termsAccepted) newErrors.terms = 'You must accept the Terms & Conditions';
      if (!formData.email.trim()) newErrors.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user types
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

    // Demo coupon codes
    const coupons = {
      'WELCOME10': { type: 'percent', value: 10, minOrder: 100 },
      'SAVE50': { type: 'fixed', value: 50, minOrder: 200 },
      'TECH20': { type: 'percent', value: 20, minOrder: 500 },
    };

    const coupon = coupons[code];
    if (!coupon) { setCouponError('Invalid or expired coupon code'); return; }
    if (subtotal < coupon.minOrder) { setCouponError(`Minimum order of ${formatPrice(coupon.minOrder)} required`); return; }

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

  const requestPlaceOrder = () => {
    if (!validateStep(2)) return;
    if (MOBILE_BANKING_IDS.includes(formData.paymentMethod)) {
      setMobilePayMethod(formData.paymentMethod);
      setPayerAccount(formData.phone || '');
      setTrxId('');
      setMobilePayErrors({});
      setCopiedAccount(false);
      setShowMobilePayConfirm(false);
      setShowMobilePayModal(true);
      return;
    }
    placeOrder();
  };

  const validateMobilePayment = () => {
    const errs = {};
    const phone = payerAccount.replace(/[\s-]/g, '');
    if (!phone) errs.payerAccount = 'Enter your account number';
    else if (!/^(\+8801|01)[0-9]{9}$/.test(phone)) errs.payerAccount = 'Enter a valid Bangladeshi mobile number';
    if (!trxId.trim()) errs.trxId = 'Enter the transaction ID (TRX ID)';
    else if (trxId.trim().length < 6) errs.trxId = 'Enter a valid transaction ID';
    setMobilePayErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const copyAgentAccount = async () => {
    const account = MOBILE_BANKING[mobilePayMethod]?.account;
    if (!account) return;
    try {
      await navigator.clipboard.writeText(account);
      setCopiedAccount(true);
      setTimeout(() => setCopiedAccount(false), 1800);
    } catch {
      setCopiedAccount(false);
    }
  };

  const openMobilePayConfirm = () => {
    if (!validateMobilePayment()) return;
    setShowMobilePayModal(false);
    setShowMobilePayConfirm(true);
  };

  const backToMobilePayForm = () => {
    setShowMobilePayConfirm(false);
    setShowMobilePayModal(true);
  };

  const confirmMobilePayment = () => {
    if (!validateMobilePayment()) {
      setShowMobilePayConfirm(false);
      setShowMobilePayModal(true);
      return;
    }
    setShowMobilePayConfirm(false);
    placeOrder({
      payerAccount: payerAccount.trim(),
      trxId: trxId.trim(),
      mobilePayMethod,
    });
  };

  const placeOrder = async (mobilePayment = null) => {
    if (!mobilePayment && !validateStep(2)) return;
    setLoading(true);
    setOrderError(null);

    try {
      // Check if user is authenticated, if not prompt to sign in
      if (!AuthDB.isAuthed()) {
        // For demo, we'll use the demo user
        await AuthDB.signIn({ email: 'demo@crouton-alpha.example', password: 'demo1234' });
      }

      const order = await AuthDB.placeOrder({
        items: lines.map(l => ({ id: l.id, qty: l.qty })),
        subtotal,
        total,
        discount,
        shipping,
        paymentMethod: formData.paymentMethod,
        mobilePayment: mobilePayment || undefined,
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

      // Set orderPlaced BEFORE clearing cart and navigating
      // This prevents the component from returning null during the transition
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

  const currentStep = STEPS[step];
  const isEmpty = !orderPlaced && lines.length === 0 && cartLoaded;
  const activeMobilePay = MOBILE_BANKING[mobilePayMethod] || MOBILE_BANKING.bkash;

  return (
    <div className="relative z-[1] flex min-h-dvh min-h-screen w-full flex-col overflow-x-hidden bg-porcelain text-charcoal" role="main">
      <header className="sticky top-0 z-[100] h-[72px] border-b border-divider bg-porcelain max-[768px]:h-16">
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-gutter">
          <div className="inline-flex items-center gap-2 rounded border border-divider bg-surface px-3 py-2 text-xs font-medium uppercase tracking-widest text-charcoal-mute [&_svg]:shrink-0 [&_svg]:text-accent">
            <AnimatedIcon name="lock" size={16} />
            <span>Secure Checkout</span>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded border border-divider bg-surface px-3 py-2 text-[0.8rem] font-semibold uppercase tracking-widest text-charcoal-soft transition-[color,border-color] hover:border-accent hover:text-accent max-[768px]:px-2 [&_svg]:shrink-0"
            onClick={onClose}
          >
            <AnimatedIcon name="arrowLeft" size={16} />
            <span className="max-[768px]:hidden">Back to Cart</span>
          </button>
        </div>
      </header>

      {!isEmpty && (
        <nav
          className="border-b border-divider bg-porcelain px-gutter py-8 pb-6 max-[959px]:px-gutter max-[959px]:py-6 max-[959px]:pb-4"
          aria-label="Checkout progress"
          role="progressbar"
          aria-valuenow={step + 1}
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
        >
          <ol className="m-0 mx-auto flex max-w-[800px] list-none items-center justify-center gap-0 p-0">
            {STEPS.map((s, i) => {
              const complete = i < step;
              const active = i === step;
              return (
                <li key={s.id} className="relative flex min-w-[120px] flex-1 flex-col items-center">
                  <div className="relative flex w-full items-center justify-center">
                    <span
                      className={`z-[1] inline-flex h-10 w-10 items-center justify-center rounded-full border-2 text-base font-bold transition-all max-[768px]:h-7 max-[768px]:w-7 max-[768px]:text-xs ${
                        complete
                          ? 'border-accent bg-accent text-porcelain'
                          : active
                            ? 'border-accent text-accent shadow-[0_0_0_4px_rgba(27,187,197,0.2)]'
                            : 'border-divider bg-porcelain text-charcoal-mute'
                      }`}
                      aria-hidden="true"
                    >
                      {complete ? (
                        <AnimatedIcon name="check" size={16} color="#120F17" />
                      ) : s.icon}
                    </span>
                    {i < STEPS.length - 1 && (
                      <span
                        className={`absolute top-5 right-[-50%] left-1/2 z-0 h-0.5 transition-colors max-[768px]:top-[13px] ${
                          complete ? 'bg-accent' : 'bg-divider'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <span
                    className={`mt-3 whitespace-nowrap text-center text-xs font-semibold uppercase tracking-widest transition-colors max-[768px]:text-[0.65rem] ${
                      complete || active ? 'text-charcoal' : 'text-charcoal-mute'
                    } ${active ? 'font-bold' : ''}`}
                  >
                    {s.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-gutter py-8 max-[959px]:py-6">
        {isEmpty && (
          <div className="flex min-h-[calc(100vh-72px-200px)] flex-col items-center justify-center px-gutter py-8 text-center [&_svg]:mb-6 [&_svg]:opacity-50 [&_svg]:text-charcoal-mute">
            <AnimatedIcon name="emptyCart" size={64} />
            <h2 className="mb-2 text-2xl font-bold text-charcoal">Your Cart is Empty</h2>
            <p className="mb-6 text-base text-charcoal-mute">Add some products before checking out.</p>
            <button type="button" className="btn btn--primary btn--large" onClick={() => onNavigate('shop')}>
              Explore Catalog
            </button>
          </div>
        )}

        {orderPlaced && (
          <div className="flex min-h-[calc(100vh-72px-4rem)] items-center justify-center px-gutter py-8" role="status" aria-live="polite">
            <div className="w-full max-w-[560px] rounded-lg border border-divider-strong bg-surface p-10 text-center max-[480px]:px-6 max-[480px]:py-8">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-accent text-porcelain">
                <AnimatedIcon name="confetti" size={48} />
              </div>
              <h1 className="mb-2 text-[1.75rem] font-bold text-charcoal">Order Successfully Placed!</h1>
              <p className="mx-auto mb-8 max-w-[40ch] text-base text-charcoal-soft">
                Thank you for your order. We&apos;ve sent a confirmation to your email.
              </p>

              <div className="mb-8 flex flex-col gap-3 rounded border border-divider bg-porcelain p-6 text-left">
                {[
                  ['Order ID', orderPlaced.orderId, ''],
                  ['Order Date', new Date(orderPlaced.placedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), ''],
                  ['Payment Status', orderPlaced.paymentStatus || 'Paid', 'text-ok-text'],
                  ['Payment Method', formData.paymentMethod === 'cod' ? 'Cash on Delivery' : formData.paymentMethod.toUpperCase(), ''],
                  ['Order Total', formatPrice(orderPlaced?.total || 0), 'text-[1.15rem] font-bold'],
                  ['Delivery', formData.deliveryMethod === 'pickup' ? 'Store Pickup' : `${formData.area}, ${formData.district}, ${formData.division}`, ''],
                ].map(([label, value, extra]) => (
                  <div key={label} className="flex justify-between gap-4 py-2">
                    <span className="text-sm text-charcoal-mute">{label}</span>
                    <span className={`text-right text-sm font-semibold break-words text-charcoal ${extra}`}>{value}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-3 min-[480px]:flex-row min-[480px]:justify-center">
                <button type="button" className="btn btn--primary btn--large min-[480px]:max-w-[260px] min-[480px]:flex-1" onClick={() => onNavigate('home')}>
                  <AnimatedIcon name="arrowUp" size={18} />
                  Continue Shopping
                </button>
                <button type="button" className="btn btn--ghost btn--large min-[480px]:max-w-[260px] min-[480px]:flex-1" onClick={() => onNavigate('account')}>
                  Track Your Order
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Order Success Modal — portaled to body so fixed positioning isn't trapped */}
        {showSuccessModal && orderPlaced && createPortal(
          <div
            className="fixed inset-0 z-[1200] flex items-center justify-center overscroll-contain bg-porcelain/85 p-5 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="my-auto box-border w-full max-w-[420px] rounded-2xl border border-divider-strong bg-surface px-6 pb-6 pt-8 text-center shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5)]">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-accent/20 bg-accent/10 text-accent">
                <AnimatedIcon name="success" size={40} />
              </div>
              <h2 id="modal-title" className="mb-2 text-2xl font-bold text-charcoal">Order Confirmed!</h2>
              <p className="mb-7 text-[0.9rem] leading-relaxed text-charcoal-soft">
                Thank you for your purchase. We sent a receipt to <strong className="font-semibold text-charcoal">{formData.email}</strong>.
              </p>

              <div className="mb-7 rounded-[10px] border border-divider bg-porcelain p-5 text-left">
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3">
                  <span className="text-[0.8rem] font-semibold uppercase tracking-widest text-charcoal-mute">Order ID:</span>
                  <div className="flex min-w-0 items-center justify-end gap-3 text-right text-[0.9rem] font-semibold text-charcoal">
                    <span className="font-mono text-[0.85rem] font-bold text-accent">{orderPlaced.orderId}</span>
                    <button
                      type="button"
                      className="whitespace-nowrap rounded-full border border-divider-strong bg-porcelain px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-widest text-charcoal-soft transition-colors hover:border-accent hover:bg-accent hover:text-porcelain"
                      onClick={() => { navigator.clipboard.writeText(orderPlaced.orderId); }}
                    >
                      Copy
                    </button>
                  </div>
                </div>
                <div className="my-3 h-px bg-divider" />
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3">
                  <span className="text-[0.8rem] font-semibold uppercase tracking-widest text-charcoal-mute">Total Paid:</span>
                  <span className="text-right text-[1.1rem] font-bold text-charcoal">{formatPrice(orderPlaced?.total || 0)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-3 [&_.btn]:box-border [&_.btn]:w-full [&_.btn]:justify-center [&_.btn]:whitespace-normal [&_.btn]:px-5 [&_.btn]:text-center [&_.btn]:leading-snug">
                <button type="button" className="btn btn--primary btn--large" onClick={handleModalTrackOrder}>
                  Track Order Details
                </button>
                <button type="button" className="btn btn--ghost btn--large" onClick={handleModalClose}>
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

        {/* Mobile banking payment instructions (bKash / Nagad) */}
        {showMobilePayModal && createPortal(
          <div
            className="fixed inset-0 z-[1200] flex items-start justify-center overflow-y-auto overscroll-contain bg-porcelain/85 px-5 py-6 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mbpay-title"
            onClick={() => !loading && setShowMobilePayModal(false)}
          >
            <div className="my-auto flex w-full max-w-[440px] flex-col gap-4" onClick={(e) => e.stopPropagation()}>
              <div className="rounded-[14px] border border-accent/35 bg-surface p-5 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)]">
                <div className="mb-1 flex items-center justify-center gap-2 text-center">
                  <AnimatedIcon name="wallet" size={18} color="#1BBBC5" />
                  <h2 id="mbpay-title" className="m-0 text-[0.82rem] font-bold uppercase tracking-[0.12em] text-accent">Payment Instructions</h2>
                </div>
                <p className="mb-4 text-center text-[0.95rem] font-semibold text-charcoal-soft">{activeMobilePay.label} Details</p>

                <ul className="mb-[0.85rem] flex list-disc flex-col gap-2 pl-5 text-[0.88rem] italic leading-snug text-charcoal-soft marker:text-accent [&_strong]:font-normal [&_strong]:text-charcoal [&_strong]:not-italic">
                  <li>Open the <strong>{activeMobilePay.label}</strong> app &amp; choose <strong>“{activeMobilePay.action}”</strong></li>
                  <li>Enter the <strong>{activeMobilePay.label}</strong> account number shown below</li>
                  <li>Enter the exact amount and confirm the transaction</li>
                  <li>After sending money, you’ll receive a <strong>{activeMobilePay.label}</strong> Transaction ID (TRX ID)</li>
                </ul>

                <p className="mb-[1.1rem] rounded-lg border border-warn-text/45 bg-amber-500/12 px-[0.85rem] py-[0.7rem] text-center text-[0.86rem] font-semibold leading-snug text-warn-text">Make sure double checking the number before sending money</p>

                <div className="mb-[1.15rem] flex flex-col gap-[0.65rem]">
                  <div className="flex items-center justify-between gap-3 rounded-[10px] border border-divider bg-porcelain/55 px-[0.95rem] py-[0.85rem] max-[480px]:flex-wrap">
                    <div>
                      <span className="mb-[0.2rem] block text-[0.72rem] font-semibold uppercase tracking-widest text-charcoal-mute">Amount to Send</span>
                      <strong className="block text-[1.35rem] font-extrabold tracking-wide text-success!">{formatPrice(total || 0)}</strong>
                    </div>
                    <span className="shrink-0 rounded-full border border-accent/45 bg-accent/18 px-[0.7rem] py-[0.3rem] text-[0.72rem] font-bold uppercase tracking-wide text-accent">{activeMobilePay.accountType}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-[10px] border border-divider bg-porcelain/55 px-[0.95rem] py-[0.85rem] max-[480px]:flex-wrap">
                    <div>
                      <span className="mb-[0.2rem] block text-[0.72rem] font-semibold uppercase tracking-widest text-charcoal-mute">Account Number</span>
                      <strong className="block font-mono text-[1.15rem] font-bold tabular-nums tracking-wide text-charcoal">{activeMobilePay.account}</strong>
                    </div>
                    <button type="button" className="inline-flex shrink-0 cursor-pointer items-center gap-[0.35rem] rounded-lg border border-divider-strong bg-white/4 px-3 py-[0.45rem] text-[0.78rem] font-semibold text-charcoal-soft transition-colors hover:border-accent hover:bg-accent/12 hover:text-charcoal" onClick={copyAgentAccount}>
                      <AnimatedIcon name="copy" size={14} />
                      {copiedAccount ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-[0.85rem]">
                  <div className={fieldWrap}>
                    <label className={fieldLabel} htmlFor="mbpay-payer">Your {activeMobilePay.label} Account Number</label>
                    <input
                      className={fieldInput}
                      id="mbpay-payer"
                      type="tel"
                      inputMode="numeric"
                      placeholder="01XXXXXXXXX"
                      value={payerAccount}
                      onChange={(e) => {
                        setPayerAccount(e.target.value);
                        if (mobilePayErrors.payerAccount) {
                          setMobilePayErrors((prev) => {
                            const next = { ...prev };
                            delete next.payerAccount;
                            return next;
                          });
                        }
                      }}
                      aria-invalid={!!mobilePayErrors.payerAccount}
                    />
                    {mobilePayErrors.payerAccount && (
                      <span className={fieldError}>{mobilePayErrors.payerAccount}</span>
                    )}
                  </div>
                  <div className={fieldWrap}>
                    <label className={fieldLabel} htmlFor="mbpay-trx">{activeMobilePay.label} Transaction ID</label>
                    <input
                      className={fieldInput}
                      id="mbpay-trx"
                      type="text"
                      placeholder="Txn ID"
                      value={trxId}
                      onChange={(e) => {
                        setTrxId(e.target.value);
                        if (mobilePayErrors.trxId) {
                          setMobilePayErrors((prev) => {
                            const next = { ...prev };
                            delete next.trxId;
                            return next;
                          });
                        }
                      }}
                      aria-invalid={!!mobilePayErrors.trxId}
                    />
                    {mobilePayErrors.trxId && (
                      <span className={fieldError}>{mobilePayErrors.trxId}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-[0.65rem] [&_.btn]:w-full [&_.btn]:justify-center">
                <button
                  type="button"
                  className="btn btn--primary btn--large"
                  onClick={openMobilePayConfirm}
                  disabled={loading}
                >
                  Place Order
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

        {/* Confirm entered TRX ID + phone before placing order */}
        {showMobilePayConfirm && createPortal(
          <div
            className="fixed inset-0 z-[1200] flex items-start justify-center overflow-y-auto overscroll-contain bg-porcelain/85 px-5 py-6 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mbpay-confirm-title"
            onClick={() => !loading && backToMobilePayForm()}
          >
            <div className="my-auto w-full max-w-[400px] rounded-2xl border border-accent/35 bg-surface px-[1.35rem] pb-[1.35rem] pt-7 text-center shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)]" onClick={(e) => e.stopPropagation()}>
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-accent/30 bg-accent/12" aria-hidden="true">
                <AnimatedIcon name="check" size={28} color="#1BBBC5" />
              </div>
              <h2 id="mbpay-confirm-title" className="mb-1 text-xl font-bold text-charcoal">Confirm Payment Details</h2>
              <p className="mb-[1.35rem] text-[0.9rem] leading-normal text-charcoal-soft">
                Please verify your {activeMobilePay.label} details before placing the order.
              </p>

              <div className="mb-[1.35rem] rounded-xl border border-divider bg-porcelain/55 p-4 text-left">
                <div className="flex flex-col gap-1">
                  <span className="text-[0.72rem] font-semibold uppercase tracking-widest text-charcoal-mute">Phone Number</span>
                  <strong className="text-[1.05rem] font-bold break-all text-charcoal">{payerAccount.trim()}</strong>
                </div>
                <div className="my-[0.85rem] h-px bg-divider" />
                <div className="flex flex-col gap-1">
                  <span className="text-[0.72rem] font-semibold uppercase tracking-widest text-charcoal-mute">Transaction ID</span>
                  <strong className="break-all font-mono text-base font-bold tracking-wide text-accent">{trxId.trim()}</strong>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-[0.65rem] min-[481px]:grid-cols-[1fr_1.5fr] [&_.btn]:w-full [&_.btn]:justify-center">
                <button
                  type="button"
                  className="btn btn--ghost btn--large"
                  onClick={backToMobilePayForm}
                  disabled={loading}
                >
                  Go Back
                </button>
                <button
                  type="button"
                  className="btn btn--primary btn--large"
                  onClick={confirmMobilePayment}
                  disabled={loading}
                >
                  {loading ? 'Placing Order...' : 'Confirm & Place Order'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

        {!isEmpty && !orderPlaced && lines.length > 0 && (
          <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-8 min-[960px]:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.9fr)] min-[960px]:items-start min-[960px]:gap-10">
            {/* Left Column - Form Steps */}
            <section className="min-w-0 min-[960px]:order-1" aria-labelledby={`step-${currentStep.id}-heading`}>
              {step === 0 && (
                <article className="rounded border border-divider bg-surface p-6 max-[768px]:p-5" aria-labelledby="step-info-heading">
                  <header className="mb-6 border-b border-divider pb-4">
                    <h2 id="step-info-heading" className="mb-2 text-xl font-bold text-charcoal">Customer Information</h2>
                    <p className="max-w-[50ch] text-sm text-charcoal-mute">Enter your details for order confirmation and delivery updates.</p>
                  </header>

                  <div className="flex flex-col gap-6">
                    <div className="m-0 mb-2 w-full min-w-0 border-0 p-0">
                      <div className={fieldWrap}>
                        <label className={fieldLabel} htmlFor="fullName">Full Name <span className="text-error" aria-hidden="true">*</span></label>
                        <input
                          className={fieldInput}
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
                        {errors.fullName && <span id="fullName-error" className={fieldError}>{errors.fullName}</span>}
                      </div>

                      <div className="grid grid-cols-1 gap-4 max-[768px]:gap-0 min-[768px]:grid-cols-2">
                        <div className={fieldWrap}>
                          <label className={fieldLabel} htmlFor="phone">Phone Number <span className="text-error" aria-hidden="true">*</span></label>
                          <input
                            className={fieldInput}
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
                          {errors.phone && <span id="phone-error" className={fieldError}>{errors.phone}</span>}
                          <span id="phone-hint" className="mt-1 text-[0.72rem] text-charcoal-mute">Bangladeshi mobile number</span>
                        </div>

                        <div className={fieldWrap}>
                          <label className={fieldLabel} htmlFor="email">Email Address <span className="text-error" aria-hidden="true">*</span></label>
                          <input
                            className={fieldInput}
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
                          {errors.email && <span id="email-error" className={fieldError}>{errors.email}</span>}
                        </div>
                      </div>
                    </div>

                    <footer className={stepActions}>
                      <button type="button" className="btn btn--primary btn--large" onClick={nextStep}>
                        Continue to Delivery
                        <AnimatedIcon name="arrow" size={18} />
                      </button>
                    </footer>
                  </div>
                </article>
              )}

              {step === 1 && (
                <article className="rounded border border-divider bg-surface p-6 max-[768px]:p-5" aria-labelledby="step-delivery-heading">
                  <header className="mb-6 border-b border-divider pb-4">
                    <h2 id="step-delivery-heading" className="mb-2 text-xl font-bold text-charcoal">Delivery & Payment</h2>
                    <p className="max-w-[50ch] text-sm text-charcoal-mute">Choose your delivery method and payment option.</p>
                  </header>

                  <div className="flex flex-col gap-6">
                    {/* Delivery Method */}
                    <fieldset className="m-0 mb-2 w-full min-w-0 border-0 p-0">
                      <legend className="mb-4 block w-full max-w-full border-0 border-b border-divider p-0 pb-2 text-xs font-semibold uppercase tracking-widest text-charcoal-soft">Delivery Method</legend>
                      <div className="flex w-full min-w-0 flex-col gap-3" role="radiogroup" aria-label="Delivery method">
                        {DELIVERY_METHODS.map((method) => (
                          <label key={method.id} className={`${optionBase} ${formData.deliveryMethod === method.id ? optionSelected : ""}`}>
                            <input
                              className="pointer-events-none absolute h-px w-px opacity-0"
                              type="radio"
                              name="deliveryMethod"
                              value={method.id}
                              checked={formData.deliveryMethod === method.id}
                              onChange={(e) => handleChange('deliveryMethod', e.target.value)}
                              aria-label={method.label}
                            />
                            <div className="grid w-full min-w-0 grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-4 max-[560px]:grid-cols-[40px_minmax(0,1fr)] max-[560px]:[grid-template-areas:'icon_text'_'icon_meta'] max-[560px]:gap-y-1.5">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface max-[560px]:[grid-area:icon] max-[560px]:h-10 max-[560px]:w-10" aria-hidden="true">
                                <AnimatedIcon name={method.id === 'home' ? 'package' : 'store'} size={22} color="#1BBBC5" />
                              </div>
                              <div className="flex min-w-0 flex-col gap-1 max-[560px]:[grid-area:text] [&_span]:text-[0.8rem] [&_span]:leading-snug [&_span]:text-charcoal-mute [&_strong]:text-[0.95rem] [&_strong]:font-semibold [&_strong]:text-charcoal">
                                <strong>{method.label}</strong>
                                <span>{method.description}</span>
                              </div>
                              <div className="justify-self-end self-center shrink-0 whitespace-nowrap rounded-full bg-accent/10 px-3 py-1.5 text-[0.9rem] font-bold text-accent max-[560px]:[grid-area:meta] max-[560px]:justify-self-start">
                                {method.charge === 0 ? 'Free' : formatPrice(method.charge)}
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    {/* Shipping Address */}
                    {formData.deliveryMethod === 'home' && (
                      <fieldset className="m-0 mb-2 w-full min-w-0 border-0 p-0">
                        <legend className="mb-4 block w-full max-w-full border-0 border-b border-divider p-0 pb-2 text-xs font-semibold uppercase tracking-widest text-charcoal-soft">Shipping Address</legend>
                        <div className="grid grid-cols-1 gap-4 max-[768px]:gap-0 min-[768px]:grid-cols-2">
                          <div className={fieldWrap}>
                            <label className={fieldLabel} htmlFor="division">Division <span className="text-error" aria-hidden="true">*</span></label>
                            <select
                              className={fieldSelect}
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
                            {errors.division && <span className={fieldError}>{errors.division}</span>}
                          </div>

                          <div className={fieldWrap}>
                            <label className={fieldLabel} htmlFor="district">District <span className="text-error" aria-hidden="true">*</span></label>
                            <select
                              className={fieldSelect}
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
                            {errors.district && <span className={fieldError}>{errors.district}</span>}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 max-[768px]:gap-0 min-[768px]:grid-cols-2">
                          <div className={fieldWrap}>
                            <label className={fieldLabel} htmlFor="area">Area / Thana <span className="text-error" aria-hidden="true">*</span></label>
                            <input
                              className={fieldInput}
                              type="text"
                              id="area"
                              name="area"
                              value={formData.area}
                              onChange={(e) => handleChange('area', e.target.value)}
                              onBlur={() => handleBlur('area')}
                              placeholder="Gulshan / Dhanmondi"
                              aria-invalid={!!errors.area}
                            />
                            {errors.area && <span className={fieldError}>{errors.area}</span>}
                          </div>

                          <div className={fieldWrap}>
                            <label className={fieldLabel} htmlFor="streetAddress">Street Address <span className="text-error" aria-hidden="true">*</span></label>
                            <input
                              className={fieldInput}
                              type="text"
                              id="streetAddress"
                              name="streetAddress"
                              value={formData.streetAddress}
                              onChange={(e) => handleChange('streetAddress', e.target.value)}
                              onBlur={() => handleBlur('streetAddress')}
                              placeholder="House 12, Road 45"
                              aria-invalid={!!errors.streetAddress}
                            />
                            {errors.streetAddress && <span className={fieldError}>{errors.streetAddress}</span>}
                          </div>
                        </div>

                        <div className={fieldWrap}>
                          <label className={fieldLabel} htmlFor="apartment">Apartment / Floor / Building (Optional)</label>
                          <input
                            className={fieldInput}
                            type="text"
                            id="apartment"
                            name="apartment"
                            value={formData.apartment}
                            onChange={(e) => handleChange('apartment', e.target.value)}
                            placeholder="Apt 3B, 5th Floor"
                          />
                        </div>

                        <div className={fieldWrap}>
                          <label className={fieldLabel} htmlFor="deliveryInstructions">Delivery Instructions (Optional)</label>
                          <textarea
                            className={fieldTextarea}
                            id="deliveryInstructions"
                            name="deliveryInstructions"
                            value={formData.deliveryInstructions}
                            onChange={(e) => handleChange('deliveryInstructions', e.target.value)}
                            rows={2}
                            placeholder="e.g., Call before delivery, leave at reception"
                          />
                        </div>
                      </fieldset>
                    )}

                    {/* Payment Method */}
                    <fieldset className="m-0 mb-2 w-full min-w-0 border-0 p-0">
                      <legend className="mb-4 block w-full max-w-full border-0 border-b border-divider p-0 pb-2 text-xs font-semibold uppercase tracking-widest text-charcoal-soft">Payment Method</legend>
                      <div className="flex w-full min-w-0 flex-col gap-3" role="radiogroup" aria-label="Payment method">
                        {PAYMENT_METHODS.map((method) => (
                          <label key={method.id} className={`${optionBase} ${formData.paymentMethod === method.id ? optionSelected : ""}`}>
                            <input
                              className="pointer-events-none absolute h-px w-px opacity-0"
                              type="radio"
                              name="paymentMethod"
                              value={method.id}
                              checked={formData.paymentMethod === method.id}
                              onChange={(e) => handleChange('paymentMethod', e.target.value)}
                              aria-label={method.label}
                            />
                            <div className="grid w-full min-w-0 grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-4 max-[560px]:grid-cols-[40px_minmax(0,1fr)] max-[560px]:[grid-template-areas:'icon_text'_'icon_meta'] max-[560px]:gap-y-1.5">
                              <div className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg max-[560px]:[grid-area:icon] max-[560px]:h-10 max-[560px]:w-10 ${method.logo ? "bg-transparent p-0" : "bg-surface"}`} aria-hidden="true">
                                {method.logo ? (
                                  <img
                                    className="block h-full w-full rounded-[inherit] object-cover"
                                    src={method.logo}
                                    alt=""
                                    width={40}
                                    height={40}
                                  />
                                ) : (
                                  <AnimatedIcon name={method.icon} size={22} color="#1BBBC5" />
                                )}
                              </div>
                              <div className="flex min-w-0 flex-col gap-1 max-[560px]:[grid-area:text] [&_span]:text-[0.8rem] [&_span]:leading-snug [&_span]:text-charcoal-mute [&_strong]:text-[0.95rem] [&_strong]:font-semibold [&_strong]:text-charcoal">
                                <strong>{method.label}</strong>
                                <span>{method.description}</span>
                              </div>
                              {method.online && <span className="justify-self-end shrink-0 whitespace-nowrap rounded-full bg-accent/15 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-widest text-accent max-[560px]:[grid-area:meta] max-[560px]:justify-self-start">Online</span>}
                              {!method.online && <span className="justify-self-end shrink-0 whitespace-nowrap rounded-full bg-charcoal-mute/25 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-widest text-charcoal-soft max-[560px]:[grid-area:meta] max-[560px]:justify-self-start">Pay on Delivery</span>}
                            </div>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <footer className={stepActions}>
                      <button type="button" className="btn btn--ghost btn--large" onClick={prevStep}>
                        <AnimatedIcon name="arrowLeft" size={18} />
                        Back
                      </button>
                      <button type="button" className="btn btn--primary btn--large" onClick={nextStep}>
                        Review Order
                        <AnimatedIcon name="arrow" size={18} />
                      </button>
                    </footer>
                  </div>
                </article>
              )}

              {step === 2 && (
                <article className="rounded border border-divider bg-surface p-6 max-[768px]:p-5" aria-labelledby="step-review-heading">
                  <header className="mb-6 border-b border-divider pb-4">
                    <h2 id="step-review-heading" className="mb-2 text-xl font-bold text-charcoal">Review & Confirm</h2>
                    <p className="max-w-[50ch] text-sm text-charcoal-mute">Review your order details before placing the order.</p>
                  </header>

                  <div className="mb-6 flex flex-col gap-4">
                    <div className="rounded border border-divider bg-porcelain p-5">
                      <h3 className="mb-3 text-[0.8rem] font-bold uppercase tracking-widest text-charcoal-mute">Customer Information</h3>
                      <div className="text-[0.9rem] leading-loose text-charcoal [&_strong]:text-charcoal">
                        <p><strong>Name:</strong> {formData.fullName}</p>
                        <p><strong>Phone:</strong> {formData.phone}</p>
                        <p><strong>Email:</strong> {formData.email || <span className={fieldError}>Email is required</span>}</p>
                      </div>
                      {errors.email && <span className={fieldError}>{errors.email}</span>}
                      <button type="button" className="mt-3 inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[0.8rem] font-medium text-accent hover:text-accent-hover [&_svg]:shrink-0" onClick={() => setStep(0)}>
                        <AnimatedIcon name="edit" size={14} />
                        Edit
                      </button>
                    </div>

                    <div className="rounded border border-divider bg-porcelain p-5">
                      <h3 className="mb-3 text-[0.8rem] font-bold uppercase tracking-widest text-charcoal-mute">Delivery Details</h3>
                      <div className="text-[0.9rem] leading-loose text-charcoal [&_strong]:text-charcoal">
                        {formData.deliveryMethod === 'pickup' ? (
                          <p><strong>Method:</strong> Store Pickup (Free)</p>
                        ) : (
                          <>
                            <p><strong>Method:</strong> Home Delivery ({formatPrice(shipping || 0)})</p>
                            <p><strong>Address:</strong> {formData.streetAddress}, {formData.area}, {formData.district}, {formData.division}</p>
                            {formData.apartment && <p><strong>Apt/Building:</strong> {formData.apartment}</p>}
                            {formData.deliveryInstructions && <p><strong>Instructions:</strong> {formData.deliveryInstructions}</p>}
                          </>
                        )}
                      </div>
                      <button type="button" className="mt-3 inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[0.8rem] font-medium text-accent hover:text-accent-hover [&_svg]:shrink-0" onClick={() => setStep(1)}>
                        <AnimatedIcon name="edit" size={14} />
                        Edit
                      </button>
                    </div>

                    <div className="rounded border border-divider bg-porcelain p-5">
                      <h3 className="mb-3 text-[0.8rem] font-bold uppercase tracking-widest text-charcoal-mute">Payment Method</h3>
                      <div className="text-[0.9rem] leading-loose text-charcoal [&_strong]:text-charcoal">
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
                      <button type="button" className="mt-3 inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[0.8rem] font-medium text-accent hover:text-accent-hover [&_svg]:shrink-0" onClick={() => setStep(1)}>
                        <AnimatedIcon name="edit" size={14} />
                        Edit
                      </button>
                    </div>
                  </div>

                  {/* Terms & Conditions */}
                  <div className={`${fieldWrap} mt-6 border-t border-divider pt-6`}>
                    <label className="flex cursor-pointer items-center gap-3 text-sm leading-normal text-charcoal-soft">
                      <input
                        className="m-0 h-5 w-5 shrink-0 rounded border border-divider-strong bg-porcelain accent-accent"
                        type="checkbox"
                        checked={formData.termsAccepted}
                        onChange={(e) => handleChange('termsAccepted', e.target.checked)}
                        onBlur={() => handleBlur('termsAccepted')}
                        aria-invalid={!!errors.terms}
                      />
                      <span className="inline [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-accent-hover">
                        I accept the <a href="#/terms" target="_blank" rel="noopener">Terms & Conditions</a> and <a href="#/returns" target="_blank" rel="noopener">Return / Refund Policy</a>
                        <span className="text-error" aria-hidden="true">*</span>
                      </span>
                    </label>
                    {errors.terms && <span className={fieldError}>{errors.terms}</span>}
                  </div>

                  <footer className={stepActionsFinal}>
                    <button type="button" className="btn btn--ghost btn--large" onClick={() => setStep(1)}>
                      <AnimatedIcon name="arrowLeft" size={18} />
                      Back
                    </button>
                    <button
                      type="button"
                      className="btn btn--primary btn--large w-full min-[768px]:w-auto min-[768px]:min-w-[240px]"
                      onClick={requestPlaceOrder}
                      disabled={loading}
                      aria-busy={loading}
                    >
                      {loading ? (
                        <>
                          <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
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
                          <span className="rounded-full bg-porcelain/20 px-2 py-1 text-[0.8rem]">{formatPrice(total || 0)}</span>
                        </>
                      )}
                    </button>
                  </footer>
                </article>
              )}
            </section>

            {/* Right Column - Order Summary */}
            <aside className="sticky top-[calc(72px+1.25rem)] h-fit max-[959px]:static max-[959px]:order-2" aria-label="Order Summary">
              <div className="rounded border border-divider bg-surface p-6 max-[768px]:p-5">
                <h2 className="mb-6 border-b border-divider pb-4 text-base font-bold uppercase tracking-widest text-charcoal">Order Summary</h2>

                <div className="mb-6 flex flex-col gap-3">
                  {lines.map((item) => (
                    <div key={item.id} className="flex items-start gap-[0.85rem] py-2">
                      <img className="h-14 w-14 shrink-0 rounded border border-divider bg-porcelain-soft object-cover" src={item.imageUrl} alt={item.title} loading="lazy" width="56" height="56" />
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate text-sm font-medium text-charcoal">{item.title}</span>
                        <span className="text-xs text-charcoal-mute">× {item.qty}</span>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-charcoal">{formatPrice(item.lineTotal)}</span>
                    </div>
                  ))}
                </div>

                <div className="mb-6 border-t border-divider pt-4">
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between rounded border border-divider bg-accent/10 px-4 py-3">
                      <span className="text-[0.85rem] font-semibold text-accent">{appliedCoupon.code}</span>
                      <span className="text-[0.85rem] font-bold text-ok-text">-{formatPrice(appliedCoupon.discount)}</span>
                      <button type="button" className="inline-flex h-7 w-7 items-center justify-center rounded-full border-0 bg-transparent text-charcoal-mute hover:bg-error hover:text-porcelain" onClick={removeCoupon} aria-label="Remove coupon">
                        <AnimatedIcon name="close" size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-stretch gap-2 [&_input]:h-12 [&_input]:min-w-0 [&_input]:flex-1 [&_input]:rounded [&_input]:border [&_input]:border-divider-strong [&_input]:bg-porcelain [&_input]:px-4 [&_input]:text-[0.9rem] [&_input]:text-charcoal [&_input:focus]:border-accent [&_input:focus]:shadow-[0_0_0_2px_#1bbbc5] [&_input:focus]:outline-none [&_.btn--sm]:box-border [&_.btn--sm]:inline-flex [&_.btn--sm]:h-12 [&_.btn--sm]:min-h-12 [&_.btn--sm]:shrink-0 [&_.btn--sm]:items-center [&_.btn--sm]:justify-center [&_.btn--sm]:px-[1.1rem]">
                      <input
                        type="text"
                        name="coupon"
                        value={formData.coupon || ''}
                        onChange={(e) => handleChange('coupon', e.target.value)}
                        placeholder="Coupon code"
                        aria-label="Coupon code"
                      />
                      <button type="button" className="btn btn--sm" onClick={applyCoupon}>Apply</button>
                      {couponError && <span className="mt-2 block text-xs text-error-text">{couponError}</span>}
                    </div>
                  )}
                </div>

                <div className="border-t border-divider-strong pt-4">
                  <div className="flex justify-between py-2 text-[0.9rem] text-charcoal-soft">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between py-2 text-[0.9rem] text-ok-text [&_span:last-child]:text-ok-text">
                      <span>Discount</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-2 text-[0.9rem] text-charcoal-soft">
                    <span>Delivery</span>
                    <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
                  </div>
                  <div className="mt-3 flex justify-between border-t border-divider-strong pt-4 text-[1.15rem] font-bold text-charcoal">
                    <span>Total</span>
                    <span>{formatPrice(total || 0)}</span>
                  </div>
                </div>

                <p className="mt-6 flex items-start gap-2 border-t border-divider pt-4 text-xs leading-normal text-charcoal-mute [&_svg]:mt-0.5 [&_svg]:shrink-0 [&_svg]:text-accent">
                  <AnimatedIcon name="info" size={14} />
                  Free delivery over 500৳ · Secure payment · 30-day returns
                </p>

                {orderError && (
                  <div className="mt-4 rounded border border-error bg-error/10 px-4 py-3.5 text-[0.85rem] text-error-text" role="alert">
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