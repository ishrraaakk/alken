/* ============================================================
   CROUTO ALPHA — CLIENT-SIDE SHOPPING CART STATE TRACKER
   Pure state; UI subscribes via onChange(). No checkout/API.
   ============================================================ */

export const CartState = (() => {
  /** @type {Map<string, {id:string,qty:number}>} */
  const items = new Map();
  const listeners = new Set();
  const persistKey = "crouton_alpha_cart_v1";
  let _productDB = null;
  function ProductDBRef() {
    if (!_productDB) {
      try { _productDB = globalThis.__PRODUCT_DB__ || null; } catch (_) {}
    }
    return _productDB;
  }

  function emit() {
    listeners.forEach((fn) => fn(snapshot()));
    persist();
  }

  function snapshot() {
    return [...items.values()];
  }

  function persist() {
    try { localStorage.setItem(persistKey, JSON.stringify(snapshot())); } catch (_) {}
  }

  function restore() {
    try {
      const raw = localStorage.getItem(persistKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      parsed.forEach((e) => {
        if (e && e.id && Number(e.qty) > 0) items.set(e.id, { id: e.id, qty: Number(e.qty) });
      });
    } catch (_) {}
  }

  const CartState = {
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    list: snapshot,
    count: () => [...items.values()].reduce((s, e) => s + e.qty, 0),
    subtotal: () =>
      [...items.values()].reduce((s, e) => {
        const p = ProductDBRef()?.getById(e.id);
        return s + (p ? p.price * e.qty : 0);
      }, 0),
    details: () =>
      snapshot()
        .map((e) => {
          const p = ProductDBRef()?.getById(e.id);
          return p ? { ...p, qty: e.qty, lineTotal: p.price * e.qty } : null;
        })
        .filter(Boolean),

    add(id, qty = 1) {
      const p = ProductDBRef()?.getById(id);
      if (!p) return;
      const cur = items.get(id);
      const next = Math.min(cur ? cur.qty + qty : qty, p.stock);
      items.set(id, { id, qty: next });
      emit();
    },
    setQty(id, qty) {
      const p = ProductDBRef()?.getById(id);
      if (!p) return;
      if (qty <= 0) { items.delete(id); }
      else items.set(id, { id, qty: Math.min(qty, p.stock) });
      emit();
    },
    remove(id) { items.delete(id); emit(); },
    clear() { items.clear(); emit(); },
    qtyOf(id) { return items.get(id)?.qty ?? 0; },
  };

  restore();
  return CartState;
})();
