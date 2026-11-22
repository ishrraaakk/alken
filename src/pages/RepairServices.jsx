import { useState, useRef } from 'react';
import { REPAIR_DB } from '../lib/repair-db';
import Reveal from '../components/Reveal';
import AnimatedIcon from '../components/AnimatedIcon';
import { useRepairSelection } from '../App';

const STEPS = ['Device', 'Brand', 'Model', 'Issue', 'Price'];

const deviceIconMap = {
  keyboard: 'keyboard',
  mouse: 'mouse',
  headset: 'headset',
  laptop: 'laptop',
  monitor: 'monitor',
  mac: 'apple',
  macbook: 'laptop',
  'desktop-pc': 'pc',
  'pc-parts': 'cpu',
};

export default function RepairServices({ onNavigate }) {
  const { repairSelection, updateRepairSelection } = useRepairSelection();

  const category = repairSelection.category;
  const brand = repairSelection.brand;
  const model = repairSelection.model;
  const issues = repairSelection.issues || [];
  const unsure = repairSelection.unsure;
  const [showUnsure, setShowUnsure] = useState(false);
  const [result, setResult] = useState(null);
  const [priceErr, setPriceErr] = useState('');
  const [priceModalOpen, setPriceModalOpen] = useState(false);
  const [priceModalData, setPriceModalData] = useState(null);
  const priceSummaryRef = useRef(null);

  const stepIndex = category ? (brand ? (model ? (result ? 4 : 3) : 2) : 1) : 0;

  const handleSelectCategory = (cat) => {
    updateRepairSelection({
      category: cat,
      brand: '',
      model: '',
      issues: [],
      unsure: '',
      estimatedPrice: null,
      turnaround: '',
      hasExactPrice: false,
      priceType: 'fixed',
      warranty: '',
      service: '',
    });
    setShowUnsure(false);
    setResult(null);
  };
  const handleSelectBrand = (b) => {
    updateRepairSelection({ brand: b, model: '' });
  };
  const handleSelectModel = (m) => {
    updateRepairSelection({ model: m });
  };
  const handleToggleIssue = (issue) => {
  // Mutual exclusivity: if clicking "Not Sure What's Wrong", clear all specific issues
  if (issue === 'Not sure what\'s wrong') {
    updateRepairSelection({ issues: [], unsure: 'Not sure what\'s wrong' });
  } else {
    // Toggle issue in/out of array
    const idx = issues.indexOf(issue);
    const newIssues = idx === -1 ? [...issues, issue] : issues.filter(i => i !== issue);
    // If we just removed the last specific issue, clear unsure
    if (newIssues.length === 0) {
      updateRepairSelection({ issues: newIssues, unsure: '' });
    } else {
      updateRepairSelection({ issues: newIssues });
    }
  }
  setPriceErr('');
};

  const getPriceResult = () => {
    const service = [...issues].map((issue) => REPAIR_DB.serviceFor(category?.id, issue)).find(Boolean);
    return service;
  };

  const handleSeePrice = () => {
    const svc = getPriceResult();
    if (!svc && !showUnsure && issues.length === 0) {
      setPriceErr('Please select at least one problem.');
      setTimeout(() => { priceSummaryRef.current?.focus(); }, 0);
      return;
    }
    if (!svc && issues.length === 0 && !unsure.trim()) {
      setPriceErr('Please describe the symptoms in the "Not sure" box.');
      setTimeout(() => { priceSummaryRef.current?.focus(); }, 0);
      return;
    }
    setPriceErr('');

    const selectedIssues = issues.length > 0
      ? [...issues]
      : (unsure.trim() ? ["Not sure what's wrong"] : []);

    const itemizedList = selectedIssues.map((issue) => {
      const service = REPAIR_DB.serviceFor(category?.id, issue);
      if (!service || service.type === 'inspect' || service.price == null) {
        return {
          issue,
          priceLabel: 'Custom Quote',
          turnaround: service?.turnaround && service.turnaround !== '—' ? service.turnaround : '1–2 Business Days (upon inspection)',
          custom: true,
        };
      }
      const prefix = service.type === 'from' ? 'From ৳' : service.type === 'est' ? 'Est. ৳' : '৳';
      return {
        issue,
        priceLabel: `${prefix}${service.price.toLocaleString()}`,
        turnaround: service.turnaround || '1–2 Business Days',
        custom: false,
      };
    });

    const hasExactPrice = itemizedList.some((row) => !row.custom);
    const allCustom = itemizedList.length > 0 && itemizedList.every((row) => row.custom);
    const turnaround = [...new Set(itemizedList.map((row) => row.turnaround).filter(Boolean))].join(' · ')
      || '1–2 Business Days (upon inspection)';

    updateRepairSelection({
      estimatedPrice: hasExactPrice ? itemizedList.find((row) => !row.custom)?.priceLabel : null,
      turnaround,
      hasExactPrice,
      priceType: allCustom ? 'inspect' : (itemizedList.every((row) => !row.custom) ? 'fixed' : 'mixed'),
      warranty: svc?.warranty || (selectedIssues.length > 0 ? 'Varies by issue' : ''),
      service: svc?.service || 'Diagnostic Services',
      issues: selectedIssues,
    });

    setPriceModalData({
      devicePath: `${category.name} — ${brand} — ${model}`,
      issues: selectedIssues,
      turnaround,
      hasExactPrice,
      allCustom,
      itemizedList,
    });
    setPriceModalOpen(true);
  };

  const closePriceModal = () => {
    setPriceModalOpen(false);
    setPriceModalData(null);
  };

  const proceedToBookFromModal = () => {
    closePriceModal();
    onNavigate('book');
  };

  const handleProgressClick = (targetStep) => {
    if (targetStep > stepIndex) return;
    if (targetStep === 0) { updateRepairSelection({ category: null, brand: '', model: '', issues: [], unsure: '', estimatedPrice: null, turnaround: '', hasExactPrice: false, priceType: 'fixed', warranty: '', service: '' }); }
    else if (targetStep === 1) { updateRepairSelection({ brand: '', model: '', issues: [], unsure: '', estimatedPrice: null, turnaround: '', hasExactPrice: false, priceType: 'fixed', warranty: '', service: '' }); setShowUnsure(false); setResult(null); }
    else if (targetStep === 2) { updateRepairSelection({ model: '', issues: [], unsure: '', estimatedPrice: null, turnaround: '', hasExactPrice: false, priceType: 'fixed', warranty: '', service: '' }); setShowUnsure(false); setResult(null); }
    else if (targetStep === 3) { updateRepairSelection({ issues: [], unsure: '', estimatedPrice: null, turnaround: '', hasExactPrice: false, priceType: 'fixed', warranty: '', service: '' }); setShowUnsure(false); setResult(null); }
  };

  const handleBack = () => {
    if (stepIndex === 1) { updateRepairSelection({ category: null, brand: '', model: '', issues: [], unsure: '', estimatedPrice: null, turnaround: '', hasExactPrice: false, priceType: 'fixed', warranty: '', service: '' }); }
    else if (stepIndex === 2) { updateRepairSelection({ brand: '', model: '', issues: [], unsure: '', estimatedPrice: null, turnaround: '', hasExactPrice: false, priceType: 'fixed', warranty: '', service: '' }); }
    else if (stepIndex === 3) { updateRepairSelection({ model: '', issues: [], unsure: '', estimatedPrice: null, turnaround: '', hasExactPrice: false, priceType: 'fixed', warranty: '', service: '' }); setShowUnsure(false); }
    else if (stepIndex === 4) { updateRepairSelection({ issues: [], unsure: '', estimatedPrice: null, turnaround: '', hasExactPrice: false, priceType: 'fixed', warranty: '', service: '' }); setShowUnsure(false); setResult(null); }
  };

  const handleContinue = () => {
    if (stepIndex === 0 && category) { /* auto-advanced by handleSelectCategory */ }
    else if (stepIndex === 1 && brand) { /* auto-advanced by handleSelectBrand */ }
    else if (stepIndex === 2 && model) { /* auto-advanced by handleSelectModel */ }
    else if (stepIndex === 3) { handleSeePrice(); }
  };

  const isStepComplete = (idx) => {
    if (idx === 0) return !!category;
    if (idx === 1) return !!brand;
    if (idx === 2) return !!model;
    if (idx === 3) return issues.size > 0 || unsure.trim();
    return false;
  };

  const canAdvance = () => {
    if (stepIndex === 0) return !!category;
    if (stepIndex === 1) return !!brand;
    if (stepIndex === 2) return !!model;
    if (stepIndex === 3) return issues.size > 0 || unsure.trim();
    return false;
  };

  const getBreadcrumb = () => {
    const parts = [];
    if (category) parts.push(category.name);
    if (brand) parts.push(brand);
    if (model) parts.push(model);
    return parts.join(' / ');
  };

  const getStepTitle = () => {
    switch (stepIndex) {
      case 0: return 'Step 1 — Select your device';
      case 1: return 'Step 2 — Select brand';
      case 2: return 'Step 3 — Select model';
      case 3: return "Step 4 — What's wrong?";
      case 4: return 'Your Repair Estimate';
      default: return '';
    }
  };

  const getBreadcrumbText = () => {
    if (!category) return '';
    const parts = [category.name];
    if (brand) parts.push(brand);
    if (model) parts.push(model);
    return parts.join(' / ');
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
      </div>

      <div className="repair-progress" aria-label={`Step ${stepIndex + 1} of 5: ${STEPS[stepIndex]}`}>
        {STEPS.map((label, i) => (
          <span key={label} style={{ display: 'contents' }}>
            <button
              type="button"
              className={`repair-progress__dot${i <= stepIndex ? ' is-active' : ''} ${i < stepIndex ? ' is-completed' : ''} ${i > stepIndex ? ' is-future' : ''}`}
              title={label}
              onClick={() => handleProgressClick(i)}
              disabled={i > stepIndex}
              aria-label={`Step ${i + 1}: ${label}`}
              aria-current={i === stepIndex ? 'step' : undefined}
            >
              {i + 1}
            </button>
            {i < STEPS.length - 1 && <span className={`repair-progress__bar${i < stepIndex ? ' is-done' : ''}`} />}
          </span>
        ))}
      </div>
      <p className="repair-progress__label">Step {stepIndex + 1} of 5 — {STEPS[stepIndex]}</p>

      {!category && (
        <section aria-label="Step 1 — Select device" className="wizard-step">
          <h3 className="wizard-step__title">Step 1 — Select your device</h3>
          <div className="device-grid">
            {REPAIR_DB.categories().map((cat) => {
              const iconName = deviceIconMap[cat.id];
              return (
                <button key={cat.id} type="button" className="device-card" onClick={() => handleSelectCategory(cat)}>
                  <span className="device-card__icon" aria-hidden="true">
                    {iconName ? <AnimatedIcon name={iconName} size={36} color="#1BBBC5" /> : null}
                  </span>
                  <span className="device-card__title">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {category && !brand && (
        <section aria-label="Step 2 — Select brand" className="wizard-step">
          <h3 className="wizard-step__title">Step 2 — Select brand</h3>
          <p className="wizard-step__breadcrumb">{category.name}</p>
          <div className="chip-grid chip-grid--brands">
            {REPAIR_DB.brands(category.id).map((b) => (
              <button key={b} type="button" onClick={() => handleSelectBrand(b)}>{b}</button>
            ))}
          </div>
          <div className="wizard-step__actions">
            <button type="button" className="btn btn--ghost" onClick={handleBack}>
              <AnimatedIcon name="arrowLeft" size={16} /> BACK
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleContinue}
              disabled={!brand}
              aria-disabled={!brand}
            >
              CONTINUE <AnimatedIcon name="arrow" size={16} />
            </button>
          </div>
        </section>
      )}

      {category && brand && !model && (
        <section aria-label="Step 3 — Select model" className="wizard-step">
          <h3 className="wizard-step__title">Step 3 — Select model</h3>
          <p className="wizard-step__breadcrumb">{category.name} / {brand}</p>
          <div className="chip-grid chip-grid--models">
            {REPAIR_DB.models(category.id, brand).map((m) => (
              <button key={m} type="button" onClick={() => handleSelectModel(m)}>{m}</button>
            ))}
          </div>
          <button type="button" className="wizard-step__helper-link" onClick={() => handleSelectModel('Other / Not Listed')}>
            My model isn't listed
          </button>
          <div className="wizard-step__actions">
            <button type="button" className="btn btn--ghost" onClick={handleBack}>
              <AnimatedIcon name="arrowLeft" size={16} /> BACK
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleContinue}
              disabled={!model}
              aria-disabled={!model}
            >
              CONTINUE <AnimatedIcon name="arrow" size={16} />
            </button>
          </div>
        </section>
      )}

      {category && brand && model && !result && (
        <section aria-label="Step 4 — Select issue" className="wizard-step">
          <h3 className="wizard-step__title">Step 4 — What's wrong?</h3>
          <p className="wizard-step__breadcrumb">{category.name} / {brand} / {model}</p>
          {/* Subtitle note */}
          <p className="wizard-step__subtitle" style={{ fontSize: '12px', color: 'var(--color-text-muted)', margin: '0.5rem 0 1.5rem', lineHeight: 1.4 }}>
            Select one or more issues
          </p>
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
          {/* Multi-select issue pills */}
          <div className="chip-grid chip-grid--multi">
            {REPAIR_DB.issues(category.id).map((issue) => {
              const isSelected = issues.includes(issue);
              return (
                <button
                  key={issue}
                  type="button"
                  className={`chip-grid__button${isSelected ? ' is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => handleToggleIssue(issue)}
                >
                  {issue}
                </button>
              );
            })}
            {/* "Not Sure What's Wrong" pill */}
            <button
              type="button"
              className={`chip-grid__button${issues.includes('Not sure what\'s wrong') ? ' is-selected' : ''} ${issues.length > 0 ? ' subtle' : ''}`}
              aria-pressed={issues.includes('Not sure what\'s wrong')}
              onClick={() => handleToggleIssue('Not sure what\'s wrong')}
            >
              Not sure what's wrong
            </button>
          </div>
          {showUnsure && (
            <div className="repair-unsure">
              <label htmlFor="repair-unsure-ta">Describe the symptoms</label>
              <textarea
                id="repair-unsure-ta"
                value={unsure}
                onChange={(e) => { setUnsure(e.target.value); setPriceErr(''); }}
                placeholder="e.g. Screen flickers when I move the lid, started 2 days ago…"
              />
            </div>
          )}
          <div className="wizard-step__actions">
            <button type="button" className="btn btn--ghost" onClick={handleBack}>
              <AnimatedIcon name="arrowLeft" size={16} /> BACK
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleSeePrice}
              disabled={issues.length === 0}
              aria-disabled={issues.length === 0}
            >
              SEE REPAIR PRICE <AnimatedIcon name="arrow" size={16} />
            </button>
          </div>
        </section>
      )}

      {result !== undefined && result !== null && (
        <section aria-label="Step 5 — Repair price" className="wizard-step">
          <h3 className="wizard-step__title">Your Repair Estimate</h3>
          <p className="wizard-step__breadcrumb">{category.name} / {brand} / {model}</p>
          <div className="repair-result">
            <div className="repair-result__row"><span>Device</span><strong>{category.name}</strong></div>
            <div className="repair-result__row"><span>Brand</span><strong>{brand}</strong></div>
            <div className="repair-result__row"><span>Model</span><strong>{model}</strong></div>
            <div className="repair-result__row"><span>Problem</span><strong>{issues.length > 0 ? issues.join(' + ') : unsure || 'Inspection'}</strong></div>
            {issues.length > 1 && (
              <div className="repair-result__row"><span>Additional issues</span><strong>{issues.slice(1).join(' + ')}</strong></div>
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
                {/* Itemized breakdown */}
                {itemizedList && itemizedList.length > 0 && (
                  <div className="repair-result__itemized-list">
                    {itemizedList.map((item, idx) => (
                      <div key={idx} className="repair-result__row">
                        <span>{item.issue}</span>
                        <strong>{item.price}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="repair-result__custom-quote">
                <h4>Custom Diagnostic Quote</h4>
                <p>Estimated 1–2 business days upon bench inspection</p>
                {itemizedList && itemizedList.length > 0 && (
                  <p className="repair-result__quote-desc">
                    {itemizedList.length > 1 ? 'Issues requiring diagnostic inspection' : 'Custom Diagnostic Quote'}
                  </p>
                )}
              </div>
            )}
          </div>
          {/* Itemized total below the modal */}
          {itemizedList && itemizedList.length > 0 && (
            <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              {itemizedList.length === 1 ? (
                <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                  <strong>৳{itemizedList[0].price}</strong>
                </div>
              ) : (
                <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                  <strong>৳{itemizedList.map(i => i.price).join(' + ')}</strong>
                </div>
              )}
              <div style={{ textAlign: 'center', fontSize: '14px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                Estimated Total
              </div>
            </div>
          )}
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

      {/* Price Estimate Modal */}
      {priceModalOpen && priceModalData && (
        <div className="price-modal-overlay" onClick={closePriceModal} role="dialog" aria-modal="true" aria-labelledby="price-modal-title">
          <div className="price-modal" onClick={(e) => e.stopPropagation()}>
            <div className="price-modal__header">
              <div className="price-modal__heading">
                <span className="price-modal__label">Estimated repair quote</span>
                <h2 id="price-modal-title" className="price-modal__title">Your Repair Estimate</h2>
              </div>
              <button
                type="button"
                className="price-modal__close"
                onClick={closePriceModal}
                aria-label="Close modal"
              >
                <AnimatedIcon name="close" size={18} />
              </button>
            </div>

            <div className="price-modal__summary">
              <p className="price-modal__device">{priceModalData.devicePath}</p>
              {priceModalData.issues?.length > 0 && (
                <ul className="price-modal__issues">
                  {priceModalData.issues.map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="price-modal__price">
              {priceModalData.itemizedList?.length > 0 ? (
                <ul className="price-modal__lines">
                  {priceModalData.itemizedList.map((row) => (
                    <li key={row.issue} className="price-modal__line">
                      <span className="price-modal__line-issue">{row.issue}</span>
                      <span className={`price-modal__line-price${row.custom ? ' is-custom' : ''}`}>{row.priceLabel}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <h4 className="price-modal__custom-label">Custom Diagnostic Quote</h4>
              )}
              <p className="price-modal__turnaround">Turnaround: {priceModalData.turnaround}</p>
            </div>

            <div className="price-modal__actions">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={closePriceModal}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={proceedToBookFromModal}
              >
                Proceed to Book <AnimatedIcon name="arrow" size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}