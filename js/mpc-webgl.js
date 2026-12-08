/* ==========================================================================
   Sanitized WebGL 3D GPU Renderer for Closed-Loop Scenario MPC Demo
   Renders real 3D hill-shaded fuel terrain, roads, utility corridors,
   extruded 3D buildings, canopy vegetation, wind vectors, advancing
   no-action vs. controlled fire footprints, avoided burn, growing cyan
   ground lines with crew/mechanized markers, and animated helicopter drops.
   (All unpublished internal decision layers & solver metadata are excluded.)
   ========================================================================== */

(() => {
  const FRAME_COUNT = 24;
  const PITCH_MIN = (-15 * Math.PI) / 180;
  const PITCH_MAX = (86 * Math.PI) / 180;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / Math.max(1e-6, e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function mix(a, b, t) {
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t
    ];
  }

  function decodeB64Bytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function hashIdx(idx) {
    const n = Math.sin((idx + 1) * 12.9898) * 43758.5453;
    return n - Math.floor(n);
  }

  function hashXY(x, y, seed) {
    const n = Math.sin(Math.round(x * 10000) * 12.9898 + Math.round(y * 10000) * 78.233 + seed * 37.719) * 43758.5453;
    return n - Math.floor(n);
  }

  function fuelBucketColor(b) {
    if (b === 0) return rgb("#7b8790"); // non-burnable / urban / water
    if (b === 1) return rgb("#d7c15e"); // grass
    if (b === 2) return rgb("#8e9348"); // grass-shrub
    if (b === 3) return rgb("#9a7040"); // shrub / chaparral
    if (b === 4) return rgb("#2f6b3c"); // timber
    if (b === 5) return rgb("#7a5a37"); // slash / debris
    return rgb("#586f45");
  }

  function terrainColor(h, slp, bucket) {
    const base = fuelBucketColor(bucket);
    const shade = clamp(h * 0.72 + slp * 0.18, 0, 1);
    return shade > 0.55
      ? mix(base, rgb("#e4dfbd"), (shade - 0.55) * 0.5)
      : mix(base, rgb("#18251c"), (0.55 - shade) * 0.42);
  }

  function shifted(pos, dx = 0, dy = 0, dz = 0) {
    return [pos[0] + dx, pos[1] + dy, pos[2] + dz];
  }

  function addVertex(p, c, s, pos, color, size = 1) {
    p.push(pos[0], pos[1], pos[2]);
    c.push(color[0], color[1], color[2]);
    s.push(size);
  }

  function addLine(p, c, s, a, b, color, size = 1) {
    addVertex(p, c, s, a, color, size);
    addVertex(p, c, s, b, color, size);
  }

  function addTriangle(p, c, s, a, b, c0, color) {
    addVertex(p, c, s, a, color, 1);
    addVertex(p, c, s, b, color, 1);
    addVertex(p, c, s, c0, color, 1);
  }

  function addQuad(p, c, s, a, b, c0, d, color) {
    addTriangle(p, c, s, a, b, c0, color);
    addTriangle(p, c, s, a, c0, d, color);
  }

  function addRibbonSegment(p, c, s, a, b, color, width) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    if (len <= 1e-6) return;
    const nx = (-dy / len) * width;
    const ny = (dx / len) * width;
    addQuad(
      p,
      c,
      s,
      [a[0] + nx, a[1] + ny, a[2]],
      [b[0] + nx, b[1] + ny, b[2]],
      [b[0] - nx, b[1] - ny, b[2]],
      [a[0] - nx, a[1] - ny, a[2]],
      color
    );
  }

  function createMPCWebGLRenderer(canvas, hudEl) {
    const ds = window.PortfolioData && window.PortfolioData.mpc3d;
    if (!canvas || !ds) return null;

    const gl = canvas.getContext("webgl", { antialias: true, alpha: false, preserveDrawingBuffer: true });
    if (!gl) return null;

    // Decode compact binary rasters
    const H = ds.H;
    const W = ds.W;
    const gridSize = ds.gridSize || 128;
    const elevU8 = decodeB64Bytes(ds.elevB64);
    const slopeU8 = decodeB64Bytes(ds.slopeB64);
    const fuelU8 = decodeB64Bytes(ds.fuelB64);
    const validBits = decodeB64Bytes(ds.validB64);
    const elevMin = ds.elevMin || 0;
    const elevSpan = Math.max(1e-6, (ds.elevMax || 1) - elevMin);
    const slopeMax = ds.slopeMax || 1;

    const elev = new Float32Array(H * W);
    const slope = new Float32Array(H * W);
    for (let i = 0; i < H * W; i++) {
      elev[i] = elevMin + (elevU8[i] / 255) * elevSpan;
      slope[i] = (slopeU8[i] / 255) * slopeMax;
    }

    function isValid(idx) {
      return (validBits[idx >> 3] & (1 << (idx & 7))) !== 0;
    }

    const aspectH = H / Math.max(1, W);
    function scenePos(row, col, h, lift = 0) {
      return [
        (col / (W - 1) - 0.5) * 2.0,
        (0.5 - row / (H - 1)) * 2.0 * aspectH,
        clamp(h + lift, 0, 1.5)
      ];
    }

    function hAtXY(x, y) {
      const col = clamp(Math.round(((x + 1) / 2) * (W - 1)), 0, W - 1);
      const row = clamp(Math.round(((y + 1) / 2) * (H - 1)), 0, H - 1);
      const idx = row * W + col;
      if (isValid(idx)) return elev[idx];
      for (let rad = 1; rad <= 4; rad++) {
        for (let dr = -rad; dr <= rad; dr++) {
          for (let dc = -rad; dc <= rad; dc++) {
            const rr = row + dr;
            const cc = col + dc;
            if (rr < 0 || cc < 0 || rr >= H || cc >= W) continue;
            const j = rr * W + cc;
            if (isValid(j)) return elev[j];
          }
        }
      }
      return 0.5;
    }

    function pointToPos(x, y, lift = 0) {
      const col = ((x + 1) / 2) * (W - 1);
      const row = ((y + 1) / 2) * (H - 1);
      return scenePos(row, col, hAtXY(x, y), lift);
    }

    // WebGL shaders (aspect-aware so terrain never stretches on widescreen stages)
    const vs = `
      attribute vec3 a_position;
      attribute vec3 a_color;
      attribute float a_size;
      uniform float u_angle;
      uniform float u_pitch;
      uniform float u_zoom;
      uniform float u_aspect;
      uniform vec2 u_pan;
      varying vec3 v_color;
      void main() {
        float ca = cos(u_angle);
        float sa = sin(u_angle);
        float xr = a_position.x * ca - a_position.y * sa;
        float yr = a_position.x * sa + a_position.y * ca;
        float z = (a_position.z - 0.5) * 0.82;
        float cp = cos(u_pitch);
        float sp = sin(u_pitch);
        float xScale = u_zoom / max(1.0, u_aspect * 0.62);
        gl_Position = vec4(xr * xScale + u_pan.x, (yr * cp + z * sp * 1.20) * u_zoom + u_pan.y, 0.0, 1.0);
        gl_PointSize = a_size * u_zoom;
        v_color = a_color;
      }
    `;
    const fs = `
      precision mediump float;
      varying vec3 v_color;
      void main() { gl_FragColor = vec4(v_color, 1.0); }
    `;
    const pfs = `
      precision mediump float;
      varying vec3 v_color;
      void main() {
        vec2 p = gl_PointCoord - vec2(0.5);
        if (dot(p, p) > 0.25) discard;
        float edge = 1.0 - smoothstep(0.10, 0.25, dot(p, p));
        gl_FragColor = vec4(v_color, 0.84 * edge);
      }
    `;
    const overlayFs = `
      precision mediump float;
      varying vec3 v_color;
      void main() { gl_FragColor = vec4(v_color, 0.66); }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(sh));
      }
      return sh;
    }

    function makeProgram(fragSrc) {
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragSrc));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(prog));
      }
      return {
        p: prog,
        pos: gl.getAttribLocation(prog, "a_position"),
        color: gl.getAttribLocation(prog, "a_color"),
        size: gl.getAttribLocation(prog, "a_size"),
        angle: gl.getUniformLocation(prog, "u_angle"),
        pitch: gl.getUniformLocation(prog, "u_pitch"),
        zoom: gl.getUniformLocation(prog, "u_zoom"),
        aspect: gl.getUniformLocation(prog, "u_aspect"),
        pan: gl.getUniformLocation(prog, "u_pan")
      };
    }

    const meshProg = makeProgram(fs);
    const pointProg = makeProgram(pfs);
    const overlayProg = makeProgram(overlayFs);

    function makeBuf(arr) {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
      return b;
    }

    function makeGeom(p, c, s) {
      const count = p.length / 3;
      if (count <= 0) return { count: 0 };
      return {
        count,
        pos: makeBuf(p),
        color: makeBuf(c),
        size: makeBuf(s)
      };
    }

    // --- Static Landscape Geometry ---
    function buildTerrain() {
      const p = [], c = [], s = [];
      for (let r = 0; r < H - 1; r++) {
        for (let col = 0; col < W - 1; col++) {
          const i00 = r * W + col;
          const i10 = i00 + 1;
          const i11 = i00 + W + 1;
          const i01 = i00 + W;
          if (!isValid(i00) || !isValid(i10) || !isValid(i11) || !isValid(i01)) continue;
          const ids = [i00, i10, i11, i00, i11, i01];
          const rc = [[r, col], [r, col + 1], [r + 1, col + 1], [r, col], [r + 1, col + 1], [r + 1, col]];
          for (let k = 0; k < 6; k++) {
            const id = ids[k];
            addVertex(p, c, s, scenePos(rc[k][0], rc[k][1], elev[id]), terrainColor(elev[id], slope[id], fuelU8[id]), 1);
          }
        }
      }
      return makeGeom(p, c, s);
    }

    function buildFlatRibbons(paths, colorHex, lift, width) {
      const p = [], c = [], s = [];
      const col = rgb(colorHex);
      for (const flat of paths || []) {
        for (let i = 0; i < flat.length - 2; i += 2) {
          addRibbonSegment(p, c, s, pointToPos(flat[i], flat[i + 1], lift), pointToPos(flat[i + 2], flat[i + 3], lift), col, width);
        }
      }
      return makeGeom(p, c, s);
    }

    function buildUtilityLines(paths) {
      const p = [], c = [], s = [];
      const col = rgb("#c084fc");
      for (const flat of paths || []) {
        for (let i = 0; i < flat.length - 2; i += 2) {
          addLine(p, c, s, pointToPos(flat[i], flat[i + 1], 0.026), pointToPos(flat[i + 2], flat[i + 3], 0.026), col, 1);
        }
      }
      return makeGeom(p, c, s);
    }

    function buildBuildings(flat) {
      const p = [], c = [], s = [];
      const wall = rgb("#d9d4c8");
      const roof = rgb("#f4efe5");
      const shade = rgb("#9ca3af");
      for (let i = 0; i < (flat || []).length; i += 5) {
        const bx = flat[i], by = flat[i + 1], bw = flat[i + 2], bh0 = flat[i + 3], cells = flat[i + 4];
        const ctr = pointToPos(bx, by, 0.01);
        const dx = clamp(bw * 0.5, 0.004, 0.025);
        const dy = clamp(bh0 * 0.5 * aspectH, 0.004, 0.025);
        const bh = clamp(0.018 + Math.sqrt(cells || 1) * 0.0018, 0.02, 0.065);
        const z0 = ctr[2], z1 = ctr[2] + bh;
        const x0 = ctr[0] - dx, x1 = ctr[0] + dx, y0 = ctr[1] - dy, y1 = ctr[1] + dy;
        const b00 = [x0, y0, z0], b10 = [x1, y0, z0], b11 = [x1, y1, z0], b01 = [x0, y1, z0];
        const t00 = [x0, y0, z1], t10 = [x1, y0, z1], t11 = [x1, y1, z1], t01 = [x0, y1, z1];
        addQuad(p, c, s, t00, t10, t11, t01, roof);
        addQuad(p, c, s, b00, b10, t10, t00, wall);
        addQuad(p, c, s, b10, b11, t11, t10, shade);
        addQuad(p, c, s, b11, b01, t01, t11, wall);
        addQuad(p, c, s, b01, b00, t00, t01, shade);
      }
      return makeGeom(p, c, s);
    }

    function buildVegetation(flat) {
      const cp = [], cc = [], cs = [];
      const sp = [], sc = [], ss = [];
      const trunk = rgb("#6b4f2a");
      const treeCol = rgb("#2e7a42");
      const slashCol = rgb("#855f36");
      for (let i = 0; i < (flat || []).length; i += 5) {
        const x = flat[i], y = flat[i + 1], kind = flat[i + 2], hRaw = flat[i + 3], crRaw = flat[i + 4];
        const h = clamp(hRaw || 0.035, 0.01, kind === 0 ? 0.18 : 0.065);
        const crown = clamp(crRaw || 0.012, 0.004, kind === 0 ? 0.055 : 0.026);
        let lift = h * 0.62, sz = clamp(crown * 360, 3.5, 10.5), col = rgb("#5d7f3e");
        if (kind === 0) {
          lift = h;
          sz = clamp(crown * 420, 8.0, 20.0);
          col = mix(rgb("#1f5f36"), rgb("#6f963f"), hashXY(x, y, 3) * 0.45);
          const base = pointToPos(x, y, 0.006);
          const top = shifted(base, 0, 0, h * 0.9);
          const low = shifted(base, 0, 0, h * 0.52);
          addLine(sp, sc, ss, base, top, trunk, 1);
          addLine(sp, sc, ss, top, shifted(low, -crown, 0, 0), treeCol, 1);
          addLine(sp, sc, ss, top, shifted(low, crown, 0, 0), treeCol, 1);
        } else if (kind === 1) {
          col = mix(rgb("#4f7136"), rgb("#8a9747"), hashXY(x, y, 11) * 0.35);
        } else if (kind === 2) {
          lift = 0.018;
          sz = clamp(crown * 300, 1.8, 4.2);
          col = mix(rgb("#a8a955"), rgb("#d3c567"), hashXY(x, y, 23) * 0.35);
        } else {
          lift = 0.02;
          sz = clamp(crown * 260, 2.0, 4.6);
          col = slashCol;
        }
        addVertex(cp, cc, cs, pointToPos(x, y, lift), col, sz);
      }
      return { canopy: makeGeom(cp, cc, cs), structure: makeGeom(sp, sc, ss) };
    }

    function buildWind(wind) {
      if (!wind) return { count: 0 };
      const rad = (wind.towardDeg * Math.PI) / 180;
      const ux = Math.sin(rad), uy = Math.cos(rad);
      const px = -uy, py = ux;
      const p = [], c = [], s = [];
      const col = rgb("#7dd3fc"), headCol = rgb("#e0f2fe");
      const length = 0.08 + (wind.speedNorm || 0.6) * 0.05;
      const head = length * 0.25;
      const width = 0.022 + (wind.speedNorm || 0.6) * 0.012;
      for (let r = 0; r < 5; r++) {
        for (let cl = 0; cl < 7; cl++) {
          const x = -0.82 + cl * (1.64 / 6);
          const y = -0.58 + r * (1.16 / 4);
          const vIdx = clamp(Math.round((0.5 - y / 2) * (H - 1)), 0, H - 1) * W + clamp(Math.round(((x + 1) / 2) * (W - 1)), 0, W - 1);
          if (!isValid(vIdx)) continue;
          const st = pointToPos(x - ux * length * 0.5, y - uy * length * 0.5, 0.38);
          const en = pointToPos(x + ux * length * 0.5, y + uy * length * 0.5, 0.38);
          const lf = pointToPos(x + ux * length * 0.5 - ux * head + px * width, y + uy * length * 0.5 - uy * head + py * width, 0.38);
          const rt = pointToPos(x + ux * length * 0.5 - ux * head - px * width, y + uy * length * 0.5 - uy * head - py * width, 0.38);
          addLine(p, c, s, st, en, col, 1.2);
          addLine(p, c, s, en, lf, headCol, 1.2);
          addLine(p, c, s, en, rt, headCol, 1.2);
        }
      }
      return makeGeom(p, c, s);
    }

    // --- Cell & Operations Geometry ---
    function cellCorners(idx, lift, inset) {
      const row = Math.floor(idx / gridSize);
      const col = idx % gridSize;
      const denom = gridSize - 1;
      const cell = 2 / denom;
      const pad = cell * inset;
      const x0 = (col / denom) * 2 - 1 - cell * 0.5 + pad;
      const x1 = (col / denom) * 2 - 1 + cell * 0.5 - pad;
      const y0 = (row / denom) * 2 - 1 - cell * 0.5 + pad;
      const y1 = (row / denom) * 2 - 1 + cell * 0.5 - pad;
      return [
        pointToPos(x0, y0, lift),
        pointToPos(x1, y0, lift),
        pointToPos(x1, y1, lift),
        pointToPos(x0, y1, lift)
      ];
    }

    function buildIdxOverlay(indices, colorHex, lift, inset) {
      const p = [], c = [], s = [];
      const col = rgb(colorHex);
      for (const idx of indices || []) {
        const q = cellCorners(idx, lift, inset);
        addQuad(p, c, s, q[0], q[1], q[2], q[3], col);
      }
      return makeGeom(p, c, s);
    }

    function buildIdxPoints(indices, colorHex, size, lift) {
      const p = [], c = [], s = [];
      const col = rgb(colorHex);
      const denom = gridSize - 1;
      const cell = 2 / denom;
      for (const idx of indices || []) {
        const row = Math.floor(idx / gridSize);
        const colI = idx % gridSize;
        for (let k = 0; k < 3; k++) {
          const jx = (hashIdx(idx * 11 + k * 7) - 0.5) * cell * 0.55;
          const jy = (hashIdx(idx * 17 + k * 13) - 0.5) * cell * 0.55;
          addVertex(p, c, s, pointToPos((colI / denom) * 2 - 1 + jx, (row / denom) * 2 - 1 + jy, lift), col, size);
        }
      }
      return makeGeom(p, c, s);
    }

    function buildFrontOverlay(pairs, colorHex, lift, progress, inset) {
      const p = [], c = [], s = [];
      const col = rgb(colorHex);
      const limit = Math.round(clamp(progress, 0, 1) * 255);
      for (let i = 0; i < (pairs || []).length; i += 2) {
        if (pairs[i + 1] > limit) continue;
        const q = cellCorners(pairs[i], lift, inset);
        addQuad(p, c, s, q[0], q[1], q[2], q[3], col);
      }
      return makeGeom(p, c, s);
    }

    function flatToPts(flat) {
      const pts = [];
      for (let i = 0; i < flat.length; i += 2) pts.push({ x: flat[i], y: flat[i + 1] });
      return pts;
    }

    function polyLen(pts) {
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) tot += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      return tot;
    }

    function clipPoly(pts, frac) {
      if (pts.length < 2) return [];
      if (frac >= 0.999) return pts;
      if (frac <= 0) return [pts[0]];
      const target = polyLen(pts) * frac;
      const out = [pts[0]];
      let walked = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const seg = Math.hypot(b.x - a.x, b.y - a.y);
        if (walked + seg < target) {
          out.push(b);
          walked += seg;
        } else {
          const t = clamp((target - walked) / Math.max(1e-9, seg), 0, 1);
          out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
          break;
        }
      }
      return out;
    }

    function ptOnPoly(pts, frac) {
      const total = polyLen(pts);
      if (total <= 1e-9) return { pt: pts[0], tx: 1, ty: 0 };
      const target = clamp(frac, 0, 1) * total;
      let walked = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        const seg = Math.hypot(dx, dy);
        if (seg <= 1e-9) continue;
        if (walked + seg >= target || i === pts.length - 2) {
          const t = clamp((target - walked) / seg, 0, 1);
          return { pt: { x: a.x + dx * t, y: a.y + dy * t }, tx: dx / seg, ty: dy / seg };
        }
        walked += seg;
      }
      return { pt: pts[pts.length - 1], tx: 1, ty: 0 };
    }

    function addHelicopter(bp, bc, bs, lp, lc, ls, pos, heading, scale) {
      const ux = Math.cos(heading), uy = Math.sin(heading);
      const px = -uy, py = ux, z = pos[2];
      const bodyCol = rgb("#f0abfc"), lineCol = rgb("#fdf4ff");
      const at = (fx, fy, dz = 0) => [pos[0] + ux * fx * scale + px * fy * scale, pos[1] + uy * fx * scale + py * fy * scale, z + dz];
      const nose = at(1.35, 0, 0.018), cL = at(0.34, 0.36, 0.014), cR = at(0.34, -0.36, 0.014);
      const bL = at(-0.62, 0.3, 0.012), bR = at(-0.62, -0.3, 0.012);
      const tR = at(-0.82, 0, 0.012), tE = at(-1.92, 0, 0.01);
      addTriangle(bp, bc, bs, nose, cL, cR, bodyCol);
      addQuad(bp, bc, bs, cL, bL, bR, cR, bodyCol);
      addTriangle(bp, bc, bs, bL, tR, bR, bodyCol);
      addRibbonSegment(bp, bc, bs, tR, tE, bodyCol, scale * 0.07);
      addLine(lp, lc, ls, at(-0.03, -1.32, 0.048), at(-0.03, 1.32, 0.048), lineCol, 2);
      addLine(lp, lc, ls, at(-0.82, -1.04, 0.041), at(0.72, 1.04, 0.041), lineCol, 1.25);
      addLine(lp, lc, ls, at(0.72, -1.04, 0.041), at(-0.82, 1.04, 0.041), lineCol, 1.25);
      addLine(lp, lc, ls, at(-1.94, -0.34, 0.02), at(-1.94, 0.34, 0.02), lineCol, 1.2);
    }

    function addCrewIcons(bp, bc, bs, base, tx, ty, nx, ny) {
      const crewCol = rgb("#e0f2fe"), toolCol = rgb("#facc15"), dozerCol = rgb("#facc15"), trackCol = rgb("#334155");
      const s = 0.0125;
      for (let k = -0.5; k <= 0.5; k += 1.0) {
        const cx = base[0] + nx * k * 0.022;
        const cy = base[1] + ny * k * 0.022;
        const z = base[2];
        const at = (fw, lat, dz = 0) => [cx + tx * fw * s + nx * lat * s, cy + ty * fw * s + ny * lat * s, z + dz];
        addQuad(bp, bc, bs, at(0.8, 0, 0.018), at(1.05, 0.25, 0.02), at(1.3, 0, 0.018), at(1.05, -0.25, 0.02), crewCol);
        addQuad(bp, bc, bs, at(0.38, -0.28, 0.01), at(0.82, -0.22, 0.012), at(0.82, 0.22, 0.012), at(0.38, 0.28, 0.01), crewCol);
        addRibbonSegment(bp, bc, bs, at(0.52, 0.28, 0.012), at(0.05, 0.82, 0.01), toolCol, s * 0.1);
      }
      // Generic mechanized equipment icon leading the line
      const dc = [base[0] + tx * 0.022, base[1] + ty * 0.022, base[2] - 0.012];
      const w = 0.014;
      addQuad(bp, bc, bs, shifted(dc, -w, -w, 0), shifted(dc, w, -w, 0), shifted(dc, w, w, 0), shifted(dc, -w, w, 0), dozerCol);
      addRibbonSegment(bp, bc, bs, shifted(dc, -w * 1.2, -w * 1.2, 0.002), shifted(dc, w * 1.2, -w * 1.2, 0.002), trackCol, w * 0.18);
      addRibbonSegment(bp, bc, bs, shifted(dc, -w * 1.2, w * 1.2, 0.002), shifted(dc, w * 1.2, w * 1.2, 0.002), trackCol, w * 0.18);
    }

    function buildActions(step, storyT) {
      const hp = [], hc = [], hs = [];
      const rp = [], rc = [], rs = [];
      const mp = [], mc = [], ms = [];
      const swp = [], swc = [], sws = [];
      const sop = [], soc = [], sos = [];
      const abp = [], abc = [], abs = [];
      const alp = [], alc = [], als = [];
      const cbp = [], cbc = [], cbs = [];

      const cyan = rgb("#22d3ee"), cyanHalo = rgb("#075985");
      const air = rgb("#d946ef"), airOut = rgb("#fdf4ff"), fPath = rgb("#f5d0fe");
      const interval = step.intervalMin || 60;

      for (const act of step.actions || []) {
        const start = clamp((act.offsetMin || 0) / interval, 0, 0.95);
        const dur = act.type === "ground" ? Math.max(0.18, 1.0 - start) : 0.08;
        const rev = clamp((storyT - start) / dur, 0, 1);

        if (act.type === "air" && act.poly && act.poly.length >= 6) {
          const cx = act.center ? act.center[0] : 0;
          const cy = act.center ? act.center[1] : 0;
          const entry = { x: cx - 0.78, y: cy - 0.42 };
          const exit = { x: cx + 0.86, y: cy + 0.46 };
          const enterStart = Math.max(0, start - 0.16);
          const hoverEnd = Math.min(1, start + 0.06);
          const exitEnd = Math.min(1, start + 0.24);
          if (storyT >= enterStart && storyT <= exitEnd) {
            let pt = { x: cx, y: cy };
            let hdg = Math.atan2(exit.y - entry.y, exit.x - entry.x);
            if (storyT <= start && start > enterStart + 1e-6) {
              const t = smoothstep(enterStart, start, storyT);
              pt = { x: entry.x + (cx - entry.x) * t, y: entry.y + (cy - entry.y) * t };
              hdg = Math.atan2(cy - entry.y, cx - entry.x);
            } else if (storyT > hoverEnd) {
              const t = smoothstep(hoverEnd, exitEnd, storyT);
              pt = { x: cx + (exit.x - cx) * t, y: cy + (exit.y - cy) * t };
              hdg = Math.atan2(exit.y - cy, exit.x - cx);
            }
            addLine(alp, alc, als, pointToPos(entry.x, entry.y, 0.176), pointToPos(cx, cy, 0.176), fPath, 1.1);
            addLine(alp, alc, als, pointToPos(cx, cy, 0.176), pointToPos(exit.x, exit.y, 0.176), fPath, 1.1);
            addHelicopter(abp, abc, abs, alp, alc, als, pointToPos(pt.x, pt.y, 0.23), hdg, 0.046);
          }

          if (rev > 0) {
            const polyPts = flatToPts(act.poly);
            const scale = clamp(rev * 4.0, 0.15, 1.0);
            const scaled = polyPts.map((pt) => ({ x: cx + (pt.x - cx) * scale, y: cy + (pt.y - cy) * scale }));
            const p3 = scaled.map((pt) => pointToPos(pt.x, pt.y, 0.122));
            for (let i = 1; i < p3.length - 1; i++) addTriangle(swp, swc, sws, p3[0], p3[i], p3[i + 1], air);
            for (let i = 0; i < scaled.length; i++) {
              const a = scaled[i], b = scaled[(i + 1) % scaled.length];
              addRibbonSegment(sop, soc, sos, pointToPos(a.x, a.y, 0.142), pointToPos(b.x, b.y, 0.142), airOut, 0.0048);
            }
            addVertex(mp, mc, ms, pointToPos(cx, cy, 0.158), air, 8.2);
          }
        } else if (act.type === "ground" && act.pts && act.pts.length >= 4 && rev > 0) {
          const pts = flatToPts(act.pts);
          const vis = clipPoly(pts, rev);
          if (vis.length >= 2) {
            for (let i = 0; i < vis.length - 1; i++) {
              addRibbonSegment(hp, hc, hs, pointToPos(vis[i].x, vis[i].y, 0.092), pointToPos(vis[i + 1].x, vis[i + 1].y, 0.092), cyanHalo, 0.0105);
              addRibbonSegment(rp, rc, rs, pointToPos(vis[i].x, vis[i].y, 0.102), pointToPos(vis[i + 1].x, vis[i + 1].y, 0.102), cyan, 0.0058);
            }
            const head = vis[vis.length - 1];
            addVertex(mp, mc, ms, pointToPos(head.x, head.y, 0.128), cyan, 6.2);
            const here = ptOnPoly(pts, rev);
            addCrewIcons(cbp, cbc, cbs, pointToPos(here.pt.x, here.pt.y, 0.188), here.tx, here.ty, -here.ty, here.tx);
          }
        }
      }

      return {
        halos: makeGeom(hp, hc, hs),
        ribbons: makeGeom(rp, rc, rs),
        markers: makeGeom(mp, mc, ms),
        swaths: makeGeom(swp, swc, sws),
        swathOutlines: makeGeom(sop, soc, sos),
        aircraftBodies: makeGeom(abp, abc, abs),
        aircraftLines: makeGeom(alp, alc, als),
        crewBodies: makeGeom(cbp, cbc, cbs)
      };
    }

    // Build static landscape once
    const terrainGeom = buildTerrain();
    const majorRoadGeom = buildFlatRibbons(ds.majorRoads, "#f8fafc", 0.026, 0.0038);
    const otherRoadGeom = buildFlatRibbons(ds.otherRoads, "#f3d547", 0.02, 0.0028);
    const utilityGeom = buildUtilityLines(ds.utilities);
    const buildingGeom = buildBuildings(ds.buildings);
    const vegGeoms = buildVegetation(ds.trees);
    const windGeoms = ds.steps.map((st) => buildWind(st.wind));
    const stepStatics = ds.steps.map((st) => ({
      burnIn: buildIdxOverlay(st.burnIn, "#111111", 0.074, 0.07),
      priorCells: buildIdxOverlay(st.priorBarrier, "#0891b2", 0.14, 0.18),
      priorPts: buildIdxPoints(st.priorBarrier, "#a5f3fc", 6.2, 0.15)
    }));

    // Lazy per-step frame cache (fast startup + 60 FPS playback)
    const frameCache = ds.steps.map(() => new Array(FRAME_COUNT + 1).fill(null));
    function getFrame(stepIdx, frameIdx) {
      let cached = frameCache[stepIdx][frameIdx];
      if (!cached) {
        const st = ds.steps[stepIdx];
        const storyT = frameIdx / FRAME_COUNT;
        const spread = smoothstep(0.02, 0.98, storyT);
        cached = {
          noAction: buildFrontOverlay(st.noAction, "#fb923c", 0.092, spread, 0.06),
          controlled: buildFrontOverlay(st.controlled, "#ef4444", 0.11, spread, 0.06),
          avoided: buildFrontOverlay(st.avoided, "#22c55e", 0.132, spread, 0.06),
          actions: buildActions(st, storyT)
        };
        frameCache[stepIdx][frameIdx] = cached;
      }
      return cached;
    }

    // Camera state
    const cam = {
      angle: 0.0,
      pitch: 0.78,
      panX: 0.0,
      panY: -0.02,
      zoom: 1.02,
      dragging: false,
      dragMode: "orbit",
      lastX: 0,
      lastY: 0
    };

    let lastRenderArgs = { tMin: 42, layers: {} };

    function resetCamera() {
      cam.angle = 0.0;
      cam.pitch = 0.78;
      cam.panX = 0.0;
      cam.panY = -0.02;
      cam.zoom = 1.02;
      render(lastRenderArgs.tMin, lastRenderArgs.layers);
    }

    // Pointer & wheel interaction
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    canvas.addEventListener("mousedown", (e) => {
      cam.dragging = true;
      cam.dragMode = e.shiftKey || e.button === 1 || e.button === 2 ? "pan" : "orbit";
      cam.lastX = e.clientX;
      cam.lastY = e.clientY;
      canvas.style.cursor = "grabbing";
    });
    window.addEventListener("mouseup", () => {
      if (!cam.dragging) return;
      cam.dragging = false;
      canvas.style.cursor = "grab";
    });
    window.addEventListener("mousemove", (e) => {
      if (!cam.dragging) return;
      const dx = e.clientX - cam.lastX;
      const dy = e.clientY - cam.lastY;
      cam.lastX = e.clientX;
      cam.lastY = e.clientY;
      if (cam.dragMode === "pan" || e.shiftKey) {
        cam.panX = clamp(cam.panX + dx * 0.0026, -1.2, 1.2);
        cam.panY = clamp(cam.panY - dy * 0.0026, -1.2, 1.2);
      } else {
        cam.angle += dx * 0.0065;
        cam.pitch = clamp(cam.pitch + dy * 0.006, PITCH_MIN, PITCH_MAX);
      }
      render(lastRenderArgs.tMin, lastRenderArgs.layers);
    });
    canvas.addEventListener(
      "wheel",
      (e) => {
        if (canvas.style.display === "none") return;
        e.preventDefault();
        cam.zoom = clamp(cam.zoom * (e.deltaY > 0 ? 0.92 : 1.08), 0.52, 2.15);
        render(lastRenderArgs.tMin, lastRenderArgs.layers);
      },
      { passive: false }
    );
    canvas.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 1) {
          cam.dragging = true;
          cam.dragMode = "orbit";
          cam.lastX = e.touches[0].clientX;
          cam.lastY = e.touches[0].clientY;
        }
      },
      { passive: true }
    );
    canvas.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length === 1 && cam.dragging) {
          e.preventDefault();
          const dx = e.touches[0].clientX - cam.lastX;
          const dy = e.touches[0].clientY - cam.lastY;
          cam.lastX = e.touches[0].clientX;
          cam.lastY = e.touches[0].clientY;
          cam.angle += dx * 0.007;
          cam.pitch = clamp(cam.pitch + dy * 0.006, PITCH_MIN, PITCH_MAX);
          render(lastRenderArgs.tMin, lastRenderArgs.layers);
        }
      },
      { passive: false }
    );
    canvas.addEventListener("touchend", () => {
      cam.dragging = false;
    });

    function bind(prog, geom) {
      gl.bindBuffer(gl.ARRAY_BUFFER, geom.pos);
      gl.enableVertexAttribArray(prog.pos);
      gl.vertexAttribPointer(prog.pos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, geom.color);
      gl.enableVertexAttribArray(prog.color);
      gl.vertexAttribPointer(prog.color, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, geom.size);
      gl.enableVertexAttribArray(prog.size);
      gl.vertexAttribPointer(prog.size, 1, gl.FLOAT, false, 0, 0);
    }

    function draw(prog, geom, prim, viewAspect) {
      if (!geom || !geom.count) return;
      gl.useProgram(prog.p);
      gl.uniform1f(prog.angle, cam.angle);
      gl.uniform1f(prog.pitch, cam.pitch);
      gl.uniform1f(prog.zoom, cam.zoom);
      gl.uniform1f(prog.aspect, viewAspect);
      gl.uniform2f(prog.pan, cam.panX, cam.panY);
      bind(prog, geom);
      gl.drawArrays(prim, 0, geom.count);
    }

    function getPhaseInfo(tMin) {
      const clampedT = clamp(tMin, 0, ds.steps.length * 60);
      const stepIdx = clampedT >= ds.steps.length * 60 ? ds.steps.length - 1 : Math.floor(clampedT / 60);
      const localMin = clampedT >= ds.steps.length * 60 ? 60 : clampedT - stepIdx * 60;
      const storyT = localMin / 60;
      let heading = "Avoided Burn Comparison";
      let sub = "Green highlights cells burned under no-action but avoided under closed-loop suppression";
      if (storyT < 0.12) {
        heading = "Step Start: Fire, Terrain & Barriers";
        sub = "Initial fire footprint, road network, structures, and prior constructed line";
      } else if (storyT < 0.35) {
        heading = "Parallel Counterfactual vs. Controlled";
        sub = "Orange no-action growth and red controlled growth advance from the same clock";
      } else if (storyT < 0.68) {
        heading = "Suppression Plan Executing";
        sub = "Cyan ground line construction and magenta aerial retardant drops deploy in real time";
      } else if (storyT < 0.86) {
        heading = "Same Clock: Controlled vs. No-Action";
        sub = "Comparing receding-horizon suppression against the matched no-action baseline";
      }
      return { stepIdx, localMin: Math.round(localMin), storyT, heading, sub };
    }

    function render(tMin, layers) {
      lastRenderArgs = { tMin, layers: layers || {} };
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(260, Math.round(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      const viewAspect = w / Math.max(1, h);

      gl.clearColor(0.045, 0.075, 0.105, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      const L = layers || {};
      const showLandscape = L.landscape !== false;

      draw(meshProg, terrainGeom, gl.TRIANGLES, viewAspect);
      gl.lineWidth(1.0);
      if (showLandscape) {
        draw(meshProg, utilityGeom, gl.LINES, viewAspect);
        draw(meshProg, otherRoadGeom, gl.TRIANGLES, viewAspect);
        draw(meshProg, majorRoadGeom, gl.TRIANGLES, viewAspect);
        draw(meshProg, vegGeoms.structure, gl.LINES, viewAspect);
        draw(pointProg, vegGeoms.canopy, gl.POINTS, viewAspect);
        draw(meshProg, buildingGeom, gl.TRIANGLES, viewAspect);
      }

      const info = getPhaseInfo(tMin);
      const stepIdx = info.stepIdx;
      const frameIdx = clamp(Math.round(info.storyT * FRAME_COUNT), 0, FRAME_COUNT);
      const stat = stepStatics[stepIdx];
      const fr = getFrame(stepIdx, frameIdx);

      if (L.wind !== false) draw(meshProg, windGeoms[stepIdx], gl.LINES, viewAspect);
      if (L.noAction !== false) draw(overlayProg, fr.noAction, gl.TRIANGLES, viewAspect);
      draw(overlayProg, stat.burnIn, gl.TRIANGLES, viewAspect);
      if (L.controlled !== false) draw(overlayProg, fr.controlled, gl.TRIANGLES, viewAspect);
      if (L.avoided !== false) draw(overlayProg, fr.avoided, gl.TRIANGLES, viewAspect);
      if (L.priorBarriers !== false) {
        draw(overlayProg, stat.priorCells, gl.TRIANGLES, viewAspect);
        draw(pointProg, stat.priorPts, gl.POINTS, viewAspect);
      }
      if (L.ops !== false && fr.actions) {
        draw(overlayProg, fr.actions.swaths, gl.TRIANGLES, viewAspect);
        draw(overlayProg, fr.actions.halos, gl.TRIANGLES, viewAspect);
        draw(meshProg, fr.actions.ribbons, gl.TRIANGLES, viewAspect);
        draw(meshProg, fr.actions.swathOutlines, gl.TRIANGLES, viewAspect);
        draw(pointProg, fr.actions.markers, gl.POINTS, viewAspect);
        draw(meshProg, fr.actions.aircraftLines, gl.LINES, viewAspect);
        draw(meshProg, fr.actions.aircraftBodies, gl.TRIANGLES, viewAspect);
        draw(meshProg, fr.actions.crewBodies, gl.TRIANGLES, viewAspect);
      }

      if (hudEl) {
        hudEl.innerHTML = `
          <div class="webgl-hud-top">
            <div class="webgl-hud-pill">
              <strong class="mono">STEP ${stepIdx + 1}/3 &middot; T+${info.localMin}m</strong>
              <span>${info.heading}</span>
            </div>
            <button type="button" class="webgl-hud-btn mono" data-webgl-reset>North-Up &circlearrowleft;</button>
          </div>
          <div class="webgl-hud-bottom mono">
            <span>Drag to orbit &middot; Scroll to zoom &middot; Shift-drag to pan</span>
            <span>Preliminary 3D FARSITE Graphic (Internal Layers Omitted)</span>
          </div>`;
        const resetViewBtn = hudEl.querySelector("[data-webgl-reset]");
        if (resetViewBtn) resetViewBtn.addEventListener("click", resetCamera);
      }
    }

    return { render, resetCamera, getPhaseInfo };
  }

  window.PortfolioMPCWebGL = { create: createMPCWebGLRenderer };
})();
