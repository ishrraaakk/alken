import AnimatedIcon from './AnimatedIcon';

const PHONE = '+1 (555) 012-3456';
const PHONE_HREF = 'tel:+15550123456';
const EMAIL = 'hello@almentech.example';
const WHATSAPP_HREF = 'https://wa.me/15550123456?text=Hi%20ALKEN%20TECH%20SERVICES';

export default function Footer({ onNavigate, view }) {
  const year = new Date().getFullYear();
  const go = (e, id) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(id);
  };

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="site-footer__inner">
        <div className="site-footer__col site-footer__brand">
          <a href="#/" className="brand" onClick={(e) => go(e, 'home')} aria-label="ALKEN TECH SERVICES — Home">
            <span className="brand__mark">ALKEN</span>
            <span className="brand__name">TECH SERVICES</span>
          </a>
          <p>Your stop. Your rules. Technology, products and technical services built around you.</p>

          <div className="site-footer__contact" aria-label="Contact channels">
            <a className="site-footer__contact-item" href={WHATSAPP_HREF} target="_blank" rel="noopener">
              <span className="site-footer__contact-icon" aria-hidden="true">
                <AnimatedIcon name="chat" size={18} />
              </span>
              <span className="site-footer__contact-text">
                <span className="site-footer__contact-label">WhatsApp</span>
                <span className="site-footer__contact-value">Chat with us</span>
              </span>
            </a>

            <a className="site-footer__contact-item" href={PHONE_HREF}>
              <span className="site-footer__contact-icon" aria-hidden="true">
                <AnimatedIcon name="phone" size={18} />
              </span>
              <span className="site-footer__contact-text">
                <span className="site-footer__contact-label">Phone</span>
                <span className="site-footer__contact-value">{PHONE}</span>
              </span>
            </a>

            <a className="site-footer__contact-item" href={`mailto:${EMAIL}`}>
              <span className="site-footer__contact-icon" aria-hidden="true">
                <AnimatedIcon name="mail" size={18} />
              </span>
              <span className="site-footer__contact-text">
                <span className="site-footer__contact-label">Email</span>
                <span className="site-footer__contact-value">{EMAIL}</span>
              </span>
            </a>
          </div>
        </div>

        <nav className="site-footer__nav" aria-label="Footer">
          <div className="site-footer__col">
            <h4>Explore</h4>
            <a href="#/" onClick={(e) => go(e, 'home')}>Home</a>
            <a href="#catalog" onClick={(e) => go(e, 'shop')}>Shop</a>
            <a href="#catalog" onClick={(e) => go(e, 'shop')}>All Products</a>
            <a href="#repair-services" onClick={(e) => go(e, 'repair')}>Repair Services</a>
            <a href="#about" onClick={(e) => go(e, 'about')}>About Us</a>
          </div>
          <div className="site-footer__col">
            <h4>Support</h4>
            <a href="#contact" onClick={(e) => go(e, 'contact')}>Contact</a>
            <a href="#book-repair" onClick={(e) => go(e, 'book')}>Book a Repair</a>
            <a href={PHONE_HREF}>{PHONE}</a>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <span className="site-footer__addr">Location — visit us in store</span>
          </div>
        </nav>
      </div>

      <div className="site-footer__bar">
        <span>© {year} ALKEN TECH SERVICES. All rights reserved.</span>
        <span>
          <a href="#about" onClick={(e) => go(e, 'about')}>Privacy Policy</a>
          {' · '}
          <a href="#about" onClick={(e) => go(e, 'about')}>Terms &amp; Conditions</a>
        </span>
      </div>
    </footer>
  );
}
