import { useState, useRef } from 'react';
import GlideSelect from '../components/GlideSelect';
import AnimatedIcon from '../components/AnimatedIcon';

const PAGE = 'mx-auto w-full max-w-[1280px] box-border bg-porcelain px-gutter pb-[clamp(3rem,8vw,6rem)] text-charcoal';
const EYEBROW = 'mb-[1.1rem] text-[0.72rem] font-bold tracking-[0.14em] uppercase text-accent';
const HERO_TITLE = 'font-sans text-[clamp(2.5rem,4.5vw,4rem)] font-bold tracking-tight leading-[1.08] text-charcoal';
const HERO_SUB = 'text-[1.05rem] leading-[1.7] text-charcoal-soft max-w-[50ch]';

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
      <main className={PAGE}>
        <div className="mx-auto mt-12 max-w-[640px] text-center">
          <div className="success__mark" aria-hidden="true"><AnimatedIcon name="check" size={28} color="#1BBBC5" /></div>
          <h2 className={`${HERO_TITLE} mb-3 text-[clamp(2rem,4vw,2.75rem)]`}>Message received!</h2>
          <p className="mb-4 text-[0.85rem] tracking-[0.08em] uppercase text-charcoal-mute">Reference {sentId}</p>
          <p className="mb-8 text-[0.95rem] text-charcoal-soft">Thank you — the ALKEN team will reply within one business day. For urgent matters, WhatsApp is the fastest channel.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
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

  const cardBase =
    'flex h-full min-w-0 flex-col items-start gap-3 bg-surface p-[clamp(1.35rem,2.5vw,1.75rem)] px-[clamp(1.2rem,2vw,1.5rem)] text-inherit no-underline transition-colors duration-150 hover:bg-porcelain-soft';

  return (
    <main className={`${PAGE} py-[clamp(2.5rem,6vw,5rem)]`} aria-labelledby="contact-heading">
      <section className="mx-auto mb-[clamp(2.5rem,5vw,3.5rem)] max-w-[640px] text-center">
        <p className={EYEBROW}>Contact Us</p>
        <h1 className={`${HERO_TITLE} mx-auto`} id="contact-heading">Talk to a human.</h1>
        <p className={`${HERO_SUB} mx-auto mb-0`}>Questions about a build, a repair, or an order? Reach us on any channel below — we reply within one business day.</p>
      </section>

      <div className="grid items-start gap-[clamp(2rem,4vw,3.5rem)] max-[960px]:grid-cols-1 min-[961px]:grid-cols-[0.95fr_1.15fr]">
        <section
          className="order-0 grid grid-cols-2 gap-px border border-divider bg-divider max-[520px]:grid-cols-1"
          aria-label="Contact channels"
        >
          {cards.map((c) => (
            <a
              key={c.label}
              className={cardBase}
              href={c.href}
              aria-label={`${c.label}: ${c.value}`}
              target={c.href.startsWith('http') ? '_blank' : undefined}
              rel={c.href.startsWith('http') ? 'noopener' : undefined}
            >
              <span className="inline-flex size-10 shrink-0 items-center justify-center text-accent" aria-hidden="true">
                <AnimatedIcon name={c.icon} size={28} color="#1BBBC5" />
              </span>
              <span className="text-[0.9rem] leading-[1.55] text-charcoal-soft [overflow-wrap:anywhere]">{c.value}</span>
            </a>
          ))}
          <div className={cardBase} aria-label="Offline Store: 12 Porcelain Lane, New York, NY 10001">
            <span className="inline-flex size-10 shrink-0 items-center justify-center text-accent" aria-hidden="true">
              <AnimatedIcon name="office" size={28} color="#1BBBC5" />
            </span>
            <span className="flex min-w-0 flex-col gap-[0.35rem]">
              <span className="text-[0.85rem] font-bold tracking-[0.08em] uppercase text-charcoal">Offline Store</span>
              <span className="text-[0.9rem] leading-[1.55] text-charcoal-soft [overflow-wrap:anywhere]">12 Porcelain Lane, New York, NY 10001</span>
            </span>
          </div>
        </section>

        <section className="order-1 border border-divider bg-surface p-[clamp(1.5rem,3vw,2.25rem)] max-[960px]:order-1">
          <p className={`${EYEBROW} mb-6`}>Send a message</p>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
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
            <div className="grid grid-cols-2 gap-4 max-[520px]:grid-cols-1">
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
            <div className="field">
              <label htmlFor="contact-message">Message *</label>
              <textarea
                id="contact-message"
                rows="5"
                value={form.message}
                onChange={(e) => update('message', e.target.value)}
                placeholder="How can we help?"
                aria-invalid={!!errors.message}
                className="box-border min-h-[140px] w-full resize-y rounded-sm border border-divider-strong bg-porcelain p-[0.9rem] text-[0.95rem] text-charcoal focus:border-charcoal focus:outline-none"
              />
              {errors.message && <p className="field__error" role="alert">{errors.message}</p>}
            </div>
            <div className="mt-7 flex w-full flex-wrap items-center justify-start gap-3">
              <button type="submit" className="btn btn--primary btn--large">Send Message</button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}