var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
const Backdrop = (() => {
  const cv = document.getElementById("bg");
  let ctx = cv.getContext("2d");
  let W = 0, H = 0, S = 1, cur = "title", prev = null, mix = 1, last = 0, fx = [], rnd = mulberry(7), staticTile, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cache = {};
  const lite = () => !!window.DC_LITE;
  let lastDraw = 0;
  function mulberry(a) {
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function off(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  function resize() {
    S = Math.min(window.devicePixelRatio || 1, lite() ? 0.5 : 1.25);
    W = Math.round(innerWidth * S);
    H = Math.round(innerHeight * S);
    cv.width = W;
    cv.height = H;
    for (const k in cache) delete cache[k];
    staticTile = off(160, 120);
    const sc = staticTile.getContext("2d"), id = sc.createImageData(160, 120);
    for (let i = 0; i < id.data.length; i += 4) {
      const v = Math.random() * 255 | 0;
      id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
      id.data[i + 3] = 255;
    }
    sc.putImageData(id, 0, 0);
  }
  const grad = (y0, y1, stops) => {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    return g;
  };
  function chibaLayer() {
    if (cache.chiba) return cache.chiba;
    const r = mulberry(11), c = off(W, H), g = c.getContext("2d");
    const hues = ["#ff3d8b", "#29e3ff", "#ffb347", "#b26bff", "#5dff9b"];
    for (let layer = 0; layer < 3; layer++) {
      const base = H * (0.62 + layer * 0.06), shade = ["#120b1c", "#0c0814", "#07050c"][layer];
      let x = -20;
      while (x < W) {
        const bw = W * (0.05 + r() * 0.07), bh = H * (0.25 + r() * 0.45) * (1 - layer * 0.18);
        g.fillStyle = shade;
        g.fillRect(x, base - bh, bw, bh + H);
        for (let i = 0; i < 40; i++) {
          if (r() < 0.55) continue;
          g.fillStyle = `rgba(255,${190 + r() * 60 | 0},${120 + r() * 80 | 0},${0.15 + r() * 0.35})`;
          g.fillRect(x + r() * bw, base - bh + r() * bh, 2 * S, 3 * S);
        }
        if (r() < 0.8 - layer * 0.2) {
          const col = hues[r() * hues.length | 0], sw = bw * 0.22 + 6, sh = bh * (0.2 + r() * 0.3), sx = x + r() * (bw - sw), sy = base - bh + r() * bh * 0.4;
          g.save();
          g.shadowColor = col;
          g.shadowBlur = 18 * S;
          g.fillStyle = col;
          g.globalAlpha = 0.85 - layer * 0.25;
          for (let k = 0; k < 6; k++) {
            const gy = sy + k * (sh / 6);
            g.fillRect(sx + sw * 0.15, gy, sw * (0.4 + r() * 0.5), sh / 12);
            if (r() < 0.5) g.fillRect(sx + sw * 0.2, gy + sh / 24, sw * 0.12, sh / 16);
          }
          g.restore();
          g.strokeStyle = col;
          g.globalAlpha = 0.4;
          g.lineWidth = S;
          g.strokeRect(sx, sy - 4, sw, sh + 4);
          g.globalAlpha = 1;
        }
        x += bw + r() * W * 0.01;
      }
    }
    return cache.chiba = c;
  }
  const drops = Array.from({ length: 220 }, () => ({ x: Math.random(), y: Math.random(), v: 0.6 + Math.random() * 0.8, l: 0.015 + Math.random() * 0.03 }));
  function chiba(t) {
    ctx.fillStyle = grad(0, H, [[0, "#1a0d26"], [0.5, "#0c0716"], [1, "#050309"]]);
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,61,139,.08)";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.55, W * 0.7, H * 0.25, 0, 0, 7);
    ctx.fill();
    const L = chibaLayer(), horizon = H * 0.78;
    ctx.drawImage(L, 0, 0);
    ctx.globalAlpha = 0.55 + 0.1 * Math.sin(t * 13) * (Math.sin(t * 0.7) > 0.92 ? 1 : 0);
    ctx.drawImage(L, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#05030a";
    ctx.fillRect(0, horizon, W, H - horizon);
    for (let y = horizon; y < H; y += 3 * S) {
      const k = (y - horizon) / (H - horizon), off2 = Math.sin(y * 0.05 + t * 2) * 6 * S * k;
      ctx.globalAlpha = 0.28 * (1 - k * 0.6);
      ctx.drawImage(L, 0, horizon * 2 - y, W, 3 * S, off2, y, W, 3 * S);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(190,210,255,.35)";
    ctx.lineWidth = S;
    ctx.beginPath();
    for (const d of lite() ? drops.slice(0, 60) : drops) {
      d.y += d.v * 0.012 * (reduce ? 0.2 : 1);
      if (d.y > 1.05) {
        d.y = -0.05;
        d.x = Math.random();
      }
      const x = d.x * W, y = d.y * H;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3 * S, y + d.l * H);
    }
    ctx.stroke();
  }
  function sprawlLayer() {
    if (cache.sprawl) return cache.sprawl;
    const r = mulberry(23), c = off(W, H), g = c.getContext("2d");
    for (let layer = 0; layer < 4; layer++) {
      const fog = [0.62, 0.45, 0.28, 0.1][layer], base = H * (0.7 + layer * 0.08);
      let x = -30;
      g.fillStyle = `rgb(${30 + fog * 90 | 0},${32 + fog * 92 | 0},${38 + fog * 96 | 0})`;
      while (x < W) {
        const bw = W * (0.04 + r() * 0.08), bh = H * (0.3 + r() * 0.55) * (1 - layer * 0.1);
        g.fillRect(x, base - bh, bw, H);
        if (layer > 1) for (let i = 0; i < 60; i++) {
          if (r() < 0.7) continue;
          g.fillStyle = `rgba(255,${160 + r() * 60 | 0},80,${0.25 + r() * 0.5})`;
          g.fillRect(x + 3 + i % 6 * bw / 6, base - bh + 6 + (i / 6 | 0) * bh / 11, 2 * S, 2 * S);
          g.fillStyle = `rgb(${30 + fog * 90 | 0},${32 + fog * 92 | 0},${38 + fog * 96 | 0})`;
        }
        x += bw + 2;
      }
      g.fillStyle = `rgba(150,156,166,${0.12 - layer * 0.02})`;
      g.fillRect(0, base - H * 0.1, W, H * 0.2);
    }
    return cache.sprawl = c;
  }
  function sprawl(t) {
    ctx.fillStyle = grad(0, H, [[0, "#5b6068"], [0.6, "#2d3036"], [1, "#121317"]]);
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = ctx.createPattern(staticTile, "repeat");
    ctx.save();
    ctx.translate(-(rnd() * 160 | 0), -(rnd() * 120 | 0));
    ctx.fillRect(0, 0, W + 160, H * 0.7 + 120);
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.drawImage(sprawlLayer(), 0, 0);
    for (let i = 0; i < 3; i++) {
      const x = ((t * 0.012 * (i + 1) + i * 0.37) % 1.2 - 0.1) * W, y = H * (0.15 + i * 0.08);
      if (Math.sin(t * 3 + i) > 0.3) {
        ctx.fillStyle = i ? "#ff5a4a" : "#e8f4ff";
        ctx.fillRect(x, y, 3 * S, 3 * S);
      }
    }
    ctx.fillStyle = grad(H * 0.6, H, [[0, "rgba(255,157,60,0)"], [1, "rgba(255,157,60,.12)"]]);
    ctx.fillRect(0, H * 0.6, W, H * 0.4);
  }
  function istanbulLayer() {
    if (cache.ist) return cache.ist;
    const r = mulberry(5), c = off(W, H), g = c.getContext("2d"), base = H * 0.66;
    g.fillStyle = "#2a1410";
    for (let i = 0; i < 9; i++) {
      const cx = W * (0.05 + i * 0.12 + r() * 0.04), rad = W * (0.025 + r() * 0.035), h = H * (0.04 + r() * 0.06);
      g.fillRect(cx - rad * 1.3, base - h, rad * 2.6, h + 4);
      g.beginPath();
      g.arc(cx, base - h, rad, Math.PI, 0);
      g.fill();
      g.fillRect(cx - 1.5 * S, base - h - rad - 14 * S, 3 * S, 14 * S);
      if (r() < 0.6) for (const s of [-1, 1]) {
        const mx = cx + s * rad * 1.8, mh = H * (0.18 + r() * 0.08);
        g.fillRect(mx - 3 * S, base - mh, 6 * S, mh);
        g.beginPath();
        g.moveTo(mx - 4 * S, base - mh);
        g.lineTo(mx, base - mh - 22 * S);
        g.lineTo(mx + 4 * S, base - mh);
        g.fill();
      }
    }
    g.fillRect(0, base, W, H * 0.02);
    return cache.ist = c;
  }
  function istanbul(t) {
    ctx.fillStyle = grad(0, H * 0.68, [[0, "#2b1e3a"], [0.45, "#8a3b2e"], [1, "#e6913f"]]);
    ctx.fillRect(0, 0, W, H * 0.68);
    ctx.fillStyle = "rgba(255,214,140,.9)";
    ctx.beginPath();
    ctx.arc(W * 0.68, H * 0.6, H * 0.07, 0, 7);
    ctx.fill();
    ctx.drawImage(istanbulLayer(), 0, 0);
    ctx.fillStyle = grad(H * 0.68, H, [[0, "#3b1d18"], [1, "#0d0708"]]);
    ctx.fillRect(0, H * 0.68, W, H * 0.32);
    for (let i = 0; i < 70; i++) {
      const y = H * (0.69 + i / 70 * 0.3), w = W * (0.02 + 0.06 * Math.abs(Math.sin(i * 7.1 + t * 0.8)));
      ctx.fillStyle = `rgba(255,190,110,${0.35 * (1 - i / 70)})`;
      ctx.fillRect(W * 0.68 - w / 2 + Math.sin(i + t) * 10 * S, y, w, S);
    }
    ctx.strokeStyle = "rgba(20,10,10,.8)";
    ctx.lineWidth = 1.5 * S;
    for (let i = 0; i < 4; i++) {
      const x = ((t * 0.02 + i * 0.27) % 1.2 - 0.1) * W, y = H * (0.25 + i * 0.05) + Math.sin(t + i) * 8;
      const f = Math.sin(t * 6 + i) * 4 * S;
      ctx.beginPath();
      ctx.moveTo(x - 7 * S, y + f);
      ctx.lineTo(x, y);
      ctx.lineTo(x + 7 * S, y + f);
      ctx.stroke();
    }
  }
  function freeside(t) {
    ctx.fillStyle = grad(0, H, [[0, "#cfe9ea"], [0.5, "#8fb9c0"], [1, "#3d5d66"]]);
    ctx.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.46, sp = reduce ? 0 : t * 0.06;
    for (let i = 0; i < 26; i++) {
      const k = (i / 26 + sp) % 1, s = Math.pow(k, 2.2), rx = W * (0.04 + s * 1.3), ry = H * (0.03 + s * 1);
      ctx.strokeStyle = `rgba(30,60,70,${0.05 + s * 0.35})`;
      ctx.lineWidth = (1 + s * 6) * S;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, 7);
      ctx.stroke();
      if (i % 2 === 0) {
        ctx.fillStyle = `rgba(40,90,90,${0.1 + s * 0.4})`;
        for (let a = 0; a < 12; a++) {
          const ang = a / 12 * Math.PI * 2 + i;
          ctx.fillRect(cx + Math.cos(ang) * rx - s * 8 * S, cy + Math.sin(ang) * ry - s * 6 * S, s * 16 * S, s * 12 * S);
        }
      }
    }
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * 0.4);
    glow.addColorStop(0, "rgba(255,255,250,.95)");
    glow.addColorStop(0.15, "rgba(255,255,240,.35)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,.7)";
    ctx.fillRect(cx - 2 * S, 0, 4 * S, H * 0.42);
  }
  const stars = Array.from({ length: 260 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: Math.random() }));
  function zionLayer() {
    if (cache.zion) return cache.zion;
    const r = mulberry(31), c = off(W, H), g = c.getContext("2d"), cx = W * 0.62, cy = H * 0.38;
    for (let i = 0; i < 30; i++) {
      const x = cx + (r() - 0.5) * W * 0.34, y = cy + (r() - 0.5) * H * 0.3, w = W * (0.02 + r() * 0.05), h = H * (0.02 + r() * 0.05);
      g.fillStyle = ["#3a3530", "#4a3e2e", "#2e3438", "#514530", "#3d2f2a"][r() * 5 | 0];
      g.fillRect(x, y, w, h);
      g.fillStyle = "rgba(255,255,255,.08)";
      g.fillRect(x, y, w, 2 * S);
      g.fillStyle = "rgba(0,0,0,.4)";
      g.fillRect(x, y + h - 3 * S, w, 3 * S);
      if (r() < 0.5) {
        g.strokeStyle = "#2a2622";
        g.lineWidth = 3 * S;
        g.beginPath();
        g.moveTo(x + w / 2, y + h / 2);
        g.lineTo(cx, cy);
        g.stroke();
      }
    }
    g.fillStyle = "#5a4a34";
    g.beginPath();
    g.arc(cx, cy, W * 0.03, 0, 7);
    g.fill();
    return cache.zion = c;
  }
  function zion(t) {
    ctx.fillStyle = "#05060a";
    ctx.fillRect(0, 0, W, H);
    for (const s of stars) {
      ctx.fillStyle = `rgba(255,255,255,${0.2 + s.s * 0.6})`;
      ctx.fillRect(s.x * W, s.y * H, (s.s > 0.9 ? 2 : 1) * S, S);
    }
    const eg = ctx.createRadialGradient(W * 0.3, H * 1.9, H * 0.9, W * 0.3, H * 1.9, H * 1.25);
    eg.addColorStop(0, "#1d5b8a");
    eg.addColorStop(0.82, "#2b86b8");
    eg.addColorStop(0.9, "rgba(120,200,255,.6)");
    eg.addColorStop(1, "rgba(120,200,255,0)");
    ctx.fillStyle = eg;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W * 0.62, H * 0.38);
    ctx.rotate(reduce ? 0 : Math.sin(t * 0.05) * 0.04);
    ctx.translate(-W * 0.62, -H * 0.38);
    ctx.drawImage(zionLayer(), 0, 0);
    ctx.restore();
    const lights = [[0.52, 0.3, "#ffd447"], [0.7, 0.33, "#3fd17a"], [0.6, 0.47, "#ff4a3a"], [0.66, 0.25, "#ffd447"], [0.56, 0.42, "#3fd17a"]];
    lights.forEach(([x, y, c], i) => {
      if (Math.sin(t * 2 + i * 1.7) > 0) {
        ctx.fillStyle = c;
        ctx.shadowColor = c;
        ctx.shadowBlur = lite() ? 0 : 10 * S;
        ctx.fillRect(x * W, y * H, 3 * S, 3 * S);
        ctx.shadowBlur = 0;
      }
    });
    ctx.fillStyle = "rgba(180,140,90,.06)";
    ctx.fillRect(0, 0, W, H);
  }
  function straylight(t) {
    ctx.fillStyle = grad(0, H, [[0, "#140608"], [1, "#050203"]]);
    ctx.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.47, sp = reduce ? 0 : t * 0.04;
    for (let i = 22; i >= 0; i--) {
      const k = (i / 22 + sp) % 1, s = Math.pow(k, 2.4), w = W * (0.03 + s * 0.9), h = H * (0.06 + s * 1.2), x = cx - w / 2, y = cy - h * 0.55;
      ctx.strokeStyle = `rgba(${150 + s * 60 | 0},${50 + s * 40 | 0},${40 + s * 20 | 0},${0.06 + s * 0.55})`;
      ctx.lineWidth = (1 + s * 10) * S;
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      ctx.lineTo(x, y + h * 0.35);
      ctx.quadraticCurveTo(x, y, cx, y - h * 0.12);
      ctx.quadraticCurveTo(x + w, y, x + w, y + h * 0.35);
      ctx.lineTo(x + w, y + h);
      ctx.stroke();
      if (i % 3 === 0) {
        ctx.fillStyle = `rgba(255,170,90,${s * 0.5 * (0.7 + 0.3 * Math.sin(t * 5 + i))})`;
        ctx.beginPath();
        ctx.arc(x + w * 0.08, y + h * 0.5, (1 + s * 4) * S, 0, 7);
        ctx.arc(x + w * 0.92, y + h * 0.5, (1 + s * 4) * S, 0, 7);
        ctx.fill();
      }
    }
    const v = ctx.createRadialGradient(cx, cy, H * 0.05, cx, cy, H * 0.9);
    v.addColorStop(0, "rgba(0,0,0,.6)");
    v.addColorStop(0.25, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,.7)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) {
      const x = (Math.sin(i * 12.9 + t * 0.1) * 0.5 + 0.5) * W, y = (i * 0.137 + t * 0.01) % 1 * H;
      ctx.fillStyle = "rgba(255,200,150,.25)";
      ctx.fillRect(x, y, S, S);
    }
  }
  const towers = Array.from({ length: 26 }, (_, i) => {
    const r = mulberry(100 + i);
    return { x: (r() - 0.5) * 16, z: r() * 30, w: 0.3 + r() * 1.2, h: 0.6 + r() * 4, c: ["#3dffa2", "#29e3ff", "#ffb347", "#ff3d8b"][r() * 4 | 0], kind: r() < 0.2 ? "pyr" : "box" };
  });
  function matrix(t) {
    ctx.fillStyle = "#010604";
    ctx.fillRect(0, 0, W, H);
    const hz = H * 0.42, cx = W / 2, f = H * 0.9, sp = reduce ? 0 : t * 1.6 % 1;
    ctx.strokeStyle = "rgba(61,255,162,.28)";
    ctx.lineWidth = S;
    ctx.beginPath();
    for (let i = -24; i <= 24; i++) {
      ctx.moveTo(cx + i * W * 0.02, hz);
      ctx.lineTo(cx + i * W * 0.6, H);
    }
    for (let z = 1; z < 40; z++) {
      const zz = z - sp, y = hz + f / zz * 0.35;
      if (y > H) continue;
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();
    const P = (x, y, z) => [cx + x / z * W * 0.35, hz - y / z * H * 0.6 + H * 0.35 / z * 0];
    const T = towers.map((o) => __spreadProps(__spreadValues({}, o), { zz: ((o.z - t * 1.6 * (reduce ? 0 : 1)) % 30 + 30) % 30 + 1 })).sort((a2, b) => b.zz - a2.zz);
    for (const o of T) {
      const z = o.zz, a2 = Math.min(1, (31 - z) / 10), base = hz + f / z * 0.35, [x0] = P(o.x - o.w / 2, 0, z), [x1] = P(o.x + o.w / 2, 0, z), top = base - o.h / z * H * 0.35;
      ctx.globalAlpha = a2;
      ctx.strokeStyle = o.c;
      ctx.shadowColor = o.c;
      ctx.shadowBlur = lite() ? 0 : 8 * S;
      ctx.lineWidth = Math.max(1, 3 / z * S * 3);
      ctx.fillStyle = "rgba(0,30,20,.55)";
      if (o.kind === "pyr") {
        ctx.beginPath();
        ctx.moveTo(x0, base);
        ctx.lineTo((x0 + x1) / 2, top);
        ctx.lineTo(x1, base);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(x0, top, x1 - x0, base - top);
        ctx.strokeRect(x0, top, x1 - x0, base - top);
        for (let k = 1; k < 5; k++) {
          ctx.beginPath();
          ctx.moveTo(x0, top + (base - top) * k / 5);
          ctx.lineTo(x1, top + (base - top) * k / 5);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    const ix = cx, iy = hz - H * 0.12, rr = H * 0.09, a = t * 0.4;
    ctx.strokeStyle = "rgba(41,227,255,.85)";
    ctx.lineWidth = 1.5 * S;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = a + i * Math.PI / 3;
      const px = ix + Math.cos(ang) * rr, py = iy + Math.sin(ang) * rr * 0.4;
      ctx.moveTo(ix, iy - rr);
      ctx.lineTo(px, py);
      ctx.lineTo(ix, iy + rr);
    }
    ctx.stroke();
    ctx.fillStyle = "rgba(61,255,162,.7)";
    for (let i = 0; i < 30; i++) {
      const k = (t * 0.3 + i / 30) % 1;
      const x = cx + Math.sin(i * 3.3) * W * 0.5 * k, y = hz + (H - hz) * k;
      ctx.fillRect(x, y, 2 * S, 6 * S * k);
    }
  }
  function beach(t) {
    ctx.fillStyle = grad(0, H * 0.55, [[0, "#6d747c"], [1, "#a9a59a"]]);
    ctx.fillRect(0, 0, W, H * 0.55);
    ctx.fillStyle = grad(H * 0.55, H * 0.72, [[0, "#4b555c"], [1, "#6e7470"]]);
    ctx.fillRect(0, H * 0.55, W, H * 0.17);
    for (let i = 0; i < 6; i++) {
      const k = (t * 0.04 + i / 6) % 1, y = H * (0.57 + k * 0.15);
      ctx.strokeStyle = `rgba(235,240,240,${0.5 * (1 - Math.abs(k - 0.7))})`;
      ctx.lineWidth = (1 + k * 2) * S;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 20 * S) ctx.lineTo(x, y + Math.sin(x * 0.01 + t + i) * 3 * S * k);
      ctx.stroke();
    }
    ctx.fillStyle = grad(H * 0.72, H, [[0, "#8b857a"], [1, "#3f3c37"]]);
    ctx.fillRect(0, H * 0.72, W, H * 0.28);
    const bx = W * 0.12, by = H * 0.62;
    ctx.fillStyle = "#2f2e2b";
    ctx.fillRect(bx, by, W * 0.16, H * 0.12);
    ctx.beginPath();
    ctx.moveTo(bx - 6 * S, by);
    ctx.lineTo(bx + W * 0.17, by - H * 0.02);
    ctx.lineTo(bx + W * 0.17, by);
    ctx.fill();
    ctx.fillStyle = `rgba(255,157,60,${0.65 + 0.25 * Math.sin(t * 2.3)})`;
    ctx.fillRect(bx + W * 0.06, by + H * 0.05, W * 0.03, H * 0.07);
  }
  function title(t) {
    sprawl(t);
    ctx.fillStyle = "rgba(5,6,8,.35)";
    ctx.fillRect(0, 0, W, H);
  }
  const DRAW = { chiba, sprawl, istanbul, freeside, zion, straylight, matrix, beach, title };
  function effects(dt) {
    for (const e of fx) {
      e.life -= dt;
      const k = Math.max(0, e.life / e.max);
      if (e.k === "static") {
        ctx.globalAlpha = 0.45 * k;
        ctx.fillStyle = ctx.createPattern(staticTile, "repeat");
        ctx.save();
        ctx.translate(-(Math.random() * 160 | 0), -(Math.random() * 120 | 0));
        ctx.fillRect(0, 0, W + 160, H + 120);
        ctx.restore();
      } else if (e.k === "flash" || e.k === "boom") {
        ctx.globalAlpha = (e.k === "boom" ? 0.7 : 0.4) * k * k;
        ctx.fillStyle = e.k === "boom" ? "#ffd2a0" : "#ffffff";
        ctx.fillRect(0, 0, W, H);
      } else if (e.k === "pulse") {
        ctx.globalAlpha = 0.35 * Math.sin(k * Math.PI);
        const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H);
        g.addColorStop(0, "rgba(255,30,60,0)");
        g.addColorStop(1, "rgba(255,30,60,1)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      } else if (e.k === "data") {
        ctx.globalAlpha = 0.6 * k;
        ctx.fillStyle = "#3dffa2";
        for (let i = 0; i < 40; i++) ctx.fillRect(Math.random() * W, Math.random() * H, (2 + Math.random() * 30) * S, S);
      } else if (e.k === "slash") {
        ctx.globalAlpha = 0.8 * k;
        ctx.strokeStyle = "#e8f8ff";
        ctx.lineWidth = 2 * S;
        ctx.beginPath();
        ctx.moveTo(W * (0.2 + e.r * 0.2), H * (0.8 - (1 - k) * 0.2));
        ctx.lineTo(W * (0.8 - e.r * 0.2), H * (0.2 + (1 - k) * 0.2));
        ctx.stroke();
      } else if (e.k === "flicker") {
        ctx.globalAlpha = Math.random() < 0.5 ? 0.25 * k : 0;
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, W, H);
      } else if (e.k === "rain") {
        ctx.globalAlpha = 0.4 * k;
        ctx.strokeStyle = "#bcd";
        ctx.lineWidth = S;
        ctx.beginPath();
        for (let i = 0; i < 80; i++) {
          const x = Math.random() * W, y = Math.random() * H;
          ctx.moveTo(x, y);
          ctx.lineTo(x - 4 * S, y + 30 * S);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    fx = fx.filter((e) => e.life > 0);
  }
  function frame(ms) {
    const t = ms / 1e3, dt = Math.min(0.1, t - (last || t));
    if (document.hidden || reduce && last && t - last < 0.25) {
      requestAnimationFrame(frame);
      return;
    }
    if (lite()) {
      if (t - lastDraw < 0.5 && !prev && !fx.length) {
        requestAnimationFrame(frame);
        return;
      }
      lastDraw = t;
      if (prev) {
        prev = null;
        mix = 1;
      }
    }
    last = t;
    if (prev) {
      DRAW[prev](t);
      const tmp = cache._tmp || (cache._tmp = off(W, H)), main = ctx;
      ctx = tmp.getContext("2d");
      DRAW[cur](t);
      ctx = main;
      ctx.globalAlpha = mix;
      ctx.drawImage(tmp, 0, 0);
      ctx.globalAlpha = 1;
      mix += dt / 1.4;
      if (mix >= 1) prev = null;
    } else DRAW[cur](t);
    effects(dt);
    requestAnimationFrame(frame);
  }
  addEventListener("resize", resize);
  addEventListener("dc-lite", resize);
  resize();
  requestAnimationFrame(frame);
  return {
    set(name) {
      if (!DRAW[name] || name === cur) return;
      prev = cur;
      cur = name;
      mix = 0;
    },
    get scene() {
      return cur;
    },
    fx(k) {
      if (!k || lite()) return;
      if (k === "shake") {
        document.body.classList.remove("shake");
        void document.body.offsetWidth;
        document.body.classList.add("shake");
        return;
      }
      const max = { static: 0.5, flash: 0.25, boom: 0.9, pulse: 0.8, data: 0.5, slash: 0.35, flicker: 0.6, rain: 1.2 }[k] || 0.4;
      fx.push({ k, life: max, max, r: Math.random() });
      if (fx.length > 8) fx.shift();
    }
  };
})();
