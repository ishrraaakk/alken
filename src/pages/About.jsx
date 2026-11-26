import { useState } from 'react';
import Reveal from '../components/Reveal';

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

const PAGE = 'mx-auto max-w-[1280px] bg-porcelain px-gutter pb-[clamp(3rem,8vw,6rem)] text-charcoal';
const EYEBROW = 'mb-[1.1rem] text-[0.72rem] font-bold tracking-[0.14em] uppercase text-accent';
const SEC_HEAD = 'mb-[2.75rem] max-w-[760px]';
const SEC_TITLE = 'mb-[1.1rem] font-sans text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.15] tracking-[var(--tracking-display)] text-charcoal';
const SEC_SUB = 'max-w-[62ch] text-base leading-[1.7] text-charcoal-soft';
const SEC_PAD = 'border-b border-divider py-[clamp(3rem,7vw,5rem)]';
const IMG_COVER = 'block size-full object-cover transition-transform duration-500 ease-out motion-reduce:transition-none';

const serviceLink =
  'inline-flex cursor-pointer items-center gap-[0.45rem] border-0 bg-transparent p-0 font-sans text-[0.78rem] font-bold tracking-[0.12em] text-accent transition-[gap,color] duration-200 hover:gap-3 hover:text-accent-hover';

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
    <main className={PAGE} aria-labelledby="about-heading">
      <section className="grid items-center gap-[clamp(2.5rem,5vw,4.5rem)] border-b border-divider py-[clamp(3rem,7vw,5.5rem)] max-lg:grid-cols-1 lg:grid-cols-2">
        <div>
          <Reveal as="p" className={EYEBROW}>ABOUT ALKEN TECH SERVICES</Reveal>
          <Reveal as="h1" delay={60} className="mb-[1.4rem] max-w-[22ch] font-sans text-[clamp(2.5rem,4.5vw,4rem)] font-bold leading-[1.08] tracking-[var(--tracking-display)] text-charcoal" id="about-heading">
            Technology deserves better. So do the people who use it.
          </Reveal>
          <Reveal as="p" delay={120} className="mb-8 max-w-[50ch] text-[1.05rem] leading-[1.7] text-charcoal-soft">
            Alken Tech Services brings together carefully selected technology, dependable hardware and professional repair services. We believe buying, maintaining and upgrading your technology should feel straightforward, transparent and reliable.
          </Reveal>
          <Reveal delay={180}>
            <div className="flex flex-wrap gap-3.5 max-[640px]:[&_.btn]:w-full max-[640px]:[&_.btn]:flex-1 max-[640px]:[&_.btn]:justify-center">
              <button type="button" className="btn btn--primary btn--large" onClick={() => onNavigate('repair')}>
                EXPLORE OUR SERVICES
              </button>
              <button type="button" className="btn btn--ghost btn--large" onClick={scrollToStory}>
                GET TO KNOW US
              </button>
            </div>
          </Reveal>
        </div>
        <Reveal delay={140}>
          <figure className="relative aspect-[4/3] overflow-hidden rounded-md border border-divider bg-porcelain-soft">
            <img src={IMG.hero} alt="Computer hardware and motherboard components" loading="eager" className={`${IMG_COVER} saturate-[0.85] brightness-[0.92]`} />
            <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(27,187,197,0.12)_0%,transparent_55%)]" aria-hidden="true" />
            <figcaption className="absolute bottom-[1.1rem] left-[1.1rem] z-[2] rounded-sm border border-accent/40 bg-[rgba(18,15,23,0.82)] px-3 py-[0.45rem] text-[0.7rem] font-bold tracking-[0.14em] text-accent backdrop-blur-[6px]">
              BUILT AROUND TECHNOLOGY.
            </figcaption>
          </figure>
        </Reveal>
      </section>

      <Reveal as="section" className={`grid gap-[clamp(2rem,5vw,4.5rem)] ${SEC_PAD} max-lg:grid-cols-1 lg:grid-cols-2`}>
        <div>
          <p className={EYEBROW}>WHO WE ARE</p>
          <h2 className={SEC_TITLE}>Technology, without the unnecessary complexity.</h2>
        </div>
        <div className="space-y-5 text-[1.05rem] leading-[1.75] text-charcoal-soft">
          <p>We&apos;re more than a place to purchase computer hardware. Alken Tech Services is built around helping people get more out of their technology.</p>
          <p>From selecting the right components to troubleshooting technical problems, our focus is on providing practical solutions, dependable products and support you can count on.</p>
        </div>
      </Reveal>

      <section className={`grid items-start gap-[clamp(2.5rem,5vw,5rem)] scroll-mt-[88px] ${SEC_PAD} max-lg:grid-cols-1 lg:grid-cols-2`} id="our-story">
        <Reveal>
          <figure className="relative aspect-[3/4] overflow-hidden rounded-md border border-divider bg-porcelain-soft max-lg:aspect-video">
            <img src={IMG.story} alt="Computer motherboard and electronic components" loading="lazy" className={IMG_COVER} />
          </figure>
        </Reveal>
        <Reveal delay={80} className="relative border-l-2 border-accent pl-6">
          <p className={EYEBROW}>OUR STORY</p>
          <h2 className={SEC_TITLE}>It started with a simple idea.</h2>
          <p className="mb-[1.1rem] max-w-[52ch] text-[0.98rem] leading-[1.75] text-charcoal-soft">Technology is a part of almost everything we do. But finding the right products, getting reliable technical support and knowing who to trust isn&apos;t always easy.</p>
          <p className="mb-[1.1rem] max-w-[52ch] text-[0.98rem] leading-[1.75] text-charcoal-soft">Alken Tech Services was built to make that experience better.</p>
          <p className="mb-[1.1rem] max-w-[52ch] text-[0.98rem] leading-[1.75] text-charcoal-soft">We bring products and technical services together under one roof, focusing on practical expertise, honest communication and solutions that make sense for our customers.</p>
          <p className="max-w-[52ch] text-[0.98rem] leading-[1.75] text-charcoal-soft">Our approach is simple: understand the problem, recommend what&apos;s right and stand behind the work.</p>
        </Reveal>
      </section>

      <Reveal as="section" className={SEC_PAD}>
        <div className={SEC_HEAD}>
          <p className={EYEBROW}>WHAT WE DO</p>
          <h2 className={SEC_TITLE}>Everything you need to get more from technology.</h2>
          <p className={SEC_SUB}>From finding the right hardware to getting the technical help you need, we bring products and services together to make technology easier to navigate.</p>
        </div>
        <div className="grid gap-[clamp(1.5rem,3vw,2.5rem)] max-md:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-md:[&_article:last-child]:col-auto md:[&_article:last-child]:col-span-2 lg:[&_article:last-child]:col-span-1">
          {[
            { img: IMG.products, alt: 'Computer components and hardware', num: '01', title: 'TECHNOLOGY & HARDWARE', body: 'Explore carefully selected computer components, accessories and technology products. Whether you\'re building a setup, upgrading your system or looking for everyday essentials, we\'re here to help you make informed choices.', nav: 'shop', cta: 'EXPLORE PRODUCTS' },
            { img: IMG.repair, alt: 'Circuit board and electronic components', num: '02', title: 'PROFESSIONAL REPAIRS', body: 'Technical problems shouldn\'t mean unnecessary frustration. Our repair services focus on identifying issues, explaining possible solutions and helping get your devices working as they should.', nav: 'repair', cta: 'EXPLORE REPAIR SERVICES' },
            { img: IMG.support, alt: 'Technology workspace and setup', num: '03', title: 'TECHNICAL ASSISTANCE', body: 'Need help choosing components, understanding a technical issue or maintaining your setup? Get practical guidance and assistance from people who understand technology.', nav: 'contact', cta: 'GET IN TOUCH' },
          ].map((svc) => (
            <article key={svc.num}>
              <figure className="mb-[1.4rem] aspect-[4/2.6] overflow-hidden rounded-md border border-divider bg-porcelain-soft group">
                <img src={svc.img} alt={svc.alt} loading="lazy" className={`${IMG_COVER} group-hover:scale-[1.04]`} />
              </figure>
              <p className="mb-[0.6rem] font-sans text-[0.8rem] font-bold tracking-[0.18em] text-accent">{svc.num}</p>
              <h3 className="mb-3 font-sans text-[1.15rem] font-bold tracking-[0.04em] text-charcoal">{svc.title}</h3>
              <p className="mb-[1.1rem] text-[0.92rem] leading-[1.7] text-charcoal-soft">{svc.body}</p>
              <button type="button" className={serviceLink} onClick={() => onNavigate(svc.nav)}>
                {svc.cta} <span aria-hidden="true">&rarr;</span>
              </button>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal as="section" className={SEC_PAD}>
        <div className={SEC_HEAD}>
          <p className={EYEBROW}>OUR PROCESS</p>
          <h2 className={SEC_TITLE}>Straightforward service. Every step of the way.</h2>
          <p className={SEC_SUB}>Whether you&apos;re purchasing a product or bringing in a device for repair, we believe the experience should be clear, straightforward and transparent.</p>
        </div>
        <ol className="relative grid gap-[clamp(1.25rem,2.5vw,2rem)] pt-5 max-md:gap-6 max-md:pl-12 max-md:pt-0 md:grid-cols-4 before:absolute before:left-0 before:right-0 before:top-0 before:h-0.5 before:bg-divider after:absolute after:left-0 after:top-0 after:h-0.5 after:w-full after:bg-gradient-to-r after:from-accent after:to-accent-hover max-md:before:bottom-0 max-md:before:left-3.5 max-md:before:right-auto max-md:before:h-auto max-md:before:w-0.5 max-md:after:bottom-0 max-md:after:left-3.5 max-md:after:h-full max-md:after:w-0.5 max-md:after:bg-gradient-to-b max-md:after:from-accent max-md:after:to-accent-hover">
          {[
            ['01', 'UNDERSTAND', 'We listen to your needs, understand your requirements and learn more about the issue you\'re experiencing.'],
            ['02', 'DIAGNOSE', 'For repair requests, we assess the issue and explain the possible solutions before proceeding with the agreed work.'],
            ['03', 'RESOLVE', 'We carry out the agreed work with attention to detail, keeping you informed about the progress.'],
            ['04', 'DELIVER', 'We explain the outcome, answer your questions and provide any relevant after-service support.'],
          ].map(([num, title, body]) => (
            <li key={num} className="relative max-md:pt-0 md:pt-1">
              <span className="mb-[0.9rem] block font-sans text-[2.2rem] font-bold leading-none text-accent max-md:text-[1.6rem]">{num}</span>
              <h3 className="mb-[0.6rem] font-sans text-[0.95rem] font-bold tracking-[0.1em]">{title}</h3>
              <p className="text-[0.88rem] leading-[1.65] text-charcoal-soft">{body}</p>
            </li>
          ))}
        </ol>
      </Reveal>

      <Reveal as="section" className={SEC_PAD}>
        <div className={SEC_HEAD}>
          <p className={EYEBROW}>OUR VALUES</p>
          <h2 className={SEC_TITLE}>What matters to us matters to you.</h2>
          <p className={SEC_SUB}>The way we work is just as important as the products we offer and the services we provide.</p>
        </div>
        <div className="grid grid-cols-2 gap-px border border-divider bg-divider max-md:grid-cols-1">
          {[
            ['01', 'QUALITY OVER SHORTCUTS', 'We focus on products and repair solutions that meet the needs of the customer. Our goal is to recommend what\'s appropriate, not what simply costs more.'],
            ['02', 'TRANSPARENCY AT EVERY STEP', 'Clear communication makes a difference. We believe in understandable recommendations, honest conversations and pricing explained before work begins.'],
            ['03', 'EXPERTISE THAT MATTERS', 'Technology requires more than guesswork. Practical technical knowledge helps us make informed recommendations and approach problems carefully.'],
            ['04', 'SUPPORT BEYOND THE PURCHASE', 'Our relationship with customers shouldn\'t end when a product is sold or a repair is completed. We\'re here to help when questions or technical needs arise.'],
          ].map(([num, title, body]) => (
            <article key={num} className="bg-porcelain p-[clamp(1.6rem,3vw,2.2rem)] transition-colors duration-200 hover:bg-surface">
              <span className="mb-2 block font-sans text-[0.78rem] font-bold tracking-[0.18em] text-accent">{num}</span>
              <h3 className="mb-[0.7rem] font-sans text-[1.05rem] font-bold tracking-[0.05em] text-charcoal">{title}</h3>
              <p className="max-w-[46ch] text-[0.92rem] leading-[1.7] text-charcoal-soft">{body}</p>
            </article>
          ))}
        </div>
      </Reveal>

      <section className={SEC_PAD}>
        <Reveal className={SEC_HEAD}>
          <p className={EYEBROW}>BEHIND THE WORK</p>
          <h2 className={SEC_TITLE}>Real people. Real technical work.</h2>
          <p className={SEC_SUB}>Behind every product recommendation and repair is a team focused on getting the details right. Take a look inside our workspace and see the people and processes behind Alken Tech Services.</p>
          <button type="button" className={`${serviceLink} mt-5`} onClick={() => onNavigate('contact')}>
            GET IN TOUCH <span aria-hidden="true">&rarr;</span>
          </button>
        </Reveal>
        <div className="grid grid-cols-[2fr_1fr_1fr] grid-rows-[260px_260px] gap-4 max-md:grid-cols-1 max-md:grid-rows-none">
          <Reveal className="overflow-hidden rounded-md border border-divider bg-porcelain-soft max-md:aspect-video md:row-span-2 group">
            <img src={IMG.gallery[0]} alt="Computer hardware components" loading="lazy" className={`${IMG_COVER} group-hover:scale-105`} />
          </Reveal>
          <Reveal delay={60} className="overflow-hidden rounded-md border border-divider bg-porcelain-soft max-md:aspect-video group"><img src={IMG.gallery[1]} alt="Circuit board detail" loading="lazy" className={`${IMG_COVER} group-hover:scale-105`} /></Reveal>
          <Reveal delay={120} className="overflow-hidden rounded-md border border-divider bg-porcelain-soft max-md:aspect-video group"><img src={IMG.gallery[2]} alt="Motherboard components" loading="lazy" className={`${IMG_COVER} group-hover:scale-105`} /></Reveal>
          <Reveal delay={180} className="overflow-hidden rounded-md border border-divider bg-porcelain-soft max-md:aspect-video md:col-span-2 group"><img src={IMG.gallery[3]} alt="Technology workspace" loading="lazy" className={`${IMG_COVER} group-hover:scale-105`} /></Reveal>
          <Reveal delay={240} className="overflow-hidden rounded-md border border-divider bg-porcelain-soft max-md:aspect-video group"><img src={IMG.gallery[4]} alt="Technology setup" loading="lazy" className={`${IMG_COVER} group-hover:scale-105`} /></Reveal>
        </div>
      </section>

      <Reveal as="section" className={SEC_PAD}>
        <div className={SEC_HEAD}>
          <p className={EYEBROW}>BUILT ON TRUST</p>
          <h2 className={SEC_TITLE}>Good service is remembered.</h2>
          <p className={SEC_SUB}>We believe trust comes from doing things properly, communicating clearly and treating every customer with care.</p>
        </div>
        {showCarousel ? (
          <blockquote>
            <p className="mb-4 max-w-[42ch] font-sans text-[clamp(1.35rem,2.4vw,1.75rem)] leading-[1.4] text-charcoal">&quot;{currentTestimonial.text}&quot;</p>
            <cite className="text-[0.85rem] font-semibold not-italic text-accent">{currentTestimonial.author}</cite>
            <div className="mt-6 flex gap-2">
              <button type="button" className="grid size-11 place-items-center rounded-full border border-divider-strong bg-surface text-charcoal transition-colors hover:border-accent hover:text-accent" aria-label="Previous testimonial" onClick={() => setTestimonialIdx((i) => (i - 1 + testimonials.length) % testimonials.length)}>&larr;</button>
              <button type="button" className="grid size-11 place-items-center rounded-full border border-divider-strong bg-surface text-charcoal transition-colors hover:border-accent hover:text-accent" aria-label="Next testimonial" onClick={() => setTestimonialIdx((i) => (i + 1) % testimonials.length)}>&rarr;</button>
            </div>
          </blockquote>
        ) : (
          <div className="max-w-[720px] border border-divider bg-surface p-[clamp(1.5rem,3vw,2rem)]">
            <p className="text-[0.98rem] leading-[1.75] text-charcoal-soft">Trust is earned through careful work, clear communication, and honest advice. We stand behind the products we sell and the repairs we complete.</p>
          </div>
        )}
      </Reveal>

      <Reveal
        as="section"
        className="mt-[clamp(3rem,7vw,5rem)] rounded-md border border-divider bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(27,187,197,0.12)_0%,transparent_70%),linear-gradient(180deg,var(--color-porcelain-soft)_0%,var(--color-porcelain)_100%)] px-[clamp(1.5rem,5vw,4rem)] py-[clamp(3rem,7vw,5rem)] text-center"
      >
        <p className={EYEBROW}>LET&apos;S GET STARTED</p>
        <h2 className="mb-4 font-sans text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.15] tracking-[var(--tracking-display)]">Let&apos;s get your technology working better.</h2>
        <p className="mx-auto mb-9 max-w-[56ch] text-base leading-[1.7] text-charcoal-soft">Whether you&apos;re looking for your next upgrade or need help with an existing device, we&apos;re here to help. Tell us what you need and let&apos;s find the right solution.</p>
        <div className="flex flex-wrap justify-center gap-3.5 max-[640px]:[&_.btn]:w-full max-[640px]:[&_.btn]:flex-1">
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