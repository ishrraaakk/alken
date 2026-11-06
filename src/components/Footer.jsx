export default function Footer({ onNavigate, view }) {
  const year = new Date().getFullYear();
  const nav = (e, id) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (view === id) { e.preventDefault(); onNavigate(id); }
  };
  return (
    <footer className="site-footer" role="contentinfo">
      <div className="site-footer__inner">
        <div className="site-footer__col site-footer__brand">
          <span className="brand__mark">ALKEN</span>
          <span className="brand__name">TECH SERVICES</span>
          <p>Your stop. Your rules. Technology, products and technical services built around you.</p>
          <div className="site-footer__social">
            <a href="https://wa.me/15550123456?text=Hi%20ALKEN%20TECH%20SERVICES" target="_blank" rel="noopener" aria-label="WhatsApp">WhatsApp</a>
            <a href="mailto:hello@almentech.example" aria-label="Email">Email</a>
            <a href="#contact" onClick={(e) => nav(e, 'contact')} aria-label="Contact">Contact</a>
          </div>
        </div>
        <nav className="site-footer__nav" aria-label="Footer">
          <div className="site-footer__col">
            <h4>Explore</h4>
            <a href="#/" onClick={(e) => nav(e, 'home')}>Home</a>
            <a href="#catalog" onClick={(e) => nav(e, 'shop')}>Shop</a>
            <a href="#catalog" onClick={(e) => nav(e, 'shop')}>All Products</a>
            <a href="#repair-services" onClick={(e) => nav(e, 'repair')}>Repair Services</a>
            <a href="#about" onClick={(e) => nav(e, 'about')}>About Us</a>
          </div>
          <div className="site-footer__col">
            <h4>Support</h4>
            <a href="#contact" onClick={(e) => nav(e, 'contact')}>Contact</a>
            <a href="https://wa.me/15550123456?text=Hi%20ALKEN%20TECH%20SERVICES" target="_blank" rel="noopener">WhatsApp</a>
            <a href="#book-repair" onClick={(e) => nav(e, 'book')}>Book a Repair</a>
            <a href="mailto:hello@almentech.example">hello@almentech.example</a>
            <span className="site-footer__addr">Location — visit us in store</span>
          </div>
        </nav>
      </div>
      <div className="site-footer__bar">
        <span>© {year} ALKEN TECH SERVICES. All rights reserved.</span>
        <span>
          <a href="#about" onClick={(e) => nav(e, 'about')}>Privacy Policy</a> · <a href="#about" onClick={(e) => nav(e, 'about')}>Terms &amp; Conditions</a>
        </span>
      </div>
    </footer>
  );
}
