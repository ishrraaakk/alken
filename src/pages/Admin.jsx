import { useState, useEffect } from 'react';

const ADMIN_SHELL = 'grid min-h-[calc(100dvh-var(--nav-height))] place-items-center bg-porcelain px-gutter py-[var(--space-block)] max-md:max-w-[100vw]';
const ADMIN_CARD = 'box-border w-[min(1080px,100%)] border border-divider bg-surface p-[clamp(2rem,5vw,3.5rem)] max-md:w-full max-md:overflow-hidden max-md:px-4 max-md:py-6';
const ADMIN_EYEBROW = 'mb-3 text-[var(--text-caption)] font-semibold tracking-[0.18em] uppercase text-charcoal-mute';
const ADMIN_TITLE = 'mb-[0.6rem] text-[var(--text-h1)] font-bold tracking-[var(--tracking-display)] max-md:text-2xl';
const ADMIN_SUB = 'mb-9 max-w-[52ch] text-charcoal-soft max-md:mb-7 max-md:text-[0.92rem]';
const BTN_SM =
  'inline-flex cursor-pointer items-center justify-center rounded-sm border border-charcoal bg-charcoal px-3 py-2 text-[0.72rem] font-bold tracking-[0.06em] uppercase text-porcelain transition-colors hover:bg-accent-hover max-md:min-h-11';
const BTN_SM_GHOST =
  'inline-flex cursor-pointer items-center justify-center rounded-sm border border-charcoal bg-surface px-3 py-2 text-[0.72rem] font-bold tracking-[0.06em] uppercase text-charcoal transition-colors hover:bg-charcoal hover:text-porcelain max-md:min-h-11';
const BTN_VIEW =
  'inline-flex cursor-pointer items-center justify-center rounded border border-divider bg-transparent px-2 py-1 text-[0.7rem] font-semibold text-charcoal-soft transition-colors hover:border-accent hover:bg-accent hover:text-porcelain max-md:min-h-11';
const ORDER_STATS =
  'mb-6 grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-4 rounded-lg border border-divider bg-surface p-4';
const ORDER_STAT = 'flex flex-col items-center gap-1 rounded-md bg-porcelain p-3';
const ORDER_STAT_VALUE = 'text-[1.75rem] font-bold leading-none text-accent';
const ORDER_STAT_LABEL = 'text-[0.7rem] font-semibold tracking-[0.08em] uppercase text-charcoal-mute';
const ADMIN_TABLE =
  'w-full min-w-[640px] border-collapse text-[0.88rem] max-md:block max-md:min-w-0 [&_td_strong]:font-semibold [&_td_small]:text-[0.7rem] [&_td_small]:text-charcoal-mute [&_tr:last-child_td]:border-b-0';
const ADMIN_TH =
  'whitespace-nowrap border-b border-divider bg-surface px-4 py-3 text-left align-middle text-[0.7rem] font-bold tracking-[0.08em] uppercase text-charcoal-mute';
const ADMIN_TD =
  'border-b border-divider px-4 py-[0.85rem] align-middle max-md:flex max-md:min-w-0 max-md:items-center max-md:justify-between max-md:gap-4 max-md:border-b max-md:border-divider max-md:px-0 max-md:py-[0.45rem] max-md:text-[0.85rem] max-md:whitespace-normal max-md:box-border max-md:before:shrink-0 max-md:before:text-[0.68rem] max-md:before:font-bold max-md:before:tracking-[0.12em] max-md:before:uppercase max-md:before:text-charcoal-mute max-md:before:content-[attr(data-label)] max-md:last:border-b-0 max-md:[&>*]:min-w-0 max-md:[&>*]:break-words max-md:[&>*]:text-right';
const ADMIN_TR =
  'cursor-pointer transition-colors hover:bg-porcelain-soft max-md:flex max-md:flex-col max-md:gap-0 max-md:border max-md:border-divider max-md:bg-surface max-md:p-4 max-md:pb-[0.9rem] max-md:box-border max-md:hover:bg-surface';
const STATUS_BADGE_TABLE =
  'inline-flex items-center whitespace-nowrap rounded-full px-[0.6rem] py-1 text-[0.65rem] font-semibold tracking-[0.04em] uppercase';
const STATUS_BADGE_DETAIL =
  'inline-flex items-center whitespace-nowrap rounded-full px-2 py-[0.2rem] text-[0.7rem] font-semibold tracking-[0.04em] uppercase';

const STATUS_BADGE_COLORS = {
  new: 'bg-accent/15 text-accent',
  'awaiting-confirmation': 'bg-accent/15 text-accent',
  confirmed: 'bg-success/15 text-ok-text',
  processing: 'bg-[rgba(249,115,22,0.15)] text-warn-text',
  'ready-for-dispatch': 'bg-[rgba(249,115,22,0.15)] text-warn-text',
  shipped: 'bg-[rgba(59,130,246,0.15)] text-info-text',
  'out-for-delivery': 'bg-[rgba(59,130,246,0.15)] text-info-text',
  delivered: 'bg-success/15 text-ok-text',
  'on-hold': 'bg-[rgba(249,115,22,0.15)] text-warn-text',
  cancelled: 'bg-error/15 text-error-text',
  pending: 'bg-[rgba(249,115,22,0.15)] text-warn-text',
  paid: 'bg-success/15 text-ok-text',
};

function statusSlug(status) {
  return status?.toLowerCase().replace(/\s+/g, '-') || '';
}

function statusBadgeClass(status, variant = 'table') {
  const colors = STATUS_BADGE_COLORS[statusSlug(status)] || 'bg-porcelain-soft text-charcoal-soft';
  const base = variant === 'detail' ? STATUS_BADGE_DETAIL : STATUS_BADGE_TABLE;
  return `${base} ${colors}`;
}

function paymentStatusColorClass(paymentStatus, paymentMethod) {
  const label = paymentStatus || (paymentMethod === 'cod' ? 'Cash on Delivery' : 'Pending');
  if (/paid/i.test(label)) return 'text-ok-text';
  if (/pending|cash on delivery/i.test(label)) return 'text-warn-text';
  return 'text-charcoal';
}

import { ProductDB, LOW_STOCK_THRESHOLD, CANONICAL_CATEGORIES } from '../lib/database';
import { AuthDB } from '../lib/auth';
import GlideSelect from '../components/GlideSelect';
import AnimatedIcon from '../components/AnimatedIcon';
import { formatPrice } from '../lib/format';

export default function Admin({ onNavigate }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [renderKey, setRenderKey] = useState(0);
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({ title: '', description: '', price: '', category: CANONICAL_CATEGORIES[16] || 'Home', stock: '10', imageUrl: '' });
  const [addError, setAddError] = useState('');
  const [, force] = useState(0);

  if (!AuthDB.isAdmin()) {
    return (
      <main className={ADMIN_SHELL}>
        <div className="w-[min(880px,100%)] border border-divider bg-surface p-[clamp(2rem,5vw,3.5rem)]">
          <h2 className={ADMIN_TITLE}>Admin Access Required</h2>
          <p className={ADMIN_SUB}>This panel is restricted to authorized staff only.</p>
          <div className="mt-8 flex flex-wrap gap-3 max-md:flex-col max-md:[&_.btn]:min-h-12 max-md:[&_.btn]:w-full max-md:[&_.btn]:justify-center">
            <button className="btn btn--primary btn--large" onClick={() => onNavigate('account')}>Sign In as Admin</button>
            <button className="btn btn--ghost btn--large" onClick={() => onNavigate('home')}>Back to Home</button>
          </div>
        </div>
      </main>
    );
  }

  const metrics = AuthDB.metrics();
  const allOrders = AuthDB.allOrders();

  const FILTER_OPTIONS = ['All','New','Awaiting Confirmation','Confirmed','Processing','Ready for Dispatch','Shipped','Out for Delivery','Delivered','On Hold','Cancelled'];

  // Compute counts for each filter option
  const filterCounts = FILTER_OPTIONS.map((f) => {
    if (f === 'All') return { label: f, count: allOrders.length };
    if (f === 'New / Awaiting') return { label: f, count: allOrders.filter(o => o.status === 'New' || o.status === 'Awaiting Confirmation').length };
    if (f === 'Processing') return { label: f, count: allOrders.filter(o => o.status === 'Confirmed' || o.status === 'Processing' || o.status === 'Ready for Dispatch').length };
    if (f === 'Shipped / Out for Delivery') return { label: f, count: allOrders.filter(o => o.status === 'Shipped' || o.status === 'Out for Delivery').length };
    return { label: f, count: allOrders.filter(o => o.status === f).length };
  });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetailOpen, setOrderDetailOpen] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [internalNote, setInternalNote] = useState('');

  // Listen for storage changes from other tabs (e.g., when new orders are placed)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'alken_orders' || e.key === 'alken_users') {
        setRenderKey((k) => k + 1);
        force((n) => n + 1);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const filteredOrders = allOrders.filter((o) =>
    (filter === 'All' || o.status === filter) &&
    (!search || (o.orderId + ' ' + (o.shipping?.firstName || '') + ' ' + (o.shipping?.email || '')).toLowerCase().includes(search))
  );
  const products = ProductDB.list('All');
  const tickets = (() => { try { return JSON.parse(localStorage.getItem('alken_repair_requests') || '[]'); } catch (_) { return []; } })();
  const messages = (() => { try { return JSON.parse(localStorage.getItem('alken_contact_messages') || '[]'); } catch (_) { return []; } })();

  const refresh = () => { setRenderKey((k) => k + 1); force((n) => n + 1); };

  const [invDrafts, setInvDrafts] = useState({});

  const handleSaveInv = (id) => {
    const stockEl = document.querySelector(`[data-stock="${id}"]`);
    const priceEl = document.querySelector(`[data-price="${id}"]`);
    const imageEl = document.querySelector(`[data-image="${id}"]`);
    if (!stockEl || !priceEl) return;
    const stock = Number(stockEl.value);
    const price = Number(priceEl.value);
    const image = imageEl ? imageEl.value : '';
    const category = invDrafts[id];
    ProductDB.setStock(id, stock); ProductDB.setPrice(id, price);
    if (image) ProductDB.setImage(id, image);
    if (category) ProductDB.setCategory(id, category);
    refresh();
  };

  const handleRemove = (id, title) => {
    if (!window.confirm(`Remove "${title}" (${id}) from the store? This can be undone by re-adding the product.`)) return;
    if (ProductDB.removeProduct(id)) { refresh(); }
    else alert('Could not remove product.');
  };

  const handleAddOpen = () => { setAddOpen(!addOpen); setAddError(''); };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    const title = addForm.title.trim();
    if (!title) { setAddError('Product name is required.'); return; }
    if (!addForm.price || Number(addForm.price) <= 0) { setAddError('A valid price is required.'); return; }
    if (addForm.stock === '' || Number(addForm.stock) < 0) { setAddError('A valid stock number is required.'); return; }
    if (!addForm.category) { setAddError('Pick a category.'); return; }
    try {
      const p = ProductDB.addProduct({
        title,
        description: addForm.description.trim(),
        price: Number(addForm.price),
        category: addForm.category,
        imageUrl: addForm.imageUrl.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80&auto=format&fit=crop',
        stock: Number(addForm.stock),
      });
      setAddForm({ title: '', description: '', price: '', category: CANONICAL_CATEGORIES[16] || 'Home', stock: '10', imageUrl: '' });
      setAddError('');
      setAddOpen(false);
      refresh();
      alert(`Added "${p.title}" (${p.id}).`);
    } catch (err) {
      setAddError(err.message || 'Could not add product.');
    }
  };

  const handleTicketStatus = (id, status) => {
    try {
      const list = JSON.parse(localStorage.getItem('alken_repair_requests') || '[]');
      const updated = list.map((t) => (t.id === id ? { ...t, status, statusUpdated: new Date().toISOString() } : t));
      localStorage.setItem('alken_repair_requests', JSON.stringify(updated));
      refresh();
    } catch (_) { alert('Could not update ticket.'); }
  };

  const handleTicketRemove = (id) => {
    if (!window.confirm(`Delete repair request ${id}?`)) return;
    try {
      const list = JSON.parse(localStorage.getItem('alken_repair_requests') || '[]');
      localStorage.setItem('alken_repair_requests', JSON.stringify(list.filter((t) => t.id !== id)));
      refresh();
    } catch (_) { alert('Could not delete ticket.'); }
  };

  const handleMessageStatus = (id, status) => {
    try {
      const list = JSON.parse(localStorage.getItem('alken_contact_messages') || '[]');
      const updated = list.map((m) => (m.id === id ? { ...m, status } : m));
      localStorage.setItem('alken_contact_messages', JSON.stringify(updated));
      refresh();
    } catch (_) { alert('Could not update message.'); }
  };

  const handleMessageRemove = (id) => {
    if (!window.confirm(`Delete message ${id}?`)) return;
    try {
      const list = JSON.parse(localStorage.getItem('alken_contact_messages') || '[]');
      localStorage.setItem('alken_contact_messages', JSON.stringify(list.filter((m) => m.id !== id)));
      refresh();
    } catch (_) { alert('Could not delete message.'); }
  };

  const renderMainContent = () => (
    <main className={ADMIN_SHELL} aria-labelledby="admin-title">
      <div className={ADMIN_CARD} key={renderKey}>
        <p className={ADMIN_EYEBROW}>Admin Dashboard</p>
        <h2 className={ADMIN_TITLE} id="admin-title">Store Performance</h2>
        <p className={ADMIN_SUB}>Live overview across every customer order, plus inventory and product controls.</p>

        <div className="mb-10 grid grid-cols-3 gap-px border border-divider bg-divider max-md:grid-cols-1 max-[960px]:grid-cols-2">
          <div className="bg-surface p-[1.8rem] max-md:px-4 max-md:py-5"><p className="mb-2.5 text-[0.72rem] font-semibold tracking-[0.14em] uppercase text-charcoal-mute">Total Gross Sales Revenue</p><p className="text-[2.1rem] font-bold leading-tight tracking-[var(--tracking-display)] max-md:break-words max-md:text-[1.7rem]">{formatPrice(metrics.grossRevenue)}</p><p className="mt-2 text-[0.85rem] text-charcoal-soft">Across {metrics.totalOrders} orders</p></div>
          <div className="bg-surface p-[1.8rem] max-md:px-4 max-md:py-5"><p className="mb-2.5 text-[0.72rem] font-semibold tracking-[0.14em] uppercase text-charcoal-mute">Total Orders Processed</p><p className="text-[2.1rem] font-bold leading-tight tracking-[var(--tracking-display)] max-md:break-words max-md:text-[1.7rem]">{metrics.totalOrders}</p><p className="mt-2 text-[0.85rem] text-charcoal-soft">All customers, all time</p></div>
          <div className="bg-surface p-[1.8rem] max-md:col-span-2 max-md:px-4 max-md:py-5 lg:col-span-1"><p className="mb-2.5 text-[0.72rem] font-semibold tracking-[0.14em] uppercase text-charcoal-mute">Low Stock Alerts</p><p className="text-[2.1rem] font-bold leading-tight tracking-[var(--tracking-display)] text-error-text max-md:break-words max-md:text-[1.7rem]">{metrics.lowStockCount}</p><p className="mt-2 text-[0.85rem] text-charcoal-soft">Products at ≤ {LOW_STOCK_THRESHOLD} units</p></div>
        </div>

        <div className="mb-8 border border-divider-strong bg-porcelain-soft px-[1.1rem] py-[0.9rem] text-[0.85rem] leading-relaxed text-charcoal-soft max-md:mb-6 [&_strong]:text-[0.75rem] [&_strong]:font-bold [&_strong]:uppercase [&_strong]:tracking-[0.06em] [&_strong]:text-charcoal" role="note">
          <strong>Admin:</strong> Counts include all stored accounts. Orders and repair requests are synced in real time.
          Low stock alerts trigger at {LOW_STOCK_THRESHOLD} units. Use the controls below to update order status, edit inventory, or manage products.
        </div>

        <div className="mt-11 first:mt-0">
          <h3 className="mb-5 text-[0.95rem] font-bold tracking-[0.1em] uppercase">Order Management</h3>

          <div className={ORDER_STATS}>
            <div className={ORDER_STAT}>
              <span className={ORDER_STAT_VALUE}>{allOrders.length}</span>
              <span className={ORDER_STAT_LABEL}>Total Orders</span>
            </div>
            <div className={ORDER_STAT}>
              <span className={ORDER_STAT_VALUE}>{allOrders.filter(o => o.status === 'New' || o.status === 'Awaiting Confirmation').length}</span>
              <span className={ORDER_STAT_LABEL}>New / Awaiting</span>
            </div>
            <div className={ORDER_STAT}>
              <span className={ORDER_STAT_VALUE}>{allOrders.filter(o => o.status === 'Confirmed' || o.status === 'Processing' || o.status === 'Ready for Dispatch').length}</span>
              <span className={ORDER_STAT_LABEL}>Processing</span>
            </div>
            <div className={ORDER_STAT}>
              <span className={ORDER_STAT_VALUE}>{allOrders.filter(o => o.status === 'Shipped' || o.status === 'Out for Delivery').length}</span>
              <span className={ORDER_STAT_LABEL}>Shipped / Out for Delivery</span>
            </div>
            <div className={ORDER_STAT}>
              <span className={ORDER_STAT_VALUE}>{allOrders.filter(o => o.status === 'Delivered').length}</span>
              <span className={ORDER_STAT_LABEL}>Delivered</span>
            </div>
            <div className={ORDER_STAT}>
              <span className={ORDER_STAT_VALUE}>{allOrders.filter(o => o.status === 'Cancelled').length}</span>
              <span className={ORDER_STAT_LABEL}>Cancelled</span>
            </div>
            <div className={ORDER_STAT}>
              <span className={ORDER_STAT_VALUE}>{allOrders.filter(o => o.paymentStatus === 'Pending' || (o.paymentMethod === 'cod' && o.paymentStatus !== 'Paid')).length}</span>
              <span className={ORDER_STAT_LABEL}>Pending Payments</span>
            </div>
          </div>

          <div className="mb-5 flex flex-wrap items-center gap-3 max-md:flex-col max-md:items-stretch">
            <div className="min-w-[260px] flex-[1_1_260px] max-md:w-full">
              <input
                type="search"
                className="h-11 w-full rounded-full border border-divider-strong bg-surface px-4 text-[0.9rem] text-charcoal placeholder:text-charcoal-mute placeholder:opacity-90 focus:border-charcoal focus:outline-none"
                placeholder="Search order # / customer / email…"
                value={search}
                onChange={(e) => setSearch(e.target.value.toLowerCase())}
              />
            </div>
            <div className="w-full max-md:overflow-x-auto max-md:pb-1">
              <div className="flex flex-wrap items-center gap-1.5 max-md:flex-nowrap max-md:snap-x max-md:snap-mandatory max-md:overflow-x-auto max-md:px-4 max-md:[&::-webkit-scrollbar]:hidden">
                {FILTER_OPTIONS.map((s) => {
                  const countObj = filterCounts.find(c => c.label === s);
                  const count = countObj ? countObj.count : 0;
                  const active = filter === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      className={`inline-flex h-[34px] shrink-0 snap-start items-center gap-1.5 whitespace-nowrap rounded-full border px-3 font-sans text-[0.72rem] font-semibold tracking-wide uppercase transition-all max-md:min-h-10 max-md:px-4 ${
                        active
                          ? 'border-accent bg-accent text-porcelain hover:border-accent-hover hover:bg-accent-hover'
                          : 'border-divider-strong bg-surface text-charcoal-soft hover:border-accent hover:bg-porcelain-soft hover:text-charcoal'
                      }`}
                      onClick={() => setFilter(s)}
                    >
                      {s}
                      {count > 0 && (
                        <span
                          className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[0.62rem] font-bold ${
                            active ? 'bg-porcelain text-accent' : 'bg-charcoal text-porcelain'
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="overflow-x-auto border border-divider bg-surface max-md:border-0 max-md:bg-transparent max-md:overflow-visible">
            <table className={ADMIN_TABLE}>
              <thead className="max-md:hidden"><tr><th className={ADMIN_TH}>Order</th><th className={ADMIN_TH}>Customer</th><th className={ADMIN_TH}>Phone</th><th className={ADMIN_TH}>Products</th><th className={ADMIN_TH}>Date</th><th className={ADMIN_TH}>Total</th><th className={ADMIN_TH}>Payment</th><th className={ADMIN_TH}>Status</th><th className={ADMIN_TH}>Action</th></tr></thead>
              <tbody className="max-md:flex max-md:flex-col max-md:gap-4">
                {filteredOrders.map((o) => (
                  <tr key={o.orderId} className={ADMIN_TR} onClick={() => { setSelectedOrder(o); setOrderDetailOpen(true); }}>
                    <td className={ADMIN_TD} data-label="Order"><strong>{o.orderId}</strong></td>
                    <td className={ADMIN_TD} data-label="Customer">{o.shipping?.firstName || 'Customer'} {o.shipping?.lastName || ''}<br /><small>{o.shipping?.email || ''}</small></td>
                    <td className={ADMIN_TD} data-label="Phone">{o.shipping?.phone || '—'}</td>
                    <td className={ADMIN_TD} data-label="Products">{o.items?.length} item{ o.items?.length !== 1 ? 's' : '' }</td>
                    <td className={ADMIN_TD} data-label="Date">{new Date(o.placedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td className={ADMIN_TD} data-label="Total"><strong>{formatPrice(o.total)}</strong></td>
                    <td className={ADMIN_TD} data-label="Payment">
                      {o.paymentMethod === 'cod' ? (
                        <span className="font-semibold text-warn-text">COD</span>
                      ) : (
                        <span className="font-semibold text-info-text">{o.paymentMethod?.toUpperCase()}</span>
                      )}
                    </td>
                    <td className={ADMIN_TD} data-label="Status">
                      <span className={statusBadgeClass(o.status)}>
                        {o.status}
                      </span>
                    </td>
                    <td className={ADMIN_TD} data-label="Action">
                      <button
                        type="button"
                        className={BTN_VIEW}
                        onClick={(e) => { e.stopPropagation(); setSelectedOrder(o); setOrderDetailOpen(true); }}
                        aria-label="View order details"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredOrders.length === 0 && <p className="px-4 py-8 text-center text-[0.9rem] text-charcoal-mute">No orders match this filter.</p>}
          </div>

          <div className="mt-4 flex flex-wrap gap-2 max-md:flex-col max-md:[&_button]:w-full max-md:[&_button]:justify-center">
            <button type="button" className={BTN_SM_GHOST} onClick={() => { AuthDB.allOrders().forEach((o) => { if (!['Delivered', 'Cancelled'].includes(o.status)) AuthDB.setOrderStatus(o.orderId, 'Shipped', { note: 'Bulk action: marked shipped' }); }); refresh(); }}>Mark all shipped ready</button>
            <button type="button" className={BTN_SM_GHOST} onClick={() => { AuthDB.allOrders().forEach((o) => { if (!['Delivered', 'Cancelled'].includes(o.status)) AuthDB.setOrderStatus(o.orderId, 'Delivered', { note: 'Bulk action: marked delivered' }); }); refresh(); }}>Mark all delivered</button>
          </div>
        </div>

        <div className="mt-11">
          <h3 className="mb-5 text-[0.95rem] font-bold tracking-[0.1em] uppercase">Products — Add / Remove</h3>
          <p className="mb-5 text-[0.9rem] text-charcoal-soft">Add a new product to the store, edit stock/price, or remove a product entirely.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={BTN_SM} onClick={handleAddOpen}>{addOpen ? 'Cancel' : '+ Add Product'}</button>
          </div>

          {addOpen && (
            <form className="mt-5 border border-divider bg-surface p-[1.6rem]" onSubmit={handleAddSubmit}>
              {addError && <div className="mb-6 block border border-error bg-error/10 px-4 py-[0.8rem] text-[0.9rem] text-error-text" role="alert">{addError}</div>}
              <div className="grid grid-cols-1 gap-2 [&_.field_input]:h-12 [&_.field_input]:rounded-sm [&_.field_input]:border-divider-strong [&_.field_input]:bg-porcelain-soft [&_.field_textarea]:min-h-[72px] [&_.field_textarea]:resize-y [&_.field_input:focus]:border-accent [&_.field_textarea:focus]:border-accent [&_input]:h-12 [&_textarea]:min-h-[72px] [&_input]:rounded-sm [&_input]:border-divider-strong [&_input]:bg-porcelain-soft [&_input:focus]:border-accent [&_textarea:focus]:border-accent">
                <div className="field"><label>Product name *</label><input type="text" value={addForm.title} onChange={(e) => setAddForm({ ...addForm, title: e.target.value })} required placeholder="e.g. Halo 75 Mechanical Keyboard" /></div>
                <div className="field-row">
                  <div className="field"><label>Price (BDT) *</label><input type="number" min="0.01" step="0.01" value={addForm.price} onChange={(e) => setAddForm({ ...addForm, price: e.target.value })} required placeholder="149" /></div>
                  <div className="field"><label>Stock *</label><input type="number" min="0" step="1" value={addForm.stock} onChange={(e) => setAddForm({ ...addForm, stock: e.target.value })} required placeholder="10" /></div>
                </div>
                <div className="field"><label>Category *</label>
                  <GlideSelect options={CANONICAL_CATEGORIES.map((c) => c)} value={addForm.category} onChange={(val) => setAddForm({ ...addForm, category: val })} ariaLabel="Category" />
                </div>
                <div className="field"><label>Description</label><textarea rows="2" value={addForm.description} onChange={(e) => setAddForm({ ...addForm, description: e.target.value })} placeholder="Short description shown on the card…" /></div>
                <div className="field"><label>Image URL (optional)</label><input type="url" value={addForm.imageUrl} onChange={(e) => setAddForm({ ...addForm, imageUrl: e.target.value })} placeholder="https://…" /></div>
              </div>
              <div className="mt-7 flex flex-wrap justify-start gap-3">
                <button type="submit" className="btn btn--primary btn--large">Add Product</button>
              </div>
            </form>
          )}
        </div>

        <div className="mt-11">
          <h3 className="mb-5 text-[0.95rem] font-bold tracking-[0.1em] uppercase">Inventory Tracking</h3>
          <div className="grid grid-cols-3 items-start gap-4 max-[960px]:grid-cols-2 max-md:grid-cols-1">
            {products.map((p) => (
              <div key={p.id} className={`box-border min-w-0 border border-divider bg-surface p-[1.15rem] max-md:max-w-full max-md:overflow-hidden ${p.stock === 0 ? 'border-error-text' : ''}`}>
                <div className="mb-2.5 flex items-start justify-between gap-3">
                  <img className="size-11 shrink-0 border border-divider object-cover max-md:size-[52px]" src={p.imageUrl} alt="" loading="lazy" />
                  <div className="min-w-0"><p className="text-[0.92rem] font-semibold leading-snug">{p.title}</p><p className="text-[0.72rem] tracking-wide text-charcoal-mute">{p.id} · {p.category}</p></div>
                </div>
                <div className="mt-3.5 grid grid-cols-2 gap-3 max-md:gap-2.5">
                  <div><label className="mb-[0.35rem] block text-[0.66rem] font-bold tracking-[0.12em] uppercase text-charcoal-mute">Stock</label><input className="box-border h-[38px] w-full rounded-sm border border-divider-strong bg-surface px-2.5 text-[0.9rem] text-charcoal focus:border-charcoal focus:outline-none max-md:h-12 max-md:text-base" type="number" min="0" defaultValue={p.stock} data-stock={p.id} /></div>
                  <div><label className="mb-[0.35rem] block text-[0.66rem] font-bold tracking-[0.12em] uppercase text-charcoal-mute">Price</label><input className="box-border h-[38px] w-full rounded-sm border border-divider-strong bg-surface px-2.5 text-[0.9rem] text-charcoal focus:border-charcoal focus:outline-none max-md:h-12 max-md:text-base" type="number" min="0" defaultValue={p.price} data-price={p.id} /></div>
                </div>
                <div className="mt-3.5 grid grid-cols-1 gap-3">
                  <div><label className="mb-[0.35rem] block text-[0.66rem] font-bold tracking-[0.12em] uppercase text-charcoal-mute">Image URL</label><input className="box-border h-[38px] w-full min-w-0 rounded-sm border border-divider-strong bg-surface px-2.5 text-[0.9rem] text-charcoal focus:border-charcoal focus:outline-none max-md:h-12" type="text" defaultValue={p.imageUrl} data-image={p.id} placeholder="https://…" /></div>
                  <div><label className="mb-[0.35rem] block text-[0.66rem] font-bold tracking-[0.12em] uppercase text-charcoal-mute">Category</label>
                    <GlideSelect
                      options={CANONICAL_CATEGORIES.map((c) => ({ value: c, label: c }))}
                      value={invDrafts[p.id] ?? p.category}
                      onChange={(val) => setInvDrafts((d) => ({ ...d, [p.id]: val }))}
                      placeholder="Select a category"
                      ariaLabel={`Category for ${p.title}`}
                    />
                  </div>
                </div>
                <p className={`mt-3 text-[0.8rem] text-charcoal-soft ${p.stock === 0 ? 'text-[0.72rem] font-bold uppercase tracking-wide text-error-text' : p.stock <= LOW_STOCK_THRESHOLD ? 'font-semibold text-warn-text' : ''}`}>
                  {p.stock === 0 ? 'Out of stock' : p.stock + ' units in stock'}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 max-md:grid max-md:grid-cols-2">
                  <button type="button" className={`${BTN_SM} max-md:flex-1 max-md:justify-center`} onClick={() => handleSaveInv(p.id)}>Save</button>
                  <button type="button" className={`${BTN_SM_GHOST} max-md:flex-1 max-md:justify-center`} onClick={() => handleRemove(p.id, p.title)}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10">
          <h3 className="mb-5 text-[0.95rem] font-bold tracking-[0.1em] uppercase">Repair Requests</h3>
          <div className="flex flex-col gap-3.5">
            {tickets.length === 0 && <p className="px-4 py-8 text-center text-[0.9rem] text-charcoal-mute">No repair requests yet.</p>}
            {tickets.map((t) => (
              <article key={t.id} className={`border border-divider bg-surface px-5 py-[1.15rem] ${(t.status || '').includes('New') ? 'border-l-[3px] border-l-accent' : ''}`}>
                <div className="mb-2.5 flex flex-wrap items-center gap-3">
                  <strong className="text-[0.92rem]">{t.id}</strong>
                  <span className={`rounded-full border border-accent px-2.5 py-1 text-[0.68rem] font-bold tracking-[0.1em] uppercase text-accent ${(t.status || '').includes('New') ? 'bg-accent text-porcelain' : ''}`}>{t.status || 'New Request'}</span>
                  {t.submittedAt && <span className="ml-auto text-[0.78rem] text-charcoal-mute">{new Date(t.submittedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>}
                </div>
                <p className="mb-0.5 text-[0.95rem] font-semibold">{t.category ? `${t.category} · ${t.brand || ''} · ${t.model || ''}` : `${t.device?.category || '—'} · ${t.device?.brand || ''} · ${t.device?.model || ''}`}</p>
                <p className="mb-0.5 text-[0.86rem] text-charcoal-soft">{t.issue || t.problem?.issue || ''}</p>
                {t.description && <p className="mb-2.5 text-[0.85rem] leading-relaxed text-charcoal-soft">{t.description}</p>}
                {t.images && t.images.length > 0 && (
                  <div className="my-3 flex flex-wrap gap-2">
                    {t.images.map((imgSrc, idx) => (
                      <a key={idx} href={imgSrc} target="_blank" rel="noopener noreferrer" title="Click to view full image">
                        <img src={imgSrc} alt={`Attachment ${idx + 1}`} className="size-16 rounded-sm border border-divider-strong object-cover transition-transform hover:scale-105 hover:border-accent" />
                      </a>
                    ))}
                  </div>
                )}
                {t.imageUrl && !t.images && (
                  <div className="my-3 flex flex-wrap gap-2">
                    <a href={t.imageUrl} target="_blank" rel="noopener noreferrer" title="Click to view full image">
                      <img src={t.imageUrl} alt="Attachment" className="size-16 rounded-sm border border-divider-strong object-cover transition-transform hover:scale-105 hover:border-accent" />
                    </a>
                  </div>
                )}
                <p className="text-[0.85rem] [&_span]:text-[0.8rem] [&_span]:text-charcoal-mute">
                  <strong className="mb-0.5 block">{t.name || t.customer?.name || 'Customer'}</strong>
                  {t.phone && <a className="font-semibold tracking-wide text-charcoal no-underline hover:text-accent-hover hover:underline" href={`tel:${t.phone}`}>{t.phone}</a>}
                  {t.customer?.phone && <a className="font-semibold tracking-wide text-charcoal no-underline hover:text-accent-hover hover:underline" href={`tel:${t.customer.phone}`}>{t.customer.phone}</a>}
                  {t.email && <span> · {t.email}</span>}
                </p>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  <GlideSelect options={['New Request', 'In Progress', 'Completed', 'Cancelled']} value={t.status || 'New Request'} onChange={(val) => handleTicketStatus(t.id, val)} size="sm" ariaLabel="Ticket status" />
                  <button type="button" className={BTN_SM_GHOST} onClick={() => handleTicketRemove(t.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-10">
          <h3 className="mb-5 text-[0.95rem] font-bold tracking-[0.1em] uppercase">Contact Messages</h3>
          <div className="flex flex-col gap-3.5">
            {messages.length === 0 && <p className="px-4 py-8 text-center text-[0.9rem] text-charcoal-mute">No contact messages yet.</p>}
            {messages.map((m) => (
              <article key={m.id} className="border border-divider bg-surface px-5 py-[1.15rem]">
                <div className="mb-2.5 flex flex-wrap items-center gap-3">
                  <strong className="text-[0.92rem]">{m.id}</strong>
                  <span className="rounded-full border border-accent px-2.5 py-1 text-[0.68rem] font-bold tracking-[0.1em] uppercase text-accent">{m.status || 'New'}</span>
                  {m.submittedAt && <span className="ml-auto text-[0.78rem] text-charcoal-mute">{new Date(m.submittedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>}
                </div>
                <p className="mb-0.5 text-[0.95rem] font-semibold">{m.name} · {m.topic || 'General'}</p>
                <p className="mb-0.5 text-[0.86rem] text-charcoal-soft">{m.message}</p>
                <p className="text-[0.85rem]"><strong>{m.email}</strong></p>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  <GlideSelect options={['New', 'Read', 'Replied', 'Archived']} value={m.status || 'New'} onChange={(val) => handleMessageStatus(m.id, val)} size="sm" ariaLabel="Message status" />
                  <button type="button" className={BTN_SM_GHOST} onClick={() => handleMessageRemove(m.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 max-md:flex-col max-md:[&_.btn]:min-h-12 max-md:[&_.btn]:w-full max-md:[&_.btn]:justify-center">
          <button className="btn btn--ghost btn--large" type="button" onClick={() => onNavigate('home')}>Back to Store</button>
        </div>
      </div>
    </main>
  );

  const renderOrderDetail = () => {
    if (!orderDetailOpen || !selectedOrder) return null;

    const paymentStatusLabel =
      selectedOrder.paymentStatus || (selectedOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Pending');

    return (
      <div
        className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        onClick={() => { setOrderDetailOpen(false); setSelectedOrder(null); }}
      >
        <div
          className="max-h-[90vh] w-full max-w-[800px] overflow-y-auto rounded-xl border border-divider bg-porcelain shadow-[0_24px_48px_rgba(0,0,0,0.5)]"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="flex items-center justify-between rounded-t-xl border-b border-divider bg-surface px-6 py-4">
            <h3 className="text-[1.1rem] font-bold text-charcoal">Order <strong>{selectedOrder.orderId}</strong></h3>
            <button
              type="button"
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-charcoal-mute transition-colors hover:bg-porcelain-soft hover:text-charcoal"
              onClick={() => { setOrderDetailOpen(false); setSelectedOrder(null); }}
              aria-label="Close order details"
            >
              <AnimatedIcon name="close" size={24} />
            </button>
          </header>

          <div className="max-h-[calc(90vh-160px)] overflow-y-auto p-6">
            <section className="mb-6 border-b border-divider pb-6">
              <h4 className="mb-4 text-[0.85rem] font-bold tracking-[0.04em] uppercase text-charcoal-mute">Customer Information</h4>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[0.65rem] font-semibold tracking-[0.08em] uppercase text-charcoal-mute">Name</span>
                  <span className="break-words text-[0.9rem] text-charcoal">
                    {selectedOrder.shipping?.firstName || ''} {selectedOrder.shipping?.lastName || ''}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[0.65rem] font-semibold tracking-[0.08em] uppercase text-charcoal-mute">Email</span>
                  <span className="break-words text-[0.9rem] text-charcoal">{selectedOrder.shipping?.email || '—'}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[0.65rem] font-semibold tracking-[0.08em] uppercase text-charcoal-mute">Phone</span>
                  <span className="break-words text-[0.9rem] text-charcoal">{selectedOrder.shipping?.phone || '—'}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[0.65rem] font-semibold tracking-[0.08em] uppercase text-charcoal-mute">Customer ID</span>
                  <span className="break-words text-[0.9rem] text-charcoal">{selectedOrder.userId || 'Guest'}</span>
                </div>
              </div>
            </section>

            <section className="mb-6 border-b border-divider pb-6">
              <h4 className="mb-4 text-[0.85rem] font-bold tracking-[0.04em] uppercase text-charcoal-mute">Delivery Information</h4>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[0.65rem] font-semibold tracking-[0.08em] uppercase text-charcoal-mute">Method</span>
                  <span className="break-words text-[0.9rem] text-charcoal">
                    {selectedOrder.shippingInfo?.method === 'pickup' ? 'Store Pickup' : 'Home Delivery'}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[0.65rem] font-semibold tracking-[0.08em] uppercase text-charcoal-mute">Address</span>
                  <span className="break-words text-[0.9rem] text-charcoal">
                    {selectedOrder.shipping?.address || ''}, {selectedOrder.shipping?.city || ''}
                    {selectedOrder.shippingInfo?.district && ', ' + selectedOrder.shippingInfo?.district}
                    {selectedOrder.shippingInfo?.division && ', ' + selectedOrder.shippingInfo?.division}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[0.65rem] font-semibold tracking-[0.08em] uppercase text-charcoal-mute">Apt/Building</span>
                  <span className="break-words text-[0.9rem] text-charcoal">{selectedOrder.shippingInfo?.apartment || '—'}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[0.65rem] font-semibold tracking-[0.08em] uppercase text-charcoal-mute">Instructions</span>
                  <span className="break-words text-[0.9rem] text-charcoal">{selectedOrder.shippingInfo?.instructions || '—'}</span>
                </div>
              </div>
            </section>

            <section className="mb-6 border-b border-divider pb-6">
              <h4 className="mb-4 text-[0.85rem] font-bold tracking-[0.04em] uppercase text-charcoal-mute">Products ({selectedOrder.items?.length || 0} items)</h4>
              <div className="flex flex-col gap-3">
                {selectedOrder.items?.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 rounded-lg border border-divider bg-surface p-4">
                    <img src={item.imageUrl} alt={item.title} className="size-16 shrink-0 rounded-md bg-porcelain-soft object-cover" loading="lazy" width="64" height="64" />
                    <div className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-charcoal">{item.title}</span>
                      <span className="mt-1 block text-[0.8rem] text-charcoal-mute">Qty: {item.qty} × {formatPrice(item.price)}</span>
                    </div>
                    <span className="whitespace-nowrap font-bold text-charcoal">{formatPrice(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-6 border-b border-divider pb-6">
              <h4 className="mb-4 text-[0.85rem] font-bold tracking-[0.04em] uppercase text-charcoal-mute">Financial Summary</h4>
              <div className="flex max-w-[300px] flex-col gap-2">
                <div className="flex justify-between border-b border-divider py-2">
                  <span>Subtotal</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between border-b border-divider py-2 text-error">
                    <span>Discount</span>
                    <span>-{formatPrice(selectedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-b border-divider py-2">
                  <span>Delivery</span>
                  <span>{selectedOrder.shippingInfo?.method === 'pickup' ? 'Free' : formatPrice(selectedOrder.total - selectedOrder.subtotal + (selectedOrder.discount || 0))}</span>
                </div>
                <div className="mt-2 flex justify-between border-t-2 border-accent pt-4 text-[1.1rem] font-bold text-charcoal">
                  <span>Total</span>
                  <span>{formatPrice(selectedOrder.total)}</span>
                </div>
              </div>
            </section>

            <section className="mb-6 border-b border-divider pb-6">
              <h4 className="mb-4 text-[0.85rem] font-bold tracking-[0.04em] uppercase text-charcoal-mute">Payment Information</h4>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[0.65rem] font-semibold tracking-[0.08em] uppercase text-charcoal-mute">Method</span>
                  <span className="break-words text-[0.9rem] text-charcoal">
                    {selectedOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : selectedOrder.paymentMethod?.toUpperCase() || '—'}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[0.65rem] font-semibold tracking-[0.08em] uppercase text-charcoal-mute">Payment Status</span>
                  <span className={`break-words text-[0.9rem] font-semibold ${paymentStatusColorClass(selectedOrder.paymentStatus, selectedOrder.paymentMethod)}`}>
                    {paymentStatusLabel}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[0.65rem] font-semibold tracking-[0.08em] uppercase text-charcoal-mute">Order Status</span>
                  <span className={statusBadgeClass(selectedOrder.status, 'detail')}>
                    {selectedOrder.status}
                  </span>
                </div>
              </div>
            </section>

            <section>
              <h4 className="mb-4 text-[0.85rem] font-bold tracking-[0.04em] uppercase text-charcoal-mute">Update Order Status</h4>
              <div className="mt-2">
                <div className="mb-4">
                  <GlideSelect
                    options={['New', 'Awaiting Confirmation', 'Confirmed', 'Processing', 'Ready for Dispatch', 'Shipped', 'Out for Delivery', 'Delivered', 'On Hold', 'Cancelled']}
                    value={selectedOrder.status}
                    onChange={(val) => {
                      AuthDB.setOrderStatus(selectedOrder.orderId, val, { note: statusNote, internalNote });
                      refresh();
                      setOrderDetailOpen(false);
                      setSelectedOrder(null);
                    }}
                    size="md"
                    ariaLabel="Order Status"
                  />
                </div>
                <div className="flex flex-col gap-4">
                  <label className="flex flex-col gap-[0.35rem]">
                    <span className="text-[0.75rem] font-semibold text-charcoal-mute">Customer Note (visible to customer)</span>
                    <textarea
                      className="min-h-[60px] w-full resize-y rounded-md border border-divider bg-porcelain px-3 py-3 font-[inherit] text-[0.85rem] text-charcoal transition-[border-color,box-shadow] focus:border-accent focus:outline-none focus:shadow-[0_0_0_2px_rgba(27,187,197,0.2)]"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="Add a note for the customer about this status change..."
                      rows="2"
                    />
                  </label>
                  <label className="flex flex-col gap-[0.35rem]">
                    <span className="text-[0.75rem] font-semibold text-charcoal-mute">Internal Note (admin only)</span>
                    <textarea
                      className="min-h-[60px] w-full resize-y rounded-md border border-divider bg-porcelain px-3 py-3 font-[inherit] text-[0.85rem] text-charcoal transition-[border-color,box-shadow] focus:border-accent focus:outline-none focus:shadow-[0_0_0_2px_rgba(27,187,197,0.2)]"
                      value={internalNote}
                      onChange={(e) => setInternalNote(e.target.value)}
                      placeholder="Add an internal note for the team..."
                      rows="2"
                    />
                  </label>
                </div>
                {selectedOrder.statusHistory && selectedOrder.statusHistory.length > 0 && (
                  <div className="mt-6 border-t border-divider pt-4">
                    <h5 className="mb-3 text-[0.85rem] font-bold text-charcoal">Status History</h5>
                    <div className="flex flex-col gap-3">
                      {selectedOrder.statusHistory.slice().reverse().map((h, idx) => (
                        <div key={idx} className="rounded-md border border-divider bg-surface p-3">
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <span className="text-[0.85rem] text-charcoal">
                              {h.prevStatus} → <strong className="text-accent">{h.newStatus}</strong>
                            </span>
                            <span className="whitespace-nowrap text-[0.7rem] text-charcoal-mute">{new Date(h.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
                          </div>
                          {h.note && <p className="mt-2 border-l-2 border-accent pl-4 text-[0.8rem] text-charcoal-soft">Customer note: {h.note}</p>}
                          {h.internalNote && <p className="mt-2 border-l-2 border-error pl-4 text-[0.8rem] italic text-error">Internal: {h.internalNote}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {renderMainContent()}
      {renderOrderDetail()}
    </>
  );
}