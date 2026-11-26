import AnimatedIcon from './AnimatedIcon';

const PHONE = '+1 (555) 012-3456';
const PHONE_HREF = 'tel:+15550123456';
const EMAIL = 'hello@almentech.example';
const WHATSAPP_HREF = 'https://wa.me/15550123456?text=Hi%20ALKEN%20TECH%20SERVICES';

export default function Footer({ onNavigate }) {
  const year = new Date().getFullYear();
  const go = (e, id) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(id);
  };

  const linkClass = 'block py-1.5 text-sm text-charcoal-soft no-underline transition-colors hover:text-charcoal';
  const contactItemClass =
    'grid grid-cols-[40px_minmax(0,1fr)] items-center gap-3 py-1.5 text-inherit no-underline transition-colors hover:text-accent';

  return (
    <footer className="relative z-[2] w-full border-t border-divider bg-porcelain" role="contentinfo">
      <div className="grid w-full grid-cols-1 items-start gap-8 px-gutter py-[clamp(2.5rem,6vw,4rem)] md:grid-cols-[minmax(240px,1.1fr)_minmax(0,2fr)] md:gap-12">
        <div>
          <a href="#/" className="brand" onClick={(e) => go(e, 'home')} aria-label="ALKEN TECH SERVICES — Home">
            <span className="brand__mark">ALKEN</span>
            <span className="brand__name">TECH SERVICES</span>
          </a>
          <p className="mt-3.5 max-w-[42ch] text-sm leading-relaxed text-charcoal-soft">
            Your stop. Your rules. Technology, products and technical services built around you.
          </p>

          <div className="mt-6 flex w-full max-w-[360px] flex-col gap-2.5 md:max-w-none" aria-label="Contact channels">
            <a className={contactItemClass} href={WHATSAPP_HREF} target="_blank" rel="noopener">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-divider bg-porcelain-soft text-accent" aria-hidden="true">
                <AnimatedIcon name="chat" size={18} />
              </span>
              <span className="flex min-w-0 flex-col gap-0.5 text-left">
                <span className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-charcoal-mute">WhatsApp</span>
                <span className="truncate text-[0.88rem] font-semibold text-charcoal group-hover:text-accent">Chat with us</span>
              </span>
            </a>

            <a className={contactItemClass} href={PHONE_HREF}>
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-divider bg-porcelain-soft text-accent" aria-hidden="true">
                <AnimatedIcon name="phone" size={18} />
              </span>
              <span className="flex min-w-0 flex-col gap-0.5 text-left">
                <span className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-charcoal-mute">Phone</span>
                <span className="truncate text-[0.88rem] font-semibold text-charcoal">{PHONE}</span>
              </span>
            </a>

            <a className={contactItemClass} href={`mailto:${EMAIL}`}>
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-divider bg-porcelain-soft text-accent" aria-hidden="true">
                <AnimatedIcon name="mail" size={18} />
              </span>
              <span className="flex min-w-0 flex-col gap-0.5 text-left">
                <span className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-charcoal-mute">Email</span>
                <span className="truncate text-[0.88rem] font-semibold text-charcoal">{EMAIL}</span>
              </span>
            </a>
          </div>
        </div>

        <nav className="grid grid-cols-2 gap-6 md:gap-12" aria-label="Footer">
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-charcoal-mute">Explore</h4>
            <a className={linkClass} href="#/" onClick={(e) => go(e, 'home')}>Home</a>
            <a className={linkClass} href="#catalog" onClick={(e) => go(e, 'shop')}>Shop</a>
            <a className={linkClass} href="#catalog" onClick={(e) => go(e, 'shop')}>All Products</a>
            <a className={linkClass} href="#repair-services" onClick={(e) => go(e, 'repair')}>Repair Services</a>
            <a className={linkClass} href="#about" onClick={(e) => go(e, 'about')}>About Us</a>
          </div>
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-charcoal-mute">Support</h4>
            <a className={linkClass} href="#contact" onClick={(e) => go(e, 'contact')}>Contact</a>
            <a className={linkClass} href="#book-repair" onClick={(e) => go(e, 'book')}>Book a Repair</a>
            <a className={linkClass} href={PHONE_HREF}>{PHONE}</a>
            <a className={linkClass} href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <span className="block py-1.5 text-sm text-charcoal-mute">Location — visit us in store</span>
          </div>
        </nav>
      </div>

      <div className="flex w-full flex-wrap items-center justify-between gap-4 border-t border-divider px-gutter py-5 text-xs tracking-[0.06em] text-charcoal-mute">
        <span>© {year} ALKEN TECH SERVICES. All rights reserved.</span>
        <span>
          <a className="text-inherit no-underline hover:text-accent" href="#about" onClick={(e) => go(e, 'about')}>Privacy Policy</a>
          {' · '}
          <a className="text-inherit no-underline hover:text-accent" href="#about" onClick={(e) => go(e, 'about')}>Terms &amp; Conditions</a>
        </span>
      </div>
    </footer>
  );
}
