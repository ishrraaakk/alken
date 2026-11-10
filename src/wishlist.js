/* ============================================================
   ALKEN TECH SERVICES — SHARED WISHLIST STATE
   Pure state; UI subscribes via subscribe(). Persists to localStorage.
   ============================================================ */

export const WishlistState = (() => {
  const persistKey = "crouton_alpha_wishlist";
  const items = new Set();
  const listeners = new Set();

  function emit() {
    const arr = [...items];
    console.log('[WishlistState] emit, items:', arr);
    listeners.forEach((fn) => fn(arr));
    persist(arr);
  }

  function persist(arr) {
    try {
      localStorage.setItem(persistKey, JSON.stringify(arr));
      console.log('[WishlistState] persisted:', arr);
    } catch (e) { console.error('[WishlistState] persist error:', e); }
  }

  function restore() {
    try {
      const raw = localStorage.getItem(persistKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      parsed.forEach((id) => { if (id) items.add(id); });
      console.log('[WishlistState] restored:', [...items]);
    } catch (e) { console.error('[WishlistState] restore error:', e); }
  }

  const WishlistState = {
    subscribe(fn) {
      listeners.add(fn);
      fn([...items]); // emit current state immediately
      return () => listeners.delete(fn);
    },
    list: () => [...items],
    count: () => items.size,
    has: (id) => items.has(id),
    add(id) {
      if (id) { items.add(id); emit(); }
    },
    remove(id) {
      items.delete(id);
      emit();
    },
    toggle(id) {
      console.log('[WishlistState] toggle called with:', id, 'current:', [...items]);
      if (items.has(id)) items.delete(id);
      else items.add(id);
      emit();
    },
    clear() {
      items.clear();
      emit();
    },
  };

  restore();
  return WishlistState;
})();