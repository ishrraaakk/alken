import Reveal from '../components/Reveal';
import GradientASCII from '../components/GradientASCII';
import AnimatedIcon from '../components/AnimatedIcon';
import ProductRail from '../components/ProductRail';
import { ProductDB } from '../lib/database';
import './Home.css';

const REPAIR_DEVICES = [
  { label: 'Laptop', icon: 'laptop' },
  { label: 'Desktop PC', icon: 'pc' },
  { label: 'Keyboard', icon: 'keyboard' },
  { label: 'Mouse', icon: 'mouse' },
  { label: 'Monitor', icon: 'monitor' },
  { label: 'Components', icon: 'cpu' },
];

const REPAIR_POINTS = [
  {
    icon: 'document',
    title: 'Transparent pricing',
    text: 'See an estimate before you commit — no hidden fees after drop-off.',
  },
  {
    icon: 'settings',
    title: 'Component-level work',
    text: 'Certified technicians for PCs, Macs, peripherals, and gaming gear.',
  },
  {
    icon: 'clock',
    title: 'Fast turnaround',
    text: 'Most repairs finish in 1–3 working days, with warranty on parts and labour.',
  },
];

function pickFeatured(all) {
  return all.filter((p) => p.stock > 0).slice(0, 10);
}

function pickUpcoming(all, featuredIds) {
  const featured = new Set(featuredIds);
  const oos = all.filter((p) => p.stock === 0);
  const rest = all.filter((p) => p.stock > 0 && !featured.has(p.id));
  return [...oos, ...rest].slice(0, 10);
}

export default function Home({ onNavigate, onOpenProduct }) {
  const all = ProductDB.list('All');
  const featured = pickFeatured(all);
  const upcoming = pickUpcoming(all, featured.map((p) => p.id));

  return (
    <main id="main" className="site-main">
      {/* Top Hero with GradientASCII Background */}
      <section className="hero hero--ascii" aria-labelledby="hero-heading">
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

        <div className="hero__vignette" aria-hidden="true" />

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
              <AnimatedIcon name="arrow" size={16} className="btn__arrow" />
            </button>
            <button className="btn btn--ghost-hero btn--large" onClick={() => onNavigate('repair')}>
              Repair Services
            </button>
          </div>
          <ul className="hero__standards" aria-label="Our premium standards">
            <li>
              <AnimatedIcon name="check" size={13} />
              <span><strong>Free Premium</strong> shipping worldwide</span>
            </li>
            <li>
              <AnimatedIcon name="check" size={13} />
              <span><strong>Regeneratively</strong> sourced materials</span>
            </li>
            <li>
              <AnimatedIcon name="check" size={13} />
              <span><strong>Lifetime</strong> repair coverage</span>
            </li>
          </ul>
        </div>
      </section>

      <Reveal as="div">
        <ProductRail
          eyebrow="Featured"
          title="Featured Products"
          products={featured}
          onOpenProduct={onOpenProduct}
          onSeeAll={() => onNavigate('shop')}
        />
      </Reveal>

      <Reveal as="div">
        <ProductRail
          eyebrow="Coming Soon"
          title="Upcoming Products"
          products={upcoming}
          upcoming
          onOpenProduct={onOpenProduct}
          onSeeAll={() => onNavigate('shop')}
        />
      </Reveal>

      <Reveal as="section" className="home-repair" id="home-repair" aria-labelledby="home-repair-heading">
        <div className="home-repair__inner">
          <div className="home-repair__copy">
            <p className="eyebrow home-repair__eyebrow">Repair Services</p>
            <h2 id="home-repair-heading" className="home-repair__title">
              Broken gear.<br />Fixed properly.
            </h2>
            <p className="home-repair__body">
              From keyboards and laptops to full desktop builds — get a clear estimate,
              book a slot, and let our bench bring your setup back online.
            </p>
            <div className="home-repair__cta">
              <button
                type="button"
                className="btn btn--primary btn--large"
                onClick={() => onNavigate('repair')}
              >
                Explore Repairs
                <AnimatedIcon name="arrow" size={16} className="btn__arrow" />
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--large"
                onClick={() => onNavigate('book')}
              >
                Book a Repair
              </button>
            </div>
            <ul className="home-repair__devices" aria-label="Devices we repair">
              {REPAIR_DEVICES.map((device) => (
                <li key={device.label}>
                  <button
                    type="button"
                    className="home-repair__device"
                    onClick={() => onNavigate('repair')}
                  >
                    <AnimatedIcon name={device.icon} size={16} />
                    {device.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <ul className="home-repair__points">
            {REPAIR_POINTS.map((point) => (
              <li key={point.title} className="home-repair__point">
                <span className="home-repair__point-icon" aria-hidden="true">
                  <AnimatedIcon name={point.icon} size={20} />
                </span>
                <div>
                  <strong>{point.title}</strong>
                  <span>{point.text}</span>
                </div>
              </li>
            ))}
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
