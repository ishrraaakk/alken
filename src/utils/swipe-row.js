/* ============================================================
   SwipeRow — vanilla-JS port of the React Bits component
   Drag (or ArrowLeft) to reveal actions; full swipe / Delete
   commits and folds. Keyboard: Arrow keys + Delete/Backspace.
   Adapted to the site's porcelain/charcoal editorial theme.
   ============================================================ */

function onContrastingText(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) return '#ffffff';
  const h = m[1].length === 3 ? [...m[1]].map((ch) => ch + ch).join('') : m[1];
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 >= 150 ? '#111111' : '#ffffff';
}

const HYST = 10, FLICK = 110, DECEL = 0.998, VMAX = 1500;
const _clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const _rubber = (o, dim, c) => (o * dim * c) / (dim + c * Math.abs(o));
const _unrubber = (y, dim, c) => (y * dim) / (c * Math.max(1, dim - Math.abs(y)));
const _project = (v) => ((v / 1000) * DECEL) / (1 - DECEL);
const _vel = (hist) => hist.length < 2 ? 0 : (((hist[hist.length - 1][1] - hist[0][1]) / Math.max(1, hist[hist.length - 1][0] - hist[0][0])) * 1000);

export class SwipeRow {
  constructor({ el, actions = [{ id: 'delete', label: 'Delete' }],
    actionColor = '#e5484d', drawerColor = '#3f3f46', rowColor = '#27272a', textColor = '#f5f5f5',
    height = 64, radius = 8, actionWidth = 80, direction = 'left', snapBounce = 0.2, resistance = 0.55,
    collapseMs = 200, commitAt = 0.6, fullSwipe = true, disabled = false,
    onAction, onCommit, closeOnAction = true, haptic = true, label = 'List item' }) {
    this.s = direction === 'left' ? -1 : 1;
    this.A = actionWidth; this.n = actions.length; this.D = this.n * this.A;
    this.c = _clamp(resistance, 0.05, 1);
    this.actions = actions; this.primary = actions[0];
    this.fullSwipe = fullSwipe; this.disabled = disabled;
    this.onAction = onAction; this.onCommit = onCommit; this.closeOnAction = closeOnAction;
    this.collapseMs = collapseMs;
    this.opts = { actionColor, drawerColor, rowColor, textColor, height, radius, direction };
    this.open = false; this.phase = 'idle'; this.heading = null; this.foldTimer = null;
    this.x = 0; this.spread = 0; this.landed = 0; this.anim = null;

    const { actionColor: ac, drawerColor: dc, rowColor: rc, textColor: tc, radius: r, height: h } = this.opts;
    el.className += ' swipe-row';
    el.dataset.direction = direction;
    el.dataset.phase = 'idle';
    if (disabled) el.dataset.disabled = '';
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', label);
    el.style.setProperty('--sr-h', h + 'px');
    el.style.setProperty('--sr-r', r + 'px');
    el.style.setProperty('--sr-a', this.A + 'px');
    el.style.setProperty('--sr-row', '#FAFAF8');            /* porcelain surface */
    el.style.setProperty('--sr-text', tc);                  /* charcoal-slate text */
    el.style.setProperty('--sr-drawer', drawerColor);
    el.style.setProperty('--sr-on-drawer', onContrastingText(drawerColor));
    el.style.setProperty('--sr-action', ac);
    el.style.setProperty('--sr-on-action', onContrastingText(ac));
    el.style.setProperty('--sr-collapse', collapseMs + 'ms');

    const rail = document.createElement('div');
    rail.className = 'swipe-row__rail';
    rail.setAttribute('aria-hidden', 'true');
    actions.slice(1).forEach((a, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'swipe-row__action';
      b.style[this.s < 0 ? 'right' : 'left'] = (i + 1) * this.A + 'px';
      b.style.background = a.color ?? drawerColor;
      b.style.color = onContrastingText(a.color ?? drawerColor);
      b.innerHTML = `<span class="swipe-row__glyph">${a.icon || ''}<span>${a.label}</span></span>`;
      b.setAttribute('tabIndex', '-1');
      b.addEventListener('click', () => this._act(a, false));
      rail.appendChild(b);
    });

    const block = document.createElement('div');
    block.className = 'swipe-row__block';
    const commitBtn = document.createElement('button');
    commitBtn.type = 'button';
    commitBtn.className = 'swipe-row__action swipe-row__action--commit';
    commitBtn.innerHTML = `<span class="swipe-row__glyph">${this.primary?.icon || '×'}<span>${this.primary?.label || ''}</span></span>`;
    commitBtn.setAttribute('tabIndex', '-1');
    commitBtn.addEventListener('click', () => this._act(this.primary, false));
    block.appendChild(commitBtn);
    rail.appendChild(block);

    const surface = document.createElement('div');
    surface.className = 'swipe-row__surface';
    while (el.firstChild) surface.appendChild(el.firstChild);
    const toggle = document.createElement('button');
    toggle.type = 'button'; toggle.className = 'swipe-row__toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = `${this.n} ${this.n === 1 ? 'action' : 'actions'}`;
    surface.appendChild(toggle);

    const clip = document.createElement('div');
    clip.className = 'swipe-row__clip';
    clip.append(rail, surface);
    el.appendChild(clip);
    const sr = document.createElement('span');
    sr.className = 'swipe-row__sr'; sr.setAttribute('aria-live', 'polite');
    el.appendChild(sr);

    this.el = el; this.rail = rail; this.surface = surface; this.toggle = toggle; this.sr = sr;
    this._commitPoint = () => Math.max(commitAt * el.offsetWidth || 360, this.D + this.A / 2);
    this._canCommit = () => this.fullSwipe && this.n > 0 && this._commitPoint() <= el.offsetWidth || false;
    this._bind();
  }

  _map(raw) {
    const W = this.el.offsetWidth || 360, D = this.D, c = this.c;
    if (raw < 0) return _rubber(raw, W, c);
    if (raw <= D) return raw;
    if (!this._canCommit()) return D + _rubber(raw - D, W, c);
    const C = this._commitPoint(), knee = D + (C - D) / c;
    return raw <= knee ? D + c * (raw - D) : C + _rubber(raw - knee, W, c);
  }
  _inv(ex) {
    const W = this.el.offsetWidth || 360, D = this.D, c = this.c;
    if (ex < 0) return _unrubber(ex, W, c);
    if (ex <= D) return ex;
    if (!this._canCommit()) return D + _unrubber(ex - D, W, c);
    const C = this._commitPoint(), knee = D + (C - D) / c;
    return ex <= C ? D + (ex - D) / c : knee + _unrubber(ex - C, W, c);
  }
  _render() {
    const tx = this.x;
    this.surface.style.transform = `translateX(${tx}px)`;
    const exposed = Math.max(0, this.s * tx);
    this.rail.style.transform = `translateX(${-this.s * Math.max(0, this.D - exposed)}px)`;
    const shift = this.spread * Math.max(0, exposed - this.A);
    this.rail.querySelector('.swipe-row__block').style.transform = `translateX(${this.s * shift}px)`;
    this.rail.querySelector('.swipe-row__action--commit').style.transform =
      `translateX(${-this.s * this.landed * (shift - ((this.el.offsetWidth || 360) - this.A) / 2)}px)`;
  }
  _animateTo(targetX, ms, ease = 'cubic-bezier(0.23,1,0.32,1)') {
    this._stop();
    const from = this.x, t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      this.x = from + (targetX - from) * (1 - Math.pow(1 - k, 3));
      this._render();
      if (k < 1) this._anim = requestAnimationFrame(step);
      else { this._anim = null; }
    };
    this._anim = requestAnimationFrame(step);
  }
  _stop() { if (this._anim) cancelAnimationFrame(this._anim); this._anim = null; }
  _setSpread(on) {
    if ((this.spread === 1) === on) return;
    this.spread = on ? 1 : 0;
    this._render();
    if (on && this.primary) {
      this.sr.textContent = `Release to ${this.primary.label}`;
      if (this.opts.haptic !== false && this._touch) navigator.vibrate?.(8);
    }
  }
  _setOpen(next) {
    this.open = next;
    this.el.dataset.open = next ? '' : undefined;
    this.toggle.setAttribute('aria-expanded', String(next));
    this.rail.setAttribute('aria-hidden', String(!next));
    this.rail.querySelectorAll('.swipe-row__action').forEach((b) => b.tabIndex = next ? 0 : -1);
  }
  _settle(target, v = 0) {
    this.heading = target;
    const overshoot = Math.abs(v) >= FLICK ? 1 : 0;
    this._animateTo(this.s * target, overshoot ? 380 : 300);
  }
  _commit(a, viaKey = false) {
    if (this.phase !== 'idle') return;
    this.phase = 'committing'; this.el.dataset.phase = 'committing';
    this.sr.textContent = a.label;
    this._setOpen(false);
    const fold = () => {
      this.phase = 'collapsing'; this.el.dataset.phase = 'collapsing';
      this.foldTimer = setTimeout(() => { this.onCommit?.(a); a.onSelect?.(); }, this.collapseMs);
    };
    if (a === this.primary) { this.spread = 1; this.landed = 1; this._render(); }
    this._animateTo(this.s * (this.el.offsetWidth || 360), 300);
    this._animDone = fold;
    setTimeout(fold, 300);
  }
  _act(a, viaKey) {
    if (this.phase !== 'idle') return;
    this.onAction?.(a);
    if (a === this.primary || a.dismiss) { this._commit(a, viaKey); return; }
    a.onSelect?.();
    if (!this.closeOnAction) return;
    this._setOpen(false); this._settle(0);
  }
  _bind() {
    const g = { current: null };
    const down = (e) => {
      if (this.disabled || this.n === 0 || this.phase !== 'idle' || g.current || e.button !== 0) return;
      if (e.target.closest('.swipe-row__action, .swipe-row__toggle, button, input')) return;
      this._stop(); this.heading = null;
      g.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, grab: null, moved: false, hist: [], touch: e.pointerType === 'touch' };
      this._touch = g.current.touch;
      try { this.surface.setPointerCapture(e.pointerId); } catch {}
    };
    const stopWatch = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
    const move = (e) => {
      const c = g.current; if (!c || c.id !== e.pointerId) return;
      if (c.grab === null) {
        const dx = e.clientX - c.x0, dy = e.clientY - c.y0;
        if (Math.abs(dx) < HYST || Math.abs(dx) < Math.abs(dy)) return;
        c.grab = this.s * (c.x0 + Math.sign(dx) * HYST) - this._inv(Math.max(0, this.s * this.x));
        c.moved = true; this.el.dataset.dragging = '';
      }
      const ex = this._map(this.s * e.clientX - c.grab);
      this.x = this.s * ex;
      c.hist.push([performance.now(), ex]); if (c.hist.length > 4) c.hist.shift();
      this._render();
      this._setSpread(this._canCommit() && ex >= this._commitPoint());
    };
    const up = (e) => {
      const c = g.current; if (!c || c.id !== e.pointerId) return;
      g.current = null; stopWatch(); delete this.el.dataset.dragging;
      try { this.surface.releasePointerCapture(e.pointerId); } catch {}
      const ex = Math.max(0, this.s * this.x), v = _vel(c.hist);
      if (!c.moved) { if (this.open) { this._setOpen(false); this._settle(0); } return; }
      if (this.primary && this._canCommit() && ex >= this._commitPoint()) { this._commit(this.primary, false); return; }
      const target = Math.abs(v) >= FLICK ? (v > 0 ? this.D : 0) : ex + _project(v) > this.D / 2 ? this.D : 0;
      this._setSpread(false); this._setOpen(target === this.D); this._settle(target, v);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    // attach down on surface + watch move/up from window (mirrors the source's watchers)
    this.surface.addEventListener('pointerdown', down);
    this.surface.addEventListener('pointermove', move);
    this.surface.addEventListener('pointerup', up);
    this.surface.addEventListener('pointercancel', up);

    this.toggle.addEventListener('keydown', (e) => {
      if (this.disabled || this.phase !== 'idle' || this.n === 0) return;
      const openKey = this.s < 0 ? 'ArrowLeft' : 'ArrowRight';
      const closeKey = this.s < 0 ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === openKey || ((e.key === 'Enter' || e.key === ' ') && !this.open)) { e.preventDefault(); this.x = this.s * this.D; this._setOpen(true); this._render(); this.sr.textContent = `${this.n} actions revealed`; }
      else if (e.key === closeKey || e.key === 'Escape' || ((e.key === 'Enter' || e.key === ' ') && this.open)) { e.preventDefault(); this.x = 0; this._setOpen(false); this._render(); }
      else if ((e.key === 'Delete' || e.key === 'Backspace') && this.open && this.primary && this._canCommit()) { e.preventDefault(); this._commit(this.primary, true); }
    });
    this.toggle.addEventListener('click', (e) => {
      if (e.detail !== 0 || this.disabled || this.phase !== 'idle' || this.n === 0) return;
      if (this.open) { this.x = 0; this._setOpen(false); } else { this.x = this.s * this.D; this._setOpen(true); }
      this._render();
    });
  }
  destroy() {
    clearTimeout(this.foldTimer); this._stop();
    this.el.classList.remove('swipe-row');
  }
}
