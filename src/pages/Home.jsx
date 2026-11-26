import Reveal from '../components/Reveal';
import GradientASCII from '../components/GradientASCII';
import AnimatedIcon from '../components/AnimatedIcon';
import ProductRail from '../components/ProductRail';
import { ProductDB } from '../lib/database';

const PANEL_INNER =
  'w-full max-w-none box-border py-[clamp(2.5rem,6vw,4.5rem)] px-gutter bg-[rgba(18,15,23,0.78)] backdrop-blur-[28px] backdrop-saturate-[1.45] border-t border-accent/10 border-b border-black/35 [@supports_not((backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px)))]:bg-[rgba(18,15,23,0.92)]';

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

const btnBase =
  'inline-flex items-center justify-center gap-2.5 whitespace-nowrap font-semibold tracking-widest uppercase transition-[background,color,transform,border-color,box-shadow] duration-150 active:translate-y-px active:scale-[0.98]';

export default function Home({ onNavigate, onOpenProduct }) {
  const all = ProductDB.list('All');
  const featured = pickFeatured(all);
  const upcoming = pickUpcoming(all, featured.map((p) => p.id));

  return (
    <main id="main" className="block">
      <section
        className="relative flex min-h-[clamp(600px,88vh,900px)] flex-col overflow-hidden bg-porcelain"
        aria-labelledby="hero-heading"
      >
        <div
          className="pointer-events-auto absolute inset-0 z-0 [&>*]:!h-full [&>*]:!w-full"
          aria-hidden="true"
        >
          <GradientASCII
            colors={['#1BBBC5', '#e4fafa', '#a5d8ff', '#8b5cf6', '#1e3fd8']}
            shape="horizon"
            characters=" =+xX0S8#@"
            cellSize={16}
            density={0.82}
            mouseInteraction={true}
            clickEffect="wave"
          />
        </div>

        <div
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(circle_at_50%_40%,rgba(18,15,23,0.2)_0%,rgba(18,15,23,0.75)_65%,rgba(18,15,23,0.95)_100%)]"
          aria-hidden="true"
        />

        <div className="relative z-[2] mx-auto w-full max-w-none px-[clamp(1.5rem,4vw,3.5rem)] pt-[clamp(10rem,20vw,15rem)] pb-[clamp(8rem,14vw,11rem)] pointer-events-none max-md:pt-[clamp(5.5rem,18vw,7rem)] [&_button]:pointer-events-auto [&_a]:pointer-events-auto">
          <p className="mb-5 text-xs font-semibold tracking-[0.2em] text-accent uppercase opacity-95">
            ALKEN TECH SERVICES — Global Store
          </p>
          <h1
            className="mb-7 max-w-[16ch] text-[clamp(2.75rem,6vw,5.25rem)] leading-[1.05] font-bold tracking-[-0.02em] text-white antialiased [text-shadow:0_4px_40px_rgba(0,0,0,0.5)] animate-[heroHeadline_700ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none max-md:text-[clamp(2.2rem,10vw,3.5rem)]"
            id="hero-heading"
          >
            Your Setup.
            <br />
            Your Rules.
          </h1>
          <p className="mb-11 max-w-[52ch] text-lg leading-relaxed text-white/[0.78] antialiased animate-[heroFadeUp_600ms_cubic-bezier(0.22,1,0.36,1)_120ms_both] motion-reduce:animate-none max-md:text-base">
            Every object in our collection is held to a free premium standard —
            uncompromising materials, considered proportions, and a lifetime of
            quiet utility. No excess. No noise. Just the essential, elevated.
          </p>
          <div className="mb-12 flex flex-wrap items-center gap-4 animate-[heroFadeUp_600ms_cubic-bezier(0.22,1,0.36,1)_240ms_both] motion-reduce:animate-none max-[480px]:flex-col max-[480px]:[&>button]:min-h-12 max-[480px]:[&>button]:w-full max-[480px]:[&>button]:justify-center max-sm:[&>button]:min-h-12 max-sm:[&>button]:flex-1 max-sm:[&>button]:justify-center">
            <button
              type="button"
              className={`${btnBase} group rounded-sm border border-accent! bg-accent! px-9 py-4 text-[0.9rem] font-bold! text-black! hover:-translate-y-0.5 hover:border-[#22d4e0]! hover:bg-[#22d4e0]! hover:text-black! hover:shadow-[0_8px_30px_rgba(27,187,197,0.4)]`}
              onClick={() => onNavigate('shop')}
            >
              Shop Collection
              <AnimatedIcon
                name="arrow"
                size={16}
                className="transition-transform duration-150 group-hover:translate-x-0.5"
              />
            </button>
            <button
              type="button"
              className={`${btnBase} rounded-sm border border-white/30 bg-transparent px-9 py-4 text-[0.9rem] text-white antialiased hover:border-white/50 hover:bg-white/12 hover:backdrop-blur-[10px]`}
              onClick={() => onNavigate('repair')}
            >
              Repair Services
            </button>
          </div>
          <ul
            className="m-0 flex list-none flex-wrap items-center gap-x-10 gap-y-2 p-0 text-[0.8125rem] tracking-wider text-white/65 uppercase antialiased animate-[heroFadeUp_600ms_cubic-bezier(0.22,1,0.36,1)_360ms_both] motion-reduce:animate-none max-md:flex-col max-md:items-start max-md:gap-y-2.5 [&>li]:m-0 [&>li]:flex [&>li]:items-center [&>li]:gap-2 [&>li]:border-0 [&>li]:p-0 [&>li+li]:before:mr-6 [&>li+li]:before:block [&>li+li]:before:h-3 [&>li+li]:before:w-px [&>li+li]:before:bg-white/20 [&>li+li]:before:content-[''] max-md:[&>li+li]:before:hidden [&_svg]:shrink-0 [&_svg]:text-accent [&_strong]:font-semibold [&_strong]:text-white/95"
            aria-label="Our premium standards"
          >
            <li>
              <AnimatedIcon name="check" size={13} />
              <span>
                <strong>Free Premium</strong> shipping worldwide
              </span>
            </li>
            <li>
              <AnimatedIcon name="check" size={13} />
              <span>
                <strong>Regeneratively</strong> sourced materials
              </span>
            </li>
            <li>
              <AnimatedIcon name="check" size={13} />
              <span>
                <strong>Lifetime</strong> repair coverage
              </span>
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

      <Reveal as="section" className="w-full bg-transparent p-0" id="home-repair" aria-labelledby="home-repair-heading">
        <div
          className={`${PANEL_INNER} grid grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-start gap-[clamp(2rem,5vw,4rem)] max-[860px]:grid-cols-1 max-[860px]:gap-10`}
        >
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-charcoal-mute uppercase">
              Repair Services
            </p>
            <h2
              id="home-repair-heading"
              className="mb-4 text-[clamp(1.75rem,3.5vw,2.5rem)] leading-tight font-bold tracking-[-0.02em] text-charcoal"
            >
              Broken gear.
              <br />
              Fixed properly.
            </h2>
            <p className="mb-7 max-w-[46ch] text-[1.05rem] leading-relaxed text-charcoal-soft">
              From keyboards and laptops to full desktop builds — get a clear estimate,
              book a slot, and let our bench bring your setup back online.
            </p>
            <div className="mb-9 flex flex-wrap gap-3 max-[520px]:flex-col max-[520px]:[&>button]:w-full max-[520px]:[&>button]:justify-center">
              <button
                type="button"
                className={`${btnBase} group rounded-sm border border-accent bg-accent px-9 py-4 text-[0.9rem] text-porcelain hover:-translate-y-0.5 hover:border-accent-hover hover:bg-accent-hover hover:text-white hover:shadow-[0_8px_32px_rgba(27,187,197,0.28)]`}
                onClick={() => onNavigate('repair')}
              >
                Explore Repairs
                <AnimatedIcon
                  name="arrow"
                  size={16}
                  className="transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </button>
              <button
                type="button"
                className={`${btnBase} rounded-sm border border-divider-strong bg-transparent px-9 py-4 text-[0.9rem] text-charcoal hover:-translate-y-0.5 hover:border-accent hover:bg-surface hover:text-accent`}
                onClick={() => onNavigate('book')}
              >
                Book a Repair
              </button>
            </div>
            <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0" aria-label="Devices we repair">
              {REPAIR_DEVICES.map((device) => (
                <li key={device.label}>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-sm border border-divider-strong bg-surface px-3.5 py-2.5 text-[0.78rem] font-semibold tracking-wide text-charcoal-soft transition-[border-color,color,background] duration-150 hover:border-accent hover:text-accent"
                    onClick={() => onNavigate('repair')}
                  >
                    <AnimatedIcon name={device.icon} size={16} />
                    {device.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {REPAIR_POINTS.map((point) => (
              <li
                key={point.title}
                className="grid grid-cols-[44px_1fr] items-start gap-3.5 border-t border-divider py-4 last:border-b last:border-divider"
              >
                <span
                  className="flex size-11 items-center justify-center rounded-full border border-accent/35 bg-accent/10 text-accent"
                  aria-hidden="true"
                >
                  <AnimatedIcon name={point.icon} size={20} />
                </span>
                <div>
                  <strong className="mb-1 block text-[0.95rem] font-bold text-charcoal">
                    {point.title}
                  </strong>
                  <span className="text-[0.88rem] leading-snug text-charcoal-soft">
                    {point.text}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      <Reveal as="section" className="w-full bg-transparent p-0" id="home-contact" aria-labelledby="contact-heading">
        <div className={PANEL_INNER}>
          <p className="mb-6 text-xs font-semibold tracking-[0.18em] text-charcoal-mute uppercase">
            Contact Us
          </p>
          <h2
            id="contact-heading"
            className="mb-2.5 text-[clamp(2rem,4vw,3rem)] font-bold tracking-[-0.02em] text-charcoal"
          >
            Talk to a human.
          </h2>
          <p className="mb-10 max-w-[52ch] text-charcoal-soft">
            Questions about a build, a repair, or an order? Reach us on any channel below — we
            reply within one business day.
          </p>
          <div
            className="grid grid-cols-4 gap-px border border-divider bg-divider max-[960px]:grid-cols-2 max-[520px]:grid-cols-1"
            aria-label="Contact channels"
          >
            {[
              {
                label: 'WhatsApp',
                icon: 'chat',
                value: 'Fastest response — chat now',
                href: 'https://wa.me/15550123456?text=Hi%20ALKEN%20TECH%20SERVICES',
              },
              {
                label: 'Email',
                icon: 'mail',
                value: 'hello@almentech.example',
                href: 'mailto:hello@almentech.example',
              },
              {
                label: 'Phone',
                icon: 'phone',
                value: '+1 (555) 012-3456',
                href: 'tel:+15550123456',
              },
            ].map((c) => (
              <a
                key={c.label}
                className="flex flex-col items-start gap-3 bg-[rgba(36,31,43,0.72)] p-7 text-inherit no-underline transition-colors duration-150 hover:bg-[rgba(45,39,54,0.88)]"
                href={c.href}
                aria-label={`${c.label}: ${c.value}`}
                target={c.href.startsWith('http') ? '_blank' : undefined}
                rel={c.href.startsWith('http') ? 'noopener' : undefined}
              >
                <span className="inline-flex size-10 shrink-0 items-center justify-center text-accent" aria-hidden="true">
                  <AnimatedIcon name={c.icon} size={28} color="#1BBBC5" />
                </span>
                <strong className="text-[0.95rem] font-bold tracking-wide text-charcoal uppercase">
                  {c.label}
                </strong>
                <span className="text-sm leading-snug text-charcoal-soft [overflow-wrap:anywhere]">{c.value}</span>
              </a>
            ))}
            <div
              className="flex flex-col items-start gap-3 bg-[rgba(36,31,43,0.72)] p-7"
              aria-label="Offline Store: 12 Porcelain Lane, New York, NY 10001"
            >
              <span className="inline-flex size-10 shrink-0 items-center justify-center text-accent" aria-hidden="true">
                <AnimatedIcon name="office" size={28} color="#1BBBC5" />
              </span>
              <strong className="text-[0.95rem] font-bold tracking-wide text-charcoal uppercase">
                Offline Store
              </strong>
              <span className="text-sm leading-snug text-charcoal-soft [overflow-wrap:anywhere]">
                12 Porcelain Lane, New York, NY 10001
              </span>
            </div>
          </div>
        </div>
      </Reveal>
    </main>
  );
}