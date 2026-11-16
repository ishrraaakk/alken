import { useMemo, useState } from 'react';
import AnimatedIcon from './AnimatedIcon';
import './ProductRail.css';

const PAGE_SIZE = 5;
const formatPrice = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2 });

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
    <section className={`product-rail${upcoming ? ' product-rail--upcoming' : ''}`} aria-labelledby={headingId}>
      <div className="product-rail__inner">
        <header className="product-rail__header">
          <div className="product-rail__intro">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2 id={headingId} className="product-rail__title">
              {title}
            </h2>
          </div>

          <div className="product-rail__controls" role="group" aria-label={`${title} carousel controls`}>
            <button
              type="button"
              className="product-rail__nav"
              onClick={goPrev}
              disabled={atStart}
              aria-label="Previous products"
            >
              <AnimatedIcon name="arrowLeft" size={18} />
            </button>

            {atEnd ? (
              <button
                type="button"
                className="product-rail__see-all"
                onClick={onSeeAll}
              >
                See All
                <AnimatedIcon name="arrow" size={16} className="btn__arrow" />
              </button>
            ) : (
              <button
                type="button"
                className="product-rail__nav"
                onClick={goNext}
                aria-label="Next products"
              >
                <AnimatedIcon name="arrow" size={18} />
              </button>
            )}
          </div>
        </header>

        <div className="product-rail__viewport" data-page={safePage}>
          <div
            className="product-rail__track"
            style={{ transform: `translate3d(-${safePage * 100}%, 0, 0)` }}
          >
            {pages.map((pageItems, pageIndex) => (
              <ul
                key={pageIndex}
                className="product-rail__page"
                aria-hidden={pageIndex !== safePage}
              >
                {pageItems.map((p) => (
                  <li key={p.id} className="product-rail__item">
                    <article
                      className="product-rail__card"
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
                      <div className="product-rail__media">
                        <img
                          className="product-rail__img"
                          src={p.imageUrl}
                          alt=""
                          loading="lazy"
                          width="320"
                          height="240"
                        />
                        <span className="product-rail__badge">
                          {upcoming ? 'Coming Soon' : p.category}
                        </span>
                      </div>
                      <div className="product-rail__body">
                        <span className="product-rail__brand">{p.brand}</span>
                        <h3 className="product-rail__name" title={p.title}>{p.title}</h3>
                        <div className="product-rail__meta">
                          <span className="product-rail__price">{formatPrice(p.price)}</span>
                          {!upcoming && (
                            <span className={`product-rail__stock ${p.stock === 0 ? 'is-out' : ''}`}>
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
