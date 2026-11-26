import { useState, useRef } from 'react';
import { REPAIR_DB } from '../lib/repair-db';
import Reveal from '../components/Reveal';
import AnimatedIcon from '../components/AnimatedIcon';
import { useRepairSelection } from '../App';

const STEPS = ['Device', 'Brand', 'Model', 'Issue', 'Price'];

const REPAIR_SHELL =
  'relative z-[2] mx-auto max-w-[var(--max-width-content)] bg-porcelain px-gutter py-[clamp(2.5rem,6vw,5rem)] max-[640px]:px-4 max-[640px]:pb-12 [&_button]:pointer-events-auto [&_input]:pointer-events-auto [&_select]:pointer-events-auto [&_textarea]:pointer-events-auto';
const REPAIR_HERO_TITLE = 'mb-3 text-[clamp(2rem,4vw,2.75rem)] font-bold tracking-[var(--tracking-display)] text-charcoal';
const REPAIR_HERO_SUB = 'mx-auto mb-7 max-w-[52ch] text-base leading-[1.65] text-charcoal-soft/55';
const WIZARD = 'mx-auto mt-12 max-w-[720px]';
const WIZARD_TITLE = 'mx-auto mb-2 max-w-[720px] text-center text-2xl font-semibold text-charcoal';
const WIZARD_CRUMB = 'mx-auto mb-6 max-w-[720px] text-center font-mono text-xs text-charcoal-soft/55';
const RESULT_ROW = 'flex justify-between gap-4 border-b border-white/8 py-2.5 text-[0.92rem] [&>span]:text-charcoal-soft/55 [&>strong]:text-right';
const CHIP_BTN =
  'flex min-h-11 items-center justify-center overflow-hidden text-ellipsis whitespace-nowrap rounded border border-white/8 bg-surface px-4 py-2.5 text-center text-xs font-medium text-charcoal transition-all duration-200 hover:border-white/22 hover:bg-[#282330] focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50';
const CHIP_SELECTED = 'border-accent bg-accent/10 text-accent';

function progressDotClass(i, stepIndex) {
  const base =
    'grid size-[30px] cursor-pointer place-items-center rounded-full border text-[0.8rem] font-bold transition-all duration-200';
  if (i > stepIndex) return `${base} cursor-not-allowed border-white/8 text-charcoal-soft/55 opacity-40`;
  if (i === stepIndex) return `${base} border-accent bg-accent text-porcelain`;
  return `${base} border-accent bg-transparent text-accent hover:bg-accent/10`;
}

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
      const amount = `${service.price.toLocaleString()}৳`;
      const priceLabel = service.type === 'from' ? `From ${amount}` : service.type === 'est' ? `Est. ${amount}` : amount;
      return {
        issue,
        priceLabel,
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
    <main className={REPAIR_SHELL} aria-labelledby="repair-heading">
      <div className="relative mx-auto mb-12 text-center">
        <p className="mb-3 text-[var(--text-caption)] font-semibold tracking-[0.18em] uppercase text-charcoal-mute">ALKEN TECH SERVICES — Repair Services</p>
        <h2 className={REPAIR_HERO_TITLE} id="repair-heading">What would you like to repair?</h2>
        <p className={REPAIR_HERO_SUB}>Select your device or component to explore available repair services and transparent pricing.</p>
        <div className="inline-flex flex-wrap items-center justify-center gap-4 rounded border border-white/8 bg-surface px-5 py-[0.9rem] max-[540px]:px-4 max-[540px]:py-3">
          <span className="text-[0.9rem] text-charcoal-soft/55">Want to book directly?</span>
          <button type="button" className="btn btn--primary btn--large" onClick={() => onNavigate('book')}>Book a Repair</button>
        </div>
      </div>

      <div className="mx-auto mb-3 flex max-w-[720px] items-center justify-center gap-2 max-[640px]:gap-1.5" aria-label={`Step ${stepIndex + 1} of 5: ${STEPS[stepIndex]}`}>
        {STEPS.map((label, i) => (
          <span key={label} style={{ display: 'contents' }}>
            <button
              type="button"
              className={progressDotClass(i, stepIndex)}
              title={label}
              onClick={() => handleProgressClick(i)}
              disabled={i > stepIndex}
              aria-label={`Step ${i + 1}: ${label}`}
              aria-current={i === stepIndex ? 'step' : undefined}
            >
              {i + 1}
            </button>
            {i < STEPS.length - 1 && (
              <span className={`h-px w-9 max-[640px]:w-[22px] ${i < stepIndex ? 'bg-accent' : 'bg-white/8'}`} />
            )}
          </span>
        ))}
      </div>
      <p className="mx-auto mb-9 max-w-[720px] text-center text-[0.8rem] tracking-[0.1em] uppercase text-charcoal-soft/55 max-[640px]:mb-7">Step {stepIndex + 1} of 5 — {STEPS[stepIndex]}</p>

      {!category && (
        <section aria-label="Step 1 — Select device" className={WIZARD}>
          <h3 className={WIZARD_TITLE}>Step 1 — Select your device</h3>
          <div className="mx-auto grid max-w-[680px] grid-cols-3 gap-3 max-[900px]:max-w-[540px] max-[900px]:grid-cols-2 max-[540px]:grid-cols-2">
            {REPAIR_DB.categories().map((cat) => {
              const iconName = deviceIconMap[cat.id];
              return (
                <button
                  key={cat.id}
                  type="button"
                  className="flex h-[220px] cursor-pointer flex-col items-center justify-center rounded border border-white/8 bg-surface px-4 pb-5 pt-6 text-center transition-all duration-200 hover:border-accent hover:shadow-[0_12px_32px_rgba(27,187,197,0.15)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent focus-visible:outline-offset-2 max-[900px]:h-[200px] max-[540px]:h-[180px] max-[540px]:px-2.5 max-[540px]:pb-3.5 max-[540px]:pt-[18px]"
                  onClick={() => handleSelectCategory(cat)}
                >
                  <span className="mb-3 flex shrink-0 items-center justify-center group-hover:[&_svg]:stroke-accent-hover" aria-hidden="true">
                    {iconName ? <AnimatedIcon name={iconName} size={36} color="#1BBBC5" /> : null}
                  </span>
                  <span className="whitespace-nowrap text-sm font-[650] leading-tight text-charcoal max-[540px]:text-[13px]">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {category && !brand && (
        <section aria-label="Step 2 — Select brand" className={WIZARD}>
          <h3 className={WIZARD_TITLE}>Step 2 — Select brand</h3>
          <p className={WIZARD_CRUMB}>{category.name}</p>
          <div className="mx-auto grid max-w-[720px] grid-cols-2 gap-2.5 min-[768px]:grid-cols-4 max-[640px]:grid-cols-1">
            {REPAIR_DB.brands(category.id).map((b) => (
              <button key={b} type="button" className={CHIP_BTN} onClick={() => handleSelectBrand(b)}>{b}</button>
            ))}
          </div>
          <div className="mt-8 flex justify-center gap-3 max-[480px]:flex-col [&_.btn]:max-w-[200px] max-[480px]:[&_.btn]:max-w-none">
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
        <section aria-label="Step 3 — Select model" className={WIZARD}>
          <h3 className={WIZARD_TITLE}>Step 3 — Select model</h3>
          <p className={WIZARD_CRUMB}>{category.name} / {brand}</p>
          <div className="mx-auto grid max-w-[720px] grid-cols-2 gap-2.5 min-[768px]:grid-cols-4 max-[640px]:grid-cols-1">
            {REPAIR_DB.models(category.id, brand).map((m) => (
              <button key={m} type="button" className={CHIP_BTN} onClick={() => handleSelectModel(m)}>{m}</button>
            ))}
          </div>
          <button type="button" className="mx-auto my-4 block cursor-pointer border-0 bg-transparent p-2 text-center text-xs text-charcoal-soft/55 underline underline-offset-[3px] hover:text-accent" onClick={() => handleSelectModel('Other / Not Listed')}>
            My model isn't listed
          </button>
          <div className="mt-8 flex justify-center gap-3 max-[480px]:flex-col [&_.btn]:max-w-[200px] max-[480px]:[&_.btn]:max-w-none">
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
        <section aria-label="Step 4 — Select issue" className={WIZARD}>
          <h3 className={WIZARD_TITLE}>Step 4 — What's wrong?</h3>
          <p className={WIZARD_CRUMB}>{category.name} / {brand} / {model}</p>
          <p className="mx-auto mb-6 mt-2 max-w-[720px] text-center text-xs leading-snug text-charcoal-soft/55">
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
          <div className="mx-auto grid max-w-[720px] grid-cols-1 gap-2.5 min-[768px]:grid-cols-3 max-[640px]:grid-cols-1">
            {REPAIR_DB.issues(category.id).map((issue) => {
              const isSelected = issues.includes(issue);
              return (
                <button
                  key={issue}
                  type="button"
                  className={`${CHIP_BTN} min-h-10 min-w-[100px] ${isSelected ? CHIP_SELECTED : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => handleToggleIssue(issue)}
                >
                  {issue}
                </button>
              );
            })}
            <button
              type="button"
              className={`${CHIP_BTN} min-h-10 min-w-[100px] ${issues.includes('Not sure what\'s wrong') ? CHIP_SELECTED : ''} ${issues.length > 0 && !issues.includes('Not sure what\'s wrong') ? 'pointer-events-none opacity-60' : ''}`}
              aria-pressed={issues.includes('Not sure what\'s wrong')}
              onClick={() => handleToggleIssue('Not sure what\'s wrong')}
            >
              Not sure what's wrong
            </button>
          </div>
          {showUnsure && (
            <div className="mx-auto mt-4 flex max-w-[560px] flex-col gap-2">
              <label htmlFor="repair-unsure-ta" className="text-xs font-semibold tracking-[0.06em] uppercase text-charcoal-soft/55">Describe the symptoms</label>
              <textarea
                id="repair-unsure-ta"
                className="min-h-[88px] w-full min-w-0 rounded border border-white/8 bg-surface p-3 font-inherit text-charcoal"
                value={unsure}
                onChange={(e) => { setUnsure(e.target.value); setPriceErr(''); }}
                placeholder="e.g. Screen flickers when I move the lid, started 2 days ago…"
              />
            </div>
          )}
          <div className="mt-8 flex justify-center gap-3 max-[480px]:flex-col [&_.btn]:max-w-[200px] max-[480px]:[&_.btn]:max-w-none">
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
        <section aria-label="Step 5 — Repair price" className={WIZARD}>
          <h3 className={WIZARD_TITLE}>Your Repair Estimate</h3>
          <p className={WIZARD_CRUMB}>{category.name} / {brand} / {model}</p>
          <div className="mx-auto max-w-[640px] border border-white/8 bg-surface p-8 max-[540px]:p-6">
            <div className={RESULT_ROW}><span>Device</span><strong>{category.name}</strong></div>
            <div className={RESULT_ROW}><span>Brand</span><strong>{brand}</strong></div>
            <div className={RESULT_ROW}><span>Model</span><strong>{model}</strong></div>
            <div className={RESULT_ROW}><span>Problem</span><strong>{issues.length > 0 ? issues.join(' + ') : unsure || 'Inspection'}</strong></div>
            {issues.length > 1 && (
              <div className={RESULT_ROW}><span>Additional issues</span><strong>{issues.slice(1).join(' + ')}</strong></div>
            )}
            {result ? (
              <>
                <div className={RESULT_ROW}><span>Service</span><strong>{result.service}</strong></div>
                {result.turnaround && <div className={RESULT_ROW}><span>Turnaround</span><strong>{result.turnaround}</strong></div>}
                {result.warranty && <div className={RESULT_ROW}><span>Warranty</span><strong>{result.warranty}</strong></div>}
                <div className="pt-6 text-center">
                  <span className="mb-1.5 block text-[0.75rem] tracking-[0.14em] uppercase text-charcoal-soft/55">{result.type === 'from' ? 'Starting from' : result.type === 'est' ? 'Estimated' : 'Fixed price'}</span>
                  <strong className="text-[2.25rem] font-bold tracking-[var(--tracking-display)]">{result.price.toLocaleString()}৳</strong>
                </div>
                {itemizedList && itemizedList.length > 0 && (
                  <div className="my-3 grid grid-cols-2 gap-x-4 gap-y-2">
                    {itemizedList.map((item, idx) => (
                      <div key={idx} className={`${RESULT_ROW} border-white/6 py-1 text-[13px]`}>
                        <span>{item.issue}</span>
                        <strong>{item.price}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="py-4 text-center">
                <h4 className="mb-2 text-[22px] font-semibold text-charcoal">Custom Diagnostic Quote</h4>
                <p className="m-0 text-xs leading-snug text-accent">Estimated 1–2 business days upon bench inspection</p>
                {itemizedList && itemizedList.length > 0 && (
                  <p className="mt-2 text-xs text-accent">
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
                  <strong>{itemizedList[0].priceLabel}</strong>
                </div>
              ) : (
                <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                  <strong>{itemizedList.map(i => i.priceLabel).join(' + ')}</strong>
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
      <Reveal as="section" className="mt-[4.5rem]">
        <h3 className="mb-8 text-center text-2xl font-bold tracking-[var(--tracking-display)]">Why Choose ALKEN?</h3>
        <div className="mx-auto grid max-w-[1000px] grid-cols-4 gap-px border border-white/8 bg-white/8 max-[900px]:grid-cols-2">
          {[
            ['Professional technical support', 'Certified technicians with years of hands-on repair experience.'],
            ['Transparent pricing', 'Estimates shown before you commit. No hidden charges, ever.'],
            ['Quality replacement parts', 'Original & OEM-grade components, tested before install.'],
            ['Hardware expertise', 'Component-level repair for PCs, Macs, and gaming gear.'],
          ].map(([title, body]) => (
            <div key={title} className="bg-surface p-[1.6rem]"><strong className="mb-2 block text-[0.95rem]">{title}</strong><p className="text-sm leading-relaxed text-charcoal-soft/55">{body}</p></div>
          ))}
        </div>
      </Reveal>

      <Reveal as="section" className="mt-16">
        <h3 className="mb-8 text-center text-2xl font-bold tracking-[var(--tracking-display)]">How It Works</h3>
        <ol className="mx-auto flex max-w-[1000px] list-none gap-px border border-white/8 bg-white/8 p-0 max-[900px]:flex-col">
          {[
            ['01', 'Select your device'],
            ['02', 'Identify the problem'],
            ['03', 'Check the estimated cost'],
            ['04', 'Submit a repair request'],
            ['05', 'Get your device repaired'],
          ].map(([num, label]) => (
            <li key={num} className="flex-1 bg-surface p-6 text-center">
              <strong className="mb-1.5 block text-[1.75rem] font-bold text-charcoal-soft/55">{num}</strong>
              <span className="text-[0.85rem] leading-snug text-charcoal-soft/55">{label}</span>
            </li>
          ))}
        </ol>
      </Reveal>

      <Reveal as="section" className="mx-auto mt-16 max-w-[760px]">
        <h3 className="mb-8 text-center text-2xl font-bold tracking-[var(--tracking-display)]">Frequently Asked Questions</h3>
        {[
          ['How do I check my repair price?', 'Select your device, brand, model, and issue on this page. If a price exists in our catalogue, it will be shown immediately.'],
          ['Can I book without checking the price?', 'Yes. Click "Book a Repair" at the top of this page or in the header to skip straight to the booking form.'],
          ['My problem isn\'t listed. Can I still request a repair?', 'Absolutely — choose "Not sure what\'s wrong" and describe the symptoms. Our team will diagnose it.'],
          ['How long does a repair take?', 'Most services are completed within 1–3 working days. The exact turnaround is shown on your price result where available.'],
          ['Do you provide a repair warranty?', 'Yes — parts and labour are covered per-service. Warranty terms appear on your price result.'],
        ].map(([q, a]) => (
          <details key={q} className="border-b border-white/8 py-[1.1rem]">
            <summary className="cursor-pointer text-[0.95rem] font-semibold">{q}</summary>
            <p className="mt-2.5 text-[0.9rem] leading-relaxed text-charcoal-soft/55">{a}</p>
          </details>
        ))}
      </Reveal>

      {/* Price Estimate Modal */}
      {priceModalOpen && priceModalData && (
        <div
          className="fixed inset-0 z-[500] flex items-center justify-center bg-black/70 p-6 backdrop-blur-lg"
          onClick={closePriceModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="price-modal-title"
        >
          <div
            className="box-border flex max-h-[min(88vh,640px)] w-full max-w-[460px] flex-col gap-[1.15rem] overflow-auto rounded-lg border border-white/10 bg-[#18141E] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex items-start justify-center px-10">
              <div className="min-w-0 text-center">
                <span className="mb-2 block text-center text-[0.68rem] font-bold tracking-[0.14em] uppercase text-accent">Estimated repair quote</span>
                <h2 id="price-modal-title" className="m-0 text-center text-[clamp(1.15rem,2.5vw,1.35rem)] font-bold leading-tight tracking-tight text-charcoal">Your Repair Estimate</h2>
              </div>
              <button
                type="button"
                className="absolute right-0 top-0 inline-flex size-9 items-center justify-center rounded border border-white/8 bg-transparent text-charcoal-soft/55 transition-colors hover:border-white/16 hover:bg-white/5 hover:text-charcoal"
                onClick={closePriceModal}
                aria-label="Close modal"
              >
                <AnimatedIcon name="close" size={18} />
              </button>
            </div>

            <div className="rounded-lg border border-white/6 bg-surface px-4 py-[0.95rem]">
              <p className="m-0 text-[0.92rem] font-semibold leading-snug text-charcoal [overflow-wrap:anywhere]">{priceModalData.devicePath}</p>
              {priceModalData.issues?.length > 0 && (
                <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
                  {priceModalData.issues.map((issue) => (
                    <li key={issue} className="rounded-full border border-white/8 bg-white/3 px-2.5 py-1 text-[0.75rem] font-semibold tracking-wide text-charcoal-soft/55">{issue}</li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              {priceModalData.itemizedList?.length > 0 ? (
                <ul className="m-0 list-none overflow-hidden rounded-lg border border-white/8 p-0">
                  {priceModalData.itemizedList.map((row) => (
                    <li key={row.issue} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 border-b border-white/6 px-4 py-3.5 last:border-b-0">
                      <span className="min-w-0 text-[0.9rem] leading-snug text-charcoal [overflow-wrap:anywhere]">{row.issue}</span>
                      <span className={`whitespace-nowrap text-[0.95rem] font-bold ${row.custom ? 'font-semibold text-charcoal-soft/55' : 'text-accent'}`}>{row.priceLabel}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <h4 className="m-0 text-[1.15rem] font-semibold text-charcoal">Custom Diagnostic Quote</h4>
              )}
              <p className="mb-0 mt-3.5 text-center text-[0.82rem] font-medium leading-snug text-charcoal-soft/55">Turnaround: {priceModalData.turnaround}</p>
            </div>

            <div className="mt-0.5 flex gap-2.5 max-[480px]:flex-col-reverse [&_.btn]:min-h-11 [&_.btn]:flex-1 [&_.btn--primary]:flex-[1.35] max-[480px]:[&_.btn]:w-full max-[480px]:[&_.btn--primary]:flex-none">
              <button type="button" className="btn btn--ghost" onClick={closePriceModal}>Close</button>
              <button type="button" className="btn btn--primary" onClick={proceedToBookFromModal}>
                Proceed to Book <AnimatedIcon name="arrow" size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}