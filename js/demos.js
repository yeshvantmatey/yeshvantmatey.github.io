/* ==========================================================================
   Interactive Play / Pause / Scrub & Low-Memory 3D Terrain Workbench
   Supports:
   1. Interactive 2D Canvas Simulations (Perimeter Replay, Scenario MPC)
   2. Zero-Dependency Low-Memory 3D Palisades Terrain & Micro-Hazard Explorer
      (decimated from 44+ MB Plotly HTMLs down to ~77 KB 54x54 shaded mesh!)
   3. Drop-in Video (.mp4/.webm) playback for future project animations.
   ========================================================================== */

(() => {
  const tabsEl = document.getElementById("demo-tabs");
  const canvas = document.getElementById("demo-canvas");
  const webglCanvas = document.getElementById("demo-webgl-canvas");
  const stageEl = canvas ? canvas.parentElement : null;
  const hudEl = document.getElementById("demo-stage-hud");
  const videoEl = document.getElementById("demo-video");
  const titleEl = document.getElementById("demo-title");
  const subtitleEl = document.getElementById("demo-subtitle");
  const telemetryEl = document.getElementById("demo-telemetry");
  const layersEl = document.getElementById("demo-layers");
  const legendEl = document.getElementById("demo-legend");
  const playBtn = document.getElementById("demo-play-btn");
  const stepBackBtn = document.getElementById("demo-step-back");
  const stepFwdBtn = document.getElementById("demo-step-fwd");
  const resetBtn = document.getElementById("demo-reset-btn");
  const speedSelect = document.getElementById("demo-speed");
  const scrubber = document.getElementById("demo-scrubber");
  const timeLabel = document.getElementById("demo-time-label");

  if (!canvas || !tabsEl) return;
  const ctx = canvas.getContext("2d");

  function mulberry32(seed) {
    return function () {
      let t = (seed += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildFirePolygon(cx, cy, rx, ry, angleRad, lobes, tNorm) {
    const pts = [];
    const N = 72;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const noise =
        1 +
        0.13 * Math.sin(3 * a + lobes.p1) +
        0.08 * Math.cos(5 * a - lobes.p2 + tNorm * 1.4) +
        0.05 * Math.sin(7 * a + lobes.p3);
      const downwind = 1 + 0.34 * tNorm * Math.max(0, Math.cos(a - angleRad));
      pts.push({
        x: cx + Math.cos(a) * rx * noise * downwind,
        y: cy + Math.sin(a) * ry * noise
      });
    }
    return pts;
  }

  function tracePolygon(ctx, pts) {
    ctx.beginPath();
    pts.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
  }

  function drawTopoBackdrop(ctx, w, h, isDark) {
    ctx.save();
    ctx.fillStyle = isDark ? "#151714" : "#f3efe6";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = isDark ? "rgba(240,236,227,0.045)" : "rgba(29,28,26,0.055)";
    ctx.lineWidth = 1;
    for (let x = 60; x < w; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 50; y < h; y += 70) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    ctx.strokeStyle = isDark ? "rgba(105,171,146,0.13)" : "rgba(43,93,78,0.13)";
    ctx.lineWidth = 1.1;
    const hills = [
      { x: w * 0.28, y: h * 0.56, r: 135 },
      { x: w * 0.74, y: h * 0.34, r: 165 }
    ];
    hills.forEach((hill) => {
      [1, 0.72, 0.45].forEach((scale) => {
        ctx.beginPath();
        ctx.ellipse(hill.x, hill.y, hill.r * scale, hill.r * 0.62 * scale, -0.25, 0, Math.PI * 2);
        ctx.stroke();
      });
    });

    const wx = w - 82;
    const wy = 44;
    ctx.strokeStyle = isDark ? "rgba(242,239,233,0.55)" : "rgba(23,27,30,0.55)";
    ctx.fillStyle = isDark ? "rgba(242,239,233,0.7)" : "rgba(23,27,30,0.7)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(wx - 22, wy + 10);
    ctx.lineTo(wx + 18, wy - 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx + 20, wy - 9);
    ctx.lineTo(wx + 9, wy - 10);
    ctx.lineTo(wx + 14, wy - 1);
    ctx.closePath();
    ctx.fill();
    ctx.font = "600 10px 'JetBrains Mono', monospace";
    ctx.fillText("WIND ENE", wx - 28, wy + 26);

    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     Scientific Colormap Helper for Low-Memory 3D Terrain Renderer
     ------------------------------------------------------------------------ */
  const PALETTES = {
    ember: [
      [244, 239, 228],
      [240, 207, 133],
      [224, 135, 67],
      [184, 67, 29],
      [108, 22, 16]
    ],
    thermal: [
      [35, 68, 92],
      [70, 140, 132],
      [227, 189, 102],
      [212, 102, 46],
      [130, 26, 20]
    ],
    sage_ochre: [
      [237, 234, 223],
      [154, 184, 160],
      [75, 130, 108],
      [196, 126, 52],
      [166, 54, 26]
    ],
    topo: [
      [66, 114, 96],
      [126, 162, 124],
      [206, 198, 152],
      [176, 128, 86],
      [122, 74, 52]
    ]
  };

  function samplePalette(paletteName, t) {
    const stops = PALETTES[paletteName] || PALETTES.ember;
    const clamped = Math.max(0, Math.min(1, t));
    const scaled = clamped * (stops.length - 1);
    const i0 = Math.floor(scaled);
    const i1 = Math.min(stops.length - 1, i0 + 1);
    const f = scaled - i0;
    return [
      Math.round(stops[i0][0] + (stops[i1][0] - stops[i0][0]) * f),
      Math.round(stops[i0][1] + (stops[i1][1] - stops[i0][1]) * f),
      Math.round(stops[i0][2] + (stops[i1][2] - stops[i0][2]) * f)
    ];
  }

  // Interactive 3D camera state (for drag-to-orbit on Palisades 3D Digital Twin)
  const cam3d = {
    pitchDeg: 30,
    exag: 1.55,
    activeLayer: "mhi",
    wireframe: false,
    dragging: false,
    lastX: 0,
    lastY: 0
  };

  function renderPalisades3D(ctx, w, h, azimDeg, layers, isDark) {
    const dataset = window.PortfolioData && window.PortfolioData.palisades3d;
    ctx.save();
    ctx.fillStyle = isDark ? "#131512" : "#f4f0e7";
    ctx.fillRect(0, 0, w, h);

    if (!dataset) {
      ctx.fillStyle = isDark ? "#b4afa4" : "#534f48";
      ctx.font = "500 13px 'JetBrains Mono', monospace";
      ctx.fillText("Palisades 3D digital twin data not loaded.", 28, 48);
      ctx.restore();
      return;
    }

    const { rows, cols, elevMin, elevMax } = dataset.meta;
    const zArr = dataset.z;
    const layerKey = cam3d.activeLayer;
    const layer = dataset.layers[layerKey] || dataset.layers.mhi || dataset.layers.topo;
    const vArr = layer.values;
    const vMin = layer.min;
    const vMax = Math.max(layer.max, vMin + 1e-6);

    const exag = layers.exag2x ? 2.35 : 1.45;
    const showWire = Boolean(layers.wireframe);
    const showBuildings = layers.buildings !== false;
    const showFuel = layers.fuel !== false;
    const showRoads = layers.roads !== false;
    const showHydrants = layers.hydrants !== false;

    const az = ((azimDeg - 135) * Math.PI) / 180;
    const el = (cam3d.pitchDeg * Math.PI) / 180;
    const cosA = Math.cos(az);
    const sinA = Math.sin(az);
    const cosE = Math.cos(el);
    const sinE = Math.sin(el);

    const scale = Math.min(w * 0.44, h * 0.62);
    const cx = w * 0.46;
    const cy = h * 0.56;
    const zSpan = Math.max(elevMax - elevMin, 1);

    function projectUVZ(u, v, zMeters) {
      const xn = (u - 0.5) * 1.9;
      const yn = (v - 0.5) * 1.45;
      const zn = ((zMeters - elevMin) / zSpan - 0.32) * 0.52 * exag;
      const xr = xn * cosA - yn * sinA;
      const yr = xn * sinA + yn * cosA;
      const yTilt = yr * sinE - zn * cosE;
      const depth = yr * cosE + zn * sinE;
      const persp = 3.6 / (3.6 + depth * 0.55);
      return {
        x: cx + xr * scale * persp,
        y: cy + yTilt * scale * persp,
        d: depth,
        p: persp
      };
    }

    // Pre-project all rows*cols DEM vertices once (< 0.5 ms for 54x54)
    const projX = new Float32Array(rows * cols);
    const projY = new Float32Array(rows * cols);
    const projD = new Float32Array(rows * cols);

    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1);
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const idx = r * cols + c;
        const pt = projectUVZ(u, v, zArr[idx]);
        projX[idx] = pt.x;
        projY[idx] = pt.y;
        projD[idx] = pt.d;
      }
    }

    // Subtle reference base frame underneath terrain
    const baseCorners = [
      projectUVZ(0, 0, elevMin - 24),
      projectUVZ(1, 0, elevMin - 24),
      projectUVZ(1, 1, elevMin - 24),
      projectUVZ(0, 1, elevMin - 24)
    ];
    ctx.beginPath();
    baseCorners.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = isDark ? "rgba(240,236,227,0.03)" : "rgba(29,28,26,0.035)";
    ctx.fill();
    ctx.strokeStyle = isDark ? "rgba(240,236,227,0.14)" : "rgba(29,28,26,0.14)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Unified painter's draw list (terrain quads + 3D scene layers sorted back-to-front)
    // Kind codes: 0=quad, 1=road, 2=fuel, 3=building, 4=hydrant
    const drawList = [];
    const lx = -0.52, ly = -0.42, lz = 0.74;

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const i00 = r * cols + c;
        const i10 = i00 + 1;
        const i01 = i00 + cols;
        const i11 = i01 + 1;
        const avgD = (projD[i00] + projD[i10] + projD[i01] + projD[i11]) * 0.25;

        const dzdx = (zArr[i10] - zArr[i00]) * 0.032 * exag;
        const dzdy = (zArr[i01] - zArr[i00]) * 0.032 * exag;
        const invLen = 1 / Math.sqrt(dzdx * dzdx + dzdy * dzdy + 1);
        const shade = Math.max(0.56, Math.min(1.16, 0.74 + 0.42 * (-dzdx * lx - dzdy * ly + lz) * invLen));

        const avgV = (vArr[i00] + vArr[i10] + vArr[i01] + vArr[i11]) * 0.25;
        drawList.push({ k: 0, d: avgD, i00, i10, i11, i01, v: avgV, shade });
      }
    }

    const scene = dataset.scene;
    if (scene) {
      if (showRoads && scene.roads) {
        const arr = scene.roads;
        for (let i = 0; i < arr.length; i += 3) {
          const p = projectUVZ(arr[i] * 0.001, arr[i + 1] * 0.001, arr[i + 2] + 1.5);
          drawList.push({ k: 1, d: p.d - 0.025, x: p.x, y: p.y, p: p.p });
        }
      }

      if (showFuel && scene.fuel) {
        const arr = scene.fuel;
        for (let i = 0; i < arr.length; i += 5) {
          const u = arr[i] * 0.001;
          const v = arr[i + 1] * 0.001;
          const zGnd = arr[i + 2];
          const hAgl = Math.max(2.5, arr[i + 3] * 0.14);
          const dens = arr[i + 4] * 0.01;
          const pBase = projectUVZ(u, v, zGnd + 1.0);
          const pTop = projectUVZ(u, v, zGnd + hAgl * 1.45 + 2.0);
          drawList.push({ k: 2, d: pTop.d - 0.042, x0: pBase.x, y0: pBase.y, x: pTop.x, y: pTop.y, dens, p: pTop.p });
        }
      }

      if (showBuildings && scene.buildings) {
        const arr = scene.buildings;
        for (let i = 0; i < arr.length; i += 4) {
          const u = arr[i] * 0.001;
          const v = arr[i + 1] * 0.001;
          const zGnd = arr[i + 2];
          const hBldg = Math.max(4.5, arr[i + 3] * 0.16);
          const pBase = projectUVZ(u, v, zGnd + 0.8);
          const pTop = projectUVZ(u, v, zGnd + hBldg * 1.65 + 2.5);
          drawList.push({ k: 3, d: pTop.d - 0.048, x0: pBase.x, y0: pBase.y, x: pTop.x, y: pTop.y, p: pTop.p });
        }
      }

      if (showHydrants && scene.hydrants) {
        const arr = scene.hydrants;
        for (let i = 0; i < arr.length; i += 3) {
          const p = projectUVZ(arr[i] * 0.001, arr[i + 1] * 0.001, arr[i + 2] + 6.5);
          drawList.push({ k: 4, d: p.d - 0.068, x: p.x, y: p.y, p: p.p });
        }
      }
    }

    drawList.sort((a, b) => b.d - a.d);

    const isTopoBase = layerKey === "topo";
    const roadFill = isDark ? "rgba(38,40,36,0.78)" : "rgba(42,40,37,0.68)";

    for (let k = 0; k < drawList.length; k++) {
      const item = drawList[k];
      if (item.k === 0) {
        const t = (item.v - vMin) / (vMax - vMin);
        const [cr, cg, cb] = samplePalette(layer.palette, t);
        // Slightly lighten natural topo relief so 3D buildings, canopy, roads & hydrants pop cleanly
        const lift = isTopoBase ? 1.12 : 1.0;
        const rCol = Math.min(255, Math.round(cr * item.shade * lift));
        const gCol = Math.min(255, Math.round(cg * item.shade * lift));
        const bCol = Math.min(255, Math.round(cb * item.shade * lift));

        ctx.beginPath();
        ctx.moveTo(projX[item.i00], projY[item.i00]);
        ctx.lineTo(projX[item.i10], projY[item.i10]);
        ctx.lineTo(projX[item.i11], projY[item.i11]);
        ctx.lineTo(projX[item.i01], projY[item.i01]);
        ctx.closePath();
        ctx.fillStyle = `rgb(${rCol},${gCol},${bCol})`;
        ctx.fill();
        if (showWire) {
          ctx.strokeStyle = isDark ? "rgba(20,22,19,0.28)" : "rgba(29,28,26,0.15)";
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      } else if (item.k === 1) {
        // Paved road node draped on terrain
        const sz = Math.max(1.2, 1.8 * item.p);
        ctx.fillStyle = roadFill;
        ctx.fillRect(item.x - sz * 0.5, item.y - sz * 0.5, sz, sz);
      } else if (item.k === 2) {
        // 3D FastFuels canopy voxel column + botanical crown colored by fuel density
        const dFrac = Math.max(0, Math.min(1, item.dens));
        const rF = Math.round(145 - 115 * dFrac);
        const gF = Math.round(192 - 102 * dFrac);
        const bF = Math.round(108 - 62 * dFrac);
        ctx.strokeStyle = `rgba(${rF},${gF},${bF},0.55)`;
        ctx.lineWidth = Math.max(0.8, 1.15 * item.p);
        ctx.beginPath();
        ctx.moveTo(item.x0, item.y0);
        ctx.lineTo(item.x, item.y);
        ctx.stroke();

        const rad = Math.max(1.3, (1.6 + 1.15 * dFrac) * item.p);
        ctx.fillStyle = `rgba(${rF},${gF},${bF},0.88)`;
        ctx.beginPath();
        ctx.arc(item.x, item.y, rad, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.k === 3) {
        // 3D extruded residential/commercial building block (vertical shaft + roof cap)
        const bw = Math.max(2.1, 3.1 * item.p);
        ctx.strokeStyle = "#7a2710";
        ctx.lineWidth = bw;
        ctx.beginPath();
        ctx.moveTo(item.x0, item.y0);
        ctx.lineTo(item.x, item.y);
        ctx.stroke();

        ctx.fillStyle = "#c94c24";
        ctx.fillRect(item.x - bw * 0.55, item.y - bw * 0.55, bw * 1.1, bw * 1.1);
      } else if (item.k === 4) {
        // LADWP Fire Hydrant pin (gold diamond with dark outline)
        const hr = Math.max(2.6, 3.6 * item.p);
        ctx.beginPath();
        ctx.moveTo(item.x, item.y - hr);
        ctx.lineTo(item.x + hr * 0.85, item.y);
        ctx.lineTo(item.x, item.y + hr);
        ctx.lineTo(item.x - hr * 0.85, item.y);
        ctx.closePath();
        ctx.fillStyle = "#f5b700";
        ctx.fill();
        ctx.strokeStyle = "#1d1c1a";
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }

    // Colorbar on right edge (for active surface layer)
    const cbX = w - 62;
    const cbY = 44;
    const cbW = 14;
    const cbH = h - 102;
    const grad = ctx.createLinearGradient(0, cbY + cbH, 0, cbY);
    const stops = PALETTES[layer.palette] || PALETTES.topo;
    stops.forEach((rgb, i) => {
      grad.addColorStop(i / (stops.length - 1), `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`);
    });
    ctx.fillStyle = grad;
    ctx.fillRect(cbX, cbY, cbW, cbH);
    ctx.strokeStyle = isDark ? "rgba(240,236,227,0.25)" : "rgba(29,28,26,0.25)";
    ctx.lineWidth = 1;
    ctx.strokeRect(cbX, cbY, cbW, cbH);

    ctx.fillStyle = isDark ? "#c8c3b8" : "#534f48";
    ctx.font = "500 10px 'JetBrains Mono', monospace";
    ctx.fillText(`${vMax.toFixed(1)}`, cbX + 20, cbY + 9);
    ctx.fillText(`${((vMin + vMax) * 0.5).toFixed(1)}`, cbX + 20, cbY + cbH * 0.5 + 3);
    ctx.fillText(`${vMin.toFixed(1)}`, cbX + 20, cbY + cbH);
    ctx.fillText(layer.unit, cbX - 4, cbY - 10);

    // Subtle interactive hint pill (top-left)
    ctx.fillStyle = isDark ? "rgba(27,29,26,0.84)" : "rgba(255,255,255,0.88)";
    ctx.strokeStyle = isDark ? "rgba(240,236,227,0.16)" : "rgba(29,28,26,0.14)";
    ctx.beginPath();
    ctx.roundRect(18, 16, 268, 28, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isDark ? "#e06d44" : "#2b5d4e";
    ctx.font = "600 10.5px 'JetBrains Mono', monospace";
    ctx.fillText("DRAG TO ORBIT 3D · PLAY TO ROTATE", 32, 34);

    // Footnote (bottom-left)
    ctx.fillStyle = isDark ? "#9a958b" : "#7b756b";
    ctx.font = "500 10px 'JetBrains Mono', monospace";
    ctx.fillText(
      `Palisades 3D Digital Twin (${elevMin}–${elevMax} m) · 3D Fuel Canopy, Buildings, Roads & 53 Hydrants (142 KB vs. 96 MB HTML)`,
      18,
      h - 16
    );

    ctx.restore();
  }

  // Demo Definitions
  const DEMOS = [
    {
      id: "palisades-3d",
      type: "canvas3d",
      shortTitle: "3D Palisades WUI Digital Twin (Low-Memory)",
      title: "Interactive 3D Pacific Palisades WUI Digital Twin (DEM · Fuel Canopy · Buildings · Hydrants)",
      subtitle:
        "Real Pacific Palisades 3D scene extracted from 96+ MB Plotly WebGL exports (3D_view.html, MHI.html, aspect DEM) and compressed 99.85% into a 142 KB interactive canvas: 704×936 topography, 3D FastFuels canopy voxels (801k → 1.7k), 3D buildings (313k → 1.35k), paved roads, and all 53 LADWP fire hydrants. Drag to orbit/tilt, press Play to rotate, or toggle 3D scene layers below.",
      maxStep: 360,
      stepUnit: "°",
      stepRate: 22,
      defaultStep: 28,
      defaultLayers: {
        buildings: true,
        fuel: true,
        roads: true,
        hydrants: true,
        exag2x: false,
        wireframe: false
      },
      layerDefs: [
        { key: "buildings", label: "3D Buildings" },
        { key: "fuel", label: "3D Fuel Canopy" },
        { key: "roads", label: "Paved Roads" },
        { key: "hydrants", label: "Fire Hydrants (53)" },
        { key: "exag2x", label: "2.3× Vertical Relief" },
        { key: "wireframe", label: "DEM Mesh Grid" }
      ],
      surfaceChoices: [
        { key: "mhi", label: "Micro-Hazard Index (MHI)" },
        { key: "topo", label: "3D Digital Twin (Topo)" },
        { key: "aspect", label: "Terrain Aspect (°)" },
        { key: "slope", label: "Terrain Slope (°)" }
      ],
      legend: [
        { color: "#2d7440", label: "3D FastFuels Canopy (Density)" },
        { color: "#c94c24", label: "3D Extruded Buildings" },
        { color: "#32302d", label: "Paved Road Network" },
        { color: "#f5b700", label: "LADWP Fire Hydrants (53)" }
      ],
      getTelemetry(step) {
        const ds = window.PortfolioData && window.PortfolioData.palisades3d;
        const lyr = ds && ds.layers[cam3d.activeLayer];
        return [
          { label: "Surface Layer", value: lyr ? lyr.label.split(" (")[0] : "3D Digital Twin" },
          { label: "3D Scene Layers", value: "Canopy · Bldgs · Roads · 53 Hydrants" },
          { label: "Memory Footprint", value: "142 KB (99.85% smaller)" },
          { label: "Camera Angle", value: `Az ${Math.round(step)}° · Tilt ${Math.round(cam3d.pitchDeg)}°` }
        ];
      },
      render(ctx, w, h, step, layers, isDark) {
        renderPalisades3D(ctx, w, h, step, layers, isDark);
      }
    },
    {
      id: "perimeter-replay",
      type: "canvas",
      shortTitle: "Caldor 2021 Hour-by-Hour Replay (Compressed)",
      title: "Caldor Fire (2021) — Real-Time Satellite Perimeters & Calibrated Uncertainty Replay",
      subtitle:
        "Real Caldor Fire 2021 replay (best-scoring fire, 0.91 whole-outline IoU) compressed 96% from a 10 MB Leaflet overlay into a 411 KB offline-ready canvas. Compare our hourly real-time outline and calibrated 50%/80% uncertainty bands against all 45 NIROPS aircraft flights, NASA FEDS, GOFER, and CAL FIRE FRAP. (Work in progress; raw detections & unpublished method internals omitted.)",
      maxStep: 1126,
      stepUnit: "h",
      stepRate: 52,
      defaultStep: 320,
      defaultLayers: {
        bands: true,
        nirops: true,
        feds: true,
        gofer: false,
        lookback: false,
        finalPerim: true
      },
      layerDefs: [
        { key: "bands", label: "80% & 50% UQ Bands" },
        { key: "nirops", label: "NIROPS Aircraft (45 Flights)" },
        { key: "feds", label: "NASA FEDS (12-hr)" },
        { key: "gofer", label: "GOFER (GOES Hourly)" },
        { key: "lookback", label: "Looking Back (All Data)" },
        { key: "finalPerim", label: "CAL FIRE FRAP Final" }
      ],
      legend: [
        { color: "#9333ea", label: "Our Real-Time Outline" },
        { color: "rgba(168, 85, 247, 0.36)", label: "50% & 80% UQ Bands" },
        { color: "#65a30d", label: "NIROPS Aircraft Reference" },
        { color: "#06b6d4", label: "NASA FEDS (12-hr)" },
        { color: "#e11d48", label: "GOFER Combined" },
        { color: "#d97706", label: "Looking Back (All Data)" }
      ],
      getTelemetry(step) {
        const ds = window.PortfolioData && window.PortfolioData.caldor2021;
        if (!ds) {
          return [{ label: "Status", value: "Caldor dataset not loaded" }];
        }
        const tMin = step * 60;
        const latestIdx = (arr, x) => {
          let lo = 0, hi = arr.length;
          while (lo < hi) {
            const m = (lo + hi) >> 1;
            if (arr[m] <= x) lo = m + 1;
            else hi = m;
          }
          return lo - 1;
        };
        const fmtK = (ac) => (ac >= 1000 ? `${(ac / 1000).toFixed(1)}k ac` : `${ac} ac`);
        const tMs = new Date(ds.t0).getTime() + tMin * 60000;
        const utcStr = new Date(tMs).toISOString().slice(0, 16).replace("T", " ") + " UTC";

        const rti = latestIdx(ds.realtime.t, tMin);
        const ni = latestIdx(ds.nirops.t, tMin);
        const rtText =
          rti >= 0
            ? `${fmtK(ds.realtime.a[rti])} (${fmtK(ds.realtime.lo[rti])}–${fmtK(ds.realtime.hi[rti])})`
            : "Pre-detection";
        const nirText =
          ni >= 0
            ? `${fmtK(ds.nirops.a[ni])} (${Math.max(0, Math.round((tMin - ds.nirops.t[ni]) / 60))}h ago)`
            : "Awaiting 1st flight";

        return [
          { label: "Incident Clock", value: `${utcStr}` },
          { label: "Real-Time + 80% Band", value: rtText },
          { label: "Latest NIROPS Flight", value: nirText },
          { label: "Caldor Score · Size", value: "0.91 IoU · 411 KB (96% smaller)" }
        ];
      },
      render(ctx, w, h, step, layers, isDark) {
        const ds = window.PortfolioData && window.PortfolioData.caldor2021;
        ctx.save();
        ctx.fillStyle = isDark ? "#131614" : "#f5f1e8";
        ctx.fillRect(0, 0, w, h);

        if (!ds) {
          ctx.fillStyle = isDark ? "#b4afa4" : "#534f48";
          ctx.font = "500 13px 'JetBrains Mono', monospace";
          ctx.fillText("Caldor 2021 compressed dataset not loaded.", 28, 48);
          ctx.restore();
          return;
        }

        const tMin = step * 60;
        const latestIdx = (arr, x) => {
          let lo = 0, hi = arr.length;
          while (lo < hi) {
            const m = (lo + hi) >> 1;
            if (arr[m] <= x) lo = m + 1;
            else hi = m;
          }
          return lo - 1;
        };

        // Fit true-aspect 66.3 km x 40.2 km Caldor bounding box cleanly in canvas
        const padL = 44, padR = 26, padT = 26, padB = 38;
        const availW = Math.max(120, w - padL - padR);
        const availH = Math.max(120, h - padT - padB);
        const geoAspect = ds.widthKm / ds.heightKm;
        let mapW = availW;
        let mapH = mapW / geoAspect;
        if (mapH > availH) {
          mapH = availH;
          mapW = mapH * geoAspect;
        }
        const ox = padL + (availW - mapW) * 0.5;
        const oy = padT + (availH - mapH) * 0.5;
        const sc = ds.gridScale || 1000;
        const px = (gx) => ox + (gx / sc) * mapW;
        const py = (gy) => oy + (gy / sc) * mapH;

        // Subtle cartographic lat/lon graticule
        const [minLon, minLat, maxLon, maxLat] = ds.bounds;
        ctx.strokeStyle = isDark ? "rgba(240,236,227,0.06)" : "rgba(29,28,26,0.07)";
        ctx.fillStyle = isDark ? "rgba(200,196,188,0.48)" : "rgba(65,62,56,0.52)";
        ctx.lineWidth = 1;
        ctx.font = "500 9.5px 'JetBrains Mono', monospace";

        for (let lon = -120.6; lon <= -119.99; lon += 0.15) {
          const x = ox + ((lon - minLon) / (maxLon - minLon)) * mapW;
          if (x < ox || x > ox + mapW) continue;
          ctx.beginPath();
          ctx.moveTo(x, oy);
          ctx.lineTo(x, oy + mapH);
          ctx.stroke();
          ctx.fillText(`${Math.abs(lon).toFixed(2)}°W`, x - 20, oy + mapH + 14);
        }
        for (let lat = 38.6; lat <= 38.9; lat += 0.1) {
          const y = oy + ((maxLat - lat) / (maxLat - minLat)) * mapH;
          if (y < oy || y > oy + mapH) continue;
          ctx.beginPath();
          ctx.moveTo(ox, y);
          ctx.lineTo(ox + mapW, y);
          ctx.stroke();
          ctx.fillText(`${lat.toFixed(1)}°N`, Math.max(4, ox - 38), y + 3);
        }

        // Map frame hairline
        ctx.strokeStyle = isDark ? "rgba(240,236,227,0.14)" : "rgba(29,28,26,0.15)";
        ctx.strokeRect(ox, oy, mapW, mapH);

        // Helper to draw compressed MultiPolygon [[[x0,y0,...], hole...], ...]
        function drawMP(mp, fillStyle, strokeStyle, lineWidth, dash) {
          if (!mp || !mp.length) return;
          ctx.save();
          if (dash) ctx.setLineDash(dash);
          for (const poly of mp) {
            ctx.beginPath();
            for (const flat of poly) {
              for (let i = 0; i < flat.length; i += 2) {
                const x = px(flat[i]);
                const y = py(flat[i + 1]);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
              }
              ctx.closePath();
            }
            if (fillStyle) {
              ctx.fillStyle = fillStyle;
              ctx.fill("evenodd");
            }
            if (strokeStyle) {
              ctx.strokeStyle = strokeStyle;
              ctx.lineWidth = lineWidth || 1.6;
              ctx.stroke();
            }
          }
          ctx.restore();
        }

        // 1. CAL FIRE FRAP final perimeter context
        if (layers.finalPerim) {
          drawMP(
            ds.final,
            null,
            isDark ? "rgba(240,236,227,0.34)" : "rgba(45,42,38,0.34)",
            1.2,
            [5, 4]
          );
        }

        // 2. Optional comparison layers: GOFER & Looking-Back
        if (layers.gofer) {
          const gi = latestIdx(ds.gofer.t, tMin);
          if (gi >= 0) {
            drawMP(ds.gofer.g[gi], "rgba(255,45,85,0.06)", isDark ? "#fb7185" : "#e11d48", 1.5, [3, 3]);
          }
        }

        if (layers.lookback) {
          const li = latestIdx(ds.lookback.t, tMin);
          if (li >= 0) {
            if (layers.bands) {
              drawMP(ds.lookback.ring80[li], "rgba(245,158,11,0.18)", null, 0);
            }
            drawMP(ds.lookback.best[li], "rgba(245,158,11,0.07)", isDark ? "#fbbf24" : "#d97706", 1.8);
          }
        }

        // 3. NASA FEDS (12-hourly)
        if (layers.feds) {
          const fi = latestIdx(ds.feds.t, tMin);
          if (fi >= 0) {
            drawMP(ds.feds.g[fi], "rgba(34,211,238,0.06)", isDark ? "#22d3ee" : "#0891b2", 1.6, [6, 3]);
          }
        }

        // 4. Our Real-Time Estimate + Calibrated 80% & 50% Uncertainty Bands
        const rti = latestIdx(ds.realtime.t, tMin);
        if (rti >= 0) {
          if (layers.bands) {
            drawMP(
              ds.realtime.ring80[rti],
              isDark ? "rgba(168, 85, 247, 0.24)" : "rgba(147, 51, 234, 0.18)",
              null,
              0
            );
            drawMP(
              ds.realtime.ring50[rti],
              isDark ? "rgba(168, 85, 247, 0.42)" : "rgba(126, 34, 206, 0.32)",
              null,
              0
            );
          }
          drawMP(
            ds.realtime.best[rti],
            isDark ? "rgba(168, 85, 247, 0.14)" : "rgba(147, 51, 234, 0.10)",
            isDark ? "#c084fc" : "#7e22ce",
            2.2
          );
        }

        // 5. NIROPS Aircraft Infrared Reference (drawn crisply on top)
        if (layers.nirops) {
          const ni = latestIdx(ds.nirops.t, tMin);
          if (ni >= 0) {
            drawMP(
              ds.nirops.g[ni],
              null,
              isDark ? "#a3e635" : "#1f241c",
              2.1
            );
          }
        }

        // 6. Primary IRWIN ignition marker
        if (ds.ignition) {
          const ix = px(ds.ignition[0]);
          const iy = py(ds.ignition[1]);
          ctx.save();
          ctx.fillStyle = "#f59e0b";
          ctx.strokeStyle = isDark ? "#0d1117" : "#ffffff";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(ix, iy, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // 7. Scale bar (10 km) + Header Badge
        const kmPx = (10 / ds.widthKm) * mapW;
        const sx = ox + 14;
        const sy = oy + mapH - 16;
        ctx.save();
        ctx.strokeStyle = isDark ? "rgba(242,239,233,0.72)" : "rgba(23,27,30,0.72)";
        ctx.fillStyle = isDark ? "rgba(242,239,233,0.85)" : "rgba(23,27,30,0.82)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + kmPx, sy);
        ctx.moveTo(sx, sy - 4);
        ctx.lineTo(sx, sy + 4);
        ctx.moveTo(sx + kmPx, sy - 4);
        ctx.lineTo(sx + kmPx, sy + 4);
        ctx.stroke();
        ctx.font = "600 10px 'JetBrains Mono', monospace";
        ctx.fillText("10 km", sx + kmPx * 0.5 - 16, sy - 6);

        // Top-left title pill
        const dayNum = (tMin / 1440).toFixed(1);
        ctx.fillStyle = isDark ? "rgba(19, 22, 20, 0.84)" : "rgba(246, 243, 236, 0.90)";
        ctx.strokeStyle = isDark ? "rgba(255,255,255,0.14)" : "rgba(29,28,26,0.14)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(ox + 10, oy + 10, 266, 26, 999);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isDark ? "#e6e2d8" : "#1d1c1a";
        ctx.font = "600 10px 'JetBrains Mono', monospace";
        ctx.fillText(`CALDOR FIRE 2021 · DAY ${dayNum} · CA`, ox + 22, oy + 26.5);
        ctx.restore();

        // 8. Mini Burned-Area Growth Sparkline (bottom-right inset)
        if (w >= 540) {
          const gw = 195, gh = 68;
          const gx = ox + mapW - gw - 10;
          const gy = oy + mapH - gh - 10;
          const maxA = 250000;
          const maxT = ds.tMax;
          const tx = (tv) => gx + 8 + (tv / maxT) * (gw - 16);
          const ty = (ac) => gy + gh - 12 - (Math.min(ac, maxA) / maxA) * (gh - 24);

          ctx.save();
          ctx.fillStyle = isDark ? "rgba(16, 19, 17, 0.86)" : "rgba(255, 255, 255, 0.90)";
          ctx.strokeStyle = isDark ? "rgba(255,255,255,0.14)" : "rgba(29,28,26,0.16)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(gx, gy, gw, gh, 6);
          ctx.fill();
          ctx.stroke();

          // 80% uncertainty area envelope
          const rt = ds.realtime;
          ctx.beginPath();
          rt.t.forEach((tv, i) => {
            if (i === 0) ctx.moveTo(tx(tv), ty(rt.hi[i]));
            else ctx.lineTo(tx(tv), ty(rt.hi[i]));
          });
          for (let i = rt.t.length - 1; i >= 0; i--) {
            ctx.lineTo(tx(rt.t[i]), ty(rt.lo[i]));
          }
          ctx.closePath();
          ctx.fillStyle = isDark ? "rgba(168,85,247,0.28)" : "rgba(147,51,234,0.20)";
          ctx.fill();

          // Best real-time curve
          ctx.beginPath();
          rt.t.forEach((tv, i) => {
            if (i === 0) ctx.moveTo(tx(tv), ty(rt.a[i]));
            else ctx.lineTo(tx(tv), ty(rt.a[i]));
          });
          ctx.strokeStyle = isDark ? "#c084fc" : "#7e22ce";
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // NIROPS aircraft points
          ctx.fillStyle = isDark ? "#a3e635" : "#2b5d4e";
          ds.nirops.t.forEach((tv, i) => {
            ctx.beginPath();
            ctx.arc(tx(tv), ty(ds.nirops.a[i]), 1.6, 0, Math.PI * 2);
            ctx.fill();
          });

          // Current time cursor
          const cx = tx(Math.min(maxT, tMin));
          ctx.strokeStyle = "#b8431d";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(cx, gy + 10);
          ctx.lineTo(cx, gy + gh - 10);
          ctx.stroke();

          ctx.fillStyle = isDark ? "rgba(220,216,208,0.75)" : "rgba(45,42,38,0.75)";
          ctx.font = "500 8.5px 'JetBrains Mono', monospace";
          ctx.fillText("BURNED AREA (0–250k ac)", gx + 8, gy + 11);
          ctx.restore();
        }

        ctx.restore();
      }
    },
    {
      id: "mpc-suppression",
      type: "webgl3d",
      shortTitle: "3D Scenario MPC Suppression (WebGL GPU)",
      title: "Closed-Loop 3D Scenario MPC Active Suppression (FARSITE GPU Replay)",
      subtitle:
        "Sanitized 3D WebGL replay across three consecutive hourly control steps (T+0 to T+180 min) on real fuel-mapped terrain: compare advancing no-action growth against closed-loop ground line construction, helicopter retardant drops, and avoided burn. Drag to orbit, scroll to zoom, Shift-drag to pan, or press Play. (Internal decision-evidence layers and solver details omitted.)",
      maxStep: 180,
      stepUnit: "m",
      stepRate: 14,
      defaultStep: 72,
      defaultLayers: {
        noAction: true,
        controlled: true,
        avoided: true,
        ops: true,
        priorBarriers: true,
        wind: true,
        landscape: true
      },
      layerDefs: [
        { key: "noAction", label: "No-Action Growth" },
        { key: "controlled", label: "Controlled Growth" },
        { key: "avoided", label: "Avoided Burn" },
        { key: "ops", label: "Ground & Aerial Ops" },
        { key: "priorBarriers", label: "Prior Barriers" },
        { key: "wind", label: "Wind Vectors" },
        { key: "landscape", label: "Roads, Buildings & Canopy" }
      ],
      legend: [
        { color: "#111111", label: "Current Fire" },
        { color: "#fb923c", label: "No-Action Growth" },
        { color: "#ef4444", label: "Controlled Growth" },
        { color: "#22c55e", label: "Avoided Burn" },
        { color: "#22d3ee", label: "Ground Line & Crews" },
        { color: "#d946ef", label: "Aerial Retardant & Heli" },
        { color: "#0891b2", label: "Prior Barriers" }
      ],
      getTelemetry(step) {
        const clampedT = Math.max(0, Math.min(180, step));
        const stepIdx = clampedT >= 180 ? 2 : Math.floor(clampedT / 60);
        const localMin = clampedT >= 180 ? 60 : Math.round(clampedT - stepIdx * 60);
        const storyT = localMin / 60;
        const opsLabels = [
          "Ground Line + Aerial Drop",
          "Multi-Line + Aerial Drops",
          "Dual Ground Containment"
        ];
        const phase =
          storyT < 0.12
            ? "Step Start & Barriers"
            : storyT < 0.35
              ? "Parallel Forecasts"
              : storyT < 0.68
                ? "Suppression Executing"
                : storyT < 0.86
                  ? "Same-Clock Comparison"
                  : "Avoided Burn Outcome";
        return [
          { label: "Control Step", value: `Step ${stepIdx + 1} / 3 (T+${localMin}m)` },
          { label: "Active Mode", value: opsLabels[stepIdx] },
          { label: "Cycle Phase", value: phase },
          { label: "3D GPU Engine", value: "WebGL · Drag to Orbit" }
        ];
      }
    }
  ];

  let mpcWebGL = null;

  let activeDemo = DEMOS[0];
  let currentStep = activeDemo.defaultStep || 0;
  let isPlaying = false;
  let speed = 1;
  let layersState = { ...activeDemo.defaultLayers };
  let rafId = null;
  let lastTimestamp = 0;

  function renderTabs() {
    const TAB_META = {
      "palisades-3d": {
        thumb: "assets/figures/proj05_palisades_3d_preview.png",
        kicker: "3D MHI · 142 KB",
        name: "Palisades 3D Digital Twin",
        sub: "Drag to orbit · 53 Hydrants"
      },
      "perimeter-replay": {
        thumb: "assets/figures/proj02_fig4_live_maps.png",
        kicker: "46.9-Day Replay · 411 KB",
        name: "Caldor 2021 Uncertainty",
        sub: "Hourly outlines vs. 45 NIROPS"
      },
      "mpc-suppression": {
        thumb: "assets/figures/proj06_spatial_comparison.png",
        kicker: "WebGL 3D GPU · 380 KB",
        name: "3D Scenario MPC Control",
        sub: "Crews & helicopters vs. no-action"
      }
    };

    tabsEl.innerHTML = DEMOS.map((demo) => {
      const m = TAB_META[demo.id] || { kicker: "Demo", name: demo.shortTitle, sub: "" };
      return `
      <button
        type="button"
        class="demo-tab ${demo.id === activeDemo.id ? "active" : ""}"
        data-demo-id="${demo.id}"
        role="tab"
        aria-selected="${demo.id === activeDemo.id}"
      >
        ${m.thumb ? `<img class="demo-tab-thumb" src="${m.thumb}" alt="" loading="lazy" />` : ""}
        <span>
          <span class="demo-tab-kicker">${m.kicker}</span>
          <span class="demo-tab-name">${m.name}</span>
          ${m.sub ? `<span class="demo-tab-sub">${m.sub}</span>` : ""}
        </span>
      </button>`;
    }).join("");

    tabsEl.querySelectorAll(".demo-tab").forEach((btn) => {
      btn.addEventListener("click", () => selectDemo(btn.getAttribute("data-demo-id")));
    });
  }

  function renderLayerControls() {
    if (!layersEl) return;
    let html = "";

    // For 3D terrain demo, render crisp surface-layer radio buttons first
    if (activeDemo.surfaceChoices) {
      html += activeDemo.surfaceChoices
        .map(
          (ch) => `
        <button
          type="button"
          class="btn ${cam3d.activeLayer === ch.key ? "btn-primary" : "btn-secondary"} btn-sm"
          data-surface-key="${ch.key}"
        >
          ${ch.label}
        </button>`
        )
        .join("");
    }

    html += (activeDemo.layerDefs || [])
      .map(
        (def) => `
      <label class="layer-toggle">
        <input type="checkbox" data-layer="${def.key}" ${layersState[def.key] ? "checked" : ""} />
        <span>${def.label}</span>
      </label>`
      )
      .join("");

    layersEl.innerHTML = html;

    layersEl.querySelectorAll("[data-surface-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        cam3d.activeLayer = btn.getAttribute("data-surface-key");
        renderLayerControls();
        drawFrame();
      });
    });

    layersEl.querySelectorAll("input[data-layer]").forEach((input) => {
      input.addEventListener("change", () => {
        layersState[input.getAttribute("data-layer")] = input.checked;
        drawFrame();
      });
    });
  }

  function renderLegend() {
    if (!legendEl) return;
    legendEl.innerHTML = (activeDemo.legend || [])
      .map(
        (item) => `
      <span class="legend-item">
        <span class="legend-swatch" style="background:${item.color}"></span>
        <span>${item.label}</span>
      </span>`
      )
      .join("");
  }

  function updateTelemetry() {
    if (!telemetryEl || !activeDemo.getTelemetry) return;
    const items = activeDemo.getTelemetry(currentStep, layersState);
    telemetryEl.innerHTML = items
      .map(
        (m) => `
      <div class="demo-stat ${m.alert ? "demo-stat--alert" : ""}">
        <span class="demo-stat-label mono">${m.label}</span>
        <span class="demo-stat-value mono">${m.value}</span>
      </div>`
      )
      .join("");
  }

  function updatePlayButtonUI() {
    if (!playBtn) return;
    playBtn.innerHTML = isPlaying
      ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg><span>Pause</span>`
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg><span>Play</span>`;
    playBtn.setAttribute("aria-pressed", String(isPlaying));
  }

  function drawFrame() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";

    if (stageEl) {
      stageEl.classList.toggle("demo-stage--webgl", activeDemo.type === "webgl3d");
    }

    if (activeDemo.type === "video" && videoEl) {
      canvas.style.display = "none";
      if (webglCanvas) webglCanvas.style.display = "none";
      if (hudEl) hudEl.style.display = "none";
      videoEl.style.display = "block";
      return;
    }

    if (activeDemo.type === "webgl3d" && webglCanvas) {
      if (videoEl) videoEl.style.display = "none";
      canvas.style.display = "none";
      webglCanvas.style.display = "block";
      if (hudEl) hudEl.style.display = "flex";

      if (!mpcWebGL && window.PortfolioMPCWebGL && typeof window.PortfolioMPCWebGL.create === "function") {
        mpcWebGL = window.PortfolioMPCWebGL.create(webglCanvas, hudEl);
      }
      if (mpcWebGL) {
        mpcWebGL.render(currentStep, layersState);
      }

      if (scrubber) {
        scrubber.max = String(activeDemo.maxStep);
        scrubber.value = String(Math.round(currentStep));
      }
      if (timeLabel) {
        const clampedT = Math.max(0, Math.min(180, currentStep));
        const sIdx = clampedT >= 180 ? 2 : Math.floor(clampedT / 60);
        const lMin = clampedT >= 180 ? 60 : Math.round(clampedT - sIdx * 60);
        timeLabel.textContent = `Step ${sIdx + 1}/3 · T+${String(lMin).padStart(2, "0")}m`;
      }
      updateTelemetry();
      return;
    }

    if (videoEl) videoEl.style.display = "none";
    if (webglCanvas) webglCanvas.style.display = "none";
    if (hudEl) hudEl.style.display = "none";
    canvas.style.display = "block";
    canvas.style.cursor = activeDemo.type === "canvas3d" ? (cam3d.dragging ? "grabbing" : "grab") : "default";

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(320, Math.round(rect.width));
    const height = Math.max(240, Math.round(rect.height));

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    activeDemo.render(ctx, width, height, currentStep, layersState, isDark);

    if (scrubber) {
      scrubber.max = String(activeDemo.maxStep);
      scrubber.value = String(Math.round(currentStep));
    }
    if (timeLabel) {
      if (activeDemo.type === "canvas3d") {
        timeLabel.textContent = `Azimuth ${Math.round(currentStep)}° / 360°`;
      } else if (activeDemo.id === "perimeter-replay") {
        timeLabel.textContent = `Day ${(currentStep / 24).toFixed(1)} · T+${Math.round(currentStep)}h`;
      } else {
        timeLabel.textContent = `T+${String(Math.round(currentStep)).padStart(2, "0")}${activeDemo.stepUnit} / ${activeDemo.maxStep}${activeDemo.stepUnit}`;
      }
    }
    updateTelemetry();
  }

  function tick(ts) {
    if (!isPlaying) return;
    if (!lastTimestamp) lastTimestamp = ts;
    const dtSec = (ts - lastTimestamp) / 1000;
    lastTimestamp = ts;

    const rate = activeDemo.stepRate || 6;
    currentStep = (currentStep + dtSec * rate * speed) % activeDemo.maxStep;
    drawFrame();
    rafId = requestAnimationFrame(tick);
  }

  function setPlaying(next) {
    isPlaying = next;
    updatePlayButtonUI();
    if (isPlaying) {
      lastTimestamp = 0;
      rafId = requestAnimationFrame(tick);
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function selectDemo(demoId) {
    const found = DEMOS.find((d) => d.id === demoId);
    if (!found) return;
    setPlaying(false);
    activeDemo = found;
    layersState = { ...activeDemo.defaultLayers };
    currentStep = activeDemo.defaultStep != null ? activeDemo.defaultStep : Math.round(activeDemo.maxStep * 0.35);

    if (titleEl) titleEl.textContent = activeDemo.title;
    if (subtitleEl) subtitleEl.textContent = activeDemo.subtitle;

    renderTabs();
    renderLayerControls();
    renderLegend();
    drawFrame();
  }

  // Interactive pointer drag for 3D terrain orbit & pitch tilt
  function startDrag(x, y) {
    if (activeDemo.type !== "canvas3d") return;
    setPlaying(false);
    cam3d.dragging = true;
    cam3d.lastX = x;
    cam3d.lastY = y;
    canvas.style.cursor = "grabbing";
  }

  function moveDrag(x, y) {
    if (!cam3d.dragging || activeDemo.type !== "canvas3d") return;
    const dx = x - cam3d.lastX;
    const dy = y - cam3d.lastY;
    cam3d.lastX = x;
    cam3d.lastY = y;
    currentStep = (currentStep + dx * 0.6 + 360) % 360;
    cam3d.pitchDeg = Math.max(12, Math.min(68, cam3d.pitchDeg + dy * 0.35));
    drawFrame();
  }

  function endDrag() {
    if (!cam3d.dragging) return;
    cam3d.dragging = false;
    canvas.style.cursor = activeDemo.type === "canvas3d" ? "grab" : "default";
  }

  canvas.addEventListener("mousedown", (e) => startDrag(e.clientX, e.clientY));
  window.addEventListener("mousemove", (e) => moveDrag(e.clientX, e.clientY));
  window.addEventListener("mouseup", endDrag);

  canvas.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1 && activeDemo.type === "canvas3d") {
      startDrag(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });
  canvas.addEventListener("touchmove", (e) => {
    if (e.touches.length === 1 && cam3d.dragging) {
      e.preventDefault();
      moveDrag(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: false });
  canvas.addEventListener("touchend", endDrag);

  // Standard transport controls
  if (playBtn) playBtn.addEventListener("click", () => setPlaying(!isPlaying));
  if (stepBackBtn) {
    stepBackBtn.addEventListener("click", () => {
      setPlaying(false);
      const delta = activeDemo.type === "canvas3d" ? 15 : activeDemo.type === "webgl3d" ? 5 : activeDemo.id === "perimeter-replay" ? 12 : 2;
      currentStep = activeDemo.type === "canvas3d" ? (currentStep - delta + 360) % 360 : Math.max(0, Math.round(currentStep) - delta);
      drawFrame();
    });
  }
  if (stepFwdBtn) {
    stepFwdBtn.addEventListener("click", () => {
      setPlaying(false);
      const delta = activeDemo.type === "canvas3d" ? 15 : activeDemo.type === "webgl3d" ? 5 : activeDemo.id === "perimeter-replay" ? 12 : 2;
      currentStep = activeDemo.type === "canvas3d" ? (currentStep + delta) % 360 : Math.min(activeDemo.maxStep, Math.round(currentStep) + delta);
      drawFrame();
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      setPlaying(false);
      cam3d.pitchDeg = 32;
      if (activeDemo.type === "webgl3d" && mpcWebGL) {
        mpcWebGL.resetCamera();
      }
      currentStep = activeDemo.type === "canvas3d" ? 32 : 0;
      drawFrame();
    });
  }
  if (scrubber) {
    scrubber.addEventListener("input", () => {
      setPlaying(false);
      currentStep = Number(scrubber.value);
      drawFrame();
    });
  }
  if (speedSelect) {
    speedSelect.addEventListener("change", () => {
      speed = Number(speedSelect.value) || 1;
    });
  }

  window.addEventListener("resize", drawFrame);
  const themeObserver = new MutationObserver(drawFrame);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"]
  });

  // Initial mount — start on the real 3D Palisades explorer!
  selectDemo(DEMOS[0].id);

  window.PortfolioDemos = { selectDemo, setPlaying };
})();
