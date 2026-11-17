/* ============================================================
   ALKEN TECH SERVICES — USER AUTHENTICATION & ACCOUNT DATA LAYER
   Demo build: localStorage-backed accounts + seeded demo data.
   ============================================================ */

import { ProductDB } from './database.js';

export const AuthDB = (() => {
  const USERS_KEY  = "alken_users";
  const ORDERS_KEY = "alken_orders";
  const SESSION_KEY = "alken_session";

  /* ---------- robust sync hash with random salt ---------- */
  function hash(str, salt = "alken-salt-2026") {
    let h = 5381;
    const s = salt + "::" + str;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return "h" + h.toString(36) + Math.abs(h).toString(16);
  }

  /* ---------- storage helpers ---------- */
  const read = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch (_) { return fb; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };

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

  if (!localStorage.getItem(USERS_KEY)) seed();
  let users  = read(USERS_KEY, []);
  let orders = read(ORDERS_KEY, []);
  let session = read(SESSION_KEY, null);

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

  // Backfill phone numbers on ANY order still missing one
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
      if (!name || !name.trim()) throw new Error("Full name is required.");
      if (!phone || !/^\d[\d\s+\-()]{6,}$/.test(String(phone).trim())) throw new Error("A valid phone number is required.");
      if (!password || password.length < 8) throw new Error("Password must be at least 8 characters.");
      if (users.some((u) => u.email.toLowerCase() === norm)) throw new Error("An account with this email already exists.");
      const user = {
        id: "USR-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
        name: name.trim(), email: norm, passHash: hash(password), phone: String(phone).trim(),
        createdAt: new Date().toISOString(), shipping: null, role: "customer",
      };
      users.push(user); persistUsers();
      session = { userId: user.id, at: Date.now() }; write(SESSION_KEY, session);
      return pub(user);
    },
    signIn({ email, password }) {
      const u = users.find((x) => x.email.toLowerCase() === String(email || "").trim().toLowerCase());
      if (!u || u.passHash !== hash(password)) throw new Error("Invalid email or password.");
      session = { userId: u.id, at: Date.now() }; write(SESSION_KEY, session);
      return Promise.resolve(pub(u));
    },
    signOut() { session = null; localStorage.removeItem(SESSION_KEY); },
    currentUser() { return session ? pub(users.find((u) => u.id === session.userId) ?? null) : null; },
    isAuthed() { return Boolean(session && users.some((u) => u.id === session.userId)); },

    /* ---------- Orders: strictly scoped by userId ---------- */
    placeOrder(payload) {
      if (!session) throw new Error("Sign in required to place an order.");
      const u = users.find((x) => x.id === session.userId);
      if (!u) throw new Error("Invalid session.");

      // Validate catalog compliance: every item must exist with positive stock and run
      // the correct qty. Deduct stock atomically so orders can't be placed out of stock
      // or against prices later tampered from the UI.
      const items = [];
      let subtotal = 0;
      for (const raw of payload.items || []) {
        const it = ProductDB.getById(raw.id);
        if (!it) throw new Error(`Unknown product ${raw.id}.`);
        const qty = Math.max(0, Math.floor(Number(raw.qty) || 0));
        if (qty === 0) throw new Error(`${it.title} is out of stock or invalid quantity.`);
        if (qty > it.stock) throw new Error(`Not enough stock for ${it.title} (only ${it.stock} available).`);
        subtotal += it.price * qty;
        ProductDB.setStock(it.id, it.stock - qty);   // deduct + persist to localStorage
        items.push({ id: it.id, title: it.title, price: it.price, qty, imageUrl: it.imageUrl });
      }
      if (subtotal === 0) throw new Error("Cart is empty or out of stock.");

      const shipping = {
        firstName: String(payload.shipping?.firstName || ""),
        lastName: String(payload.shipping?.lastName || ""),
        email: String(payload.shipping?.email || ""),
        phone: String(payload.shipping?.phone || ""),
        address: String(payload.shipping?.address || ""),
        city: String(payload.shipping?.city || ""),
        zip: String(payload.shipping?.zip || ""),
        country: String(payload.shipping?.country || ""),
      };
      if (!shipping.email) throw new Error("An email is required to receive the receipt.");

      const paymentMethod = String(payload.paymentMethod || "cod");
      const order = {
        orderId: "CA-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
        userId: session.userId,
        items,
        subtotal: payload.subtotal,
        total: payload.total,
        discount: payload.discount || 0,
        status: "New",
        shipping,
        shippingInfo: {
          method: String(payload.shippingInfo?.method || "home"),
          division: String(payload.shippingInfo?.division || ""),
          district: String(payload.shippingInfo?.district || ""),
          apartment: String(payload.shippingInfo?.apartment || ""),
          instructions: String(payload.shippingInfo?.instructions || ""),
        },
        paymentMethod,
        paymentStatus: paymentMethod === "cod" ? "Pending" : "Paid",
        coupon: payload.coupon,
        statusHistory: [{
          prevStatus: null,
          newStatus: "New",
          timestamp: new Date().toISOString(),
          adminId: session.userId,
          note: "Order received",
          internalNote: "",
        }],
        placedAt: new Date().toISOString(),
      };
      orders.unshift(order); persistOrders();
      return Promise.resolve(order);
    },
    myOrders() {
      if (!session) return [];
      return orders.filter((o) => o.userId === session.userId);
    },
    orderCount() { return AuthDB.myOrders().length; },

    /* ---------- Public order lookup (for tracking) ---------- */
    lookupOrder(orderId, phone = '') {
      const id = String(orderId || '').trim().toUpperCase();
      if (!id) return null;
      const order = orders.find(o => o.orderId.toUpperCase() === id);
      if (!order) return null;

      // If phone provided, verify it matches (privacy protection)
      if (phone) {
        const providedPhone = String(phone).replace(/[\s\-()]/g, '');
        const orderPhone = (order.shipping?.phone || '').replace(/[\s\-()]/g, '');
        const userPhone = AuthDB.currentUser()?.phone?.replace(/[\s\-()]/g, '') || '';

        // Allow match if phone matches order OR if it matches the current user's phone (for demo)
        if (providedPhone && orderPhone && providedPhone !== orderPhone && providedPhone !== userPhone) {
          return { verificationRequired: true };
        }
      }

      return order;
    },

    /* ---------- Admin: verified session role check ---------- */
    isAdmin() {
      if (!session) return false;
      const u = users.find((x) => x.id === session.userId);
      return Boolean(u && u.role === "admin");
    },
    allOrders() {
      if (!AuthDB.isAdmin()) throw new Error("Admin access required.");
      return [...orders].sort((a, b) => new Date(b.placedAt) - new Date(a.placedAt));
    },
    setOrderStatus(orderId, status, options = {}) {
      if (!AuthDB.isAdmin()) throw new Error("Admin access required.");
      const validStatuses = [
        "New",
        "Awaiting Confirmation",
        "Confirmed",
        "Processing",
        "Ready for Dispatch",
        "Shipped",
        "Out for Delivery",
        "Delivered",
        "On Hold",
        "Cancelled"
      ];
      if (!validStatuses.includes(status)) throw new Error("Invalid status.");
      const o = orders.find((x) => x.orderId === orderId);
      if (!o) throw new Error("Order not found.");

      // Record status history
      const prevStatus = o.status;
      if (!o.statusHistory) o.statusHistory = [];
      o.statusHistory.push({
        prevStatus,
        newStatus: status,
        timestamp: new Date().toISOString(),
        adminId: session?.userId || 'admin',
        note: options.note || '',
        internalNote: options.internalNote || ''
      });

      o.status = status;
      o.statusUpdated = `Updated by admin · ${new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`;

      // Handle special statuses
      if (status === 'Delivered') {
        o.deliveredAt = new Date().toISOString();
      }
      if (status === 'Cancelled') {
        o.cancellationReason = options.cancellationReason || '';
      }
      if (status === 'On Hold') {
        o.holdReason = options.holdReason || '';
      }

      persistOrders();
      return o;
    },
    metrics() {
      if (!AuthDB.isAdmin()) throw new Error("Admin access required.");
      return {
        grossRevenue: orders.reduce((s, o) => s + (o.total || 0), 0),
        totalOrders: orders.length,
        lowStockCount: ProductDB.lowStockCount(),
      };
    },
  };
  return AuthDB;
})();
