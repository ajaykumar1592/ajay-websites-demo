(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const byId = id => PRODUCTS.find(p => p.id === id);
  const KEY = "enquiry-list";
  let cat = "", current = null, currentFinish = null, viewMode = "3d", v3d = null;
  const destroy3D = () => { if (v3d) { v3d.destroy(); v3d = null; } };

  /* ---- saved list: [{id, finish, qty}] ---- */
  let list = [];
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) list = saved.filter(i => i && byId(i.id) && FINISHES[i.finish] && i.qty >= 1);
  } catch (e) { /* storage blocked: the list lasts until the page closes */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} showCount(); };
  const showCount = () => { $("listCount").textContent = list.length; };

  const waLink = text => `https://wa.me/${SITE.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
  const picture = (p, finish) => p.photo
    ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">` : Drawing.single(p, finish);

  /* ---- company details ---- */
  document.querySelectorAll("[data-site]").forEach(el => { el.textContent = SITE[el.dataset.site]; });
  $("demoStrip").hidden = !SITE.demo;
  $("askWa").href = waLink(`Hello ${SITE.name}, I have a question about your furniture.`);
  $("lineup").innerHTML = Drawing.lineup(SITE.hero || []);
  $("lineup").hidden = !$("lineup").innerHTML;

  /* ---- catalogue ---- */
  $("cats").innerHTML = ["", ...new Set(PRODUCTS.map(p => p.cat))]
    .map(c => `<button type="button" data-cat="${esc(c)}">${esc(c || "All")}</button>`).join("");

  function showProducts() {
    const q = $("search").value.trim().toLowerCase();
    const found = PRODUCTS.filter(p => (!cat || p.cat === cat) &&
      `${p.name} ${p.id} ${p.cat} ${p.material}`.toLowerCase().includes(q));
    $("grid").innerHTML = found.map(p => `<li><article class="card">
      <div class="pic">${picture(p)}${p.photo ? `<span class="badge-3d photo">Photo + 3D</span>` : p.shape ? `<span class="badge-3d">360° 3D</span>` : ""}</div>
      <div class="info"><span class="code">${esc(p.id)}</span>
        <h3><button type="button" data-open="${esc(p.id)}">${esc(p.name)}</button></h3>
        <p>${esc(p.material)}</p>
        <div class="foot"><span>Minimum ${p.moq} pcs</span><span class="dots" aria-hidden="true">${p.finishes.map(f => `<i style="background:${FINISHES[f].hex}"></i>`).join("")}</span></div>
      </div></article></li>`).join("");
    $("empty").hidden = found.length > 0;
    $("resultCount").textContent = `${found.length} products shown`;
    document.querySelectorAll("[data-cat]").forEach(b => b.setAttribute("aria-pressed", b.dataset.cat === cat));
  }
  $("cats").addEventListener("click", e => { const b = e.target.closest("[data-cat]"); if (b) { cat = b.dataset.cat; showProducts(); } });
  $("search").addEventListener("input", showProducts);
  $("clearSearch").addEventListener("click", () => { cat = ""; $("search").value = ""; showProducts(); $("search").focus(); });
  $("grid").addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openProduct(byId(b.dataset.open)); });

  function renderPreview() {
    destroy3D();
    const can3D = Boolean(current && current.shape && typeof Viewer3D !== "undefined");
    const hasPhoto = Boolean(current && current.photo);
    const photoBtn = document.querySelector('[data-view="photo"]');
    const btn3D = document.querySelector('[data-view="3d"]');
    if (photoBtn) photoBtn.hidden = !hasPhoto;
    if (btn3D) btn3D.hidden = !can3D;
    $("viewToggle").hidden = !can3D && !hasPhoto;
    document.querySelectorAll("[data-view]").forEach(b => b.setAttribute("aria-pressed", b.dataset.view === viewMode));
    if (viewMode === "3d" && can3D) {
      v3d = Viewer3D.create($("pdPic"), current, currentFinish);
    } else if (viewMode === "photo" && hasPhoto) {
      $("pdPic").innerHTML = `<img src="${esc(current.photo)}" alt="${esc(current.name)}">`;
    } else {
      $("pdPic").innerHTML = Drawing.single(current, currentFinish);
    }
  }

  /* ---- one product ---- */
  function openProduct(p) {
    if (!p) return;
    current = p;
    currentFinish = p.finishes[0];
    viewMode = p.photo ? "photo" : (p.shape && typeof Viewer3D !== "undefined" ? "3d" : "2d");
    $("pdCode").textContent = p.id;
    $("pdName").textContent = p.name;
    $("pdMaterial").textContent = p.material;
    $("pdSize").textContent = `${p.w} wide × ${p.d} deep × ${p.h} high (mm)`;
    $("pdFinishes").innerHTML = p.finishes.map((f, i) => `<label><input type="radio" name="finish" value="${f}"${i ? "" : " checked"}><i style="background:${FINISHES[f].hex}"></i>${esc(FINISHES[f].label)}</label>`).join("");
    $("pdQty").min = p.moq;
    $("pdQty").value = p.moq;
    $("pdMoq").textContent = `Minimum order is ${p.moq} pieces.`;
    $("productDialog").showModal();
    renderPreview();
  }
  $("viewToggle").addEventListener("click", e => {
    const b = e.target.closest("[data-view]");
    if (!b || b.dataset.view === viewMode) return;
    viewMode = b.dataset.view;
    renderPreview();
  });
  $("pdFinishes").addEventListener("change", e => {
    currentFinish = e.target.value;
    if (viewMode === "photo" && current.shape && typeof Viewer3D !== "undefined") {
      // Switch smoothly to interactive 3D so customer immediately sees the finish color change
      viewMode = "3d";
      renderPreview();
      toast(`Showing ${FINISHES[currentFinish].label} in 360° 3D`);
    } else if (v3d) {
      v3d.setFinish(currentFinish);
    } else {
      $("pdPic").innerHTML = Drawing.single(current, currentFinish);
    }
  });
  $("pdForm").addEventListener("submit", e => {
    e.preventDefault();
    const finish = $("pdForm").elements.finish.value, qty = Number($("pdQty").value);
    const old = list.find(i => i.id === current.id && i.finish === finish);
    if (old) old.qty = qty; else list.push({ id: current.id, finish, qty });
    save();
    $("productDialog").close();
    toast(`${current.name} is in your list`);
  });

  /* ---- the list ---- */
  const message = () => `Hello ${SITE.name}, please send me a price for:\n` +
    list.map((i, n) => `${n + 1}. ${byId(i.id).name} (${i.id}), ${FINISHES[i.finish].label}, ${i.qty} pcs`).join("\n");

  function showList() {
    $("ldItems").innerHTML = list.map((i, n) => {
      const p = byId(i.id);
      return `<li><div>${esc(p.name)}<small>${esc(i.id)}, ${esc(FINISHES[i.finish].label)}, minimum ${p.moq}</small></div>
        <input type="number" inputmode="numeric" min="${p.moq}" step="1" value="${i.qty}" data-qty="${n}" aria-label="Quantity of ${esc(p.name)}">
        <button class="link" type="button" data-remove="${n}" aria-label="Remove ${esc(p.name)}">Remove</button></li>`;
    }).join("");
    $("ldEmpty").hidden = list.length > 0;
    $("sendWa").hidden = !list.length;
    $("sendWa").href = waLink(message());
  }
  $("openList").addEventListener("click", () => { showList(); $("listDialog").showModal(); });
  $("ldItems").addEventListener("change", e => {
    const item = list[e.target.dataset.qty];
    if (!item) return;
    item.qty = Math.max(byId(item.id).moq, Math.floor(Number(e.target.value)) || 0);
    e.target.value = item.qty;
    $("sendWa").href = waLink(message());
    save();
  });
  $("ldItems").addEventListener("click", e => {
    const b = e.target.closest("[data-remove]");
    if (!b) return;
    list.splice(Number(b.dataset.remove), 1);
    save(); showList();
    $("listDialog").querySelector("[data-remove],[data-close]").focus();
  });

  /* ---- dialogs and message ---- */
  document.querySelectorAll("dialog").forEach(d => {
    d.addEventListener("close", () => { if (d.id === "productDialog") destroy3D(); });
    d.addEventListener("click", e => {
      const b = d.getBoundingClientRect();
      const outside = e.target === d && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom);
      if (outside || e.target.closest("[data-close]")) d.close();
    });
  });
  let timer;
  function toast(text) {
    $("toast").textContent = text; $("toast").classList.add("on");
    clearTimeout(timer); timer = setTimeout(() => $("toast").classList.remove("on"), 2600);
  }

  showCount();
  showProducts();
  if (typeof Showroom3D !== "undefined" && $("showroomApp")) {
    Showroom3D.init($("showroomApp"), openProduct);
  }
})();
