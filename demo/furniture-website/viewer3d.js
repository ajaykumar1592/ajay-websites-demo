/* Zero-dependency 360° interactive 3D furniture viewer & shared geometry library.
   Renders real-proportion furniture (w, d, h in mm) on HTML5 Canvas with
   directional lighting, specular tint, floor shadow, orbit drag, touch drag, zoom & auto-spin. */
const Viewer3D = (() => {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const hexToRgb = hex => {
    const h = hex.replace("#", "");
    const n = parseInt(h.length === 3 ? h.replace(/./g, c => c + c) : h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const mix = (hex, target, t) => {
    const a = hexToRgb(hex), b = hexToRgb(target);
    return "#" + [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t).toString(16).padStart(2, "0")).join("");
  };
  const shadeRgb = (rgb, f) =>
    `rgb(${clamp(Math.round(rgb[0] * f), 0, 255)},${clamp(Math.round(rgb[1] * f), 0, 255)},${clamp(Math.round(rgb[2] * f), 0, 255)})`;

  function makeBox(x, y, z, w, h, d, color) {
    const x0 = x, x1 = x + w, y0 = y, y1 = y + h, z0 = z, z1 = z + d;
    const v = [
      [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
      [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]
    ];
    const faces = [
      { idx: [4, 5, 6, 7], n: [0, 0, 1] },
      { idx: [1, 0, 3, 2], n: [0, 0, -1] },
      { idx: [5, 1, 2, 6], n: [1, 0, 0] },
      { idx: [0, 4, 7, 3], n: [-1, 0, 0] },
      { idx: [3, 2, 6, 7], n: [0, 1, 0] },
      { idx: [0, 1, 5, 4], n: [0, -1, 0] }
    ];
    return { v, faces, rgb: hexToRgb(color), stroke: mix(color, "#101614", 0.34) };
  }

  function buildBoxes(p, finishKey) {
    const c = (FINISHES[finishKey || p.finishes[0]] || { hex: "#b9793f" }).hex;
    const d1 = mix(c, "#111614", 0.24);
    const l1 = mix(c, "#ffffff", 0.16);
    const metal = "#2a3330";
    const chrome = "#b7c1c4";
    const woodTeak = "#a8703c";
    const cushion = "#efe8db";
    const white = "#f7f6f2";
    const sheet = "#dbe3df";
    const W = p.w, D = p.d, H = p.h;
    const hw = W / 2, hd = D / 2;
    const b = [];
    const add = (x, y, z, w, h, d, col = c) => b.push(makeBox(x, y, z, w, h, d, col));

    switch (p.shape) {
      case "director_chair": {
        const seatY = H * 0.42;
        // 5-star chrome caster base
        add(-32, 85, -32, 64, seatY - 120, 64, chrome);
        add(-48, 60, -48, 96, 44, 96, metal);
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5;
          const ex = Math.cos(a) * (hw * 0.72), ez = Math.sin(a) * (hd * 0.72);
          const mx = ex * 0.5, mz = ez * 0.5;
          add(mx - 22, 46, mz - 22, 44, 24, 44, chrome);
          add(ex - 26, 0, ez - 26, 52, 50, 52, metal);
        }
        // deep contoured seat
        add(-hw * 0.78, seatY - 40, -hd * 0.74, W * 0.78, 52, D * 0.74, d1);
        add(-hw * 0.75, seatY, -hd * 0.7, W * 0.75, 68, D * 0.72, c);
        // front knee waterfall edge
        add(-hw * 0.74, seatY - 12, hd * 0.55 - 50, W * 0.74, 58, 56, l1);
        // chrome + padded armrests
        for (const sx of [-hw * 0.88, hw * 0.72]) {
          add(sx + 18, seatY + 12, -45, 28, 175, 42, chrome);
          add(sx, seatY + 180, -hd * 0.44, 72, 34, D * 0.44, d1);
        }
        // high ribbed backrest + lumbar + headrest
        const bBack = -hd * 0.7;
        add(-hw * 0.68, seatY + 45, bBack, W * 0.68, H * 0.42, 74, d1);
        add(-hw * 0.64, seatY + 90, bBack + 60, W * 0.64, H * 0.14, 38, l1); // lumbar pad
        add(-hw * 0.62, seatY + 250, bBack + 58, W * 0.62, H * 0.16, 34, c); // upper pad
        add(-hw * 0.56, H - 155, bBack + 40, W * 0.56, 138, 62, l1);         // headrest
        break;
      }
      case "office_chair": {
        const seatY = H * 0.46;
        add(-26, 78, -26, 52, seatY - 105, 52, metal);
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5;
          const ex = Math.cos(a) * (hw * 0.7), ez = Math.sin(a) * (hd * 0.7);
          add(ex * 0.5 - 20, 42, ez * 0.5 - 20, 40, 22, 40, metal);
          add(ex - 22, 0, ez - 22, 44, 44, 44, metal);
        }
        add(-hw * 0.74, seatY - 22, -hd * 0.68, W * 0.74, 58, D * 0.68, d1);
        // arms
        add(-hw * 0.84, seatY + 24, -40, 32, 165, 32, metal);
        add(hw * 0.84 - 32, seatY + 24, -40, 32, 165, 32, metal);
        add(-hw * 0.86, seatY + 184, -hd * 0.34, 56, 22, D * 0.38, metal);
        add(hw * 0.86 - 56, seatY + 184, -hd * 0.34, 56, 22, D * 0.38, metal);
        // mesh frame + lumbar bar
        add(-hw * 0.66, seatY + 45, -hd * 0.66, W * 0.66, H - seatY - 60, 42, c);
        add(-hw * 0.58, seatY + 170, -hd * 0.66 + 38, W * 0.58, 52, 22, l1);
        break;
      }
      case "hotel_chair": {
        const seatY = H * 0.52, lt = 38;
        add(-hw + 18, 0, -hd + 18, lt, H - 110, lt, woodTeak);
        add(hw - 18 - lt, 0, -hd + 18, lt, H - 110, lt, woodTeak);
        add(-hw + 18, 0, hd - 18 - lt, lt, seatY - 24, lt, woodTeak);
        add(hw - 18 - lt, 0, hd - 18 - lt, lt, seatY - 24, lt, woodTeak);
        add(-hw + 22, seatY - 30, -hd + 22, W - 44, 34, D - 44, woodTeak);
        add(-hw + 10, seatY, -hd + 34, W - 20, 56, D - 48, c);
        // curved-look 3-segment wraparound backrest
        add(-hw + 14, H - 195, -hd + 16, W - 28, 175, 48, l1);
        add(-hw + 8, H - 195, -hd + 50, 44, 155, 165, woodTeak);
        add(hw - 52, H - 195, -hd + 50, 44, 155, 165, woodTeak);
        break;
      }
      case "chair": {
        const seatY = H * 0.48, lt = 44, st = 42;
        add(-hw, 0, -hd, lt, H, lt, d1);
        add(hw - lt, 0, -hd, lt, H, lt, d1);
        add(-hw, 0, hd - lt, lt, seatY, lt, d1);
        add(hw - lt, 0, hd - lt, lt, seatY, lt, d1);
        add(-hw + lt, seatY + 90, -hd + 6, W - 2 * lt, 65, 28, c);
        add(-hw + lt, seatY + 210, -hd + 6, W - 2 * lt, 65, 28, c);
        add(-hw + lt, H - 115, -hd + 4, W - 2 * lt, 100, 32, c);
        add(-hw + 14, seatY - 30, -hd + 14, W - 28, 30, D - 28, d1);
        add(-hw - 8, seatY, -hd + 28, W + 16, st, D - 38, cushion);
        add(-hw + lt, H * 0.18, -hd + 14, W - 2 * lt, 26, 26, d1);
        add(-hw + lt, H * 0.18, hd - lt + 8, W - 2 * lt, 26, 26, d1);
        break;
      }
      case "stool": {
        const lt = 34, topH = 48;
        add(-hw + 22, 0, -hd + 22, lt, H - topH, lt, metal);
        add(hw - 22 - lt, 0, -hd + 22, lt, H - topH, lt, metal);
        add(-hw + 22, 0, hd - 22 - lt, lt, H - topH, lt, metal);
        add(hw - 22 - lt, 0, hd - 22 - lt, lt, H - topH, lt, metal);
        add(-hw + 26, H * 0.28, -hd + 26, W - 52, 22, 22, metal);
        add(-hw + 26, H * 0.28, hd - 48, W - 52, 22, 22, metal);
        add(-hw + 26, H * 0.28, -hd + 26, 22, 22, D - 52, metal);
        add(hw - 48, H * 0.28, -hd + 26, 22, 22, D - 52, metal);
        add(-hw, H - topH, -hd, W, topH, D, c);
        break;
      }
      case "sofa1":
      case "sofa3": {
        const seats = p.shape === "sofa3" ? 3 : 1;
        const arm = Math.min(140, W * 0.16), legH = 110, baseH = 155;
        const innerW = W - 2 * arm, sw = innerW / seats;
        for (const lx of [-hw + 60, hw - 108]) {
          for (const lz of [-hd + 60, hd - 108]) add(lx, 0, lz, 48, legH, 48, woodTeak);
        }
        add(-hw + arm, legH, -hd + 30, innerW, baseH, D - 45, d1);
        add(-hw, legH, -hd, arm, H * 0.6, D - 10, c);
        add(hw - arm, legH, -hd, arm, H * 0.6, D - 10, c);
        add(-hw + arm * 0.65, legH + baseH * 0.4, -hd, W - arm * 1.3, H - legH - baseH * 0.4, 155, d1);
        for (let i = 0; i < seats; i++) {
          const sx = -hw + arm + i * sw + 8;
          add(sx, legH + baseH, -hd + 140, sw - 16, 130, D - 145, l1);
          add(sx, legH + baseH + 115, -hd + 125, sw - 16, H - legH - baseH - 135, 165, c);
        }
        // throw pillows on corners
        if (seats === 3) {
          add(-hw + arm + 16, legH + baseH + 130, -hd + 215, 220, 210, 72, cushion);
          add(hw - arm - 236, legH + baseH + 130, -hd + 215, 220, 210, 72, cushion);
        }
        break;
      }
      case "recliner": {
        // circular-look chrome swivel base
        add(-hw * 0.56, 0, -hd * 0.56, W * 0.56, 36, D * 0.56, chrome);
        add(-80, 36, -80, 160, 130, 160, metal);
        // deep tufted base & seat cushion
        add(-hw * 0.72, 160, -hd * 0.65, W * 0.72, 240, D * 0.72, d1);
        add(-hw * 0.66, 370, -hd * 0.5, W * 0.66, 135, D * 0.62, c);
        // footrest front apron
        add(-hw * 0.68, 175, hd * 0.36, W * 0.68, 265, 110, d1);
        // plush curved armrests
        add(-hw * 0.9, 390, -hd * 0.45, 135, 165, D * 0.58, l1);
        add(hw * 0.9 - 135, 390, -hd * 0.45, 135, 165, D * 0.58, l1);
        // tall horizontal-tufted backrest
        add(-hw * 0.66, 460, -hd * 0.72, W * 0.66, 195, 165, c);
        add(-hw * 0.64, 650, -hd * 0.76, W * 0.64, 195, 160, l1);
        add(-hw * 0.6, 840, -hd * 0.8, W * 0.6, 215, 145, c);
        break;
      }
      case "table":
      case "lowtable": {
        const topT = p.shape === "table" ? 48 : 38;
        const lt = p.shape === "table" ? 72 : 52;
        const inset = p.shape === "table" ? 72 : 52;
        add(-hw + inset, 0, -hd + inset, lt, H - topT, lt, d1);
        add(hw - inset - lt, 0, -hd + inset, lt, H - topT, lt, d1);
        add(-hw + inset, 0, hd - inset - lt, lt, H - topT, lt, d1);
        add(hw - inset - lt, 0, hd - inset - lt, lt, H - topT, lt, d1);
        if (p.shape === "table") {
          add(-hw + inset + lt, H - topT - 90, -hd + inset + 12, W - 2 * (inset + lt), 85, 28, d1);
          add(-hw + inset + lt, H - topT - 90, hd - inset - 40, W - 2 * (inset + lt), 85, 28, d1);
        } else {
          add(-hw + inset + 10, H * 0.34, -hd + inset + 10, W - 2 * (inset + 10), 26, D - 2 * (inset + 10), d1);
        }
        add(-hw, H - topT, -hd, W, topT, D, c);
        break;
      }
      case "conference": {
        const topT = 52;
        add(-hw + W * 0.16, 22, -hd + 220, 110, H - topT - 22, D - 440, metal);
        add(hw - W * 0.16 - 110, 22, -hd + 220, 110, H - topT - 22, D - 440, metal);
        add(-hw + W * 0.13, 0, -hd + 170, 230, 24, D - 340, metal);
        add(hw - W * 0.13 - 230, 0, -hd + 170, 230, 24, D - 340, metal);
        add(-hw + W * 0.22, H * 0.36, -60, W * 0.56, 48, 120, metal);
        add(-hw, H - topT, -hd, W, topT, D, c);
        // cable grommet strip
        add(-W * 0.24, H - 1, -48, W * 0.48, 10, 96, metal);
        break;
      }
      case "exec_desk": {
        const topT = 44, pedW = Math.min(460, W * 0.28), legH = 52;
        // black steel A-frame left leg
        add(-hw + 44, 0, -hd + 40, 52, H - topT, D - 80, metal);
        // fluted modesty panel
        const mx = -hw + 96, mw = W - pedW - 140;
        add(mx, H * 0.24, hd - 110, mw, H - topT - H * 0.24, 34, d1);
        for (let fx = mx + 22; fx < mx + mw - 36; fx += 64) {
          add(fx, H * 0.24 + 12, hd - 78, 28, H - topT - H * 0.24 - 24, 16, l1);
        }
        // side drawer pedestal
        const px = hw - pedW - 24;
        add(px, legH, -hd + 28, pedW, H - topT - legH, D - 56, c);
        for (const fx of [px + 18, px + pedW - 58]) {
          for (const fz of [-hd + 42, hd - 82]) add(fx, 0, fz, 40, legH, 40, metal);
        }
        const dh = (H - topT - legH - 44) / 3;
        for (let i = 0; i < 3; i++) {
          const dy = legH + 14 + i * (dh + 8);
          add(px + 14, dy, hd - 28, pedW - 28, dh, 18, l1);
          add(px + pedW / 2 - 48, dy + dh / 2 - 8, hd - 10, 96, 16, 18, metal);
        }
        // top slab + leather blotter mat
        add(-hw, H - topT, -hd, W, topT, D, c);
        add(-hw + 220, H, -hd + 140, W * 0.42, 8, D * 0.56, "#2c3135");
        break;
      }
      case "desk": {
        const topT = 36, pedW = Math.min(390, W * 0.34), legH = 55;
        add(-hw + 24, 0, -hd + 20, 38, H - topT, D - 40, d1);
        add(-hw + 62, H * 0.36, -hd + 24, W - pedW - 86, H * 0.64 - topT, 24, d1);
        const px = hw - pedW - 24;
        add(px, legH, -hd + 24, pedW, H - topT - legH, D - 48, c);
        for (const fx of [px + 12, px + pedW - 48]) {
          for (const fz of [-hd + 36, hd - 68]) add(fx, 0, fz, 36, legH, 36, metal);
        }
        const dh = (H - topT - legH - 40) / 3;
        for (let i = 0; i < 3; i++) {
          const dy = legH + 14 + i * (dh + 6);
          add(px + 14, dy, hd - 26, pedW - 28, dh, 18, l1);
          add(px + pedW / 2 - 42, dy + dh / 2 - 8, hd - 8, 84, 16, 18, metal);
        }
        add(-hw, H - topT, -hd, W, topT, D, c);
        break;
      }
      case "bed": {
        const legH = 85, frameH = 260, matH = 195;
        for (const lx of [-hw + 45, hw - 115]) {
          for (const lz of [-hd + 45, hd - 115]) add(lx, 0, lz, 70, legH, 70, metal);
        }
        add(-hw, legH, -hd, W, H - legH, 68, c);
        add(-hw + 60, legH + frameH + 65, -hd + 68, W - 120, H - legH - frameH - 135, 34, cushion);
        add(-hw, legH, -hd + 68, W, frameH, D - 68, d1);
        add(-hw + 42, legH + frameH - 40, -hd + 90, W - 84, matH, D - 130, white);
        add(-hw + 36, legH + frameH + 40, -hd + D * 0.34, W - 72, matH - 60, D * 0.62, sheet);
        const pw = (W - 220) / 2;
        add(-hw + 80, legH + frameH + matH - 42, -hd + 125, pw, 94, 340, white);
        add(hw - 80 - pw, legH + frameH + matH - 42, -hd + 125, pw, 94, 340, white);
        break;
      }
      case "bedside": {
        const legH = 80;
        for (const lx of [-hw + 28, hw - 64]) {
          for (const lz of [-hd + 28, hd - 64]) add(lx, 0, lz, 36, legH, 36, metal);
        }
        add(-hw, legH, -hd, W, H - legH, D, c);
        const dh = (H - legH - 42) / 2;
        for (let i = 0; i < 2; i++) {
          const dy = legH + 14 + i * (dh + 14);
          add(-hw + 18, dy, hd - 2, W - 36, dh, 16, l1);
          add(-42, dy + dh / 2 - 8, hd + 14, 84, 16, 16, metal);
        }
        break;
      }
      case "wardrobe": {
        const plinth = 90, doors = 3, dw = (W - 44) / doors;
        add(-hw + 16, 0, -hd + 16, W - 32, plinth, D - 32, d1);
        add(-hw, plinth, -hd, W, H - plinth, D - 18, d1);
        for (let i = 0; i < doors; i++) {
          const dx = -hw + 16 + i * dw + 4;
          add(dx, plinth + 16, hd - 20, dw - 8, H - plinth - 36, 20, i === 1 ? l1 : c);
          // fluted ridges
          for (let f = 22; f < dw - 34; f += 56) {
            add(dx + f, plinth + 38, hd, 14, H - plinth - 80, 8, d1);
          }
          const hx = i === 2 ? dx + 28 : dx + dw - 52;
          add(hx, plinth + (H - plinth) * 0.43, hd + 6, 18, 220, 22, metal);
        }
        break;
      }
      case "shelf": {
        const t = 28, shelves = 5, gap = (H - t) / shelves;
        const books = ["#275d4b", "#e0a92b", "#2b466b", "#b5533c", "#e9e9e4"];
        add(-hw, 0, -hd, W, H, 18, l1);
        add(-hw, 0, -hd, t, H, D, c);
        add(hw - t, 0, -hd, t, H, D, c);
        add(-hw, H - t, -hd, W, t, D, c);
        for (let i = 0; i < shelves; i++) {
          const sy = i * gap;
          add(-hw + t, sy, -hd + 18, W - 2 * t, t, D - 18, c);
          if (i < shelves - 1) {
            for (let k = 0; k < 4; k++) {
              const bx = -hw + 55 + (i % 2 ? W * 0.44 : 0) + k * 56;
              if (bx + 46 < hw - 40) {
                add(bx, sy + t, -hd + 40, 44, 155 + (k * 31 + i * 19) % 70, D - 85, books[(k + i) % books.length]);
              }
            }
          }
        }
        break;
      }
      case "tvunit": {
        const legH = 85, doorW = W * 0.29;
        for (const lx of [-hw + 65, hw - 110]) {
          for (const lz of [-hd + 45, hd - 90]) add(lx, 0, lz, 45, legH, 45, metal);
        }
        add(-hw, legH, -hd, W, H - legH, D - 16, d1);
        add(-hw + 18, legH + 18, hd - 18, doorW, H - legH - 36, 18, l1);
        add(hw - 18 - doorW, legH + 18, hd - 18, doorW, H - legH - 36, 18, l1);
        add(-hw + 18 + doorW - 36, legH + (H - legH) * 0.46, hd, 16, 86, 18, metal);
        add(hw - 18 - doorW + 20, legH + (H - legH) * 0.46, hd, 16, 86, 18, metal);
        add(-hw + doorW + 24, legH + (H - legH) * 0.48, -hd + 20, W - 2 * doorW - 48, 22, D - 36, c);
        break;
      }
      default:
        return [];
    }
    return b;
  }

  function create(container, product, finishKey) {
    const boxes = buildBoxes(product, finishKey);
    if (!boxes.length) {
      container.innerHTML = `<p class="no-pic">3D preview coming soon for this product.</p>`;
      return { destroy() {}, setFinish() {} };
    }

    container.innerHTML = `
      <div class="v3d-stage">
        <canvas class="v3d-canvas" aria-label="Interactive 360 degree 3D view of ${product.name}"></canvas>
        <p class="v3d-hint">Drag to rotate 360° · Scroll to zoom</p>
        <div class="v3d-bar" role="group" aria-label="3D view controls">
          <button type="button" data-v3d="front">Front</button>
          <button type="button" data-v3d="side">Side</button>
          <button type="button" data-v3d="back">Back</button>
          <button type="button" data-v3d="iso">3/4 View</button>
          <button type="button" data-v3d="spin" aria-pressed="true">Auto-spin</button>
          <button type="button" data-v3d="zoomIn" aria-label="Zoom in">+</button>
          <button type="button" data-v3d="zoomOut" aria-label="Zoom out">−</button>
        </div>
      </div>`;

    const canvas = container.querySelector(".v3d-canvas");
    const ctx = canvas.getContext("2d");
    const spinBtn = container.querySelector('[data-v3d="spin"]');

    let currentBoxes = boxes;
    let yaw = 0.58, pitch = 0.28, zoom = 1.0;
    let autoSpin = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dragging = false, lastX = 0, lastY = 0, raf = 0, dead = false;
    spinBtn.setAttribute("aria-pressed", String(autoSpin));

    const maxDim = Math.max(product.w, product.d, product.h);
    const centerY = product.h * 0.48;
    const camDist = maxDim * 3.1;
    const light = (() => {
      const m = Math.hypot(0.55, 0.78, 0.65);
      return [0.55 / m, 0.78 / m, 0.65 / m];
    })();

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(240, Math.round(rect.width));
      const ch = Math.max(240, Math.round(rect.height));
      if (canvas.width !== cw * dpr || canvas.height !== ch * dpr) {
        canvas.width = cw * dpr;
        canvas.height = ch * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { cw, ch };
    }

    function project(pt, cw, ch, cy, sy, cp, sp, scale) {
      const x = pt[0], y = pt[1] - centerY, z = pt[2];
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
      const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
      const persp = camDist / (camDist - z2);
      return { x: cw / 2 + x1 * scale * persp, y: ch * 0.52 - y2 * scale * persp, z: z2 };
    }

    function render() {
      if (dead) return;
      const { cw, ch } = resize();
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const baseScale = (Math.min(cw, ch) * 0.58 / maxDim) * zoom;

      const grad = ctx.createRadialGradient(cw / 2, ch * 0.4, 20, cw / 2, ch * 0.55, Math.max(cw, ch) * 0.75);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(1, "#e6ebe8");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);

      const gHalf = Math.max(product.w, product.d) * 0.95;
      ctx.strokeStyle = "rgba(18, 60, 49, 0.1)";
      ctx.lineWidth = 1;
      for (let i = -4; i <= 4; i++) {
        const t = (i / 4) * gHalf;
        const a = project([-gHalf, 0, t], cw, ch, cy, sy, cp, sp, baseScale);
        const b = project([gHalf, 0, t], cw, ch, cy, sy, cp, sp, baseScale);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        const c = project([t, 0, -gHalf], cw, ch, cy, sy, cp, sp, baseScale);
        const d = project([t, 0, gHalf], cw, ch, cy, sy, cp, sp, baseScale);
        ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }

      const hw = product.w * 0.54, hd = product.d * 0.54;
      const shadowPts = [
        project([-hw, 0, -hd], cw, ch, cy, sy, cp, sp, baseScale),
        project([hw, 0, -hd], cw, ch, cy, sy, cp, sp, baseScale),
        project([hw, 0, hd], cw, ch, cy, sy, cp, sp, baseScale),
        project([-hw, 0, hd], cw, ch, cy, sy, cp, sp, baseScale)
      ];
      ctx.fillStyle = "rgba(18, 34, 29, 0.14)";
      ctx.beginPath();
      shadowPts.forEach((pt, idx) => idx ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y));
      ctx.closePath();
      ctx.fill();

      const drawList = [];
      for (const box of currentBoxes) {
        const proj = box.v.map(pt => project(pt, cw, ch, cy, sy, cp, sp, baseScale));
        for (const f of box.faces) {
          const nx1 = f.n[0] * cy + f.n[2] * sy;
          const nz1 = -f.n[0] * sy + f.n[2] * cy;
          const ny2 = f.n[1] * cp - nz1 * sp;
          const nz2 = f.n[1] * sp + nz1 * cp;
          if (nz2 <= 0) continue;
          const pts = f.idx.map(i => proj[i]);
          const depth = pts.reduce((s, pt) => s + pt.z, 0) / 4;
          const dot = Math.max(0, nx1 * light[0] + ny2 * light[1] + nz2 * light[2]);
          const shade = 0.6 + dot * 0.45;
          drawList.push({ pts, depth, fill: shadeRgb(box.rgb, shade), stroke: box.stroke });
        }
      }
      drawList.sort((a, b) => a.depth - b.depth);

      ctx.lineWidth = 0.75;
      ctx.lineJoin = "round";
      for (const face of drawList) {
        ctx.beginPath();
        face.pts.forEach((pt, i) => i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y));
        ctx.closePath();
        ctx.fillStyle = face.fill;
        ctx.fill();
        ctx.strokeStyle = face.stroke;
        ctx.stroke();
      }

      ctx.fillStyle = "rgba(18, 34, 29, 0.8)";
      ctx.font = "600 12px Archivo, Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`${product.w} × ${product.d} × ${product.h} mm`, 12, 22);
    }

    function tick() {
      if (dead) return;
      if (autoSpin && !dragging) yaw += 0.008;
      render();
      if (autoSpin || dragging) raf = requestAnimationFrame(tick);
      else raf = 0;
    }
    const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(tick); };

    canvas.addEventListener("pointerdown", e => {
      dragging = true; autoSpin = false; spinBtn.setAttribute("aria-pressed", "false");
      lastX = e.clientX; lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId); kick();
    });
    canvas.addEventListener("pointermove", e => {
      if (!dragging) return;
      yaw += (e.clientX - lastX) * 0.011;
      pitch = clamp(pitch + (e.clientY - lastY) * 0.009, 0.05, 1.15);
      lastX = e.clientX; lastY = e.clientY; render();
    });
    const endDrag = () => { dragging = false; };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("wheel", e => {
      e.preventDefault(); zoom = clamp(zoom * (e.deltaY > 0 ? 0.92 : 1.08), 0.65, 1.9); render();
    }, { passive: false });

    container.querySelector(".v3d-bar").addEventListener("click", e => {
      const btn = e.target.closest("[data-v3d]");
      if (!btn) return;
      const act = btn.dataset.v3d;
      if (act === "front") { yaw = 0; pitch = 0.12; autoSpin = false; }
      else if (act === "side") { yaw = Math.PI / 2; pitch = 0.14; autoSpin = false; }
      else if (act === "back") { yaw = Math.PI; pitch = 0.14; autoSpin = false; }
      else if (act === "iso") { yaw = 0.58; pitch = 0.28; zoom = 1.0; autoSpin = false; }
      else if (act === "zoomIn") { zoom = clamp(zoom * 1.14, 0.65, 1.9); }
      else if (act === "zoomOut") { zoom = clamp(zoom * 0.88, 0.65, 1.9); }
      else if (act === "spin") { autoSpin = !autoSpin; }
      spinBtn.setAttribute("aria-pressed", String(autoSpin));
      render(); if (autoSpin) kick();
    });

    const onResize = () => render();
    window.addEventListener("resize", onResize);
    kick();

    return {
      setFinish(newFinish) { currentBoxes = buildBoxes(product, newFinish); render(); },
      destroy() { dead = true; if (raf) cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); }
    };
  }

  return { create, buildBoxes, makeBox, hexToRgb, mix, shadeRgb };
})();
