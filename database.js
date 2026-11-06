/* ============================================================
   CROUTO ALPHA — INTERNAL PRODUCT DATABASE
   Secure internal collection. Read-only on the front-end.
   Fields per record: id, title, description, price,
   category, imageUrl, stock

   Excludes cart addition / checkout logic by design.
   ============================================================ */

const DB_PRODUCTS = [
  {
    id: "CA-KBD-001",
    title: "Monolith 75 Mechanical Keyboard",
    description: "Hot-swappable 75% board with linear switches, PBT keycaps, and tri-mode wireless.",
    price: 149,
    category: "Keyboard",
    imageUrl: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&q=80&auto=format&fit=crop",
    stock: 24,
  },
  {
    id: "CA-MSE-001",
    title: "Vertex Wireless Mouse",
    description: "Ultralight 58g esports mouse, 26K DPI optical sensor, 90h battery per charge.",
    price: 89,
    category: "Mouse",
    imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80&auto=format&fit=crop",
    stock: 38,
  },
  {
    id: "CA-CPU-001",
    title: "Monolith Core i9-14900K",
    description: "24-core desktop processor, 6.0GHz boost. Unlocked for overclocking.",
    price: 549,
    category: "CPU",
    imageUrl: "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800&q=80&auto=format&fit=crop",
    stock: 8,
  },
  {
    id: "CA-GPU-001",
    title: "RTX 4070 Ti Super 16GB",
    description: "16GB GDDR6X graphics card, DLSS 3.5, triple-fan thermal design.",
    price: 849,
    category: "GPU",
    imageUrl: "https://images.unsplash.com/photo-1591488328449-1d1ae441d47b?w=800&q=80&auto=format&fit=crop",
    stock: 5,
  },
  {
    id: "CA-PC-001",
    title: "Aurora Gaming PC — 4070 Ti",
    description: "Pre-built tower: i7-14700K, 32GB DDR5, 2TB NVMe, RTX 4070 Ti. Windows 11 ready.",
    price: 2199,
    category: "PC",
    imageUrl: "https://images.unsplash.com/photo-1587302912306-cf1ed9c33146?w=800&q=80&auto=format&fit=crop",
    stock: 3,
  },
  {
    id: "CA-LAP-001",
    title: "Monolith 16 Pro Laptop",
    description: "16-inch 2.5K 240Hz, i9-14900HX, RTX 4070, 32GB RAM. Aluminium unibody.",
    price: 2799,
    category: "Laptop",
    imageUrl: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&q=80&auto=format&fit=crop",
    stock: 6,
  },
  {
    id: "CA-MON-001",
    title: "Vertex 27 QD-OLED Monitor",
    description: "27-inch 4K QD-OLED, 240Hz, 0.03ms GTG, HDR400 True Black.",
    price: 1199,
    category: "Monitor",
    imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80&auto=format&fit=crop",
    stock: 9,
  },
  {
    id: "CA-RAM-001",
    title: "Apex 32GB DDR5 6000MHz Kit",
    description: "2×16GB DDR5-6000 CL30 desktop memory, XMP 3.0 / EXPO ready.",
    price: 129,
    category: "RAM",
    imageUrl: "https://images.unsplash.com/photo-1541029071515-84cc54e54dc5?w=800&q=80&auto=format&fit=crop",
    stock: 42,
  },
  {
    id: "CA-SSD-001",
    title: "Slate 2TB NVMe SSD",
    description: "Gen4 M.2 SSD, 7,400MB/s read, 6,800MB/s write. 5-year warranty.",
    price: 189,
    category: "Storage",
    imageUrl: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&q=80&auto=format&fit=crop",
    stock: 31,
  },
  {
    id: "CA-MBD-001",
    title: "Monolith Z790 Gaming Motherboard",
    description: "ATX Z790, PCIe 5.0, Wi-Fi 6E, 4× M.2, 16+1+1 power phases.",
    price: 329,
    category: "Motherboard",
    imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80&auto=format&fit=crop",
    stock: 14,
  },
  {
    id: "CA-CLN-001",
    title: "Arctic 360mm AIO Liquid Cooler",
    description: "360mm radiator AIO with ARGB block, pre-applied paste, 3× 120mm fans.",
    price: 169,
    category: "Cooling",
    imageUrl: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80&auto=format&fit=crop",
    stock: 19,
  },
  {
    id: "CA-CSE-001",
    title: "Halo Panoramic PC Case",
    description: "Tempered-glass panoramic case, 3× 140mm ARGB, up to 420mm GPU, USB-C front.",
    price: 199,
    category: "Case",
    imageUrl: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&q=80&auto=format&fit=crop",
    stock: 11,
  },
];

/* Derived category list for filter pills — keeps DB as single source of truth.
   A canonical store taxonomy seeds the list so the category pickers in
   Admin (Add Product / edit item) always show the full set, even before
   any admin-added product exists. */
const CANONICAL_CATEGORIES = Object.freeze([
  "Keyboard",
  "Mouse",
  "CPU",
  "GPU",
  "PC",
  "Laptop",
  "Monitor",
  "RAM",
  "Storage",
  "Motherboard",
  "Cooling",
  "Case",
  "Power Supply",
  "Accessories",
  "Home",
  "Tech",
]);
const DB_CATEGORIES = Object.freeze([
  "All",
  ...new Set([...CANONICAL_CATEGORIES, ...DB_PRODUCTS.map((p) => p.category)]),
]);

/* NEW key version — the old inventory ledger referenced the retired
   Home/Tech IDs, so admin edits were being lost on the new catalog. */
const _inventoryOverrides = (() => {
  try { return JSON.parse(localStorage.getItem("crouton_alpha_inventory_v2")) ?? {}; } catch (_) { return {}; }
})();
DB_PRODUCTS.forEach((p) => {
  const o = _inventoryOverrides[p.id];
  if (o) {
    if (typeof o.stock === "number") p.stock = o.stock;
    if (typeof o.price === "number") p.price = o.price;
    if (typeof o.imageUrl === "string" && o.imageUrl) p.imageUrl = o.imageUrl;
    if (typeof o.category === "string" && o.category) p.category = o.category;
  }
});
const _persistInventory = () => {
  const map = {};
  DB_PRODUCTS.forEach((p) => { map[p.id] = { stock: p.stock, price: p.price, imageUrl: p.imageUrl, category: p.category }; });
  try { localStorage.setItem("crouton_alpha_inventory_v2", JSON.stringify(map)); } catch (_) {}
};

const ADMIN_PRODUCTS_KEY = "crouton_alpha_products_added_v2";
const REMOVED_IDS_KEY    = "crouton_alpha_products_removed_v2";
function loadCustomProducts() {
  try { return JSON.parse(localStorage.getItem(ADMIN_PRODUCTS_KEY)) ?? []; } catch (_) { return []; }
}
function loadRemovedIds() {
  try { return new Set(JSON.parse(localStorage.getItem(REMOVED_IDS_KEY)) ?? []); } catch (_) { return new Set(); }
}
const removedSet = loadRemovedIds();
const customProducts = loadCustomProducts();
customProducts.forEach((p) => { if (p && p.id && !DB_PRODUCTS.some((x) => x.id === p.id)) DB_PRODUCTS.push(p); });
for (let i = DB_PRODUCTS.length - 1; i >= 0; i--) if (removedSet.has(DB_PRODUCTS[i].id)) DB_PRODUCTS.splice(i, 1);

function persistCustom() {
  try { localStorage.setItem(ADMIN_PRODUCTS_KEY, JSON.stringify(customProducts)); } catch (_) {}
  try { localStorage.setItem(REMOVED_IDS_KEY, JSON.stringify([...removedSet])); } catch (_) {}
}

const LOW_STOCK_THRESHOLD = 10;

const ProductDB = {
  list: (category = "All") =>
    category === "All"
      ? [...DB_PRODUCTS]
      : DB_PRODUCTS.filter((p) => p.category === category),
  getById: (id) => DB_PRODUCTS.find((p) => p.id === id) ?? null,
  count: (category = "All") => ProductDB.list(category).length,
  categories: () => [...DB_CATEGORIES],
  /* Admin mutations */
  setStock(id, stock) {
    const p = ProductDB.getById(id); if (!p) return false;
    p.stock = Math.max(0, Math.floor(stock) || 0); _persistInventory(); return true;
  },
  setPrice(id, price) {
    const p = ProductDB.getById(id); if (!p) return false;
    p.price = Math.max(0, Number(price) || 0); _persistInventory(); return true;
  },
  setImage(id, imageUrl) {
    const p = ProductDB.getById(id); if (!p || !imageUrl) return false;
    p.imageUrl = String(imageUrl).trim(); _persistInventory(); return true;
  },
  setCategory(id, category) {
    const p = ProductDB.getById(id); if (!p || !category) return false;
    p.category = String(category).trim(); _persistInventory(); return true;
  },
  adjustStock(id, delta) {
    const p = ProductDB.getById(id); if (!p) return false;
    return ProductDB.setStock(id, p.stock + delta);
  },
  /* Admin product CRUD */
  addProduct({ title, description, price, category, imageUrl, stock }) {
    const id = "CA-CUSTOM-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    const product = {
      id, title: String(title || "New Product").trim(),
      description: String(description || "").trim(),
      price: Math.max(0, Number(price) || 0),
      category: String(category || "Home").trim(),
      imageUrl: String(imageUrl || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80&auto=format&fit=crop").trim(),
      stock: Math.max(0, Math.floor(stock) || 0),
    };
    DB_PRODUCTS.unshift(product);
    customProducts.unshift(product);
    persistCustom(); _persistInventory();
    return product;
  },
  removeProduct(id) {
    const idx = DB_PRODUCTS.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    DB_PRODUCTS.splice(idx, 1);
    const cidx = customProducts.findIndex((p) => p.id === id);
    if (cidx !== -1) customProducts.splice(cidx, 1);
    else removedSet.add(id);           // built-in product → remember the deletion
    persistCustom(); _persistInventory();
    return true;
  },
  isCustom: (id) => customProducts.some((p) => p.id === id),
  /* Low-stock alerts */
  lowStock: (threshold = LOW_STOCK_THRESHOLD) => DB_PRODUCTS.filter((p) => p.stock <= threshold),
  lowStockCount: (threshold = LOW_STOCK_THRESHOLD) => ProductDB.lowStock(threshold).length,
};
