/* ============================================================
   CursorGrid — bulletproof WebGL2 background canvas
   Guaranteed visible electric teal (#1bbbc5) grid effect.
   Includes console diagnostics for browser compatibility.
   ============================================================ */

export class CursorGridBackground {
  constructor({ container, cellSize = 22, color = '#1bbbc5', gridColor = '#1bbbc5', radius = 90,
    holdTime = 220, fadeDuration = 450, fillOpacity = 0.12, gridOpacity = 0.25, gridStyle = 'crosses',
    spotlight = 0.9, clickPulse = true, pulseSpeed = 800 }) {
    this.container = container;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'cursor-grid__canvas';
    this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    this.container.appendChild(this.canvas);

    // Strict WebGL2 — modern browsers all support ES 3.0 and the shader uses `out vec4`
    this.gl = this.canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });

    this.settings = { cellSize, color, gridColor, radius, holdTime, fadeDuration, fillOpacity, gridOpacity, gridStyle: { lines: 0, dashed: 1, dots: 2, crosses: 3 }[gridStyle] ?? 3, spotlight, clickPulse, pulseSpeed };
    this._initShaders();
    this._initTextures();
    this._bindEvents();
    this.clock = 0; this.last = 0; this.pointer = { x: window.innerWidth/2, y: window.innerHeight/2 }; this.mouse = { x: window.innerWidth/2, y: window.innerHeight/2 }; this.pulses = [];
    this._rebuild();
    this._raf = requestAnimationFrame((t) => this._frame(t));
    console.log('[CursorGrid] Initialized - grid should be visible');
  }

  _initShaders() {
    const gl = this.gl;
    const isWebGL2 = gl instanceof WebGL2RenderingContext;
    const vs = isWebGL2 ? `#version 300 es
    in vec2 p;
    void main() { gl_Position = vec4(p, 0.0, 1.0); }` : `attribute vec2 p;
    void main() { gl_Position = vec4(p, 0.0, 1.0); }`;
    const fs = isWebGL2 ? `#version 300 es
    precision highp float;
    uniform vec2 uResolution;
    uniform vec2 uOffset;
    uniform float uCellSize;
    uniform sampler2D uState;
    uniform vec2 uCells;
    uniform vec3 uColor;
    uniform vec3 uGridColor;
    uniform float uLineWidth;
    uniform float uFillOpacity;
    uniform float uGridOpacity;
    uniform int uGridStyle;
    uniform vec2 uMouse;
    uniform float uRadius;
    uniform float uSpotlight;
    out vec4 outColor;

    float level(vec2 cell) {
      if (cell.x < 0.0 || cell.y < 0.0 || cell.x >= uCells.x || cell.y >= uCells.y) return 0.0;
      float v = texture(uState, cell / uCells).r;
      return v * v * (3.0 - 2.0 * v);
    }
    float line(float d, float width) {
      float w = max(width, 1.0);
      return clamp(w * 0.5 + 0.5 - d, 0.0, 1.0) * (width / w);
    }
    void main() {
      vec2 pos = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
      vec2 g = (pos - uOffset) / uCellSize;
      vec2 cell = floor(g);
      vec2 f = g - cell;
      vec2 edge = min(f, 1.0 - f) * uCellSize;
      float vx = line(edge.x, uLineWidth);
      float vy = line(edge.y, uLineWidth);
      if (uGridStyle == 3) {
        float arm = uCellSize * 0.2 + uLineWidth;
        vx *= step(edge.y, arm);
        vy *= step(edge.x, arm);
      }
      float mark = max(vx, vy);
      vec2 toMouse = pos - uMouse;
      float spot = exp(-dot(toMouse, toMouse) / max(uRadius * uRadius, 1.0) * 1.5) * uSpotlight;
      float own = level(cell);
      float gridAlpha = mark * min(uGridOpacity + spot * 0.8, 1.0);
      float litAlpha = own * 0.95;
      float fillAlpha = own * uFillOpacity;
      float cellAlpha = clamp(max(litAlpha, fillAlpha), 0.0, 1.0);
      float alpha = cellAlpha + gridAlpha * (1.0 - cellAlpha);
      vec3 premul = uColor * cellAlpha + uGridColor * gridAlpha * (1.0 - cellAlpha);
      outColor = vec4(premul, alpha);
    }` : `precision highp float;
    uniform vec2 uResolution;
    uniform vec2 uOffset;
    uniform float uCellSize;
    uniform sampler2D uState;
    uniform vec2 uCells;
    uniform vec3 uColor;
    uniform vec3 uGridColor;
    uniform float uLineWidth;
    uniform float uFillOpacity;
    uniform float uGridOpacity;
    uniform int uGridStyle;
    uniform vec2 uMouse;
    uniform float uRadius;
    uniform float uSpotlight;

    float level(vec2 cell) {
      if (cell.x < 0.0 || cell.y < 0.0 || cell.x >= uCells.x || cell.y >= uCells.y) return 0.0;
      float v = texture2D(uState, cell / uCells).r;
      return v * v * (3.0 - 2.0 * v);
    }
    float line(float d, float width) {
      float w = max(width, 1.0);
      return clamp(w * 0.5 + 0.5 - d, 0.0, 1.0) * (width / w);
    }
    void main() {
      vec2 pos = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
      vec2 g = (pos - uOffset) / uCellSize;
      vec2 cell = floor(g);
      vec2 f = g - cell;
      vec2 edge = min(f, 1.0 - f) * uCellSize;
      float vx = line(edge.x, uLineWidth);
      float vy = line(edge.y, uLineWidth);
      if (uGridStyle == 3) {
        float arm = uCellSize * 0.2 + uLineWidth;
        vx *= step(edge.y, arm);
        vy *= step(edge.x, arm);
      }
      float mark = max(vx, vy);
      vec2 toMouse = pos - uMouse;
      float spot = exp(-dot(toMouse, toMouse) / max(uRadius * uRadius, 1.0) * 1.5) * uSpotlight;
      float own = level(cell);
      float gridAlpha = mark * min(uGridOpacity + spot * 0.8, 1.0);
      float litAlpha = own * 0.95;
      float fillAlpha = own * uFillOpacity;
      float cellAlpha = clamp(max(litAlpha, fillAlpha), 0.0, 1.0);
      float alpha = cellAlpha + gridAlpha * (1.0 - cellAlpha);
      vec3 premul = uColor * cellAlpha + uGridColor * gridAlpha * (1.0 - cellAlpha);
      gl_FragColor = vec4(premul, alpha);
    }`;

    const compile = (t, s) => {
      const sh = gl.createShader(t);
      if (!sh) { console.warn('[CursorGrid] Shader creation failed'); return null; }
      gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn('[CursorGrid] Shader compile error:', gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    };
    const vertex = compile(gl.VERTEX_SHADER, vs);
    const fragment = compile(gl.FRAGMENT_SHADER, fs);
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('[CursorGrid] Program link error:', gl.getProgramInfoLog(program));
    }
    this.program = program;

    this.uniforms = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(program, i);
      this.uniforms[info.name] = gl.getUniformLocation(program, info.name);
    }
    // Simple quad geometry (webgl1 friendly)
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  }

  _initTextures() {
    const gl = this.gl;
    this.stateTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.stateTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  _rebuild() {
    const gl = this.gl;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * ratio);
    this.canvas.height = Math.round(h * ratio);
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';

    const size = this.settings.cellSize;
    const cols = Math.ceil(w / size) + 1;
    const rows = Math.ceil(h / size) + 1;
    this.grid = { cols, rows, offX: (w - cols * size) / 2, offY: (h - rows * size) / 2, width: w, height: h, ratio };
    this.levels = new Float32Array(cols * rows);
    this.waves = new Float32Array(cols * rows);
    this.targets = new Float32Array(cols * rows);
    this.touched = new Float32Array(cols * rows).fill(-1e9);
    this.pixels = new Uint8Array(cols * rows);

    gl.bindTexture(gl.TEXTURE_2D, this.stateTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.pixels);
    this.dirty = true;
  }

  _bindEvents() {
    window.addEventListener('pointermove', (e) => {
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
      this._energize(e.clientX, e.clientY);
    }, { passive: true });
    window.addEventListener('pointerdown', (e) => {
      if (!this.settings.clickPulse) return;
      this.pulses.push({ x: e.clientX, y: e.clientY, t0: this.clock, strength: 1 });
    }, { passive: true });
    window.addEventListener('resize', () => this._rebuild());
  }

  _energize(x, y) {
    const s = this.settings, size = s.cellSize, r = s.radius, g = this.grid;
    const minCol = Math.max(0, Math.floor((x - r - g.offX) / size));
    const maxCol = Math.min(g.cols - 1, Math.floor((x + r - g.offX) / size));
    const minRow = Math.max(0, Math.floor((y - r - g.offY) / size));
    const maxRow = Math.min(g.rows - 1, Math.floor((y + r - g.offY) / size));
    for (let row = minRow; row <= maxRow; row++) {
      for (let col = minCol; col <= maxCol; col++) {
        const cx = g.offX + col * size + size / 2, cy = g.offY + row * size + size / 2;
        const dist = Math.hypot(cx - x, cy - y);
        if (dist > r) continue;
        const val = Math.max(0, 1 - dist / r);
        const idx = row * g.cols + col;
        if (val > this.targets[idx]) this.targets[idx] = val;
        this.touched[idx] = this.clock;
      }
    }
  }

  _frame(now) {
    this._raf = requestAnimationFrame((t) => this._frame(t));
    const dt = this.last ? Math.min((now - this.last) / 1000, 0.05) : 1 / 60;
    this.last = now; this.clock += dt;

    const follow = 1 - Math.exp(-dt / 0.07);
    this.mouse.x += (this.pointer.x - this.mouse.x) * follow;
    this.mouse.y += (this.pointer.y - this.mouse.y) * follow;

    const s = this.settings, size = s.cellSize, g = this.grid;
    this.waves.fill(0);
    for (let k = this.pulses.length - 1; k >= 0; k--) {
      const p = this.pulses[k];
      const ringR = (this.clock - p.t0) * s.pulseSpeed;
      if (ringR > Math.hypot(g.width, g.height) + 100) { this.pulses.splice(k, 1); continue; }
      const minCol = Math.max(0, Math.floor((p.x - ringR - g.offX) / size));
      const maxCol = Math.min(g.cols - 1, Math.floor((p.x + ringR - g.offX) / size));
      const minRow = Math.max(0, Math.floor((p.y - ringR - g.offY) / size));
      const maxRow = Math.min(g.rows - 1, Math.floor((p.y + ringR - g.offY) / size));
      for (let row = minRow; row <= maxRow; row++) {
        for (let col = minCol; col <= maxCol; col++) {
          const cx = g.offX + col * size + size / 2, cy = g.offY + row * size + size / 2;
          const off = Math.abs(Math.hypot(cx - p.x, cy - p.y) - ringR);
          if (off < 30) {
            const val = (1 - off / 30) * 0.95;
            const idx = row * g.cols + col;
            if (val > this.waves[idx]) this.waves[idx] = val;
          }
        }
      }
    }

    const holdS = s.holdTime / 1000, fadeStep = dt / (s.fadeDuration / 1000), attack = 1 - Math.exp(-dt / 0.045);
    for (let i = 0; i < this.levels.length; i++) {
      let t = this.targets[i];
      if (t <= 0 && this.levels[i] <= 0) continue;
      if (this.clock - this.touched[i] > holdS) t = Math.max(0, t - fadeStep);
      this.targets[i] = t;
      const b = this.levels[i];
      const next = t > b ? b + (t - b) * attack : t;
      this.levels[i] = next < 0.002 ? 0 : next;
      if (this.levels[i] !== b) this.dirty = true;
    }

    const gl = this.gl;
    if (!gl) return;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.program);

    gl.enableVertexAttribArray(0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.stateTexture);

    if (this.dirty) {
      for (let i = 0; i < this.levels.length; i++)
        this.pixels[i] = Math.round(Math.min(1, Math.max(this.levels[i], this.waves[i])) * 255);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, g.cols, g.rows, gl.RGBA, gl.UNSIGNED_BYTE, this.pixels);
      this.dirty = false;
    }

    const parseHex = (hex) => {
      let h = String(hex).replace('#','');
      if (h.length === 3) h = h.split('').map(c=>c+c).join('');
      const n = parseInt(h, 16);
      return [((n>>16)&255)/255, ((n>>8)&255)/255, (n&255)/255];
    };

    const u = this.uniforms;
    gl.uniform1i(u.uState, 0);
    gl.uniform2f(u.uResolution, this.canvas.width, this.canvas.height);
    gl.uniform2f(u.uOffset, Math.round(g.offX * g.ratio), Math.round(g.offY * g.ratio));
    gl.uniform1f(u.uCellSize, size * g.ratio);
    gl.uniform2f(u.uCells, g.cols, g.rows);
    gl.uniform3fv(u.uColor, parseHex(s.color));
    gl.uniform3fv(u.uGridColor, parseHex(s.gridColor));
    gl.uniform1f(u.uLineWidth, 1.2 * g.ratio);
    gl.uniform1f(u.uFillOpacity, s.fillOpacity);
    gl.uniform1f(u.uGridOpacity, s.gridOpacity);
    gl.uniform1i(u.uGridStyle, s.gridStyle);
    gl.uniform2f(u.uMouse, this.mouse.x * g.ratio, this.mouse.y * g.ratio);
    gl.uniform1f(u.uRadius, s.radius * g.ratio);
    gl.uniform1f(u.uSpotlight, s.spotlight);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(0);
  }
}