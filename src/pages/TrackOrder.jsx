import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Demo Mock Data
const MOCK_ORDERS = {
  'CA-ABC123': {
    id: 'CA-ABC123',
    status: 'In Transit',
    currentStep: 3, // 0: Placed, 1: Confirmed, 2: Processing, 3: Out for Delivery, 4: Delivered
    estimatedDelivery: 'Nov 14, 2026',
    carrier: 'DHL Express',
    trackingNumber: 'DHL-8893021948',
    shippingAddress: '128 Dhanmondi Lake Rd, Dhaka, Bangladesh',
    items: [
      {
        name: 'Monolith 75 Mechanical Keyboard',
        variant: 'Linear Switches / Tri-Mode',
        qty: 1,
        price: '$149.00',
        img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Custom Keycap Set - Cyber Cyan',
        variant: 'PBT Double-shot',
        qty: 1,
        price: '$45.00',
        img: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=300&q=80',
      },
    ],
    timeline: [
      { title: 'Order Placed', date: 'Nov 09, 2026 - 10:24 AM', completed: true },
      { title: 'Payment Confirmed', date: 'Nov 09, 2026 - 10:26 AM', completed: true },
      { title: 'Processing & Packed', date: 'Nov 10, 2026 - 02:15 PM', completed: true },
      { title: 'Out for Delivery', date: 'Nov 11, 2026 - 08:30 AM', completed: true },
      { title: 'Delivered', date: 'Estimated Nov 14, 2026', completed: false },
    ],
    subtotal: '$194.00',
    shipping: '$10.00',
    tax: '$15.00',
    total: '$219.00',
  },
  'CA-GWF4M8': {
    id: 'CA-GWF4M8',
    status: 'Delivered',
    currentStep: 4,
    estimatedDelivery: 'Nov 10, 2026',
    carrier: 'FedEx Overseas',
    trackingNumber: 'FDX-99401284',
    shippingAddress: '42 Agrabad C/A, Chittagong, Bangladesh',
    items: [
      {
        name: 'RTX 4070 Ti Super 16GB',
        variant: 'Triple Fan Thermal Design',
        qty: 1,
        price: '$849.00',
        img: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=300&q=80',
      },
    ],
    timeline: [
      { title: 'Order Placed', date: 'Nov 05, 2026 - 04:12 PM', completed: true },
      { title: 'Payment Confirmed', date: 'Nov 05, 2026 - 04:15 PM', completed: true },
      { title: 'Processing & Packed', date: 'Nov 06, 2026 - 11:00 AM', completed: true },
      { title: 'Out for Delivery', date: 'Nov 09, 2026 - 09:10 AM', completed: true },
      { title: 'Delivered', date: 'Nov 10, 2026 - 03:45 PM', completed: true },
    ],
    subtotal: '$849.00',
    shipping: 'FREE',
    tax: '$42.45',
    total: '$891.45',
  },
};

const STEPS = [
  'Placed',
  'Confirmed',
  'Processing',
  'Out for Delivery',
  'Delivered',
];

const QUICK_DEMOS = [
  { id: 'CA-ABC123', label: 'In Transit' },
  { id: 'CA-GWF4M8', label: 'Delivered' },
];

export default function TrackOrderPage({ onNavigate }) {
  const [orderIdInput, setOrderIdInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [activeOrder, setActiveOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [toast, setToast] = useState(null);
  const [focusedField, setFocusedField] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleSearch = (e, targetId) => {
    if (e) e.preventDefault();
    const queryId = (targetId || orderIdInput).trim().toUpperCase();

    if (!queryId) {
      setErrorMsg('Please enter a valid Order ID');
      return;
    }

    setErrorMsg('');
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      const found = MOCK_ORDERS[queryId];

      if (found) {
        setActiveOrder(found);
      } else {
        // Fallback dynamic generator for unrecognized IDs
        setActiveOrder({
          id: queryId,
          status: 'Processing',
          currentStep: 2,
          estimatedDelivery: 'Nov 16, 2026',
          carrier: 'Standard Express',
          trackingNumber: `EXP-${Math.floor(100000 + Math.random() * 900000)}`,
          shippingAddress: 'Customer Designated Address',
          items: [
            {
              name: 'Custom Order Item',
              variant: 'Standard Package',
              qty: 1,
              price: '$99.00',
              img: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=300&q=80',
            },
          ],
          timeline: [
            { title: 'Order Placed', date: 'Nov 11, 2026', completed: true },
            { title: 'Payment Confirmed', date: 'Nov 11, 2026', completed: true },
            { title: 'Processing & Packed', date: 'Nov 12, 2026', completed: true },
            { title: 'Out for Delivery', date: 'Pending', completed: false },
            { title: 'Delivered', date: 'Pending', completed: false },
          ],
          subtotal: '$99.00',
          shipping: '$5.00',
          tax: '$8.00',
          total: '$112.00',
        });
      }
    }, 600);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showToast('Tracking number copied!');
  };

  return (
    <div className="min-h-screen bg-[#120F17] text-[#F3F0F5] font-sans relative overflow-x-hidden">
      {/* Background Grid Pattern + Vignette - Subtle */}
      <div className="fixed inset-0 z-0 pointer-events-none" style={{
        backgroundImage: `
          radial-gradient(ellipse 80% 50% at 50% 0%, rgba(27,187,197,0.015) 0%, transparent 70%),
          linear-gradient(rgba(27,187,197,0.008) 1px, transparent 1px),
          linear-gradient(90deg, rgba(27,187,197,0.008) 1px, transparent 1px)
        `,
        backgroundSize: '100% 100%, 60px 60px, 60px 60px',
        opacity: 0.3,
      }} />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 bg-[#1BBBC5] text-[#120F17] font-semibold px-5 py-3 rounded-xl shadow-[0_0_30px_rgba(27,187,197,0.4)]"
            style={{ boxShadow: '0 10px 40px rgba(27,187,197,0.3), 0 0 30px rgba(27,187,197,0.4)' }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Header - Sticky Top Bar */}
      <header className="relative z-40 border-b border-[#342E3A] bg-[#120F17]/90 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="bg-[#1BBBC5]/10 border border-[#1BBBC5] text-[#1BBBC5] text-xs font-bold px-2.5 py-0.5 rounded tracking-wider">
              ALKEN
            </span>
            <span className="text-sm font-bold tracking-widest text-[#F3F0F5] uppercase">
              TECH SERVICES
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-medium uppercase tracking-wider text-[#F3F0F5]/70">
            <a href="#home" className="hover:text-[#1BBBC5] transition-colors duration-200">HOME</a>
            <a href="#shop" className="hover:text-[#1BBBC5] transition-colors duration-200">SHOP</a>
            <a href="#repair-services" className="hover:text-[#1BBBC5] transition-colors duration-200">REPAIR SERVICES</a>
            <a href="#about" className="hover:text-[#1BBBC5] transition-colors duration-200">ABOUT US</a>
            <a href="#contact" className="hover:text-[#1BBBC5] transition-colors duration-200">CONTACT</a>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-5xl mx-auto px-6 py-12">
        {/* Hero Section & Lookup Card */}
        <div className="text-center max-w-xl mx-auto mb-10 space-y-3">
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="text-[#1BBBC5] text-xs font-bold tracking-widest uppercase bg-[#1BBBC5]/10 px-3 py-1 rounded-full border border-[#1BBBC5]/20 inline-block"
          >
            REAL-TIME LOGISTICS
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#F3F0F5]"
          >
            Track Your Order
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="text-xs md:text-sm text-[#F3F0F5]/60"
          >
            Stay updated on your shipment from confirmation to delivery.
          </motion.p>
        </div>

        {/* Form Container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="bg-[#211D27] border border-[#342E3A] rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden mb-10"
          style={{ boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5), 0 0 0 1px rgba(52,46,58,1), 0 0 20px rgba(27,187,197,0.08)' }}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#1BBBC5]/5 rounded-full blur-3xl pointer-events-none" />

          <form onSubmit={(e) => handleSearch(e)} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            {/* Order ID Field */}
            <div className="md:col-span-5 space-y-1.5">
              <label className="text-xs font-semibold text-[#F3F0F5]/80 uppercase tracking-wider flex items-center gap-1">
                Order ID
                <span className="text-[#1BBBC5]">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. CA-ABC123"
                value={orderIdInput}
                onChange={(e) => setOrderIdInput(e.target.value)}
                onFocus={() => setFocusedField('orderId')}
                onBlur={() => setFocusedField(null)}
                className="w-full bg-[#120F17] border transition-all duration-200 text-[#F3F0F5] placeholder-[#F3F0F5]/30 px-4 py-3 rounded-xl text-sm outline-none focus:ring-1"
                style={{
                  borderColor: focusedField === 'orderId' ? '#1BBBC5' : '#342E3A',
                  boxShadow: focusedField === 'orderId' ? '0 0 0 2px rgba(27,187,197,0.2), 0 0 20px rgba(27,187,197,0.15)' : 'none',
                }}
              />
            </div>

            {/* Phone Number Field */}
            <div className="md:col-span-4 space-y-1.5">
              <label className="text-xs font-semibold text-[#F3F0F5]/80 uppercase tracking-wider flex items-center gap-1">
                Phone Number
                <span className="text-[#F3F0F5]/40">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="+880 1XXX XXXXXX"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                onFocus={() => setFocusedField('phone')}
                onBlur={() => setFocusedField(null)}
                className="w-full bg-[#120F17] border transition-all duration-200 text-[#F3F0F5] placeholder-[#F3F0F5]/30 px-4 py-3 rounded-xl text-sm outline-none focus:ring-1"
                style={{
                  borderColor: focusedField === 'phone' ? '#1BBBC5' : '#342E3A',
                  boxShadow: focusedField === 'phone' ? '0 0 0 2px rgba(27,187,197,0.2), 0 0 20px rgba(27,187,197,0.15)' : 'none',
                }}
              />
            </div>

            {/* Track Order Button */}
            <div className="md:col-span-3">
              <motion.button
                type="submit"
                disabled={isLoading}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-[#1BBBC5] hover:bg-[#18a6af] active:bg-[#14999f] text-[#120F17] font-bold py-3 px-6 rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-2"
                style={{
                  boxShadow: '0 0 15px rgba(27,187,197,0.3), 0 4px 12px rgba(27,187,197,0.2)',
                  transform: isLoading ? 'scale(0.98)' : 'none',
                }}
              >
                {isLoading ? (
                  <motion.span className="flex items-center gap-2" animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 1, repeat: Infinity }}>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Searching...
                  </motion.span>
                ) : (
                  <>
                    <span>Track Order</span>
                    <motion.svg
                      whileHover={{ x: 3 }}
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </motion.svg>
                  </>
                )}
              </motion.button>
            </div>
          </form>

          {errorMsg && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-400 text-xs mt-3"
            >
              {errorMsg}
            </motion.p>
          )}

          {/* Quick Demo Bar */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.5 }}
            className="mt-6 pt-4 border-t border-[#342E3A]/60 flex flex-wrap items-center gap-2 text-xs text-[#F3F0F5]/50"
          >
            <span className="mr-1">Try Quick Demos:</span>
            {QUICK_DEMOS.map((demo) => (
              <motion.button
                key={demo.id}
                type="button"
                onClick={() => { setOrderIdInput(demo.id); handleSearch(undefined, demo.id); }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-[#120F17] border transition-all duration-200 text-[#1BBBC5] px-3 py-1.5 rounded-lg whitespace-nowrap hover:border-[#1BBBC5] hover:bg-[#1BBBC5]/10"
                style={{
                  borderColor: '#342E3A',
                }}
              >
                {demo.id} - {demo.label}
              </motion.button>
            ))}
          </motion.div>
        </motion.div>

        {/* Tracking Results Section */}
        <AnimatePresence mode="wait">
          {activeOrder && (
            <motion.div
              key={activeOrder.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-8"
            >
              {/* Overview Header Bar */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="bg-[#211D27] border border-[#342E3A] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                style={{ boxShadow: '0 10px 30px -10px rgba(0,0,0,0.4)' }}
              >
                <div>
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <motion.h2
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="text-xl font-bold font-mono text-[#F3F0F5]"
                    >
                      {activeOrder.id}
                    </motion.h2>
                    <motion.span
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-[#1BBBC5]/10 border border-[#1BBBC5] text-[#1BBBC5] text-xs px-3 py-0.5 rounded-full font-semibold whitespace-nowrap"
                    >
                      {activeOrder.status}
                    </motion.span>
                  </div>
                  <motion.p
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-xs text-[#F3F0F5]/60"
                  >
                    Carrier:{' '}
                    <span className="text-[#F3F0F5] font-medium">{activeOrder.carrier}</span>{' '}
                    (<motion.span
                      className="font-mono text-[#F3F0F5]/80 cursor-pointer hover:text-[#1BBBC5] transition-colors"
                      onClick={() => copyToClipboard(activeOrder.trackingNumber)}
                      style={{ userSelect: 'all' }}
                    >
                      {activeOrder.trackingNumber}
                    </motion.span>)
                  </motion.p>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-left md:text-right"
                >
                  <p className="text-xs text-[#F3F0F5]/60 uppercase tracking-wider">Estimated Delivery</p>
                  <p className="text-lg font-bold text-[#1BBBC5]">{activeOrder.estimatedDelivery}</p>
                </motion.div>
              </motion.div>

              {/* Visual Milestone Stepper */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-[#211D27] border border-[#342E3A] rounded-2xl p-6 md:p-8"
                style={{ boxShadow: '0 10px 30px -10px rgba(0,0,0,0.4)' }}
              >
                <motion.h3
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-sm font-bold uppercase tracking-wider text-[#F3F0F5]/80 mb-8"
                >
                  Shipment Progress
                </motion.h3>

                {/* Progress Line & Steps */}
                <div className="relative mb-10">
                  {/* Background Track */}
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute top-1/2 left-0 right-0 h-1 bg-[#342E3A] -translate-y-1/2 z-0"
                  />

                  {/* Animated Progress Fill */}
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${(activeOrder.currentStep / (STEPS.length - 1)) * 100}%`
                    }}
                    transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute top-1/2 left-0 h-1 bg-[#1BBBC5] -translate-y-1/2 z-0"
                    style={{
                      boxShadow: '0 0 10px #1BBBC5, 0 0 20px rgba(27,187,197,0.5)',
                    }}
                  />

                  {/* Step Nodes */}
                  <div className="relative z-10 flex justify-between">
                    {STEPS.map((step, idx) => {
                      const isPassed = idx <= activeOrder.currentStep;
                      const isCurrent = idx === activeOrder.currentStep && activeOrder.currentStep < STEPS.length - 1;
                      const isCompleted = idx < activeOrder.currentStep;

                      return (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 + idx * 0.1, duration: 0.3 }}
                          className="flex flex-col items-center"
                        >
                          <motion.div
                            whileHover={{ scale: 1.15 }}
                            whileTap={{ scale: 0.9 }}
                            className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                              isPassed
                                ? 'bg-[#1BBBC5] border-[#1BBBC5] text-[#120F17]'
                                : 'bg-[#120F17] border-[#342E3A] text-[#F3F0F5]/30'
                            }`}
                            style={{
                              boxShadow: isPassed
                                ? '0 0 12px rgba(27,187,197,0.8), 0 0 24px rgba(27,187,197,0.4), 0 4px 12px rgba(27,187,197,0.3)'
                                : 'none',
                              transform: isCurrent ? 'scale(1.05)' : 'scale(1)',
                            }}
                          >
                            {isCompleted ? (
                              <motion.svg
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                className="w-5 h-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </motion.svg>
                            ) : isCurrent ? (
                              <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                                className="w-2 h-2 rounded-full bg-[#120F17]"
                              />
                            ) : (
                              <span className="text-xs font-bold">{idx + 1}</span>
                            )}
                          </motion.div>
                          <motion.span
                            className={`text-[11px] font-semibold mt-3 text-center ${isPassed ? 'text-[#F3F0F5]' : 'text-[#F3F0F5]/40'}`}
                          >
                            {step}
                          </motion.span>
                          <span className="text-[10px] text-[#F3F0F5]/40 mt-0.5 hidden sm:block">
                            {activeOrder.timeline[idx]?.date}
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>

              {/* Order Items & Breakdown Grid */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-6"
              >
                {/* Items Card */}
                <motion.div
                  className="md:col-span-7 bg-[#211D27] border border-[#342E3A] rounded-2xl p-6"
                  style={{ boxShadow: '0 10px 30px -10px rgba(0,0,0,0.4)' }}
                >
                  <motion.h3
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-sm font-bold uppercase tracking-wider text-[#F3F0F5]/80 mb-4"
                  >
                    Items in Package
                  </motion.h3>
                  <div className="divide-y divide-[#342E3A]/60">
                    {activeOrder.items.map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + i * 0.1 }}
                        className="py-4 flex items-center gap-4 first:pt-0 last:pb-0"
                      >
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          className="relative w-14 h-14 flex-shrink-0"
                        >
                          <img
                            src={item.img}
                            alt={item.name}
                            className="w-full h-full object-cover rounded-lg border border-[#342E3A]"
                          />
                        </motion.div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-[#F3F0F5] truncate">{item.name}</h4>
                          <p className="text-xs text-[#F3F0F5]/50 truncate">{item.variant}</p>
                          <motion.p
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-xs text-[#1BBBC5] font-medium mt-1"
                          >
                            Qty: {item.qty}
                          </motion.p>
                        </div>
                        <motion.span
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="font-semibold text-sm text-[#F3F0F5] whitespace-nowrap"
                        >
                          {item.price}
                        </motion.span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                {/* Summary Breakdown */}
                <motion.div
                  className="md:col-span-5 bg-[#211D27] border border-[#342E3A] rounded-2xl p-6 space-y-4"
                  style={{ boxShadow: '0 10px 30px -10px rgba(0,0,0,0.4)' }}
                >
                  <motion.h3
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-sm font-bold uppercase tracking-wider text-[#F3F0F5]/80"
                  >
                    Payment Summary
                  </motion.h3>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-2 text-xs"
                  >
                    <div className="flex justify-between text-[#F3F0F5]/70">
                      <span>Subtotal</span>
                      <span>{activeOrder.subtotal}</span>
                    </div>
                    <div className="flex justify-between text-[#F3F0F5]/70">
                      <span>Shipping</span>
                      <span>{activeOrder.shipping}</span>
                    </div>
                    <div className="flex justify-between text-[#F3F0F5]/70">
                      <span>Estimated Tax</span>
                      <span>{activeOrder.tax}</span>
                    </div>
                    <div className="h-[1px] bg-[#342E3A] my-2" />
                    <div className="flex justify-between text-sm font-bold text-[#F3F0F5]">
                      <span>Total Paid</span>
                      <span className="text-[#1BBBC5]">{activeOrder.total}</span>
                    </div>
                  </motion.div>

                  <motion.button
                    onClick={() => showToast('Downloading PDF Invoice...')}
                    whileHover={{ y: -2, backgroundColor: '#2A2533' }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full mt-4 bg-[#120F17] hover:bg-[#2A2533] border border-[#342E3A] text-[#F3F0F5] text-xs font-semibold py-2.5 rounded-xl transition-all duration-200"
                    style={{ borderColor: '#342E3A' }}
                  >
                    Download Invoice (PDF)
                  </motion.button>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}