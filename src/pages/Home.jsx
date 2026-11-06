import Reveal from '../components/Reveal';
import GradientASCII from '../components/GradientASCII';

export default function Home({ onNavigate }) {
  return (
    <main id="main" className="site-main">
      {/* Top Hero with GradientASCII Background */}
      <section className="hero hero--ascii" aria-labelledby="hero-heading">
        {/* Full-bleed ambient mesh — no pointer events so clicks reach canvas */}
        <div className="hero__canvas" aria-hidden="true">
          <GradientASCII
            colors={["#1BBBC5", "#e4fafa", "#a5d8ff", "#8b5cf6", "#1e3fd8"]}
            shape="horizon"
            characters=" =+xX0S8#@"
            cellSize={16}
            density={0.82}
            mouseInteraction={true}
            clickEffect="wave"
          />
        </div>

        {/* Radial vignette overlay — no box, just a CSS gradient on the section */}
        <div className="hero__vignette" aria-hidden="true" />

        {/* Hero content — floats over the full-bleed mesh */}
        <div className="hero__inner">
          <p className="eyebrow hero__eyebrow">ALKEN TECH SERVICES — Global Store</p>
          <h1 className="hero__headline" id="hero-heading">
            Your Setup.<br />Your Rules.
          </h1>
          <p className="hero__support">
            Every object in our collection is held to a free premium standard —
            uncompromising materials, considered proportions, and a lifetime of
            quiet utility. No excess. No noise. Just the essential, elevated.
          </p>
          <div className="hero__cta">
            <button className="btn btn--primary btn--large hero__btn-primary" onClick={() => onNavigate('shop')}>
              Shop Collection
              <svg className="btn__arrow" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
            </button>
            <button className="btn btn--ghost-hero btn--large" onClick={() => onNavigate('repair')}>
              Repair Services
            </button>
          </div>
          <ul className="hero__standards" aria-label="Our premium standards">
            <li>
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M2 9l4 4 8-8"/></svg>
              <span><strong>Free Premium</strong> shipping worldwide</span>
            </li>
            <li>
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M2 9l4 4 8-8"/></svg>
              <span><strong>Regeneratively</strong> sourced materials</span>
            </li>
            <li>
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M2 9l4 4 8-8"/></svg>
              <span><strong>Lifetime</strong> repair coverage</span>
            </li>
          </ul>
        </div>
      </section>

      {/* About / Editorial */}
      <Reveal as="section" className="editorial about" id="home-about" aria-labelledby="about-heading">
        <div className="about__inner">
          <p className="eyebrow">About ALKEN TECH SERVICES</p>
          <h2 id="about-heading" className="editorial__headline">Minimal living,<br />built by hand.</h2>
          <p className="editorial__body">
            ALKEN TECH SERVICES began with a single principle: the most premium shopping experience is one of restraint. Every object in our collection is chosen for its material honesty, quiet proportion, and lifetime of utility — no excess, no noise, just the essential elevated.
          </p>
          <ul className="about__values">
            <li><strong>Regeneratively</strong> sourced materials, verified and traceable to origin.</li>
            <li><strong>Free premium</strong> shipping worldwide, in plastic-free packaging.</li>
            <li><strong>Lifetime</strong> repair coverage — we mend what we sell, forever.</li>
            <li><strong>Globally curated,</strong> locally considered. Designed in-house, made by small workshops.</li>
          </ul>
        </div>
      </Reveal>

      {/* Contact */}
      <Reveal as="section" className="contact" id="home-contact" aria-labelledby="contact-heading">
        <div className="contact__inner">
          <p className="eyebrow">Contact Us</p>
          <h2 id="contact-heading" className="contact__title">Talk to a human.</h2>
          <p className="contact__sub">Questions about a build, a repair, or an order? Reach us on any channel below — we reply within one business day.</p>
          <div className="contact__grid">
            <a className="contact__card" href="https://wa.me/15550123456?text=Hi%20ALKEN%20TECH%20SERVICES" target="_blank" rel="noopener">
              <strong>WhatsApp</strong><span>Fastest response — chat now</span>
            </a>
            <a className="contact__card" href="mailto:hello@almentech.example">
              <strong>Email</strong><span>hello@almentech.example</span>
            </a>
            <a className="contact__card" href="tel:+15550123456">
              <strong>Phone</strong><span>+1 (555) 012-3456</span>
            </a>
            <div className="contact__card">
              <strong>Studio</strong><span>12 Porcelain Lane, New York, NY 10001</span>
            </div>
          </div>
        </div>
      </Reveal>
    </main>
  );
}
