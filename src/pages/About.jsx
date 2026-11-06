import { useState } from 'react';
import Reveal from '../components/Reveal';

/* UNSPLASH SOURCE IMAGERY — tasteful technology imagery, not presented as
   Alken's physical workspace (per brief §07). Swap to real workshop photos
   when available. */
const IMG = {
  hero: 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=1400&q=80&auto=format&fit=crop',
  story: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=1400&q=80&auto=format&fit=crop',
  products: 'https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=1200&q=80&auto=format&fit=crop',
  repair: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80&auto=format&fit=crop',
  support: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=1200&q=80&auto=format&fit=crop',
  gallery: [
    'https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=1200&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=1200&q=80&auto=format&fit=crop',
  ],
};


export default function About({ onNavigate }) {
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const testimonials = [];
  const showCarousel = testimonials.length > 0;
  const currentTestimonial = showCarousel ? testimonials[testimonialIdx % testimonials.length] : null;

  const scrollToStory = () => {
    const el = document.getElementById('our-story');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="about-page" aria-labelledby="about-heading">
      {/* ---------- SECTION 01 — HERO ---------- */}
      <section className="about-hero">
        <div className="about-hero__copy">
          <Reveal as="p" className="eyebrow">ABOUT ALKEN TECH SERVICES</Reveal>
          <Reveal as="h1" delay={60} className="about-hero__title" id="about-heading">
            Technology deserves better. So do the people who use it.
          </Reveal>
          <Reveal as="p" delay={120} className="about-hero__sub">
            Alken Tech Services brings together carefully selected technology, dependable hardware and professional repair services. We believe buying, maintaining and upgrading your technology should feel straightforward, transparent and reliable.
          </Reveal>
          <Reveal delay={180}>
            <div className="about-hero__cta">
              <button type="button" className="btn btn--primary btn--large" onClick={() => onNavigate('repair')}>
                EXPLORE OUR SERVICES
              </button>
              <button type="button" className="btn btn--ghost btn--large" onClick={scrollToStory}>
                GET TO KNOW US
              </button>
            </div>
          </Reveal>
        </div>
        <Reveal delay={140} className="about-hero__media">
          <figure className="about-hero__figure">
            <img src={IMG.hero} alt="Computer hardware and motherboard components" loading="eager" />
            <figcaption className="about-hero__label">BUILT AROUND TECHNOLOGY.</figcaption>
          </figure>
        </Reveal>
      </section>

      {/* ---------- SECTION 02 — INTRODUCING ALKEN TECH SERVICES ---------- */}
      <Reveal as="section" className="about-intro">
        <div className="about-intro__copy">
          <p className="eyebrow">WHO WE ARE</p>
          <h2 className="about-section__title">Technology, without the unnecessary complexity.</h2>
        </div>
        <div className="about-intro__body">
          <p>
            We're more than a place to purchase computer hardware. Alken Tech Services is built around helping people get more out of their technology.
          </p>
          <p>
            From selecting the right components to troubleshooting technical problems, our focus is on providing practical solutions, dependable products and support you can count on.
          </p>
        </div>
      </Reveal>

      {/* ---------- SECTION 03 — OUR STORY ---------- */}
      <section className="about-story" id="our-story">
        <Reveal className="about-story__media">
          <figure className="about-story__figure">
            <img src={IMG.story} alt="Computer motherboard and electronic components" loading="lazy" />
          </figure>
        </Reveal>
        <Reveal delay={80} className="about-story__copy">
          <p className="eyebrow">OUR STORY</p>
          <h2 className="about-section__title">It started with a simple idea.</h2>
          <p>Technology is a part of almost everything we do. But finding the right products, getting reliable technical support and knowing who to trust isn't always easy.</p>
          <p>Alken Tech Services was built to make that experience better.</p>
          <p>We bring products and technical services together under one roof, focusing on practical expertise, honest communication and solutions that make sense for our customers.</p>
          <p>Our approach is simple: understand the problem, recommend what's right and stand behind the work.</p>
        </Reveal>
      </section>

      {/* ---------- SECTION 04 — WHAT WE DO ---------- */}
      <Reveal as="section" className="about-services">
        <div className="about-section__head">
          <p className="eyebrow">WHAT WE DO</p>
          <h2 className="about-section__title">Everything you need to get more from technology.</h2>
          <p className="about-section__sub">
            From finding the right hardware to getting the technical help you need, we bring products and services together to make technology easier to navigate.
          </p>
        </div>
        <div className="about-services__grid">
          <article className="about-service">
            <figure className="about-service__img">
              <img src={IMG.products} alt="Computer components and hardware" loading="lazy" />
            </figure>
            <p className="about-service__num">01</p>
            <h3>TECHNOLOGY &amp; HARDWARE</h3>
            <p>Explore carefully selected computer components, accessories and technology products. Whether you're building a setup, upgrading your system or looking for everyday essentials, we're here to help you make informed choices.</p>
            <button type="button" className="about-service__link" onClick={() => onNavigate('shop')}>
              EXPLORE PRODUCTS <span aria-hidden="true">&rarr;</span>
            </button>
          </article>
          <article className="about-service">
            <figure className="about-service__img">
              <img src={IMG.repair} alt="Circuit board and electronic components" loading="lazy" />
            </figure>
            <p className="about-service__num">02</p>
            <h3>PROFESSIONAL REPAIRS</h3>
            <p>Technical problems shouldn't mean unnecessary frustration. Our repair services focus on identifying issues, explaining possible solutions and helping get your devices working as they should.</p>
            <button type="button" className="about-service__link" onClick={() => onNavigate('repair')}>
              EXPLORE REPAIR SERVICES <span aria-hidden="true">&rarr;</span>
            </button>
          </article>
          <article className="about-service">
            <figure className="about-service__img">
              <img src={IMG.support} alt="Technology workspace and setup" loading="lazy" />
            </figure>
            <p className="about-service__num">03</p>
            <h3>TECHNICAL ASSISTANCE</h3>
            <p>Need help choosing components, understanding a technical issue or maintaining your setup? Get practical guidance and assistance from people who understand technology.</p>
            <button type="button" className="about-service__link" onClick={() => onNavigate('contact')}>
              GET IN TOUCH <span aria-hidden="true">&rarr;</span>
            </button>
          </article>
        </div>
      </Reveal>

      {/* ---------- SECTION 05 — HOW WE WORK ---------- */}
      <Reveal as="section" className="about-process">
        <div className="about-section__head">
          <p className="eyebrow">OUR PROCESS</p>
          <h2 className="about-section__title">Straightforward service. Every step of the way.</h2>
          <p className="about-section__sub">
            Whether you're purchasing a product or bringing in a device for repair, we believe the experience should be clear, straightforward and transparent.
          </p>
        </div>
        <ol className="about-process__steps">
          <li>
            <span className="about-process__num">01</span>
            <h3>UNDERSTAND</h3>
            <p>We listen to your needs, understand your requirements and learn more about the issue you're experiencing.</p>
          </li>
          <li>
            <span className="about-process__num">02</span>
            <h3>DIAGNOSE</h3>
            <p>For repair requests, we assess the issue and explain the possible solutions before proceeding with the agreed work.</p>
          </li>
          <li>
            <span className="about-process__num">03</span>
            <h3>RESOLVE</h3>
            <p>We carry out the agreed work with attention to detail, keeping you informed about the progress.</p>
          </li>
          <li>
            <span className="about-process__num">04</span>
            <h3>DELIVER</h3>
            <p>We explain the outcome, answer your questions and provide any relevant after-service support.</p>
          </li>
        </ol>
      </Reveal>

      {/* ---------- SECTION 06 — WHAT WE STAND FOR ---------- */}
      <Reveal as="section" className="about-values">
        <div className="about-section__head">
          <p className="eyebrow">OUR VALUES</p>
          <h2 className="about-section__title">What matters to us matters to you.</h2>
          <p className="about-section__sub">
            The way we work is just as important as the products we offer and the services we provide.
          </p>
        </div>
        <div className="about-values__grid">
          <article className="about-value">
            <span className="about-value__num">01</span>
            <h3>QUALITY OVER SHORTCUTS</h3>
            <p>We focus on products and repair solutions that meet the needs of the customer. Our goal is to recommend what's appropriate, not what simply costs more.</p>
          </article>
          <article className="about-value">
            <span className="about-value__num">02</span>
            <h3>TRANSPARENCY AT EVERY STEP</h3>
            <p>Clear communication makes a difference. We believe in understandable recommendations, honest conversations and pricing explained before work begins.</p>
          </article>
          <article className="about-value">
            <span className="about-value__num">03</span>
            <h3>EXPERTISE THAT MATTERS</h3>
            <p>Technology requires more than guesswork. Practical technical knowledge helps us make informed recommendations and approach problems carefully.</p>
          </article>
          <article className="about-value">
            <span className="about-value__num">04</span>
            <h3>SUPPORT BEYOND THE PURCHASE</h3>
            <p>Our relationship with customers shouldn't end when a product is sold or a repair is completed. We're here to help when questions or technical needs arise.</p>
          </article>
        </div>
      </Reveal>

      {/* ---------- SECTION 07 — BEHIND THE WORK ---------- */}
      <section className="about-gallery">
        <Reveal className="about-section__head">
          <p className="eyebrow">BEHIND THE WORK</p>
          <h2 className="about-section__title">Real people. Real technical work.</h2>
          <p className="about-section__sub">
            Behind every product recommendation and repair is a team focused on getting the details right. Take a look inside our workspace and see the people and processes behind Alken Tech Services.
          </p>
          <button type="button" className="about-gallery__cta" onClick={() => onNavigate('contact')}>
            GET IN TOUCH <span aria-hidden="true">&rarr;</span>
          </button>
        </Reveal>
        <div className="about-gallery__grid">
          <Reveal className="about-gallery__item about-gallery__item--large"><img src={IMG.gallery[0]} alt="Computer hardware components" loading="lazy" /></Reveal>
          <Reveal delay={60} className="about-gallery__item"><img src={IMG.gallery[1]} alt="Circuit board detail" loading="lazy" /></Reveal>
          <Reveal delay={120} className="about-gallery__item"><img src={IMG.gallery[2]} alt="Motherboard components" loading="lazy" /></Reveal>
          <Reveal delay={180} className="about-gallery__item about-gallery__item--wide"><img src={IMG.gallery[3]} alt="Technology workspace" loading="lazy" /></Reveal>
          <Reveal delay={240} className="about-gallery__item"><img src={IMG.gallery[4]} alt="Technology setup" loading="lazy" /></Reveal>
        </div>
      </section>

      {/* ---------- SECTION 08 — CUSTOMER TRUST & CREDIBILITY ---------- */}
      <Reveal as="section" className="about-trust">
        <div className="about-section__head">
          <p className="eyebrow">BUILT ON TRUST</p>
          <h2 className="about-section__title">Good service is remembered.</h2>
          <p className="about-section__sub">
            We believe trust comes from doing things properly, communicating clearly and treating every customer with care.
          </p>
        </div>
        {showCarousel ? (
          <blockquote className="about-testimonial">
            <p>"{currentTestimonial.text}"</p>
            <cite>{currentTestimonial.author}</cite>
            <div className="about-testimonial__controls">
              <button type="button" aria-label="Previous testimonial" onClick={() => setTestimonialIdx((i) => (i - 1 + testimonials.length) % testimonials.length)}>&larr;</button>
              <button type="button" aria-label="Next testimonial" onClick={() => setTestimonialIdx((i) => (i + 1) % testimonials.length)}>&rarr;</button>
            </div>
          </blockquote>
        ) : (
          <div className="about-trust__note">
            <p>Trust is earned through careful work, clear communication, and honest advice. We stand behind the products we sell and the repairs we complete.</p>
          </div>
        )}
      </Reveal>

      {/* ---------- SECTION 09 — FINAL CTA ---------- */}
      <Reveal as="section" className="about-cta">
        <p className="eyebrow">LET'S GET STARTED</p>
        <h2 className="about-cta__title">Let's get your technology working better.</h2>
        <p className="about-cta__sub">
          Whether you're looking for your next upgrade or need help with an existing device, we're here to help. Tell us what you need and let's find the right solution.
        </p>
        <div className="about-hero__cta">
          <button type="button" className="btn btn--primary btn--large" onClick={() => onNavigate('contact')}>
            CONTACT OUR TEAM
          </button>
          <button type="button" className="btn btn--ghost btn--large" onClick={() => onNavigate('book')}>
            BOOK A REPAIR
          </button>
        </div>
      </Reveal>
    </main>
  );
}
