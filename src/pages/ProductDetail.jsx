import { useEffect, useMemo, useState } from 'react';
import { ProductDB } from '../lib/database';
import { CartState } from '../lib/cart';
import AnimatedIcon from '../components/AnimatedIcon';
import { formatPrice } from '../lib/format';

export default function ProductDetail({ productId, onNavigate, onCartClick, onOpenProduct }) {
  const product = useMemo(() => ProductDB.getById(productId), [productId]);
  const siblings = useMemo(() => {
    if (!product) return [];
    return ProductDB.list(product.category);
  }, [product]);

  const index = siblings.findIndex((p) => p.id === productId);
  const prev = index > 0 ? siblings[index - 1] : null;
  const next = index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : null;

  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setQty(1);
    setAdded(false);
  }, [productId]);

  if (!product) {
    return (
      <main className="min-h-[calc(100dvh-92px)] w-full max-w-[1440px] px-[clamp(1.25rem,4vw,3.5rem)] py-6 pb-16" aria-labelledby="pdp-missing-title">
        <div className="mx-auto grid max-w-[420px] justify-items-center gap-3.5 py-16 text-center">
          <h1 id="pdp-missing-title">Product not found</h1>
          <p>This item may have been removed from the catalog.</p>
          <button type="button" className="btn btn--primary" onClick={() => onNavigate('shop')}>
            Back to shop
          </button>
        </div>
      </main>
    );
  }

  const maxQty = Math.max(0, product.stock);
  const inCart = CartState.qtyOf(product.id);
  const room = Math.max(0, product.stock - inCart);
  const canAdd = room > 0;

  const clampQty = (n) => Math.min(maxQty || 1, Math.max(1, n));

  const handleAdd = () => {
    if (!canAdd) return;
    const addQty = Math.min(qty, room);
    if (addQty <= 0) return;
    CartState.add(product.id, addQty);
    setAdded(true);
  };

  const overviewBits = [
    `SKU ${product.id}`,
    product.category,
    product.stock === 0 ? 'Out of stock' : `${product.stock} in stock`,
  ];

  const related = ProductDB.list(product.category)
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const toolBtn =
    'inline-flex h-9 cursor-pointer items-center justify-center rounded-full border border-divider-strong bg-surface px-3.5 text-[0.78rem] font-semibold text-charcoal-soft hover:border-accent hover:text-charcoal disabled:cursor-not-allowed disabled:opacity-35';

  return (
    <main
      className="box-border min-h-[calc(100dvh-92px)] w-full max-w-[1440px] px-[clamp(1.25rem,4vw,3.5rem)] py-6 pb-16 max-sm:px-4 max-sm:pb-12 max-sm:pt-4"
      aria-labelledby="pdp-title"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-5 gap-y-4 max-sm:mb-4.5">
        <nav className="flex min-w-0 flex-wrap items-center gap-1.5 text-[0.78rem] tracking-[0.04em] text-charcoal-mute" aria-label="Breadcrumb">
          <button type="button" className="cursor-pointer appearance-none border-0 bg-transparent p-0 font-[inherit] text-inherit text-charcoal-soft hover:text-accent" onClick={() => onNavigate('home')}>
            Home
          </button>
          <span aria-hidden="true">/</span>
          <button type="button" className="cursor-pointer appearance-none border-0 bg-transparent p-0 font-[inherit] text-inherit text-charcoal-soft hover:text-accent" onClick={() => onNavigate('shop')}>
            Shop
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            className="cursor-pointer appearance-none border-0 bg-transparent p-0 font-[inherit] text-inherit text-charcoal-soft hover:text-accent"
            onClick={() => onNavigate('shop', { category: product.category })}
          >
            {product.category}
          </button>
          <span aria-hidden="true">/</span>
          <span className="max-w-[min(36ch,55vw)] truncate text-charcoal">{product.title}</span>
        </nav>

        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" className={toolBtn} disabled={!prev} onClick={() => prev && onOpenProduct(prev.id)}>
            <AnimatedIcon name="arrowLeft" size={14} /> Prev
          </button>
          <button type="button" className={toolBtn} onClick={() => onNavigate('shop')}>
            Back to products
          </button>
          <button type="button" className={toolBtn} disabled={!next} onClick={() => next && onOpenProduct(next.id)}>
            Next <AnimatedIcon name="arrow" size={14} />
          </button>
        </div>
      </div>

      <div className="grid items-start gap-5 max-[1200px]:grid-cols-2 max-[720px]:grid-cols-1 min-[1201px]:grid-cols-[minmax(0,1.05fr)_minmax(280px,0.95fr)_minmax(220px,0.65fr)]">
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-md border border-divider bg-porcelain-soft p-6 max-sm:aspect-[4/3] max-sm:p-5">
          <img src={product.imageUrl} alt={product.title} className="block h-full w-full object-contain" />
          {product.stock > 0 && product.stock <= 10 && (
            <span className="absolute top-3.5 right-3.5 z-[2] rounded-full border border-warn-text/45 bg-porcelain/90 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-warn-text">
              Low stock
            </span>
          )}
          {product.stock === 0 && (
            <span className="absolute top-3.5 right-3.5 z-[2] rounded-full border border-error/45 bg-porcelain/90 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-error-text">
              Sold out
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-[0.7rem] rounded-md border border-divider bg-surface/95 px-5 py-5 pb-6 max-sm:gap-4">
          <p className="m-0 inline-flex self-start rounded-full border border-accent/40 bg-accent/15 px-3 py-1.5 text-[0.72rem] font-bold tracking-[0.04em] text-accent">
            Fast fulfillment · Free shipping over 500৳
          </p>
          <p className="m-0 mt-0.5 text-[0.7rem] uppercase tracking-[0.14em] text-charcoal-mute">{product.id}</p>
          <h1 className="m-0 text-[clamp(1.35rem,2.2vw,1.8rem)] font-bold leading-tight tracking-[-0.02em]" id="pdp-title">
            {product.title}
          </h1>
          <p className="m-0 mt-0.5 mb-1 text-2xl font-bold text-charcoal">
            {formatPrice(product.price)}{' '}
            <span className="text-[0.78rem] font-medium tracking-[0.06em] text-charcoal-mute">BDT</span>
          </p>

          <div className="mt-1">
            <h2 className="m-0 mb-2 text-[0.78rem] uppercase tracking-[0.12em] text-charcoal-mute">Quick overview</h2>
            <ul className="m-0 mb-3 flex list-none flex-col gap-1.5 p-0">
              {overviewBits.map((bit) => (
                <li key={bit} className="relative pl-3.5 text-[0.88rem] text-charcoal-soft before:absolute before:left-0 before:top-[0.55em] before:h-[5px] before:w-[5px] before:rounded-full before:bg-accent">
                  {bit}
                </li>
              ))}
            </ul>
            <p className="m-0 text-sm leading-relaxed text-charcoal-soft">{product.description}</p>
          </div>

          <div className="mt-1.5 flex items-center justify-between gap-4 border-t border-divider pt-4">
            <span className="text-[0.72rem] font-bold uppercase tracking-[0.12em] text-charcoal-mute" id="pdp-qty-label">
              Quantity
            </span>
            <div className="qty" role="group" aria-labelledby="pdp-qty-label">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={qty <= 1 || product.stock === 0}
                onClick={() => setQty((q) => clampQty(q - 1))}
              >
                −
              </button>
              <span aria-live="polite">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={product.stock === 0 || qty >= maxQty}
                onClick={() => setQty((q) => clampQty(q + 1))}
              >
                +
              </button>
            </div>
          </div>

          {!added ? (
            <div className="mt-1 grid grid-cols-[1.3fr_1fr] gap-2.5 max-sm:grid-cols-1">
              <button type="button" className="btn--checkout" disabled={!canAdd} onClick={handleAdd}>
                {product.stock === 0 ? 'Out of Stock' : `Add ${qty} to Cart`}
              </button>
              <button
                type="button"
                className="btn btn--ghost min-h-12 w-full"
                disabled={!canAdd}
                onClick={() => {
                  const addQty = Math.min(qty, room);
                  if (addQty > 0) CartState.add(product.id, addQty);
                  setAdded(true);
                  onCartClick?.();
                }}
              >
                Buy now
              </button>
            </div>
          ) : (
            <div className="mt-1 flex flex-col gap-3" role="status">
              <p className="m-0 font-semibold text-ok-text">Added to cart</p>
              <div className="grid grid-cols-2 gap-2.5 max-sm:grid-cols-1">
                <button type="button" className="btn btn--ghost w-full" onClick={() => onNavigate('shop')}>
                  Keep shopping
                </button>
                <button type="button" className="btn--checkout" onClick={() => onCartClick?.()}>
                  View cart
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="min-w-0 rounded-md border border-divider bg-surface/95 p-5 max-[1200px]:col-span-full" aria-label="Shipping and delivery">
          <h2 className="m-0 mb-4 text-[0.78rem] uppercase tracking-[0.12em] text-charcoal-mute">Shipping &amp; delivery</h2>
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            <li className="flex flex-col gap-1">
              <strong className="text-[0.92rem]">Standard delivery</strong>
              <span className="text-[0.82rem] leading-snug text-charcoal-soft">Delivered to your address · 2–5 days</span>
            </li>
            <li className="flex flex-col gap-1">
              <strong className="text-[0.92rem]">Free shipping</strong>
              <span className="text-[0.82rem] leading-snug text-charcoal-soft">On orders over 500৳</span>
            </li>
            <li className="flex flex-col gap-1">
              <strong className="text-[0.92rem]">Lifetime repair</strong>
              <span className="text-[0.82rem] leading-snug text-charcoal-soft">Included with every ALKEN good</span>
            </li>
          </ul>
        </aside>
      </div>

      <section className="mt-7 rounded-md border border-divider bg-surface/90 px-6 py-6" aria-label="Product details">
        <h2 className="m-0 mb-2.5 text-base">Description</h2>
        <p className="mb-5 leading-relaxed text-charcoal-soft">{product.description}</p>
        <h2 className="m-0 mb-2.5 text-base">Specification</h2>
        <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-3 max-sm:grid-cols-1">
          <div className="grid gap-0.5 rounded-xl border border-divider bg-surface px-3.5 py-3">
            <dt className="text-[0.7rem] uppercase tracking-[0.1em] text-charcoal-mute">SKU</dt>
            <dd className="m-0 font-semibold">{product.id}</dd>
          </div>
          <div className="grid gap-0.5 rounded-xl border border-divider bg-surface px-3.5 py-3">
            <dt className="text-[0.7rem] uppercase tracking-[0.1em] text-charcoal-mute">Category</dt>
            <dd className="m-0 font-semibold">{product.category}</dd>
          </div>
          <div className="grid gap-0.5 rounded-xl border border-divider bg-surface px-3.5 py-3">
            <dt className="text-[0.7rem] uppercase tracking-[0.1em] text-charcoal-mute">Price</dt>
            <dd className="m-0 font-semibold">{formatPrice(product.price)} BDT</dd>
          </div>
          <div className="grid gap-0.5 rounded-xl border border-divider bg-surface px-3.5 py-3">
            <dt className="text-[0.7rem] uppercase tracking-[0.1em] text-charcoal-mute">Availability</dt>
            <dd className="m-0 font-semibold">{product.stock === 0 ? 'Out of stock' : `${product.stock} units`}</dd>
          </div>
        </dl>
      </section>

      {related.length > 0 && (
        <section className="mt-10 pb-2 max-sm:mt-8" aria-labelledby="pdp-related-title">
          <h2 id="pdp-related-title" className="mb-4 text-[1.15rem] tracking-[-0.01em]">
            You may also like
          </h2>
          <div className="grid w-full grid-cols-4 gap-5 max-[1200px]:grid-cols-3 max-[900px]:grid-cols-2 max-[480px]:grid-cols-1 max-sm:gap-3.5">
            {related.map((p) => (
              <article
                key={p.id}
                className="group relative box-border flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-md border border-divider bg-surface transition-[border-color,transform,box-shadow] duration-[180ms] hover:-translate-y-0.5 hover:border-divider-strong hover:shadow-[0_12px_28px_rgba(0,0,0,0.28)]"
                role="link"
                tabIndex={0}
                aria-label={`View ${p.title}`}
                onClick={() => onOpenProduct(p.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenProduct(p.id);
                  }
                }}
              >
                <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-porcelain-soft p-[1.15rem]">
                  <span className="absolute top-3 left-3 z-[2] rounded-full border border-divider bg-porcelain/85 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-accent">
                    {p.category}
                  </span>
                  <img className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105" src={p.imageUrl} alt="" loading="lazy" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2 px-[1.1rem] pt-[1.05rem] pb-[1.15rem]">
                  <div className="flex items-center justify-between gap-3 text-[0.72rem]">
                    <span className="min-w-0 truncate font-semibold uppercase tracking-[0.08em] text-charcoal-mute">
                      {p.brand || p.category}
                    </span>
                    <span className={`shrink-0 font-medium ${p.stock === 0 ? 'font-semibold text-error-text' : 'text-ok-text'}`}>
                      {p.stock === 0 ? 'Out of Stock' : `In stock · ${p.stock}`}
                    </span>
                  </div>
                  <h3 className="m-0 line-clamp-2 text-[0.98rem] font-semibold leading-[1.35] text-charcoal" title={p.title}>
                    {p.title}
                  </h3>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-1">
                    <div className="flex min-w-0 items-baseline gap-1">
                      <span className="text-[1.1rem] font-bold text-charcoal">{formatPrice(p.price)}</span>
                      <span className="text-[0.72rem] font-medium text-charcoal-mute">BDT</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}