import { useState, useEffect, useRef } from 'react';
import { REPAIR_DB } from '../lib/repair-db';
import GlideSelect from '../components/GlideSelect';
import AnimatedIcon from '../components/AnimatedIcon';
import { useRepairSelection } from '../App';

const STEPS = ['Device', 'Problem', 'Contact', 'Handover', 'Review'];

const HANDOVER_OPTIONS = [
  {
    id: 'centre',
    icon: 'store',
    title: 'Visit the service centre',
    description: 'Bring your device to the Alken counter during opening hours.',
  },
  {
    id: 'dropoff',
    icon: 'package',
    title: 'Arrange device drop-off',
    description: 'Leave it with a courier partner or designated drop point.',
  },
  {
    id: 'pickup',
    icon: 'delivery',
    title: 'Request doorstep pickup',
    description: 'We’ll collect the device from your address on a scheduled slot.',
  },
  {
    id: 'onsite',
    icon: 'settings',
    title: 'On-site technician visit',
    description: 'A technician comes to diagnose and repair at your location.',
  },
];

/* Pro Max Fix C: map form field -> focus target for the error summary. */
const REPAIR_SHELL =
  'relative z-[2] mx-auto max-w-[var(--max-width-content)] bg-porcelain px-gutter py-[clamp(2.5rem,6vw,5rem)] max-[640px]:px-4 max-[640px]:pb-12';
const REPAIR_NAV =
  'mt-7 flex w-full flex-wrap items-center justify-end gap-3 max-[540px]:flex-col-reverse max-[540px]:items-stretch max-[540px]:[&_.btn]:w-full [&_.btn]:min-h-11';
const STEP_TITLE =
  'mx-auto mb-6 max-w-[720px] text-center text-[clamp(1.25rem,2.4vw,1.5rem)] font-semibold leading-snug tracking-[-0.02em] text-charcoal';
const SUMMARY_ROW =
  'flex justify-between gap-4 border-b border-white/8 py-2.5 text-[0.92rem] [&>span]:text-charcoal-soft/55 [&>strong]:text-right';

const FIELD_ANCHORS = {
  category: 'book-category',
  brand: 'book-brand',
  model: 'book-model',
  issue: 'book-issue',
  description: 'book-desc',
  name: 'book-name',
  phone: 'book-phone',
  district: 'book-district',
  area: 'book-area',
};

export default function BookRepair({ onNavigate }) {
  const { repairSelection, updateRepairSelection, clearRepairSelection } = useRepairSelection();

  const summaryRef = useRef(null);
  const [step, setStep] = useState(1);
  const [summaryErrors, setSummaryErrors] = useState([]);
  const [formData, setFormData] = useState({
    category: '', brand: '', model: '', serial: '', age: '',
    issue: '', description: '', when: '', priorRepair: 'No', operational: 'Yes — works but faulty',
    name: '', phone: '', whatsapp: '', district: '', area: '', email: '', notes: '',
    handover: 'centre',
    images: [],
  });
  const [submittedId, setSubmittedId] = useState(null);
  const [errors, setErrors] = useState({});

  const categories = REPAIR_DB.categories();
  const brands = formData.category ? REPAIR_DB.brands(formData.category) : [];
  const issuesList = formData.category ? REPAIR_DB.issues(formData.category) : [];

  /* Initialize form from shared repairSelection on mount */
  useEffect(() => {
    if (repairSelection.category) {
      setFormData((prev) => ({
        ...prev,
        category: repairSelection.category.id,
        brand: repairSelection.brand,
        model: repairSelection.model,
        issues: Array.isArray(repairSelection.issues) ? repairSelection.issues : [],
        issue: Array.isArray(repairSelection.issues) ? repairSelection.issues[0] || '' : '',
        description: repairSelection.unsure || '',
      }));
    }
  }, [repairSelection]);

  /* Sync form changes back to shared state */
  const update = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((e) => ({ ...e, [field]: '' }));
    setSummaryErrors((list) => list.filter((it) => it.field !== field));

    // Update shared state for relevant fields
    if (field === 'category') {
      const cat = categories.find((c) => c.id === value);
      updateRepairSelection({
        category: cat || null,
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
    } else if (field === 'brand') {
      // Cascade reset: clear model, issue, estimated price when brand changes
      updateRepairSelection({
        brand: value,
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
      // Also clear form fields
      setFormData((prev) => ({ ...prev, model: '', issue: '', description: '' }));
    } else if (field === 'model') {
      updateRepairSelection({ model: value });
    } else if (field === 'issue') {
      const issuesArray = value ? [value] : [];
      updateRepairSelection({ issues: issuesArray });
    }
  };

  const handleCategoryChange = (val) => {
    const cat = categories.find((c) => c.id === val);
    setFormData((prev) => ({
      ...prev,
      category: val,
      brand: '',
      model: '',
      issue: '',
      description: '',
      // Also clear estimated price from form state
    }));
    setErrors((er) => ({ ...er, category: '', brand: '', model: '', issue: '', description: '' }));
    setSummaryErrors((list) => list.filter((it) => it.field !== 'category' && it.field !== 'brand' && it.field !== 'model' && it.field !== 'issue' && it.field !== 'description'));

    // Update shared state - cascade clear
    updateRepairSelection({
      category: cat || null,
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
  };

  const fileInputRef = useRef(null);
  const [uploadDragOver, setUploadDragOver] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const readImageFiles = (fileList) => {
    const incoming = Array.from(fileList || []).filter((file) => file.type.startsWith('image/'));
    if (!incoming.length) {
      setUploadError('Please choose image files only (JPG, PNG, WEBP).');
      return;
    }

    const remaining = Math.max(0, 6 - (formData.images?.length || 0));
    if (remaining === 0) {
      setUploadError('You can attach up to 6 photos.');
      return;
    }

    const oversized = incoming.find((file) => file.size > 5 * 1024 * 1024);
    if (oversized) {
      setUploadError(`“${oversized.name}” is over 5MB. Choose a smaller image.`);
      return;
    }

    const selected = incoming.slice(0, remaining);
    setUploadError(selected.length < incoming.length ? 'Only the first photos were added (6 max).' : '');

    Promise.all(selected.map((file) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        dataUrl: reader.result,
      });
      reader.onerror = reject;
      reader.readAsDataURL(file);
    }))).then((parsed) => {
      setFormData((prev) => ({
        ...prev,
        images: [...(prev.images || []), ...parsed].slice(0, 6),
      }));
    }).catch((err) => {
      console.error('Image read failed', err);
      setUploadError('Could not read one of the images. Try again.');
    });
  };

  const handleFiles = (e) => {
    readImageFiles(e.target.files);
    e.target.value = '';
  };

  const removeImage = (id) => {
    setFormData((prev) => ({
      ...prev,
      images: (prev.images || []).filter((img) => img.id !== id),
    }));
    setUploadError('');
  };

  /* Auto-focus first empty contact field when hardware/issue pre-filled */
  const nameInputRef = useRef(null);
  const phoneInputRef = useRef(null);

  useEffect(() => {
    if (formData.category || formData.brand || formData.model || formData.issue) {
      // Small delay to let the form render
      const timer = setTimeout(() => {
        if (!formData.name && nameInputRef.current) {
          nameInputRef.current.focus();
        } else if (!formData.phone && phoneInputRef.current) {
          phoneInputRef.current.focus();
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [formData.category, formData.brand, formData.model, formData.issue, formData.name, formData.phone]);

  /* Validates one step, writes inline errors, and — on failure — publishes a
     focusable summary (role="alert") that links to each invalid field. */
  const failWithSummary = (errObj) => {
    setErrors(errObj);
    setSummaryErrors(Object.entries(errObj).map(([field, message]) => ({ field, message })));
    /* Focus lands after the summary renders (next tick) — Pro Max §8. */
    setTimeout(() => { summaryRef.current?.focus(); }, 0);
    return false;
  };

  const validateStep = (n) => {
    const e = {};
    if (n === 1) {
      if (!formData.category) e.category = 'Please select a device category.';
      if (!formData.brand) e.brand = 'Please select a brand.';
      if (!String(formData.model).trim()) e.model = 'Please enter your model.';
    }
    if (n === 2) {
      if (!formData.issue) e.issue = 'Please select the problem.';
      if (!String(formData.description).trim()) e.description = 'Please describe the problem.';
    }
    if (n === 3) {
      if (!String(formData.name).trim()) e.name = 'Please enter your full name.';
      if (!String(formData.phone).trim()) e.phone = 'Please enter your phone number.';
      if (!String(formData.district).trim()) e.district = 'Please enter your district.';
      if (!String(formData.area).trim()) e.area = 'Please enter your area.';
    }
    if (Object.keys(e).length) return failWithSummary(e);
    setErrors(e);
    setSummaryErrors([]);
    return true;
  };

  /* Non-mutating check used by handleSubmit to find the first bad step
     without stealing focus or flipping the summary mid-flight. */
  const checkStep = (n) => {
    const e = {};
    if (n === 1) {
      if (!formData.category) e.category = 'Please select a device category.';
      if (!formData.brand) e.brand = 'Please select a brand.';
      if (!String(formData.model).trim()) e.model = 'Please enter your model.';
    }
    if (n === 2) {
      if (!formData.issue) e.issue = 'Please select the problem.';
      if (!String(formData.description).trim()) e.description = 'Please describe the problem.';
    }
    if (n === 3) {
      if (!String(formData.name).trim()) e.name = 'Please enter your full name.';
      if (!String(formData.phone).trim()) e.phone = 'Please enter your phone number.';
      if (!String(formData.district).trim()) e.district = 'Please enter your district.';
      if (!String(formData.area).trim()) e.area = 'Please enter your area.';
    }
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    for (const n of [1, 2, 3]) {
      const bad = checkStep(n);
      if (Object.keys(bad).length) { setStep(n); failWithSummary(bad); return; }
    }

    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Submitting…'; }

    try {
      const id = 'ALK-REP-' + new Date().getFullYear() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      const tickets = JSON.parse(localStorage.getItem('alken_repair_requests') || '[]');

      // Include estimated price from shared state
      const estimatedPrice = repairSelection.hasExactPrice ? repairSelection.estimatedPrice : null;
      const priceDisplay = estimatedPrice !== null
        ? `${Number(estimatedPrice).toLocaleString()}৳`
        : 'Custom Diagnostic Quote';

      tickets.unshift({
        id, ...formData,
        estimatedPrice: priceDisplay,
        estimatedPriceRaw: estimatedPrice,
        turnaround: repairSelection.turnaround,
        service: repairSelection.service,
        warranty: repairSelection.warranty,
        status: 'New Request',
        submittedAt: new Date().toISOString(),
        bookingMethod: formData.category ? 'from-estimator' : 'direct',
      });
      localStorage.setItem('alken_repair_requests', JSON.stringify(tickets));

      // Clear shared selection after successful submission
      clearRepairSelection();
      setSubmittedId(id);
    } catch (err) {
      alert('Could not submit — please try again.');
      console.error('Repair ticket save failed', err);
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Submit Repair Request'; }
    }
  };

  if (submittedId) {
    return (
      <main className={REPAIR_SHELL}>
        <div className="mx-auto mt-12 max-w-[640px] text-center">
          <div className="success__mark" aria-hidden="true"><AnimatedIcon name="check" size={28} color="#1BBBC5" /></div>
          <h2 className="mb-3 text-[clamp(2rem,4vw,2.75rem)] font-bold tracking-[var(--tracking-display)] text-charcoal">Your Repair Request Has Been Received!</h2>
          <p className="mb-4 text-[0.85rem] tracking-[0.08em] uppercase text-charcoal-mute">Repair Request {submittedId}</p>
          <p className="mb-8 text-[0.95rem] text-charcoal-soft">The ALKEN team will contact you shortly to confirm diagnosis, pricing, and repair arrangements. Keep this ID for tracking.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button className="btn btn--primary btn--large" onClick={() => onNavigate('home')}>Back to Home</button>
            <button className="btn btn--ghost btn--large" onClick={() => onNavigate('repair')}>See Repair Services</button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={REPAIR_SHELL} aria-labelledby="book-heading">
      <div className="mx-auto mb-12 text-center">
        <p className="mb-3 text-[var(--text-caption)] font-semibold tracking-[0.18em] uppercase text-charcoal-mute">ALKEN TECH SERVICES — Book a Repair</p>
        <h2 className="mb-3 text-[clamp(2rem,4vw,2.75rem)] font-bold tracking-[var(--tracking-display)] text-charcoal" id="book-heading">Book a Repair</h2>
        <p className="mx-auto max-w-[52ch] text-base leading-[1.65] text-charcoal-soft/55">Skip the price checker — send us your device details and our team will confirm diagnosis and pricing.</p>
      </div>

      {/* Summary Strip - shown when device is pre-filled from wizard */}
      {formData.category && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded border border-accent/35 bg-surface px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-xs text-charcoal-soft/55">
              {categories.find((c) => c.id === formData.category)?.name || formData.category}
              {formData.brand && <span> / {formData.brand}</span>}
              {formData.model && <span> / {formData.model}</span>}
              {formData.issue && <span> — {formData.issue}</span>}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-accent">
              {repairSelection.hasExactPrice && repairSelection.estimatedPrice
                ? `${Number(repairSelection.estimatedPrice).toLocaleString()}৳`
                : 'Custom Diagnostic Quote'}
            </span>
            <button
              type="button"
              className="btn btn--ghost !px-3 !py-1.5 !text-[10px]"
              onClick={() => {
                setFormData({
                  category: '', brand: '', model: '', serial: '', age: '',
                  issue: '', description: '', when: '', priorRepair: 'No', operational: 'Yes — works but faulty',
                  name: '', phone: '', whatsapp: '', district: '', area: '', email: '', notes: '',
                  handover: 'centre',
                  images: [],
                });
                clearRepairSelection();
              }}
            >
              Clear
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto mb-3 flex max-w-[720px] items-center justify-center gap-2" aria-label={`Step ${step} of 5: ${STEPS[step - 1]}`}>
        {STEPS.map((label, i) => (
          <span key={label} style={{ display: 'contents' }}>
            <span
              className={`grid size-[30px] place-items-center rounded-full border text-[0.8rem] font-bold ${
                i + 1 <= step ? 'border-accent bg-accent text-porcelain' : 'border-white/8 text-charcoal-soft/55'
              }`}
              title={label}
            >
              {i + 1}
            </span>
            {i < STEPS.length - 1 && (
              <span className={`h-px w-9 ${i + 1 < step ? 'bg-accent' : 'bg-white/8'}`} />
            )}
          </span>
        ))}
      </div>
      <p className="mx-auto mb-9 max-w-[720px] text-center text-[0.8rem] tracking-[0.1em] uppercase text-charcoal-soft/55">Step {step} of 5 — {STEPS[step - 1]}</p>

      <form id="book-form" className="mx-auto max-w-[720px]" onSubmit={handleSubmit}>
        {summaryErrors.length > 0 && (
          <div
            className="field__summary"
            role="alert"
            tabIndex="-1"
            ref={summaryRef}
            aria-label={`${summaryErrors.length} problem${summaryErrors.length > 1 ? 's' : ''} to fix before you can continue`}
          >
            <h3>Please fix {summaryErrors.length} {summaryErrors.length > 1 ? 'problem' : 'issue'}:</h3>
            <ul>
              {summaryErrors.map(({ field, message }) => (
                <li key={field}>
                  <a href={`#${FIELD_ANCHORS[field] || 'book-form'}`}>{message}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
        {step === 1 && (
          <section>
            <h3 className={STEP_TITLE}>Step 1 — Device Information</h3>
            <div className="field">
              <label htmlFor="book-category">Device category *</label>
              <GlideSelect
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
                value={formData.category || undefined}
                onChange={(val) => handleCategoryChange(val)}
                placeholder="Select a device"
                ariaLabel="Device category"
              />
              {errors.category && <p className="field__error" role="alert">{errors.category}</p>}
            </div>
            <div className="field">
              <label htmlFor="book-brand">Brand *</label>
              <GlideSelect
                options={brands.map((b) => ({ value: b, label: b }))}
                value={formData.brand || undefined}
                onChange={(val) => update('brand', val)}
                disabled={!brands.length}
                placeholder={brands.length ? 'Select a brand' : 'Select a device first'}
                ariaLabel="Brand"
              />
              {errors.brand && <p className="field__error" role="alert">{errors.brand}</p>}
            </div>
            <div className="field">
              <label htmlFor="book-model">Model *</label>
              <input
                key="model-input"
                id="book-model"
                type="text"
                placeholder="e.g. MacBook Air M2"
                value={formData.model}
                onChange={(e) => update('model', e.target.value)}
              />
              {errors.model && <p className="field__error" role="alert">{errors.model}</p>}
            </div>
            <div className="field-row">
              <div className="field"><label>Serial number (optional)</label><input key="serial-input" type="text" value={formData.serial} onChange={(e) => update('serial', e.target.value)} /></div>
              <div className="field"><label>Device age (optional)</label><input key="age-input" type="text" placeholder="e.g. 2 years" value={formData.age} onChange={(e) => update('age', e.target.value)} /></div>
            </div>
            <div className={REPAIR_NAV}><button type="button" className="btn btn--primary btn--large" onClick={() => { if (validateStep(1)) setStep(2); }}>Continue <AnimatedIcon name="arrow" size={18} /></button></div>
          </section>
        )}

        {step === 2 && (
          <section>
            <h3 className={STEP_TITLE}>Step 2 — Repair Information</h3>
            <div className="field">
              <label htmlFor="book-issue">What is the problem? *</label>
              <GlideSelect
                options={issuesList.map((i) => ({ value: i, label: i }))}
                value={formData.issue || undefined}
                onChange={(val) => update('issue', val)}
                disabled={!issuesList.length}
                placeholder="Select an issue"
                ariaLabel="What is the problem?"
                menuWidth={320}
              />
              {errors.issue && <p className="field__error" role="alert">{errors.issue}</p>}
            </div>
            <div className="field">
              <label htmlFor="book-desc">Describe the problem in detail *</label>
              <textarea key="desc-input" id="book-desc" rows="4" placeholder="Symptoms, when it started, what happens…" value={formData.description} onChange={(e) => update('description', e.target.value)} />
              {errors.description && <p className="field__error" role="alert">{errors.description}</p>}
            </div>
            <div className="field-row">
              <div className="field"><label>When did the issue start?</label><input key="when-input" type="text" placeholder="e.g. 2 days ago" value={formData.when} onChange={(e) => update('when', e.target.value)} /></div>
              <div className="field"><label>Repaired before?</label>
                <GlideSelect
                  options={['No', 'Yes', 'Not sure']}
                  value={formData.priorRepair}
                  onChange={(val) => update('priorRepair', val)}
                  placeholder="Select"
                  ariaLabel="Repaired before?"
                />
              </div>
            </div>
            <div className="field"><label>Is the device currently operational?</label>
              <GlideSelect
                options={['Yes — works but faulty', 'No — completely dead', 'Intermittent']}
                value={formData.operational}
                onChange={(val) => update('operational', val)}
                placeholder="Select"
                ariaLabel="What is the current status?"
              />
            </div>
            <div className="field relative">
              <label id="book-upload-label">Upload photos (optional)</label>
              <input
                ref={fileInputRef}
                id="book-photos"
                className="pointer-events-none absolute size-0 opacity-0"
                type="file"
                accept="image/*"
                multiple
                onChange={handleFiles}
                aria-labelledby="book-upload-label"
              />
              <button
                type="button"
                className={`flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-accent/45 bg-gradient-to-b from-accent/6 to-accent/[0.02] px-5 py-6 text-center text-charcoal transition-all hover:border-accent hover:from-accent/10 ${
                  uploadDragOver ? '-translate-y-px border-accent from-accent/10' : ''
                }`}
                onClick={() => fileInputRef.current?.click()}
                onDragEnter={(e) => { e.preventDefault(); setUploadDragOver(true); }}
                onDragOver={(e) => { e.preventDefault(); setUploadDragOver(true); }}
                onDragLeave={(e) => { e.preventDefault(); setUploadDragOver(false); }}
                onDrop={(e) => {
                  e.preventDefault();
                  setUploadDragOver(false);
                  readImageFiles(e.dataTransfer.files);
                }}
              >
                <span className="mb-1 inline-flex size-12 items-center justify-center rounded-full bg-accent/12" aria-hidden="true">
                  <AnimatedIcon name="imageAdd" size={28} color="#1BBBC5" />
                </span>
                <span className="text-[0.95rem] font-semibold text-charcoal">Drop photos here or browse</span>
                <span className="text-[0.78rem] leading-snug text-charcoal-soft/55">JPG, PNG, or WEBP · up to 6 photos · 5MB each</span>
                <span className="mt-2 inline-flex items-center justify-center gap-1.5 self-center rounded border border-accent/45 bg-porcelain/55 px-3.5 py-2 text-[0.78rem] font-bold tracking-[0.08em] uppercase text-accent">
                  <AnimatedIcon name="upload" size={16} />
                  Choose files
                </span>
              </button>

              {uploadError && <p className="field__error" role="alert">{uploadError}</p>}

              {formData.images?.length > 0 && (
                <div className="mt-3.5">
                  <p className="mb-3 inline-flex items-center gap-1.5 text-[0.8rem] text-accent">
                    <AnimatedIcon name="check" size={14} color="#1BBBC5" />
                    {formData.images.length} photo{formData.images.length > 1 ? 's' : ''} attached
                  </p>
                  <ul className="m-0 grid list-none grid-cols-3 gap-2.5 p-0 max-[540px]:grid-cols-2" aria-label="Attached photos">
                    {formData.images.map((img) => (
                      <li key={img.id} className="relative aspect-square overflow-hidden rounded-lg border border-white/8 bg-surface">
                        <img className="size-full object-cover" src={img.dataUrl || img} alt={img.name || 'Repair photo'} />
                        <button
                          type="button"
                          className="absolute right-1.5 top-1.5 inline-flex size-7 items-center justify-center rounded-full border-0 bg-porcelain/82 text-charcoal hover:bg-error/90"
                          aria-label={`Remove ${img.name || 'photo'}`}
                          onClick={() => removeImage(img.id || img)}
                        >
                          <AnimatedIcon name="close" size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className={`${REPAIR_NAV} justify-between`}><button type="button" className="btn btn--ghost btn--large" onClick={() => setStep(1)}><AnimatedIcon name="arrowLeft" size={18} /> Back</button><button type="button" className="btn btn--primary btn--large" onClick={() => { if (validateStep(2)) setStep(3); }}>Continue <AnimatedIcon name="arrow" size={18} /></button></div>
          </section>
        )}

        {step === 3 && (
          <section>
            <h3 className={STEP_TITLE}>Step 3 — Your Contact Information</h3>
            <div className="field">
              <label htmlFor="book-name">Full name *</label>
              <input key="name-input" id="book-name" type="text" autoComplete="name" ref={nameInputRef} value={formData.name} onChange={(e) => update('name', e.target.value)} />
              {errors.name && <p className="field__error" role="alert">{errors.name}</p>}
            </div>
            <div className="field-row">
              <div className="field"><label htmlFor="book-phone">Phone number *</label><input key="phone-input" id="book-phone" type="tel" autoComplete="tel" ref={phoneInputRef} value={formData.phone} onChange={(e) => update('phone', e.target.value)} /></div>
              <div className="field"><label>WhatsApp (same as phone?)</label><input key="whatsapp-input" type="tel" placeholder="+880…" value={formData.whatsapp} onChange={(e) => update('whatsapp', e.target.value)} /></div>
            </div>
            <div className="field-row">
              <div className="field"><label htmlFor="book-district">Location / District *</label><input key="district-input" id="book-district" type="text" placeholder="e.g. Chattogram" value={formData.district} onChange={(e) => update('district', e.target.value)} /></div>
              <div className="field"><label htmlFor="book-area">Area *</label><input key="area-input" id="book-area" type="text" placeholder="e.g. GEC Circle" value={formData.area} onChange={(e) => update('area', e.target.value)} /></div>
            </div>
            <div className="field"><label>Email (optional)</label><input key="email-input" type="email" placeholder="you@example.com" value={formData.email} onChange={(e) => update('email', e.target.value)} /></div>
            <div className="field"><label>Additional notes (optional)</label><textarea key="notes-input" rows="2" value={formData.notes} onChange={(e) => update('notes', e.target.value)} /></div>
            <div className={`${REPAIR_NAV} justify-between`}><button type="button" className="btn btn--ghost btn--large" onClick={() => setStep(2)}><AnimatedIcon name="arrowLeft" size={18} /> Back</button><button type="button" className="btn btn--primary btn--large" onClick={() => { if (validateStep(3)) setStep(4); }}>Continue <AnimatedIcon name="arrow" size={18} /></button></div>
          </section>
        )}

        {step === 4 && (
          <section>
            <h3 className={STEP_TITLE}>Step 4 — Handover Method</h3>
            <fieldset className="m-0 min-w-0 border-0 p-0" id="book-handover">
              <legend className="mb-3.5 p-0 text-[0.72rem] font-semibold tracking-[0.12em] uppercase text-charcoal-soft/55">How should we receive the device?</legend>
              <div className="grid grid-cols-1 gap-3 min-[720px]:grid-cols-2" role="radiogroup" aria-label="Handover method">
                {HANDOVER_OPTIONS.map((option) => {
                  const selected = formData.handover === option.id;
                  return (
                    <label
                      key={option.id}
                      className={`relative m-0 grid cursor-pointer grid-cols-[2.75rem_minmax(0,1fr)_1.5rem] items-center gap-3.5 rounded-lg border px-4 py-4 font-normal normal-case tracking-normal text-charcoal transition-all ${
                        selected
                          ? 'border-accent bg-accent/8 shadow-[inset_0_0_0_1px_rgba(27,187,197,0.25)]'
                          : 'border-white/8 bg-surface hover:border-accent/45 hover:bg-accent/5'
                      }`}
                    >
                      <input
                        type="radio"
                        name="handover"
                        className="pointer-events-none absolute size-0 opacity-0"
                        value={option.id}
                        checked={selected}
                        onChange={() => update('handover', option.id)}
                      />
                      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded bg-accent/12" aria-hidden="true">
                        <AnimatedIcon name={option.icon} size={22} color="#1BBBC5" />
                      </span>
                      <span className="flex min-w-0 flex-col gap-1">
                        <strong className="text-[0.95rem] font-semibold tracking-tight text-charcoal">{option.title}</strong>
                        <span className="text-[0.82rem] leading-snug text-charcoal-soft/55">{option.description}</span>
                      </span>
                      <span
                        className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full border ${
                          selected ? 'border-accent bg-accent' : 'border-white/14'
                        }`}
                        aria-hidden="true"
                      >
                        {selected ? <AnimatedIcon name="check" size={14} color="#120F17" /> : null}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div className={`${REPAIR_NAV} justify-between`}><button type="button" className="btn btn--ghost btn--large" onClick={() => setStep(3)}><AnimatedIcon name="arrowLeft" size={18} /> Back</button><button type="button" className="btn btn--primary btn--large" onClick={() => setStep(5)}>Review <AnimatedIcon name="arrow" size={18} /></button></div>
          </section>
        )}

        {step === 5 && (
          <section>
            <h3 className={STEP_TITLE}>Step 5 — Review &amp; Submit</h3>
            <div className="border border-white/8 bg-surface p-[1.6rem]">
              <div className={SUMMARY_ROW}><span>Device</span><strong>{categories.find((c) => c.id === formData.category)?.name || formData.category}</strong></div>
              <div className={SUMMARY_ROW}><span>Brand</span><strong>{formData.brand}</strong></div>
              <div className={SUMMARY_ROW}><span>Model</span><strong>{formData.model}</strong></div>
              <div className={SUMMARY_ROW}><span>Problem</span><strong>{formData.issue}</strong></div>
              <div className={SUMMARY_ROW}><span>Description</span><strong>{formData.description}</strong></div>
              <div className={SUMMARY_ROW}><span>Customer</span><strong>{formData.name} · {formData.phone}</strong></div>
              <div className={SUMMARY_ROW}><span>Location</span><strong>{formData.district}, {formData.area}</strong></div>
              <div className={SUMMARY_ROW}><span>Handover</span><strong>{HANDOVER_OPTIONS.find((o) => o.id === formData.handover)?.title || formData.handover}</strong></div>
            </div>
            <div className={`${REPAIR_NAV} justify-between`}>
              <button type="button" className="btn btn--ghost btn--large" onClick={() => setStep(4)}><AnimatedIcon name="arrowLeft" size={18} /> Back</button>
              <button type="submit" className="btn btn--primary btn--large">Submit Repair Request</button>
            </div>
          </section>
        )}
      </form>
    </main>
  );
}
