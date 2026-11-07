import { useState } from 'react';
import { ProductDB, LOW_STOCK_THRESHOLD, CANONICAL_CATEGORIES } from '../lib/database';
import { AuthDB } from '../lib/auth';
import GlideSelect from '../components/GlideSelect';

export default function Admin({ onNavigate }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [renderKey, setRenderKey] = useState(0);
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({ title: '', description: '', price: '', category: CANONICAL_CATEGORIES[16] || 'Home', stock: '10', imageUrl: '' });
  const [addError, setAddError] = useState('');
  const [, force] = useState(0);

  const formatPrice = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0 });

  if (!AuthDB.isAdmin()) {
    return (
      <main className="account">
        <div className="account__card">
          <h2 className="account__title">Admin Access Required</h2>
          <p className="account__sub">This panel is restricted to authorized staff only.</p>
          <div className="dash__actions">
            <button className="btn btn--primary btn--large" onClick={() => onNavigate('account')}>Sign In as Admin</button>
            <button className="btn btn--ghost btn--large" onClick={() => onNavigate('home')}>Back to Home</button>
          </div>
        </div>
      </main>
    );
  }

  const metrics = AuthDB.metrics();
  const allOrders = AuthDB.allOrders();
  const orders = allOrders.filter((o) =>
    (filter === 'All' || o.status === filter) &&
    (!search || (o.orderId + ' ' + (o.shipping?.firstName || '') + ' ' + (o.shipping?.email || '')).toLowerCase().includes(search))
  );
  const products = ProductDB.list('All');
  const tickets = (() => { try { return JSON.parse(localStorage.getItem('alken_repair_requests') || '[]'); } catch (_) { return []; } })();
  const messages = (() => { try { return JSON.parse(localStorage.getItem('alken_contact_messages') || '[]'); } catch (_) { return []; } })();

  const refresh = () => { setRenderKey((k) => k + 1); force((n) => n + 1); };

  /* React-typed category draft per product row (GlideSelect is controlled).
     Stock/price/image stay as DOM reads until "Save" so concurrent edits
     don't clobber each other. */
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

  return (
    <main className="account" aria-labelledby="admin-title">
      <div className="account__card account__card--dashboard" key={renderKey}>
        <p className="account__eyebrow">Admin Dashboard</p>
        <h2 className="account__title" id="admin-title">Store Performance</h2>
        <p className="account__sub">Live overview across every customer order, plus inventory and product controls.</p>

        <div className="admin__metrics">
          <div className="metric"><p className="metric__label">Total Gross Sales Revenue</p><p className="metric__value">{formatPrice(metrics.grossRevenue)}</p><p className="metric__sub">Across {metrics.totalOrders} orders</p></div>
          <div className="metric"><p className="metric__label">Total Orders Processed</p><p className="metric__value">{metrics.totalOrders}</p><p className="metric__sub">All customers, all time</p></div>
          <div className="metric metric--warn"><p className="metric__label">Low Stock Alerts</p><p className="metric__value">{metrics.lowStockCount}</p><p className="metric__sub">Products at ≤ {LOW_STOCK_THRESHOLD} units</p></div>
        </div>

        <div className="admin__alert-bar" role="note">
          <strong>Admin:</strong> Counts include all stored accounts. Orders and repair requests are synced in real time.
          Low stock alerts trigger at {LOW_STOCK_THRESHOLD} units. Use the controls below to update order status, edit inventory, or manage products.
        </div>

        <div className="admin__section">
          <h3 className="admin__section-title">Order Management</h3>
          <div className="admin__controls">
            <div className="admin__search">
              <input type="search" placeholder="Search order # / customer / email…" value={search} onChange={(e) => setSearch(e.target.value.toLowerCase())} />
            </div>
            <div className="admin__status-filters">
              {['All','Processing','Shipped','Delivered'].map((s) => (
                <button key={s} type="button" className={`filter-pill ${filter === s ? 'filter-pill--active' : ''}`} onClick={() => setFilter(s)}>{s}</button>
              ))}
            </div>
          </div>
          <div className="admin__table-wrap">
            <table className="admin__table">
              <thead><tr><th>Order</th><th>Customer</th><th>Payment</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.orderId}>
                    <td data-label="Order"><strong>{o.orderId}</strong></td>
                    <td data-label="Customer">{o.shipping?.firstName || 'Customer'}<br />{o.shipping?.email || ''}</td>
                    <td data-label="Payment">{o.shipping?.payment === 'cod' ? 'Cash on Delivery' : '—'}</td>
                    <td data-label="Total"><strong>{formatPrice(o.total)}</strong></td>
                    <td data-label="Status">
                      <GlideSelect
                        options={['Processing', 'Shipped', 'Delivered']}
                        value={o.status}
                        onChange={(val) => { AuthDB.setOrderStatus(o.orderId, val); refresh(); }}
                        size="sm"
                        ariaLabel="Order Status"
                       
                      />
                      {o.statusUpdated && <p className="admin__audit">{o.statusUpdated}</p>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && <p className="admin__empty">No orders match this filter.</p>}
          </div>

          <div className="admin__bulkbar" style={{ marginTop: '1rem' }}>
            <button type="button" className="btn--sm btn--sm-ghost" onClick={() => { AuthDB.allOrders().forEach((o) => { if (o.status !== 'Delivered') AuthDB.setOrderStatus(o.orderId, 'Shipped'); }); refresh(); }}>Mark all shipped ready</button>
            <button type="button" className="btn--sm btn--sm-ghost" onClick={() => { AuthDB.allOrders().forEach((o) => AuthDB.setOrderStatus(o.orderId, 'Delivered')); refresh(); }}>Mark all delivered</button>
          </div>
        </div>

        <div className="admin__section">
          <h3 className="admin__section-title">Products — Add / Remove</h3>
          <p className="admin__section-sub">Add a new product to the store, edit stock/price, or remove a product entirely.</p>
          <div className="admin__bulkbar">
            <button type="button" className="btn--sm" onClick={handleAddOpen}>{addOpen ? 'Cancel' : '+ Add Product'}</button>
          </div>

          {addOpen && (
            <form className="add-product-form" onSubmit={handleAddSubmit}>
              {addError && <div className="account__error is-show" role="alert">{addError}</div>}
              <div className="add-product-grid">
                <div className="field"><label>Product name *</label><input type="text" value={addForm.title} onChange={(e) => setAddForm({ ...addForm, title: e.target.value })} required placeholder="e.g. Halo 75 Mechanical Keyboard" /></div>
                <div className="field-row">
                  <div className="field"><label>Price (USD) *</label><input type="number" min="0.01" step="0.01" value={addForm.price} onChange={(e) => setAddForm({ ...addForm, price: e.target.value })} required placeholder="149" /></div>
                  <div className="field"><label>Stock *</label><input type="number" min="0" step="1" value={addForm.stock} onChange={(e) => setAddForm({ ...addForm, stock: e.target.value })} required placeholder="10" /></div>
                </div>
                <div className="field"><label>Category *</label>
                  <GlideSelect options={CANONICAL_CATEGORIES.map((c) => c)} value={addForm.category} onChange={(val) => setAddForm({ ...addForm, category: val })} ariaLabel="Category" />
                </div>
                <div className="field"><label>Description</label><textarea rows="2" value={addForm.description} onChange={(e) => setAddForm({ ...addForm, description: e.target.value })} placeholder="Short description shown on the card…" /></div>
                <div className="field"><label>Image URL (optional)</label><input type="url" value={addForm.imageUrl} onChange={(e) => setAddForm({ ...addForm, imageUrl: e.target.value })} placeholder="https://…" /></div>
              </div>
              <div className="repair-nav" style={{ justifyContent: 'flex-start' }}>
                <button type="submit" className="btn btn--primary btn--large">Add Product</button>
              </div>
            </form>
          )}
        </div>

        <div className="admin__section">
          <h3 className="admin__section-title">Inventory Tracking</h3>
          <div className="inventory-grid">
            {products.map((p) => (
              <div key={p.id} className={`inv-item ${p.stock === 0 ? 'is-out' : ''}`}>
                <div className="inv-item__head">
                  <img className="inv-item__thumb" src={p.imageUrl} alt="" loading="lazy" />
                  <div><p className="inv-item__name">{p.title}</p><p className="inv-item__id">{p.id} · {p.category}</p></div>
                </div>
                <div className="inv-fields">
                  <div className="inv-field"><label>Stock</label><input type="number" min="0" defaultValue={p.stock} data-stock={p.id} /></div>
                  <div className="inv-field"><label>Price</label><input type="number" min="0" defaultValue={p.price} data-price={p.id} /></div>
                </div>
                <div className="inv-fields" style={{ gridTemplateColumns: '1fr' }}>
                  <div className="inv-field"><label>Image URL</label><input type="text" defaultValue={p.imageUrl} data-image={p.id} placeholder="https://…" /></div>
                  <div className="inv-field"><label>Category</label>
                    <GlideSelect
                      options={CANONICAL_CATEGORIES.map((c) => ({ value: c, label: c }))}
                      value={invDrafts[p.id] ?? p.category}
                      onChange={(val) => setInvDrafts((d) => ({ ...d, [p.id]: val }))}
                      placeholder="Select a category"
                      ariaLabel={`Category for ${p.title}`}
                    />
                  </div>
                </div>
                <p className={`inv-stock ${p.stock === 0 ? 'inv-stock--out' : p.stock <= LOW_STOCK_THRESHOLD ? 'inv-stock--low' : ''}`}>
                  {p.stock === 0 ? 'Out of stock' : p.stock + ' units in stock'}
                </p>
                <div className="inv-actions">
                  <button type="button" className="btn--sm" onClick={() => handleSaveInv(p.id)}>Save</button>
                  <button type="button" className="btn--sm btn--sm-ghost" onClick={() => handleRemove(p.id, p.title)}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin__section" style={{ marginTop: '2.5rem' }}>
          <h3 className="admin__section-title">Repair Requests</h3>
          <div className="admin__repair-list">
            {tickets.length === 0 && <p className="admin__empty">No repair requests yet.</p>}
            {tickets.map((t) => (
              <article key={t.id} className={`admin__ticket ${(t.status || '').includes('New') ? 'admin__ticket--new' : ''}`}>
                <div className="admin__ticket-head">
                  <strong>{t.id}</strong>
                  <span className="admin__ticket-status">{t.status || 'New Request'}</span>
                  {t.submittedAt && <span className="admin__ticket-date">{new Date(t.submittedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>}
                </div>
                <p className="admin__ticket-device">{t.category ? `${t.category} · ${t.brand || ''} · ${t.model || ''}` : `${t.device?.category || '—'} · ${t.device?.brand || ''} · ${t.device?.model || ''}`}</p>
                <p className="admin__ticket-issue">{t.issue || t.problem?.issue || ''}</p>
                {t.description && <p className="admin__ticket-desc">{t.description}</p>}
                {t.images && t.images.length > 0 && (
                  <div className="admin__ticket-images">
                    {t.images.map((imgSrc, idx) => (
                      <a key={idx} href={imgSrc} target="_blank" rel="noopener noreferrer" title="Click to view full image">
                        <img src={imgSrc} alt={`Attachment ${idx + 1}`} className="admin__ticket-thumb" />
                      </a>
                    ))}
                  </div>
                )}
                {t.imageUrl && !t.images && (
                  <div className="admin__ticket-images">
                    <a href={t.imageUrl} target="_blank" rel="noopener noreferrer" title="Click to view full image">
                      <img src={t.imageUrl} alt="Attachment" className="admin__ticket-thumb" />
                    </a>
                  </div>
                )}
                <p className="admin__ticket-contact">
                  <strong>{t.name || t.customer?.name || 'Customer'}</strong>
                  {t.phone && <a className="admin__phone" href={`tel:${t.phone}`}>{t.phone}</a>}
                  {t.customer?.phone && <a className="admin__phone" href={`tel:${t.customer.phone}`}>{t.customer.phone}</a>}
                  {t.email && <span> · {t.email}</span>}
                </p>
                <div className="admin__ticket-actions">
                  <GlideSelect options={['New Request', 'In Progress', 'Completed', 'Cancelled']} value={t.status || 'New Request'} onChange={(val) => handleTicketStatus(t.id, val)} size="sm" ariaLabel="Ticket status" />
                  <button type="button" className="btn--sm btn--sm-ghost" onClick={() => handleTicketRemove(t.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="admin__section" style={{ marginTop: '2.5rem' }}>
          <h3 className="admin__section-title">Contact Messages</h3>
          <div className="admin__repair-list">
            {messages.length === 0 && <p className="admin__empty">No contact messages yet.</p>}
            {messages.map((m) => (
              <article key={m.id} className="admin__ticket">
                <div className="admin__ticket-head">
                  <strong>{m.id}</strong>
                  <span className="admin__ticket-status">{m.status || 'New'}</span>
                  {m.submittedAt && <span className="admin__ticket-date">{new Date(m.submittedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>}
                </div>
                <p className="admin__ticket-device">{m.name} · {m.topic || 'General'}</p>
                <p className="admin__ticket-issue">{m.message}</p>
                <p className="admin__ticket-contact"><strong>{m.email}</strong></p>
                <div className="admin__ticket-actions">
                  <GlideSelect options={['New', 'Read', 'Replied', 'Archived']} value={m.status || 'New'} onChange={(val) => handleMessageStatus(m.id, val)} size="sm" ariaLabel="Message status" />
                  <button type="button" className="btn--sm btn--sm-ghost" onClick={() => handleMessageRemove(m.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="dash__actions">
          <button className="btn btn--ghost btn--large" type="button" onClick={() => onNavigate('home')}>Back to Store</button>
        </div>
      </div>
    </main>
  );
}
