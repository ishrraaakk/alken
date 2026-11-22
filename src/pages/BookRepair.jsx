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
        ? `৳${estimatedPrice.toLocaleString()}`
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
      <main className="repair-page">
        <div className="book-success">
          <div className="success__mark" aria-hidden="true"><AnimatedIcon name="check" size={28} color="#1BBBC5" /></div>
          <h2 className="repair-hero__title">Your Repair Request Has Been Received!</h2>
          <p className="success__order">Repair Request {submittedId}</p>
          <p className="success__body">The ALKEN team will contact you shortly to confirm diagnosis, pricing, and repair arrangements. Keep this ID for tracking.</p>
          <div className="dash__actions" style={{ justifyContent: 'center' }}>
            <button className="btn btn--primary btn--large" onClick={() => onNavigate('home')}>Back to Home</button>
            <button className="btn btn--ghost btn--large" onClick={() => onNavigate('repair')}>See Repair Services</button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="repair-page" aria-labelledby="book-heading">
      <div className="repair-hero">
        <p className="account__eyebrow">ALKEN TECH SERVICES — Book a Repair</p>
        <h2 className="repair-hero__title" id="book-heading">Book a Repair</h2>
        <p className="repair-hero__sub">Skip the price checker — send us your device details and our team will confirm diagnosis and pricing.</p>
      </div>

      {/* Summary Strip - shown when device is pre-filled from wizard */}
      {formData.category && (
        <div
          className="repair-summary-strip"
          style={{
            background: 'var(--color-surface)',
            border: '1px solid rgba(27, 187, 197, 0.35)',
            borderRadius: '4px',
            padding: '12px 16px',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
              {categories.find((c) => c.id === formData.category)?.name || formData.category}
              {formData.brand && <span> / {formData.brand}</span>}
              {formData.model && <span> / {formData.model}</span>}
              {formData.issue && <span> — {formData.issue}</span>}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-accent)' }}>
              {repairSelection.hasExactPrice && repairSelection.estimatedPrice
                ? `৳${repairSelection.estimatedPrice.toLocaleString()}`
                : 'Custom Diagnostic Quote'}
            </span>
            <button
              type="button"
              className="btn btn--ghost"
              style={{ padding: '6px 12px', fontSize: '10px' }}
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

      <div className="repair-progress" aria-label={`Step ${step} of 5: ${STEPS[step - 1]}`}>
        {STEPS.map((label, i) => (
          <span key={label} style={{ display: 'contents' }}>
            <span className={`repair-progress__dot${i + 1 <= step ? ' is-active' : ''}`} title={label}>{i + 1}</span>
            {i < STEPS.length - 1 && <span className={`repair-progress__bar${i + 1 < step ? ' is-done' : ''}`} />}
          </span>
        ))}
      </div>
      <p className="repair-progress__label">Step {step} of 5 — {STEPS[step - 1]}</p>

      <form id="book-form" onSubmit={handleSubmit}>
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
            <h3 className="repair-step__title">Step 1 — Device Information</h3>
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
            <div className="repair-nav"><button type="button" className="btn btn--primary btn--large" onClick={() => { if (validateStep(1)) setStep(2); }}>Continue <AnimatedIcon name="arrow" size={18} /></button></div>
          </section>
        )}

        {step === 2 && (
          <section>
            <h3 className="repair-step__title">Step 2 — Repair Information</h3>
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
            <div className="field book-upload">
              <label id="book-upload-label">Upload photos (optional)</label>
              <input
                ref={fileInputRef}
                id="book-photos"
                className="book-upload__input"
                type="file"
                accept="image/*"
                multiple
                onChange={handleFiles}
                aria-labelledby="book-upload-label"
              />
              <button
                type="button"
                className={`book-upload__dropzone${uploadDragOver ? ' is-dragover' : ''}${formData.images?.length ? ' has-files' : ''}`}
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
                <span className="book-upload__icon" aria-hidden="true">
                  <AnimatedIcon name="imageAdd" size={28} color="#1BBBC5" />
                </span>
                <span className="book-upload__title">Drop photos here or browse</span>
                <span className="book-upload__hint">JPG, PNG, or WEBP · up to 6 photos · 5MB each</span>
                <span className="book-upload__cta">
                  <AnimatedIcon name="upload" size={16} />
                  Choose files
                </span>
              </button>

              {uploadError && <p className="field__error" role="alert">{uploadError}</p>}

              {formData.images?.length > 0 && (
                <div className="book-upload__preview-wrap">
                  <p className="book-upload__status">
                    <AnimatedIcon name="check" size={14} color="#1BBBC5" />
                    {formData.images.length} photo{formData.images.length > 1 ? 's' : ''} attached
                  </p>
                  <ul className="book-upload__grid" aria-label="Attached photos">
                    {formData.images.map((img) => (
                      <li key={img.id} className="book-upload__thumb">
                        <img src={img.dataUrl || img} alt={img.name || 'Repair photo'} />
                        <button
                          type="button"
                          className="book-upload__remove"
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
            <div className="repair-nav"><button type="button" className="btn btn--ghost btn--large" onClick={() => setStep(1)}><AnimatedIcon name="arrowLeft" size={18} /> Back</button><button type="button" className="btn btn--primary btn--large" onClick={() => { if (validateStep(2)) setStep(3); }}>Continue <AnimatedIcon name="arrow" size={18} /></button></div>
          </section>
        )}

        {step === 3 && (
          <section>
            <h3 className="repair-step__title">Step 3 — Your Contact Information</h3>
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
            <div className="repair-nav"><button type="button" className="btn btn--ghost btn--large" onClick={() => setStep(2)}><AnimatedIcon name="arrowLeft" size={18} /> Back</button><button type="button" className="btn btn--primary btn--large" onClick={() => { if (validateStep(3)) setStep(4); }}>Continue <AnimatedIcon name="arrow" size={18} /></button></div>
          </section>
        )}

        {step === 4 && (
          <section>
            <h3 className="repair-step__title">Step 4 — Handover Method</h3>
            <fieldset className="handover-options" id="book-handover">
              <legend className="handover-options__legend">How should we receive the device?</legend>
              <div className="handover-options__grid" role="radiogroup" aria-label="Handover method">
                {HANDOVER_OPTIONS.map((option) => {
                  const selected = formData.handover === option.id;
                  return (
                    <label
                      key={option.id}
                      className={`handover-option${selected ? ' is-selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="handover"
                        value={option.id}
                        checked={selected}
                        onChange={() => update('handover', option.id)}
                      />
                      <span className="handover-option__icon" aria-hidden="true">
                        <AnimatedIcon name={option.icon} size={22} color="#1BBBC5" />
                      </span>
                      <span className="handover-option__copy">
                        <strong>{option.title}</strong>
                        <span>{option.description}</span>
                      </span>
                      <span className={`handover-option__check${selected ? ' is-on' : ''}`} aria-hidden="true">
                        {selected ? <AnimatedIcon name="check" size={14} color="#120F17" /> : null}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div className="repair-nav"><button type="button" className="btn btn--ghost btn--large" onClick={() => setStep(3)}><AnimatedIcon name="arrowLeft" size={18} /> Back</button><button type="button" className="btn btn--primary btn--large" onClick={() => setStep(5)}>Review <AnimatedIcon name="arrow" size={18} /></button></div>
          </section>
        )}

        {step === 5 && (
          <section>
            <h3 className="repair-step__title">Step 5 — Review &amp; Submit</h3>
            <div className="book-summary">
              <div className="repair-result__row"><span>Device</span><strong>{categories.find((c) => c.id === formData.category)?.name || formData.category}</strong></div>
              <div className="repair-result__row"><span>Brand</span><strong>{formData.brand}</strong></div>
              <div className="repair-result__row"><span>Model</span><strong>{formData.model}</strong></div>
              <div className="repair-result__row"><span>Problem</span><strong>{formData.issue}</strong></div>
              <div className="repair-result__row"><span>Description</span><strong>{formData.description}</strong></div>
              <div className="repair-result__row"><span>Customer</span><strong>{formData.name} · {formData.phone}</strong></div>
              <div className="repair-result__row"><span>Location</span><strong>{formData.district}, {formData.area}</strong></div>
              <div className="repair-result__row"><span>Handover</span><strong>{HANDOVER_OPTIONS.find((o) => o.id === formData.handover)?.title || formData.handover}</strong></div>
            </div>
            <div className="repair-nav">
              <button type="button" className="btn btn--ghost btn--large" onClick={() => setStep(4)}><AnimatedIcon name="arrowLeft" size={18} /> Back</button>
              <button type="submit" className="btn btn--primary btn--large">Submit Repair Request</button>
            </div>
          </section>
        )}
      </form>
    </main>
  );
}
