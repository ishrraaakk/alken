import { useEffect, useMemo, useState } from 'react';
import { ProductDB } from '../lib/database';
import { CartState } from '../lib/cart';
import AnimatedIcon from '../components/AnimatedIcon';

function formatPrice(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0 });
}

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
      <main className="pdp" aria-labelledby="pdp-missing-title">
        <div className="pdp__missing">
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

  return (
    <main className="pdp" aria-labelledby="pdp-title">
      <div className="pdp__bar">
        <nav className="pdp__breadcrumb" aria-label="Breadcrumb">
          <button type="button" className="pdp__crumb" onClick={() => onNavigate('home')}>Home</button>
          <span aria-hidden="true">/</span>
          <button type="button" className="pdp__crumb" onClick={() => onNavigate('shop')}>Shop</button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            className="pdp__crumb"
            onClick={() => onNavigate('shop', { category: product.category })}
          >
            {product.category}
          </button>
          <span aria-hidden="true">/</span>
          <span className="pdp__crumb pdp__crumb--current">{product.title}</span>
        </nav>

        <div className="pdp__nav-tools">
          <button
            type="button"
            className="pdp__tool"
            disabled={!prev}
            onClick={() => prev && onOpenProduct(prev.id)}
          >
            <AnimatedIcon name="arrowLeft" size={14} /> Prev
          </button>
          <button type="button" className="pdp__tool" onClick={() => onNavigate('shop')}>
            Back to products
          </button>
          <button
            type="button"
            className="pdp__tool"
            disabled={!next}
            onClick={() => next && onOpenProduct(next.id)}
          >
            Next <AnimatedIcon name="arrow" size={14} />
          </button>
        </div>
      </div>

      <div className="pdp__grid">
        <div className="pdp__media">
          <img src={product.imageUrl} alt={product.title} />
          {product.stock > 0 && product.stock <= 10 && (
            <span className="product-card__badge product-card__badge--low">Low stock</span>
          )}
          {product.stock === 0 && (
            <span className="product-card__badge product-card__badge--out">Sold out</span>
          )}
        </div>

        <div className="pdp__buy">
          <p className="pdp__delivery">Fast fulfillment · Free shipping over $500</p>
          <p className="pdp__sku">{product.id}</p>
          <h1 className="pdp__title" id="pdp-title">{product.title}</h1>
          <p className="pdp__price">{formatPrice(product.price)} <span>USD</span></p>

          <div className="pdp__overview">
            <h2>Quick overview</h2>
            <ul>
              {overviewBits.map((bit) => (
                <li key={bit}>{bit}</li>
              ))}
            </ul>
            <p>{product.description}</p>
          </div>

          <div className="pdp__qty-row">
            <span className="pdp__qty-label" id="pdp-qty-label">Quantity</span>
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
            <div className="pdp__actions">
              <button
                type="button"
                className="btn--checkout"
                disabled={!canAdd}
                onClick={handleAdd}
              >
                {product.stock === 0 ? 'Out of Stock' : `Add ${qty} to Cart`}
              </button>
              <button
                type="button"
                className="btn btn--ghost pdp__buy-now"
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
            <div className="pdp__confirm" role="status">
              <p>Added to cart</p>
              <div className="pdp__confirm-actions">
                <button type="button" className="btn btn--ghost" onClick={() => onNavigate('shop')}>
                  Keep shopping
                </button>
                <button type="button" className="btn--checkout" onClick={() => onCartClick?.()}>
                  View cart
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="pdp__shipping" aria-label="Shipping and delivery">
          <h2>Shipping &amp; delivery</h2>
          <ul>
            <li>
              <strong>Standard delivery</strong>
              <span>Delivered to your address · 2–5 days</span>
            </li>
            <li>
              <strong>Free shipping</strong>
              <span>On orders over $500</span>
            </li>
            <li>
              <strong>Lifetime repair</strong>
              <span>Included with every ALKEN good</span>
            </li>
          </ul>
        </aside>
      </div>

      <section className="pdp__tabs" aria-label="Product details">
        <h2>Description</h2>
        <p>{product.description}</p>
        <h2>Specification</h2>
        <dl className="pdp__specs">
          <div><dt>SKU</dt><dd>{product.id}</dd></div>
          <div><dt>Category</dt><dd>{product.category}</dd></div>
          <div><dt>Price</dt><dd>{formatPrice(product.price)} USD</dd></div>
          <div><dt>Availability</dt><dd>{product.stock === 0 ? 'Out of stock' : `${product.stock} units`}</dd></div>
        </dl>
      </section>

      {related.length > 0 && (
        <section className="pdp__related" aria-labelledby="pdp-related-title">
          <h2 id="pdp-related-title">You may also like</h2>
          <div className="product-grid-premium pdp__related-grid">
            {related.map((p) => (
              <article
                key={p.id}
                className="product-card-premium"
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
                <div className="product-card__image-container">
                  <span className="product-card__brand-badge">{p.category}</span>
                  <img className="product-card__img" src={p.imageUrl} alt="" loading="lazy" />
                </div>
                <div className="product-card__content">
                  <div className="product-card__meta-top">
                    <span className="product-card__brand">{p.brand || p.category}</span>
                    <span className={`product-card__stock-status ${p.stock === 0 ? 'is-out' : 'is-in'}`}>
                      {p.stock === 0 ? 'Out of Stock' : `In stock · ${p.stock}`}
                    </span>
                  </div>
                  <h3 className="product-card__name" title={p.title}>{p.title}</h3>
                  <div className="product-card__footer">
                    <div className="product-card__price-wrap">
                      <span className="product-card__current-price">{formatPrice(p.price)}</span>
                      <span className="product-card__currency">USD</span>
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
