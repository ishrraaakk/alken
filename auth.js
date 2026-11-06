/* ============================================================
   CROUTO ALPHA — USER AUTHENTICATION & ACCOUNT DATA LAYER
   Client-side demo: seeded demo account, localStorage-backed.
   Passwords are hashed (demo salt) — never store plaintext.
   ============================================================ */

const AuthDB = (() => {
  const USERS_KEY  = "crouton_alpha_users_v1";
  const ORDERS_KEY = "crouton_alpha_orders_v1";
  const SESSION_KEY = "crouton_alpha_session_v1";

  /* ---------- tiny demo hash (not for production crypto) ---------- */
  function hash(str, salt = "ca-salt") {
    let h = 5381;
    const s = salt + "::" + str;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return "h" + h.toString(36);
  }

  /* ---------- storage helpers ---------- */
  const read = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch (_) { return fb; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };

  /* ---------- seed: demo account + demo orders ---------- */
  // Random proxy (demo) phone numbers so the admin panel has something real to show
  function proxyPhone(region) {
    const r = Math.floor(10000 + Math.random() * 90000).toString().slice(0, 5);
    switch (region) {
      case 'UK': return '+44 7700 9' + r;
      case 'DE': return '+49 30 555 ' + r;
      case 'JP': return '+81 3 5550 ' + r;
      default:   return '+1 (555) 01' + r;
    }
  }

  function seed() {
    if (localStorage.getItem(USERS_KEY)) return;
    const demoId = "USR-DEMO-001";
    const adminId = "USR-ADMIN-001";
    write(USERS_KEY, [
      { id: demoId, name: "Demo User", email: "demo@crouton-alpha.example", phone: proxyPhone("US"), passHash: hash("demo1234"),
        createdAt: "2026-09-18T10:00:00Z", role: "customer", shipping: { address: "12 Porcelain Lane", city: "New York", zip: "10001", country: "United States" } },
      { id: adminId, name: "Store Admin", email: "admin@crouton-alpha.example", phone: proxyPhone("US"), passHash: hash("admin1234"),
        createdAt: "2026-08-02T10:00:00Z", role: "admin", shipping: { address: "1 HQ Porcelain", city: "New York", zip: "10001", country: "United States" } },
    ]);
    const nowDate = Date.now();
    const ship = (n, e, p) => ({ firstName: n, lastName: "", email: e, phone: p || proxyPhone("US"), address: "12 Porcelain Lane", city: "New York", zip: "10001", country: "United States" });
    write(ORDERS_KEY, [
      { orderId: "CA-DEMO01", userId: demoId, items: [
          { id: "CA-CPU-001", title: "Monolith Core i9-14900K", price: 549, qty: 1 },
          { id: "CA-RAM-001", title: "Apex 32GB DDR5 6000MHz Kit", price: 129, qty: 2 },
          { id: "CA-CSE-001", title: "Halo Panoramic PC Case", price: 199, qty: 1 },
        ], subtotal: 1006, total: 1006, status: "Delivered",
        shipping: ship("Demo", "demo@crouton-alpha.example", proxyPhone("US")),
        placedAt: new Date(nowDate - 42 * 864e5).toISOString() },
      { orderId: "CA-DEMO02", userId: demoId, items: [
          { id: "CA-GPU-001", title: "RTX 4070 Ti Super 16GB", price: 849, qty: 1 },
        ], subtotal: 849, total: 849, status: "Shipped",
        shipping: ship("Demo", "demo@crouton-alpha.example", proxyPhone("US")),
        placedAt: new Date(nowDate - 9 * 864e5).toISOString() },
      { orderId: "CA-DEMO03", userId: demoId, items: [
          { id: "CA-KBD-001", title: "Monolith 75 Mechanical Keyboard", price: 149, qty: 1 },
          { id: "CA-MSE-001", title: "Vertex Wireless Mouse", price: 89, qty: 1 },
        ], subtotal: 238, total: 238, status: "Processing",
        shipping: ship("Demo", "demo@crouton-alpha.example", proxyPhone("US")),
        placedAt: new Date(nowDate - 1 * 864e5).toISOString() },
      /* Orders from other customers make the admin table + metrics realistic */
      { orderId: "CA-GUEST01", userId: "USR-G1", items: [
          { id: "CA-PC-001", title: "Aurora Gaming PC — 4070 Ti", price: 2199, qty: 1 },
        ], subtotal: 2199, total: 2199, status: "Processing",
        shipping: ship("Mira", "mira@example.com", proxyPhone("UK")),
        placedAt: new Date(nowDate - 3 * 864e5).toISOString() },
      { orderId: "CA-GUEST02", userId: "USR-G2", items: [
          { id: "CA-LAP-001", title: "Monolith 16 Pro Laptop", price: 2799, qty: 1 },
          { id: "CA-MON-001", title: "Vertex 27 QD-OLED Monitor", price: 1199, qty: 1 },
        ], subtotal: 3998, total: 3998, status: "Shipped",
        shipping: ship("Tomas", "tomas@example.com", proxyPhone("DE")),
        placedAt: new Date(nowDate - 6 * 864e5).toISOString() },
      { orderId: "CA-GUEST03", userId: "USR-G3", items: [
          { id: "CA-SSD-001", title: "Slate 2TB NVMe SSD", price: 189, qty: 3 },
          { id: "CA-MBD-001", title: "Monolith Z790 Gaming Motherboard", price: 329, qty: 1 },
          { id: "CA-CLN-001", title: "Arctic 360mm AIO Liquid Cooler", price: 169, qty: 2 },
        ], subtotal: 1234, total: 1234, status: "Delivered",
        shipping: ship("Lena", "lena@example.com", proxyPhone("JP")),
        placedAt: new Date(nowDate - 18 * 864e5).toISOString() },
    ]);
  }

  let users  = read(USERS_KEY, []);
  let orders = read(ORDERS_KEY, []);
  let session = read(SESSION_KEY, null); // { userId, at }

  if (!localStorage.getItem(USERS_KEY)) seed(); // fresh visitor → full seed
  users = read(USERS_KEY, []);
  orders = read(ORDERS_KEY, []);

  // Migrate stores created before the admin account existed: add admin + guest orders
  if (users.length && !users.some((u) => u.id === "USR-ADMIN-001")) {
    const nowDate = Date.now();
    const ship = (n, e, p) => ({ firstName: n, lastName: "", email: e, phone: p || proxyPhone("US"), address: "12 Porcelain Lane", city: "New York", zip: "10001", country: "United States" });
    users.push({ id: "USR-ADMIN-001", name: "Store Admin", email: "admin@crouton-alpha.example", phone: proxyPhone("US"), passHash: hash("admin1234"),
      createdAt: "2026-08-02T10:00:00Z", role: "admin", shipping: { address: "1 HQ Porcelain", city: "New York", zip: "10001", country: "United States" } });
    if (!orders.some((o) => o.orderId === "CA-GUEST01")) {
      orders.push(
        { orderId: "CA-GUEST01", userId: "USR-G1", items: [{ id: "CA-PC-001", title: "Aurora Gaming PC — 4070 Ti", price: 2199, qty: 1 }], subtotal: 2199, total: 2199, status: "Processing", shipping: ship("Mira", "mira@example.com", proxyPhone("UK")), placedAt: new Date(nowDate - 3 * 864e5).toISOString() },
        { orderId: "CA-GUEST02", userId: "USR-G2", items: [{ id: "CA-LAP-001", title: "Monolith 16 Pro Laptop", price: 2799, qty: 1 }, { id: "CA-MON-001", title: "Vertex 27 QD-OLED Monitor", price: 1199, qty: 1 }], subtotal: 3998, total: 3998, status: "Shipped", shipping: ship("Tomas", "tomas@example.com", proxyPhone("DE")), placedAt: new Date(nowDate - 6 * 864e5).toISOString() },
        { orderId: "CA-GUEST03", userId: "USR-G3", items: [{ id: "CA-SSD-001", title: "Slate 2TB NVMe SSD", price: 189, qty: 3 }, { id: "CA-MBD-001", title: "Monolith Z790 Gaming Motherboard", price: 329, qty: 1 }, { id: "CA-CLN-001", title: "Arctic 360mm AIO Liquid Cooler", price: 169, qty: 2 }], subtotal: 1234, total: 1234, status: "Delivered", shipping: ship("Lena", "lena@example.com", proxyPhone("JP")), placedAt: new Date(nowDate - 18 * 864e5).toISOString() },
        { orderId: "CA-DEMO03", userId: "USR-DEMO-001", items: [{ id: "CA-KBD-001", title: "Monolith 75 Mechanical Keyboard", price: 149, qty: 1 }, { id: "CA-MSE-001", title: "Vertex Wireless Mouse", price: 89, qty: 1 }], subtotal: 238, total: 238, status: "Processing", shipping: ship("Demo", "demo@crouton-alpha.example", proxyPhone("US")), placedAt: new Date(nowDate - 1 * 864e5).toISOString() }
      );
    }
    write(USERS_KEY, users); write(ORDERS_KEY, orders);
  }

  // Backfill phone numbers on ANY order still missing one, regardless of seed path.
  let backfilled = false;
  orders.forEach((o) => {
    if (!o.shipping) o.shipping = { firstName: "", lastName: "", email: "", phone: "", address: "", city: "", zip: "", country: "" };
    if (!o.shipping.phone) { o.shipping.phone = proxyPhone("US"); backfilled = true; }
  });
  users.forEach((u) => { if (!u.phone) { u.phone = proxyPhone("US"); backfilled = true; } });
  if (backfilled) { write(USERS_KEY, users); write(ORDERS_KEY, orders); }

  const persistUsers  = () => write(USERS_KEY, users);
  const persistOrders = () => write(ORDERS_KEY, orders);

  const pub = (u) => u ? { id: u.id, name: u.name, email: u.email, phone: u.phone || null, createdAt: u.createdAt, shipping: u.shipping, role: u.role || "customer" } : null;

  const AuthDB = {
    /* ---------- Auth ---------- */
    signUp({ name, email, password, phone }) {
      const norm = email.trim().toLowerCase();
      if (!phone || !/^\d[\d\s+\-()]{6,}$/.test(String(phone).trim())) throw new Error("A valid phone number is required.");
      if (users.some((u) => u.email.toLowerCase() === norm)) throw new Error("An account with this email already exists.");
      const user = {
        id: "USR-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
        name: name.trim(), email: norm, passHash: hash(password), phone: String(phone).trim(),
        createdAt: new Date().toISOString(), shipping: null,
      };
      const newUser = { ...user, role: "customer" };
      users.push(newUser); persistUsers();
      session = { userId: newUser.id, at: Date.now() }; write(SESSION_KEY, session);
      return pub(newUser);
    },
    signIn({ email, password }) {
      const u = users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
      if (!u || u.passHash !== hash(password)) throw new Error("Invalid email or password.");
      session = { userId: u.id, at: Date.now() }; write(SESSION_KEY, session);
      return pub(u);
    },
    signOut() { session = null; localStorage.removeItem(SESSION_KEY); },
    currentUser() { return session ? pub(users.find((u) => u.id === session.userId) ?? null) : null; },
    isAuthed() { return Boolean(session && users.some((u) => u.id === session.userId)); },

    /* ---------- Orders: strictly scoped by userId ---------- */
    placeOrder(payload) {
      if (!session) throw new Error("Sign in required to place an order.");
      const order = {
        orderId: "CA-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
        userId: session.userId,           // ← unique user identifier on every transaction
        items: payload.items, subtotal: payload.subtotal, total: payload.total,
        status: "Processing", shipping: payload.shipping, placedAt: new Date().toISOString(),
      };
      orders.unshift(order); persistOrders();
      return order;
    },
    myOrders() {
      if (!session) return [];            // ← isolation: no session, no history
      return orders.filter((o) => o.userId === session.userId);
    },
    orderCount() { return AuthDB.myOrders().length; },

    /* ---------- Admin: role gate + cross-user order management ---------- */
    isAdmin() {
      const u = session ? users.find((x) => x.id === session.userId) : null;
      return Boolean(u && u.role === "admin");
    },
    allOrders() {
      if (!AuthDB.isAdmin()) throw new Error("Admin access required.");
      return [...orders].sort((a, b) => new Date(b.placedAt) - new Date(a.placedAt)); // newest first
    },
    setOrderStatus(orderId, status) {
      if (!AuthDB.isAdmin()) throw new Error("Admin access required.");
      if (!["Processing", "Shipped", "Delivered"].includes(status)) throw new Error("Invalid status.");
      const o = orders.find((x) => x.orderId === orderId);
      if (!o) throw new Error("Order not found.");
      o.status = status;
      o.statusUpdated = `Updated by admin · ${new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`;
      persistOrders();
      return o;
    },
    /* Performance overview aggregates — admin-only */
    metrics() {
      if (!AuthDB.isAdmin()) throw new Error("Admin access required.");
      return {
        grossRevenue: orders.reduce((s, o) => s + (o.total || 0), 0),
        totalOrders: orders.length,
        lowStockCount: (typeof ProductDB !== "undefined") ? ProductDB.lowStockCount() : 0,
      };
    },
  };
  return AuthDB;
})();
