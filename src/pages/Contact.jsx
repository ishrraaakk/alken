import { useState, useRef } from 'react';
import GlideSelect from '../components/GlideSelect';
import AnimatedIcon from '../components/AnimatedIcon';

export default function Contact({ onNavigate }) {
  const summaryRef = useRef(null);
  const [form, setForm] = useState({ name: '', email: '', topic: 'General', message: '' });
  const [sentId, setSentId] = useState(null);
  const [errors, setErrors] = useState({});
  const update = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((er) => ({ ...er, [k]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Please enter your full name.';
    if (!form.email.trim()) errs.email = 'Please enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Please enter a valid email address.';
    if (!form.message.trim()) errs.message = 'Please write a message.';
    if (Object.keys(errs).length) {
      setErrors(errs);
      /* Pro Max §8: focus the error summary on failure. */
      setTimeout(() => { summaryRef.current?.focus(); }, 0);
      return;
    }
    try {
      const id = 'ALK-MSG-' + new Date().getFullYear() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      const messages = JSON.parse(localStorage.getItem('alken_contact_messages') || '[]');
      messages.unshift({ id, ...form, status: 'New', submittedAt: new Date().toISOString() });
      localStorage.setItem('alken_contact_messages', JSON.stringify(messages));
      setSentId(id);
    } catch (err) {
      alert('Could not send — please try again or use email.');
      console.error('Contact save failed', err);
    }
  };

  if (sentId) {
    return (
      <main className="contact-page">
        <div className="book-success">
          <div className="success__mark" aria-hidden="true"><AnimatedIcon name="check" size={28} color="#1BBBC5" /></div>
          <h2 className="repair-hero__title">Message received!</h2>
          <p className="success__order">Reference {sentId}</p>
          <p className="success__body">Thank you — the ALKEN team will reply within one business day. For urgent matters, WhatsApp is the fastest channel.</p>
          <div className="dash__actions" style={{ justifyContent: 'center' }}>
            <button type="button" className="btn btn--primary btn--large" onClick={() => onNavigate('home')}>Back to Home</button>
          </div>
        </div>
      </main>
    );
  }

  const cards = [
    { label: 'WhatsApp', icon: 'chat', value: 'Fastest response — chat now', href: 'https://wa.me/15550123456?text=Hi%20ALKEN%20TECH%20SERVICES' },
    { label: 'Email', icon: 'mail', value: 'hello@almentech.example', href: 'mailto:hello@almentech.example' },
    { label: 'Phone', icon: 'phone', value: '+1 (555) 012-3456', href: 'tel:+15550123456' },
  ];

  return (
    <main className="contact-page" aria-labelledby="contact-heading">
      <section className="contact-hero">
        <p className="eyebrow">Contact Us</p>
        <h1 className="about-hero__title" id="contact-heading">Talk to a human.</h1>
        <p className="about-hero__sub">Questions about a build, a repair, or an order? Reach us on any channel below — we reply within one business day.</p>
      </section>

      <div className="contact-layout">
      <section className="contact-grid" aria-label="Contact channels">
        {cards.map((c) => (
          <a
            key={c.label}
            className="contact__card"
            href={c.href}
            aria-label={`${c.label}: ${c.value}`}
            target={c.href.startsWith('http') ? '_blank' : undefined}
            rel={c.href.startsWith('http') ? 'noopener' : undefined}
          >
            <span className="contact__card-icon" aria-hidden="true">
              <AnimatedIcon name={c.icon} size={28} color="#1BBBC5" />
            </span>
            <span>{c.value}</span>
          </a>
        ))}
        <div className="contact__card" aria-label="Offline Store: 12 Porcelain Lane, New York, NY 10001">
          <span className="contact__card-icon" aria-hidden="true">
            <AnimatedIcon name="office" size={28} color="#1BBBC5" />
          </span>
          <span className="contact__card-copy">
            <span className="contact__card-title">Offline Store</span>
            <span>12 Porcelain Lane, New York, NY 10001</span>
          </span>
        </div>
      </section>

      <section className="contact-form-wrap">
        <p className="eyebrow">Send a message</p>
        <form className="contact-form" onSubmit={handleSubmit} noValidate>
          {Object.keys(errors).length > 0 && (
            <div
              className="field__summary"
              role="alert"
              tabIndex="-1"
              ref={summaryRef}
              aria-label={`${Object.keys(errors).length} problem${Object.keys(errors).length > 1 ? 's' : ''} to fix before you can continue`}
            >
              <h3>Please fix {Object.keys(errors).length} {Object.keys(errors).length > 1 ? 'problems' : 'problem'}:</h3>
              <ul>
                {Object.entries(errors).map(([field, message]) => (
                  <li key={field}><a href={`#contact-${field}`}>{message}</a></li>
                ))}
              </ul>
            </div>
          )}
          <div className="field-row">
            <div className="field"><label htmlFor="contact-name">Full name *</label><input id="contact-name" type="text" value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Your name" aria-invalid={!!errors.name} />{errors.name && <p className="field__error" role="alert">{errors.name}</p>}</div>
            <div className="field"><label htmlFor="contact-email">Email *</label><input id="contact-email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="you@example.com" aria-invalid={!!errors.email} />{errors.email && <p className="field__error" role="alert">{errors.email}</p>}</div>
          </div>
          <div className="field"><label htmlFor="contact-topic">Topic</label>
            <GlideSelect
              options={['General', 'Order / Shipping', 'Repair', 'Custom build', 'Warranty']}
              value={form.topic}
              onChange={(val) => update('topic', val)}
              placeholder="Select a topic"
              ariaLabel="Topic"
            />
          </div>
          <div className="field"><label htmlFor="contact-message">Message *</label><textarea id="contact-message" rows="5" value={form.message} onChange={(e) => update('message', e.target.value)} placeholder="How can we help?" aria-invalid={!!errors.message} />{errors.message && <p className="field__error" role="alert">{errors.message}</p>}</div>
          <div className="repair-nav" style={{ justifyContent: 'flex-start' }}>
            <button type="submit" className="btn btn--primary btn--large">Send Message</button>
          </div>
        </form>
      </section>
      </div>
    </main>
  );
}
