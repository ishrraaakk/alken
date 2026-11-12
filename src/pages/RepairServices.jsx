import { useState, useRef } from 'react';
import { REPAIR_DB } from '../lib/repair-db';
import Reveal from '../components/Reveal';

const goBack = () => {
  window.history.back();
};

const STEPS = ['Device', 'Brand', 'Model', 'Issue', 'Price'];

export default function RepairServices({ onNavigate }) {
  const [category, setCategory] = useState(null);
  const [brand, setBrand] = useState(null);
  const [model, setModel] = useState(null);
  const [issues, setIssues] = useState(new Set());
  const [unsure, setUnsure] = useState('');
  const [showUnsure, setShowUnsure] = useState(false);
  const [result, setResult] = useState(null);
  const [priceErr, setPriceErr] = useState('');
  const priceSummaryRef = useRef(null);

  const stepIndex = category ? (brand ? (model ? (result ? 4 : 3) : 2) : 1) : 0;

  const handleSelectCategory = (cat) => { setCategory(cat); setBrand(null); setModel(null); setIssues(new Set()); setUnsure(''); setShowUnsure(false); setResult(null); };
  const handleSelectBrand = (b) => { setBrand(b); setModel(null); };
  const handleSelectModel = (m) => { setModel(m); };
  const handleToggleIssue = (issue) => { const s = new Set(issues); s.has(issue) ? s.delete(issue) : s.add(issue); setIssues(s); setPriceErr(''); };

  const getPriceResult = () => {
    const service = [...issues].map((issue) => REPAIR_DB.serviceFor(category?.id, issue)).find(Boolean);
    return service;
  };

  const handleSeePrice = () => {
    const svc = getPriceResult();
    if (!svc && !showUnsure && issues.size === 0) {
      setPriceErr('Please select a problem, or choose "Not sure what\'s wrong" below.');
      setTimeout(() => { priceSummaryRef.current?.focus(); }, 0);
      return;
    }
    if (!svc && issues.size === 0 && !unsure.trim()) {
      setPriceErr('Please describe the symptoms in the "Not sure" box, or select an issue.');
      setTimeout(() => { priceSummaryRef.current?.focus(); }, 0);
      return;
    }
    setPriceErr('');
    setResult(svc || null);
  };

  return (
    <main className="repair-page" aria-labelledby="repair-heading">
      <div className="relative repair-hero">
        <p className="account__eyebrow">ALKEN TECH SERVICES — Repair Services</p>
        <h2 className="repair-hero__title" id="repair-heading">What would you like to repair?</h2>
        <p className="repair-hero__sub">Select your device or component to explore available repair services and transparent pricing.</p>
        <div className="repair-hero__cta">
          <span>Want to book directly?</span>
          <button type="button" className="btn btn--primary btn--large" onClick={() => onNavigate('book')}>Book a Repair</button>
        </div>
        {/* Responsive Back Button */}
        {stepIndex >= 1 && (
          <button
            onClick={goBack}
            className="absolute top-6 right-6 sm:top-4 sm:right-4 sm:w-10 sm:h-10 sm:p-2.5 rounded-xl bg-[#1BBBC5] hover:bg-[#159ea7] text-[#120F17] font-semibold text-xs tracking-wider uppercase transition-colors duration-200 shadow-md z-10 flex items-center justify-center"
            aria-label="Go back"
          >
            <svg className="w-4 h-4 stroke-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            {/* Show 'Back' text on desktop, hide on mobile - handled by inline-block/block */}
            <span className="inline-block sm:hidden">Back</span>
          </button>
        )}
      </div>

      <div className="repair-progress" aria-label={`Step ${stepIndex + 1} of 5: ${STEPS[stepIndex]}`}>
        {STEPS.map((label, i) => (
          <span key={label} style={{ display: 'contents' }}>
            <span className={`repair-progress__dot${i <= stepIndex ? ' is-active' : ''}`} title={label}>{i + 1}</span>
            {i < STEPS.length - 1 && <span className={`repair-progress__bar${i < stepIndex ? ' is-done' : ''}`} />}
          </span>
        ))}
      </div>
      <p className="repair-progress__label">Step {stepIndex + 1} of 5 — {STEPS[stepIndex]}</p>

      {!category && (
        <section aria-label="Step 1 — Select device">
          <h3 className="repair-step__title">Step 1 — Select your device</h3>
          <div className="device-grid">
            {REPAIR_DB.categories().map((cat) => (
              <button key={cat.id} type="button" className="device-card" onClick={() => handleSelectCategory(cat)}>
                <span className="device-card__title">{cat.name}</span>
                <img className="device-card__img" src={cat.imageUrl} alt={cat.name} loading="lazy" />
              </button>
            ))}
          </div>
        </section>
      )}

      {category && !brand && (
        <section aria-label="Step 2 — Select brand" className="step-wrapper">
          <div className="step-content">
            <h3 className="step-title text-center mb-2">Step 2 — Select brand</h3>
            <p className="step-sub text-center mb-8">Device: {category.name}</p>

            {/* Brand Selector - full width container */}
            <div className="space-y-4">
              <div className="chip-grid w-full">
                {REPAIR_DB.brands(category.id).map((b) => (
                  <button key={b} type="button" onClick={() => handleSelectBrand(b)} className="w-full">{b}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Action Row - Fixed to bottom right */}
          <div className="flex justify-end mt-8">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onNavigate('book')}
            >
              CONTINUE →
            </button>
          </div>
        </section>
      )}

      {category && brand && !model && (
        <section aria-label="Step 3 — Select model">
          <h3 className="repair-step__title">Step 3 — Select model</h3>
          <p className="repair-step__sub">Device: {category.name} — {brand}</p>
          <div className="chip-grid">
            {REPAIR_DB.models(category.id, brand).map((m) => (
              <button key={m} type="button" onClick={() => handleSelectModel(m)}>{m}</button>
            ))}
          </div>
          <button type="button" className="repair-check" onClick={() => handleSelectModel('Other / Not Listed')}>My model isn't listed</button>
          <div className="repair-nav"><button type="button" className="btn btn--ghost btn--large" onClick={() => setBrand(null)}>← Back</button></div>
        </section>
      )}

      {category && brand && model && !result && (
        <section aria-label="Step 4 — Select issue">
          <h3 className="repair-step__title">Step 4 — What's wrong?</h3>
          <p className="repair-step__sub">{category.name} — {brand} — {model}</p>
          {priceErr && (
            <div
              className="field__summary"
              role="alert"
              tabIndex="-1"
              ref={priceSummaryRef}
              style={{ maxWidth: 640, margin: '0 auto 1.5rem' }}
            >
              <h3>One thing to fix first:</h3>
              <ul><li><a href="#repair-unsure-ta">{priceErr}</a></li></ul>
            </div>
          )}
          <div className="chip-grid chip-grid--multi">
            {REPAIR_DB.issues(category.id).map((issue) => (
              <button key={issue} type="button" className={issues.has(issue) ? 'is-selected' : ''} aria-pressed={issues.has(issue)} onClick={() => handleToggleIssue(issue)}>{issue}</button>
            ))}
          </div>

          <button type="button" className="repair-check" onClick={() => { setShowUnsure((s) => !s); setPriceErr(''); }}>
            {showUnsure ? 'Hide "Not sure" box' : "Not sure what's wrong"}
          </button>
          {showUnsure && (
            <div className="repair-unsure">
              <label htmlFor="repair-unsure-ta">Describe the symptoms</label>
              <textarea id="repair-unsure-ta" value={unsure} onChange={(e) => { setUnsure(e.target.value); setPriceErr(''); }} placeholder="e.g. Screen flickers when I move the lid, started 2 days ago…" />
            </div>
          )}

          <div className="repair-nav">
            <button type="button" className="btn btn--ghost btn--large" onClick={() => setModel(null)}>← Back</button>
            <button type="button" className="btn btn--primary btn--large" onClick={handleSeePrice}>See Repair Price →</button>
          </div>
        </section>
      )}

      {result !== undefined && result !== null && (
        <section aria-label="Step 5 — Repair price">
          <h3 className="repair-step__title">Your Repair Estimate</h3>
          <div className="repair-result">
            <div className="repair-result__row"><span>Device</span><strong>{category.name}</strong></div>
            <div className="repair-result__row"><span>Brand</span><strong>{brand}</strong></div>
            <div className="repair-result__row"><span>Model</span><strong>{model}</strong></div>
            <div className="repair-result__row"><span>Problem</span><strong>{[...issues][0] || unsure || 'Inspection'}</strong></div>
            {issues.size > 1 && (
              <div className="repair-result__row"><span>Additional issues</span><strong>{[...issues].slice(1).join(', ')}</strong></div>
            )}
            {result ? (
              <>
                <div className="repair-result__row"><span>Service</span><strong>{result.service}</strong></div>
                {result.turnaround && <div className="repair-result__row"><span>Turnaround</span><strong>{result.turnaround}</strong></div>}
                {result.warranty && <div className="repair-result__row"><span>Warranty</span><strong>{result.warranty}</strong></div>}
                <div className="repair-result__price">
                  <span className="from">{result.type === 'from' ? 'Starting from' : result.type === 'est' ? 'Estimated' : 'Fixed price'}</span>
                  <strong>৳{result.price.toLocaleString()}</strong>
                </div>
              </>
            ) : (
              <div className="repair-result__unavailable">Price unavailable — Request a Repair Quote. Our team will inspect and confirm the exact cost before any work begins.</div>
            )}
          </div>
          <div className="repair-nav">
            <button type="button" className="btn btn--ghost btn--large" onClick={() => setResult(null)}>← Back</button>
            <button type="button" className="btn btn--primary btn--large" onClick={() => onNavigate('book')}>Book This Repair</button>
          </div>
        </section>
      )}

      {/* Below-fold sections */}
      <Reveal as="section" className="repair-why">
        <h3 className="repair-section__title">Why Choose ALKEN?</h3>
        <div className="repair-why__grid">
          <div><strong>Professional technical support</strong><p>Certified technicians with years of hands-on repair experience.</p></div>
          <div><strong>Transparent pricing</strong><p>Estimates shown before you commit. No hidden charges, ever.</p></div>
          <div><strong>Quality replacement parts</strong><p>Original & OEM-grade components, tested before install.</p></div>
          <div><strong>Hardware expertise</strong><p>Component-level repair for PCs, Macs, and gaming gear.</p></div>
        </div>
      </Reveal>

      <Reveal as="section" className="repair-how">
        <h3 className="repair-section__title">How It Works</h3>
        <ol className="repair-how__steps">
          <li><strong>01</strong><span>Select your device</span></li>
          <li><strong>02</strong><span>Identify the problem</span></li>
          <li><strong>03</strong><span>Check the estimated cost</span></li>
          <li><strong>04</strong><span>Submit a repair request</span></li>
          <li><strong>05</strong><span>Get your device repaired</span></li>
        </ol>
      </Reveal>

      <Reveal as="section" className="repair-faq">
        <h3 className="repair-section__title">Frequently Asked Questions</h3>
        <details><summary>How do I check my repair price?</summary><p>Select your device, brand, model, and issue on this page. If a price exists in our catalogue, it will be shown immediately.</p></details>
        <details><summary>Can I book without checking the price?</summary><p>Yes. Click "Book a Repair" at the top of this page or in the header to skip straight to the booking form.</p></details>
        <details><summary>My problem isn't listed. Can I still request a repair?</summary><p>Absolutely — choose "Not sure what's wrong" and describe the symptoms. Our team will diagnose it.</p></details>
        <details><summary>How long does a repair take?</summary><p>Most services are completed within 1–3 working days. The exact turnaround is shown on your price result where available.</p></details>
        <details><summary>Do you provide a repair warranty?</summary><p>Yes — parts and labour are covered per-service. Warranty terms appear on your price result.</p></details>
      </Reveal>
    </main>
  );
}