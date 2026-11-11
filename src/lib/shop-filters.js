const KEY = 'alken_shop_filters_v1';

const defaults = () => ({
  search: '',
  category: 'All',
  brand: 'All',
  availability: 'all',
  sort: 'featured',
  priceMin: null,
  priceMax: null,
  scrollY: 0,
});

export function loadShopFilters() {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return defaults();
    return { ...defaults(), ...JSON.parse(raw) };
  } catch (_) {
    return defaults();
  }
}

export function saveShopFilters(partial) {
  try {
    const next = { ...loadShopFilters(), ...partial };
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch (_) {}
}

export function clearShopFilters() {
  try {
    sessionStorage.removeItem(KEY);
  } catch (_) {}
}
