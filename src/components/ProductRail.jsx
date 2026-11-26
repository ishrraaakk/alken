import { useMemo, useState } from 'react';
import AnimatedIcon from './AnimatedIcon';
import { formatPrice } from '../lib/format';

const PAGE_SIZE = 5;

const PANEL_INNER =
  'w-full max-w-none box-border py-[clamp(2.5rem,6vw,4.5rem)] px-gutter bg-[rgba(18,15,23,0.78)] backdrop-blur-[28px] backdrop-saturate-[1.45] border-t border-accent/10 border-b border-black/35 [@supports_not((backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px)))]:bg-[rgba(18,15,23,0.92)]';

/**
 * Horizontal product rail: 10 products max, 5 visible, prev/next.
 * On the last page the next control becomes "See All".
 */
export default function ProductRail({
  eyebrow,
  title,
  products = [],
  upcoming = false,
  onOpenProduct,
  onSeeAll,
}) {
  const items = useMemo(() => products.slice(0, 10), [products]);
  const pages = useMemo(() => {
    const groups = [];
    for (let i = 0; i < items.length; i += PAGE_SIZE) {
      groups.push(items.slice(i, i + PAGE_SIZE));
    }
    return groups;
  }, [items]);

  const maxPage = Math.max(0, pages.length - 1);
  const [page, setPage] = useState(0);
  const safePage = Math.min(page, maxPage);
  const atStart = safePage <= 0;
  const atEnd = safePage >= maxPage;

  const headingId = `${(eyebrow || title || 'rail').replace(/\s+/g, '-').toLowerCase()}-heading`;

  const goPrev = () => {
    if (!atStart) setPage((p) => Math.max(0, p - 1));
  };

  const goNext = () => {
    if (!atEnd) setPage((p) => Math.min(maxPage, p + 1));
  };

  if (!items.length) return null;

  return (
    <section className="w-full bg-transparent" aria-labelledby={headingId}>
      <div className={PANEL_INNER}>
        <header className="mb-8 flex items-end justify-between gap-6 max-[720px]:flex-col max-[720px]:items-start">
          <div>
            {eyebrow && (
              <p className="mb-2.5 text-xs font-semibold tracking-[0.18em] text-charcoal-mute uppercase">
                {eyebrow}
              </p>
            )}
            <h2
              id={headingId}
              className="m-0 text-[clamp(1.5rem,3vw,2rem)] leading-snug font-bold tracking-[-0.02em] text-charcoal"
            >
              {title}
            </h2>
          </div>

          <div
            className="flex shrink-0 items-center gap-2.5"
            role="group"
            aria-label={`${title} carousel controls`}
          >
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-full border border-divider-strong bg-surface text-charcoal transition-[background,border-color,color,opacity] duration-150 hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-35"
              onClick={goPrev}
              disabled={atStart}
              aria-label="Previous products"
            >
              <AnimatedIcon name="arrowLeft" size={18} />
            </button>

            {atEnd ? (
              <button
                type="button"
                className="group inline-flex h-11 items-center gap-1.5 rounded-full border border-accent bg-accent px-[1.15rem] text-[0.75rem] font-bold tracking-widest text-porcelain uppercase whitespace-nowrap transition-[background,transform] duration-150 hover:border-accent-hover hover:bg-accent-hover"
                onClick={onSeeAll}
              >
                See All
                <AnimatedIcon
                  name="arrow"
                  size={16}
                  className="transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </button>
            ) : (
              <button
                type="button"
                className="inline-flex size-11 items-center justify-center rounded-full border border-divider-strong bg-surface text-charcoal transition-[background,border-color,color,opacity] duration-150 hover:border-accent hover:text-accent"
                onClick={goNext}
                aria-label="Next products"
              >
                <AnimatedIcon name="arrow" size={18} />
              </button>
            )}
          </div>
        </header>

        <div className="w-full overflow-hidden" data-page={safePage}>
          <div
            className="flex w-full transition-transform duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none"
            style={{ transform: `translate3d(-${safePage * 100}%, 0, 0)` }}
          >
            {pages.map((pageItems, pageIndex) => (
              <ul
                key={pageIndex}
                className="m-0 grid w-full min-w-full shrink-0 grow-0 basis-full list-none grid-cols-5 gap-4 p-0 box-border max-[1100px]:flex max-[1100px]:gap-3.5 max-[1100px]:overflow-x-auto max-[1100px]:overscroll-x-contain max-[1100px]:snap-x max-[1100px]:snap-mandatory max-[1100px]:pb-1"
                aria-hidden={pageIndex !== safePage}
              >
                {pageItems.map((p) => (
                  <li
                    key={p.id}
                    className="min-w-0 max-[1100px]:shrink-0 max-[1100px]:basis-[min(220px,70vw)] max-[1100px]:snap-start"
                  >
                    <article
                      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[10px] border border-divider bg-surface transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                      role="link"
                      tabIndex={pageIndex === safePage ? 0 : -1}
                      aria-label={`View ${p.title}`}
                      onClick={() => onOpenProduct?.(p.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onOpenProduct?.(p.id);
                        }
                      }}
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-porcelain">
                        <img
                          className="block h-full w-full object-cover transition-transform duration-[400ms] ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                          src={p.imageUrl}
                          alt=""
                          loading="lazy"
                          width="320"
                          height="240"
                        />
                        <span
                          className={`absolute top-2.5 left-2.5 rounded-sm px-2 py-1 text-[0.65rem] font-semibold tracking-widest uppercase ${
                            upcoming
                              ? 'bg-accent/92 text-porcelain'
                              : 'bg-[rgba(18,15,23,0.78)] text-charcoal'
                          }`}
                        >
                          {upcoming ? 'Coming Soon' : p.category}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col gap-1.5 px-[0.95rem] pt-[0.9rem] pb-[1.05rem]">
                        <span className="text-[0.68rem] font-semibold tracking-widest text-charcoal-mute uppercase">
                          {p.brand}
                        </span>
                        <h3
                          className="m-0 line-clamp-2 text-[0.92rem] leading-snug font-semibold text-charcoal"
                          title={p.title}
                        >
                          {p.title}
                        </h3>
                        <div className="mt-auto flex items-baseline justify-between gap-2 pt-2.5">
                          <span className="text-[0.95rem] font-bold text-charcoal">
                            {formatPrice(p.price)}
                          </span>
                          {!upcoming && (
                            <span
                              className={`text-[0.7rem] ${p.stock === 0 ? 'text-error-text' : 'text-ok-text'}`}
                            >
                              {p.stock === 0 ? 'Out of stock' : 'In stock'}
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}