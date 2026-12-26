/* Photorealistic Virtual Showroom Gallery Tour + Optional Interactive 3D Room Layout.
   Zero-dependency, works offline, clickable pulsing hotspots open real products from data.js. */
const Showroom3D = (() => {
  const { buildBoxes, makeBox, shadeRgb } = Viewer3D;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const byId = id => PRODUCTS.find(p => p.id === id);

  const GALLERY = [
    {
      key: "director",
      label: "Executive Director Cabin",
      subtitle: "Fluted walnut L-desk, tufted cognac director chair, visitor chairs & charcoal display wall",
      image: "photos/showroom-director.jpg",
      hotspots: [
        { id: "WD-520", x: 20, y: 40, label: "Display Bookshelf" },
        { id: "CH-105", x: 39, y: 50, label: "Director Chair" },
        { id: "TB-335", x: 47, y: 69, label: "Executive Fluted Desk" },
        { id: "CH-118", x: 66, y: 68, label: "Visitor Chair" },
        { id: "SF-201", x: 86, y: 64, label: "Lounge Armchair" }
      ]
    },
    {
      key: "presidential",
      label: "Presidential Suite",
      subtitle: "High-gloss zebra-wood desk, diamond-tufted beige director chair & walnut-arm visitor chairs",
      image: "photos/showroom-presidential.jpg",
      hotspots: [
        { id: "WD-540", x: 27, y: 62, label: "Floating Credenza" },
        { id: "CH-105", x: 44, y: 55, label: "Tufted Director Chair" },
        { id: "TB-335", x: 50, y: 67, label: "Executive Gloss Desk" },
        { id: "CH-118", x: 57, y: 74, label: "Visitor Chair" }
      ]
    },
    {
      key: "restaurant",
      label: "Hotel & Restaurant",
      subtitle: "Six-seater solid teak dining set, curved emerald dining chairs & oak bar stools",
      image: "photos/showroom-restaurant.jpg",
      hotspots: [
        { id: "CH-140", x: 20, y: 69, label: "Cafe Bar Stool" },
        { id: "CH-101", x: 57, y: 74, label: "Hotel Dining Chair" },
        { id: "TB-301", x: 66, y: 62, label: "6-Seater Dining Table" },
        { id: "CH-101", x: 90, y: 66, label: "Restaurant Chair" }
      ]
    },
    {
      key: "living",
      label: "Living & Recliner Gallery",
      subtitle: "Ink-blue velvet sofa, tufted black swivel recliner, walnut coffee table & media credenza",
      image: "photos/showroom-living.jpg",
      hotspots: [
        { id: "SF-203", x: 27, y: 66, label: "Velvet 3-Seater Sofa" },
        { id: "TB-315", x: 49, y: 70, label: "Coffee Table" },
        { id: "SF-210", x: 61, y: 56, label: "Swivel Recliner" },
        { id: "WD-540", x: 83, y: 67, label: "Media Credenza" }
      ]
    },
    {
      key: "bedroom",
      label: "Master Bedroom Suite",
      subtitle: "Walnut queen platform bed, upholstered headboard, bedside tables & fluted teak wardrobe",
      image: "photos/showroom-bedroom.jpg",
      hotspots: [
        { id: "WD-501", x: 14, y: 50, label: "Fluted 3-Door Wardrobe" },
        { id: "BD-420", x: 34, y: 66, label: "Bedside Table" },
        { id: "BD-401", x: 50, y: 64, label: "Queen Platform Bed" }
      ]
    }
  ];

  /* Lightweight 3D room layout mode (optional secondary view) */
  const ROOMS_3D = {
    office: {
      label: "Executive Office",
      w: 6400, d: 5400, h: 3100,
      wallColor: "#edeae2", sideColor: "#e3dfd5", floorColor: "#c8a982", rugColor: "#3a5a52",
      spots: [
        { name: "Entrance", x: -400, y: 1620, z: 2250, yaw: 0.08, pitch: -0.22 },
        { name: "Desk Close-up", x: 150, y: 1450, z: 850, yaw: -0.18, pitch: -0.18 },
        { name: "Lounge Corner", x: -1300, y: 1460, z: 450, yaw: -0.82, pitch: -0.14 }
      ],
      items: [
        { id: "TB-335", finish: "walnut", x: -100, z: -600, rot: 0 },
        { id: "CH-105", finish: "cognac", x: -100, z: -1350, rot: 0 },
        { id: "CH-118", finish: "walnut", x: -600, z: 180, rot: Math.PI },
        { id: "CH-118", finish: "walnut", x: 400, z: 180, rot: Math.PI },
        { id: "WD-501", finish: "teak", x: -1950, z: -2250, rot: 0 },
        { id: "WD-520", finish: "oak", x: 2050, z: -2250, rot: 0 },
        { id: "SF-201", finish: "emerald", x: -2200, z: 450, rot: Math.PI / 2 }
      ]
    },
    living: {
      label: "Living & Bedroom",
      w: 6600, d: 5600, h: 3100,
      wallColor: "#edf0ed", sideColor: "#e1e7e2", floorColor: "#caa880", rugColor: "#2d4c63",
      spots: [
        { name: "Main Gallery", x: 100, y: 1640, z: 2300, yaw: -0.05, pitch: -0.22 },
        { name: "Sofa & Recliner", x: 1350, y: 1450, z: 450, yaw: 1.05, pitch: -0.16 }
      ],
      items: [
        { id: "SF-203", finish: "ink", x: -1150, z: -600, rot: 0 },
        { id: "SF-210", finish: "charcoal", x: 500, z: -250, rot: -0.4 },
        { id: "TB-315", finish: "walnut", x: -1150, z: 450, rot: 0 },
        { id: "WD-540", finish: "walnut", x: -1150, z: 1650, rot: Math.PI },
        { id: "BD-401", finish: "walnut", x: 1950, z: -1450, rot: 0 }
      ]
    }
  };

  function transformBox(box, tx, tz, rot) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    return {
      v: box.v.map(([x, y, z]) => [x * cr + z * sr + tx, y, -x * sr + z * cr + tz]),
      faces: box.faces.map(f => ({ idx: f.idx, n: [f.n[0] * cr + f.n[2] * sr, f.n[1], -f.n[0] * sr + f.n[2] * cr] })),
      rgb: box.rgb, stroke: box.stroke
    };
  }

  function mount3DRoom(host, onSelectProduct) {
    host.innerHTML = `
      <div class="sr3-subtabs">
        ${Object.entries(ROOMS_3D).map(([k, r], i) => `<button type="button" data-r3="${k}" aria-pressed="${i === 0}">${r.label}</button>`).join("")}
      </div>
      <div class="sr-frame">
        <canvas class="sr-canvas" tabindex="0" aria-label="Interactive 3D room layout"></canvas>
        <div class="sr-spots" id="sr3Spots"></div>
      </div>
      <p class="sr-help"><span>Drag to look 360°</span> · <span>Click floor dots or buttons to move</span> · <span>W/A/S/D keys supported</span></p>`;

    const canvas = host.querySelector(".sr-canvas");
    const ctx = canvas.getContext("2d");
    const spotsEl = host.querySelector("#sr3Spots");
    let room = ROOMS_3D.office, cam = { ...room.spots[0] }, sceneBoxes = [], dragging = false, lastX = 0, lastY = 0;

    function setRoom(key) {
      room = ROOMS_3D[key]; cam = { ...room.spots[0] }; sceneBoxes = [];
      for (const it of room.items) {
        const p = byId(it.id); if (!p) continue;
        for (const box of buildBoxes(p, it.finish)) sceneBoxes.push(transformBox(box, it.x, it.z, it.rot));
      }
      host.querySelectorAll("[data-r3]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.r3 === key)));
      spotsEl.innerHTML = room.spots.map((s, i) => `<button type="button" data-sp="${i}">${s.name}</button>`).join("");
      render();
    }
    function resize() {
      const rect = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(260, Math.round(rect.width)), ch = Math.max(260, Math.round(rect.height));
      if (canvas.width !== cw * dpr || canvas.height !== ch * dpr) { canvas.width = cw * dpr; canvas.height = ch * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return { cw, ch };
    }
    function toCam(pt) {
      const dx = pt[0] - cam.x, dy = pt[1] - cam.y, dz = pt[2] - cam.z;
      const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
      const rx = dx * cy + dz * sy, rz = -dx * sy + dz * cy;
      return { x: rx, y: dy * cp - rz * sp, d: -(dy * sp + rz * cp) };
    }
    function clipNear(poly, near = 90) {
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        const aIn = a.d >= near, bIn = b.d >= near;
        if (aIn && bIn) out.push(b);
        else if (aIn !== bIn) {
          const t = (near - a.d) / (b.d - a.d);
          out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, d: near });
          if (bIn) out.push(b);
        }
      }
      return out;
    }
    function render() {
      const { cw, ch } = resize(), fov = Math.min(cw, ch) * 0.92;
      const proj = c => ({ x: cw / 2 + (c.x * fov) / Math.max(60, c.d), y: ch / 2 - (c.y * fov) / Math.max(60, c.d) });
      const drawPoly = (vs, fill, stroke) => {
        const cl = clipNear(vs.map(toCam)); if (cl.length < 3) return;
        const pts = cl.map(proj);
        ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath();
        ctx.fillStyle = fill; ctx.fill();
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 0.7; ctx.stroke(); }
      };
      const hw = room.w / 2, hd = room.d / 2, H = room.h;
      ctx.fillStyle = "#d9d4ca"; ctx.fillRect(0, 0, cw, ch);
      drawPoly([[-hw, H, -hd], [hw, H, -hd], [hw, H, hd], [-hw, H, hd]], "#f8f7f3", "#e1ddd5");
      drawPoly([[-hw, 0, -hd], [hw, 0, -hd], [hw, H, -hd], [-hw, H, -hd]], room.wallColor, "#d4cfc4");
      drawPoly([[hw, 0, hd], [-hw, 0, hd], [-hw, H, hd], [hw, H, hd]], room.wallColor, "#d4cfc4");
      drawPoly([[-hw, 0, hd], [-hw, 0, -hd], [-hw, H, -hd], [-hw, H, hd]], room.sideColor, "#cec8bc");
      drawPoly([[hw, 0, -hd], [hw, 0, hd], [hw, H, hd], [hw, H, -hd]], room.sideColor, "#cec8bc");
      drawPoly([[-hw, 0, hd], [hw, 0, hd], [hw, 0, -hd], [-hw, 0, -hd]], room.floorColor, "#9b7a56");
      drawPoly([[-1700, 6, -1300], [1700, 6, -1300], [1700, 6, 1000], [-1700, 6, 1000]], room.rugColor);
      const list = [];
      for (const b of sceneBoxes) {
        const cv = b.v.map(toCam);
        for (const f of b.faces) {
          const cl = clipNear(f.idx.map(i => cv[i])); if (cl.length < 3) continue;
          const depth = cl.reduce((s, c) => s + c.d, 0) / cl.length;
          const shade = 0.6 + Math.max(0, f.n[0] * 0.35 + f.n[1] * 0.8 + f.n[2] * 0.45) * 0.42;
          list.push({ pts: cl.map(proj), depth, fill: shadeRgb(b.rgb, shade), stroke: b.stroke });
        }
      }
      list.sort((a, b) => b.depth - a.depth);
      for (const f of list) {
        ctx.beginPath(); f.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath();
        ctx.fillStyle = f.fill; ctx.fill(); ctx.strokeStyle = f.stroke; ctx.lineWidth = 0.65; ctx.stroke();
      }
    }
    canvas.addEventListener("pointerdown", e => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", e => {
      if (!dragging) return;
      cam.yaw -= (e.clientX - lastX) * 0.0065; cam.pitch = clamp(cam.pitch - (e.clientY - lastY) * 0.005, -0.55, 0.35);
      lastX = e.clientX; lastY = e.clientY; render();
    });
    canvas.addEventListener("pointerup", () => { dragging = false; });
    host.querySelector(".sr3-subtabs").addEventListener("click", e => { const b = e.target.closest("[data-r3]"); if (b) setRoom(b.dataset.r3); });
    spotsEl.addEventListener("click", e => { const b = e.target.closest("[data-sp]"); if (b) { cam = { ...room.spots[Number(b.dataset.sp)] }; render(); } });
    setRoom("office");
    return () => {};
  }

  function init(container, onSelectProduct) {
    let mode = "photo";
    let idx = 0;
    let zoom = 1.0, panX = 0, panY = 0;
    let dragging = false, moved = false, startX = 0, startY = 0;

    container.innerHTML = `
      <div class="sr-topbar">
        <div class="sr-tabs" role="tablist" aria-label="Showroom suites">
          ${GALLERY.map((g, i) => `<button type="button" role="tab" data-idx="${i}" aria-selected="${i === 0}">${g.label}</button>`).join("")}
        </div>
        <button type="button" class="sr-mode-btn" id="srModeBtn" aria-pressed="false">3D Room Layout</button>
      </div>
      <div id="srPhotoMode">
        <div class="pg-stage" id="pgStage">
          <div class="pg-viewport" id="pgViewport">
            <div class="pg-canvas" id="pgCanvas">
              <img id="pgImg" alt="">
              <div id="pgPins"></div>
            </div>
          </div>
          <button type="button" class="pg-nav prev" id="pgPrev" aria-label="Previous showroom suite">&lsaquo;</button>
          <button type="button" class="pg-nav next" id="pgNext" aria-label="Next showroom suite">&rsaquo;</button>
          <div class="pg-hud-top">
            <span class="sr-badge" id="pgSub"></span>
            <div class="pg-zoom">
              <button type="button" id="pgZoomOut" aria-label="Zoom out">−</button>
              <button type="button" id="pgReset" aria-label="Reset zoom">100%</button>
              <button type="button" id="pgZoomIn" aria-label="Zoom in">+</button>
            </div>
          </div>
        </div>
        <div class="pg-thumbs" role="group" aria-label="Jump to showroom suite">
          ${GALLERY.map((g, i) => `<button type="button" class="pg-thumb" data-idx="${i}" aria-pressed="${i === 0}"><img src="${g.image}" alt="" loading="lazy"><span>${g.label}</span></button>`).join("")}
        </div>
        <p class="sr-help"><span>Click pulsing gold pins to inspect &amp; order furniture</span> · <span>Use +/− or wheel to zoom in &amp; drag to pan</span> · <span>Arrows walk between suites</span></p>
      </div>
      <div id="sr3dMode" hidden></div>`;

    const pgImg = container.querySelector("#pgImg");
    const pgCanvas = container.querySelector("#pgCanvas");
    const pgViewport = container.querySelector("#pgViewport");
    const pgPins = container.querySelector("#pgPins");
    const pgSub = container.querySelector("#pgSub");
    const pgReset = container.querySelector("#pgReset");
    const photoModeEl = container.querySelector("#srPhotoMode");
    const mode3dEl = container.querySelector("#sr3dMode");
    const modeBtn = container.querySelector("#srModeBtn");

    function applyTransform() {
      const vw = pgViewport.clientWidth || 1, vh = pgViewport.clientHeight || 1;
      const maxPanX = Math.max(0, (vw * zoom - vw) / 2);
      const maxPanY = Math.max(0, (vh * zoom - vh) / 2);
      panX = clamp(panX, -maxPanX, maxPanX);
      panY = clamp(panY, -maxPanY, maxPanY);
      pgCanvas.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
      pgReset.textContent = `${Math.round(zoom * 100)}%`;
      pgViewport.style.cursor = zoom > 1.01 ? (dragging ? "grabbing" : "grab") : "default";
    }

    function showSuite(newIdx) {
      idx = (newIdx + GALLERY.length) % GALLERY.length;
      const suite = GALLERY[idx];
      zoom = 1.0; panX = 0; panY = 0;
      pgImg.src = suite.image;
      pgImg.alt = `${suite.label} luxury furniture showroom`;
      pgSub.textContent = suite.subtitle;
      pgPins.innerHTML = suite.hotspots.map((h, i) => {
        const p = byId(h.id);
        if (!p) return "";
        return `<button type="button" class="pg-pin" style="left:${h.x}%;top:${h.y}%" data-open-id="${h.id}" aria-label="Inspect ${h.label} (${p.name})">
          <span class="pg-pin-dot">${i + 1}</span>
          <span class="pg-pin-tip"><strong>${h.label}</strong><small>${p.id} · Click to view &amp; order</small></span>
        </button>`;
      }).join("");
      container.querySelectorAll("[data-idx]").forEach(el => {
        const on = String(Number(el.dataset.idx) === idx);
        if (el.getAttribute("role") === "tab") el.setAttribute("aria-selected", on);
        else el.setAttribute("aria-pressed", on);
      });
      applyTransform();
    }

    container.querySelectorAll("[data-idx]").forEach(el => el.addEventListener("click", () => {
      if (mode !== "photo") toggleMode("photo");
      showSuite(Number(el.dataset.idx));
    }));
    container.querySelector("#pgPrev").addEventListener("click", () => showSuite(idx - 1));
    container.querySelector("#pgNext").addEventListener("click", () => showSuite(idx + 1));

    pgPins.addEventListener("click", e => {
      const btn = e.target.closest("[data-open-id]");
      if (!btn || moved) return;
      onSelectProduct(byId(btn.dataset.openId));
    });

    container.querySelector("#pgZoomIn").addEventListener("click", () => { zoom = clamp(zoom + 0.35, 1, 2.6); applyTransform(); });
    container.querySelector("#pgZoomOut").addEventListener("click", () => { zoom = clamp(zoom - 0.35, 1, 2.6); applyTransform(); });
    pgReset.addEventListener("click", () => { zoom = 1; panX = 0; panY = 0; applyTransform(); });

    pgViewport.addEventListener("wheel", e => {
      if (e.ctrlKey || zoom > 1.01 || e.deltaY < 0) {
        e.preventDefault();
        zoom = clamp(zoom + (e.deltaY > 0 ? -0.18 : 0.22), 1, 2.6);
        applyTransform();
      }
    }, { passive: false });

    pgViewport.addEventListener("pointerdown", e => {
      if (e.target.closest(".pg-pin")) return;
      dragging = true; moved = false; startX = e.clientX - panX; startY = e.clientY - panY;
      pgViewport.setPointerCapture(e.pointerId);
    });
    pgViewport.addEventListener("pointermove", e => {
      if (!dragging || zoom <= 1.01) return;
      const nx = e.clientX - startX, ny = e.clientY - startY;
      if (Math.hypot(nx - panX, ny - panY) > 3) moved = true;
      panX = nx; panY = ny; applyTransform();
    });
    const endPan = () => { dragging = false; applyTransform(); setTimeout(() => { moved = false; }, 50); };
    pgViewport.addEventListener("pointerup", endPan);
    pgViewport.addEventListener("pointercancel", endPan);

    function toggleMode(next) {
      mode = next;
      const is3d = mode === "3d";
      photoModeEl.hidden = is3d;
      mode3dEl.hidden = !is3d;
      modeBtn.setAttribute("aria-pressed", String(is3d));
      modeBtn.textContent = is3d ? "Back to Photo Showroom" : "3D Room Layout";
      if (is3d && !mode3dEl.dataset.mounted) {
        mount3DRoom(mode3dEl, onSelectProduct);
        mode3dEl.dataset.mounted = "1";
      }
    }
    modeBtn.addEventListener("click", () => toggleMode(mode === "photo" ? "3d" : "photo"));
    window.addEventListener("resize", applyTransform);

    showSuite(0);
  }

  return { init };
})();
