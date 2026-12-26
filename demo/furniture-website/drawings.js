/* Front-view drawings, made from each product's real size in mm. y = 0 is the top, y = h is the floor. */
const Drawing = (() => {
  const INK = "#1c2522";
  const shade = (hex, k) => "#" + [1, 3, 5].map(i => {
    const v = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k).toString(16).padStart(2, "0");
  }).join("");
  const r = (x, y, w, h, fill, rx = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${INK}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;
  const knob = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="${INK}"/>`;

  const sofa = (w, h, c, seats) => {
    const arm = 130, dark = shade(c, -.22), lite = shade(c, .14), sw = (w - 2 * arm) / seats;
    let s = r(60, h - 110, 50, 110, INK) + r(w - 110, h - 110, 50, 110, INK);
    s += r(arm - 40, 0, w - 2 * arm + 80, h * .72, dark, 50);
    for (let i = 0; i < seats; i++) s += r(arm + i * sw, h * .1, sw, h * .45, c, 36);
    for (let i = 0; i < seats; i++) s += r(arm + i * sw, h * .5, sw, h * .2, lite, 30);
    return s + r(arm, h * .7, w - 2 * arm, h * .18, dark) + r(0, h * .3, arm, h * .6, c, 40) + r(w - arm, h * .3, arm, h * .6, c, 40);
  };
  const drawers = (x, y, w, h, n, c) => {
    let s = "";
    for (let i = 0; i < n; i++) s += r(x, y + i * h / n, w, h / n, c) + knob(x + w / 2, y + (i + .5) * h / n);
    return s;
  };
  const casterBase = (w, h) => {
    const cx = w / 2, y0 = h - 70;
    return r(cx - 26, h * .62, 52, h * .3, "#788084") +
      `<path d="M${cx} ${y0} L${w * .14} ${h - 30} M${cx} ${y0} L${w * .86} ${h - 30}" stroke="#5f676b" stroke-width="26" stroke-linecap="round"/>` +
      `<circle cx="${w * .14}" cy="${h - 20}" r="22" fill="${INK}"/><circle cx="${cx}" cy="${h - 20}" r="22" fill="${INK}"/><circle cx="${w * .86}" cy="${h - 20}" r="22" fill="${INK}"/>`;
  };

  const shapes = {
    director_chair(w, h, c) {
      const d = shade(c, -.2), l = shade(c, .12);
      return casterBase(w, h) +
        r(w * .16, h * .02, w * .68, h * .14, l, 46) +
        r(w * .12, h * .14, w * .76, h * .44, c, 54) +
        r(w * .2, h * .24, w * .6, h * .14, l, 28) +
        r(w * .04, h * .38, 62, h * .18, "#8c9598", 22) +
        r(w - w * .04 - 62, h * .38, 62, h * .18, "#8c9598", 22) +
        r(w * .02, h * .36, 82, 38, d, 18) +
        r(w - w * .02 - 82, h * .36, 82, 38, d, 18) +
        r(w * .11, h * .55, w * .78, 80, d, 30);
    },
    office_chair(w, h, c) {
      const d = shade(c, -.2);
      return casterBase(w, h) +
        r(w * .16, h * .08, w * .68, h * .44, c, 46) +
        r(w * .22, h * .34, w * .56, 56, shade(c, .18), 20) +
        r(w * .06, h * .36, 46, h * .18, INK, 14) +
        r(w - w * .06 - 46, h * .36, 46, h * .18, INK, 14) +
        r(w * .12, h * .52, w * .76, 72, d, 26);
    },
    hotel_chair(w, h, c) {
      const wood = "#9f6c3e";
      return r(24, h * .48, 38, h * .52, wood) + r(w - 62, h * .48, 38, h * .52, wood) +
        r(18, h * .1, w - 36, h * .24, c, 55) +
        r(24, 0, 42, h * .48, wood, 14) + r(w - 66, 0, 42, h * .48, wood, 14) +
        r(8, h * .44, w - 16, 62, shade(c, .12), 26) + r(18, h * .5, w - 36, 36, wood);
    },
    chair(w, h, c) {
      const seat = h * .5, d = shade(c, -.2);
      return r(0, 0, 45, h, c) + r(w - 45, 0, 45, h, c) + r(45, 30, w - 90, 110, c) +
        r(45, 200, w - 90, 50, d) + r(45, 310, w - 90, 50, d) +
        r(-10, seat - 60, w + 20, 60, "#efe6d6", 24) + r(0, seat, w, 60, d) + r(45, h * .78, w - 90, 30, d);
    },
    stool(w, h, c) {
      const leg = (a, b) => `<path d="M${a} 50 L${b} ${h}" stroke="${INK}" stroke-width="24" fill="none"/>`;
      return leg(80, 14) + leg(w - 80, w - 14) + r(38, h * .68, w - 76, 20, INK) + r(0, 0, w, 50, c, 18);
    },
    sofa1: (w, h, c) => sofa(w, h, c, 1),
    sofa3: (w, h, c) => sofa(w, h, c, 3),
    recliner(w, h, c) {
      const d = shade(c, -.22), l = shade(c, .14);
      return r(w * .18, h - 42, w * .64, 42, "#9ca5a8", 18) +
        r(w * .44, h * .76, w * .12, h * .2, "#242c29") +
        r(w * .16, h * .04, w * .68, h * .54, c, 64) +
        r(w * .22, h * .22, w * .56, 8, d) + r(w * .22, h * .38, w * .56, 8, d) +
        r(w * .06, h * .44, 110, h * .2, l, 42) + r(w - w * .06 - 110, h * .44, 110, h * .2, l, 42) +
        r(w * .14, h * .56, w * .72, h * .22, d, 48);
    },
    table(w, h, c) {
      const d = shade(c, -.2);
      return r(70, 45, 80, h - 45, c) + r(w - 150, 45, 80, h - 45, c) + r(150, 45, w - 300, 90, d) + r(0, 0, w, 45, shade(c, .12), 6);
    },
    conference(w, h, c) {
      const d = shade(c, -.22);
      return r(w * .16, 48, 120, h - 68, "#2a3330") + r(w * .84 - 120, 48, 120, h - 68, "#2a3330") +
        r(w * .12, h - 24, 240, 24, "#1c2522") + r(w * .88 - 240, h - 24, 240, 24, "#1c2522") +
        r(w * .16 + 120, h * .34, w * .68 - 240, 48, d) + r(0, 0, w, 50, c, 8);
    },
    lowtable(w, h, c) {
      const d = shade(c, -.2);
      return r(60, 40, 55, h - 40, d) + r(w - 115, 40, 55, h - 40, d) + r(115, h * .66, w - 230, 28, c) + r(0, 0, w, 40, c, 6);
    },
    exec_desk(w, h, c) {
      const d = shade(c, -.2), ped = w * .28;
      let flutes = "";
      for (let x = 140; x < w - ped - 90; x += 68) flutes += r(x, 60, 24, h - 210, d);
      return r(40, 42, 65, h - 42, "#242c29") +
        r(105, 42, w - ped - 145, h - 165, shade(c, .08)) + flutes +
        r(w - ped - 40, 42, ped, h - 90, c) + drawers(w - ped - 20, 66, ped - 40, h - 140, 3, shade(c, .16)) +
        r(w - ped - 20, h - 48, 48, 48, "#242c29") + r(w - 88, h - 48, 48, 48, "#242c29") +
        r(0, 0, w, 44, c, 6);
    },
    desk(w, h, c) {
      const d = shade(c, -.16);
      return r(30, 35, 40, h - 35, d) + r(70, 35, w - 480, 130, d) + r(w - 410, 35, 380, h - 95, c) +
        drawers(w - 385, 60, 330, h - 145, 3, shade(c, .18)) + r(w - 390, h - 60, 40, 60, INK) + r(w - 90, h - 60, 40, 60, INK) + r(0, 0, w, 35, c, 4);
    },
    bed(w, h, c) {
      const d = shade(c, -.2), p = (w - 120) / 4;
      let s = r(0, 0, w, h - 80, c, 14);
      for (let i = 0; i < 4; i++) s += r(60 + i * p, 60, p, h * .42, "#ede6d8");
      return s + r(110, h * .4, w * .38, 170, "#fbfbf8", 60) + r(w - 110 - w * .38, h * .4, w * .38, 170, "#fbfbf8", 60) +
        r(30, h * .53, w - 60, 230, "#dfe5e1", 46) + r(0, h * .72, w, h * .2, d) + r(50, h * .92, 80, h * .08, INK) + r(w - 130, h * .92, 80, h * .08, INK);
    },
    bedside(w, h, c) {
      return r(35, h - 90, 35, 90, INK) + r(w - 70, h - 90, 35, 90, INK) + r(0, 0, w, h - 90, c) + drawers(30, 45, w - 60, h - 165, 2, shade(c, .15));
    },
    wardrobe(w, h, c) {
      const n = 3, dw = (w - 60) / n;
      let s = r(0, 0, w, h, shade(c, -.2));
      for (let i = 0; i < n; i++) s += r(30 + i * dw, 40, dw, h - 140, i === 1 ? shade(c, .2) : c) +
        r(i === 2 ? 30 + i * dw + 35 : 30 + (i + 1) * dw - 55, h * .44, 20, 200, INK);
      return s;
    },
    shelf(w, h, c) {
      const back = shade(c, .55), n = 5, gap = (h - 60) / n, books = ["#2f6b57", "#e0a92b", "#34557a", "#b5533c", "#e9e9e4"];
      let s = r(0, 0, w, h, back) + r(0, 0, 32, h, c) + r(w - 32, 0, 32, h, c) + r(0, 0, w, 32, c);
      for (let i = 0; i < n; i++) {
        const y = 32 + (i + 1) * gap - 30;
        if (i < 4) for (let b = 0; b < 4 + i % 2; b++) {
          const bh = 170 + (b * 37 + i * 23) % 70;
          s += r((i % 2 ? w - 370 : 60) + b * 58, y - bh, 58, bh, books[(b + i) % 5]);
        }
        s += r(32, y, w - 64, 30, c);
      }
      return s;
    },
    tvunit(w, h, c) {
      const d = shade(c, -.2), a = w * .3, lite = shade(c, .16);
      return r(80, h - 90, 45, 90, INK) + r(w - 125, h - 90, 45, 90, INK) + r(0, 0, w, h - 90, d) +
        r(30, 30, a, h - 150, lite) + r(w - 30 - a, 30, a, h - 150, lite) + knob(a, h * .4) + knob(w - a, h * .4) +
        r(a + 30, h * .4, w - 2 * a - 60, 24, c);
    }
  };

  const body = (p, finish) => shapes[p.shape](p.w, p.h, FINISHES[finish || p.finishes[0]].hex);
  const line = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${INK}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;

  function single(p, finish) {
    if (!shapes[p.shape]) return `<p class="no-pic">Photo coming soon</p>`;
    const k = Math.max(p.w / 1.25, p.h), fs = k * .075, off = k * .1, t = k * .025;
    const x0 = -k * .3, y0 = -k * .1, W = p.w + k * .42, H = p.h + k * .34;
    return `<svg viewBox="${x0} ${y0} ${W} ${H}" role="img" aria-label="Front view of ${p.name}, ${p.w} mm wide and ${p.h} mm high">
      ${body(p, finish)}
      <g class="dims" font-size="${fs}" fill="${INK}" text-anchor="middle">
      ${line(0, p.h + off, p.w, p.h + off)}${line(0, p.h + off - t, 0, p.h + off + t)}${line(p.w, p.h + off - t, p.w, p.h + off + t)}
      <text x="${p.w / 2}" y="${p.h + off + fs * 1.25}">${p.w}</text>
      ${line(-off, 0, -off, p.h)}${line(-off - t, 0, -off + t, 0)}${line(-off - t, p.h, -off + t, p.h)}
      <text transform="translate(${-off - fs * .5} ${p.h / 2}) rotate(-90)">${p.h}</text></g></svg>`;
  }

  function lineup(ids, gap = 260) {
    let x = 0, s = "";
    const items = ids.map(id => PRODUCTS.find(p => p.id === id)).filter(p => p && shapes[p.shape]);
    if (!items.length) return "";
    const H = Math.max(...items.map(p => p.h));
    items.forEach(p => { s += `<g transform="translate(${x} ${H - p.h})">${body(p)}</g>`; x += p.w + gap; });
    const W = x - gap;
    return `<svg viewBox="-20 -20 ${W + 40} ${H + 30}" role="img" aria-label="${items.map(p => p.name).join(", ")}, drawn at the same scale">${s}</svg>`;
  }
  return { single, lineup, names: Object.keys(shapes) };
})();
