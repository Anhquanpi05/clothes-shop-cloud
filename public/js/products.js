// ============================================================
// PRODUCTS.JS — filter, sort, pagination, render
// ============================================================

const PER_PAGE = 12;
let currentPage = 1;
let filteredProducts = [...PRODUCTS];

const params = new URLSearchParams(location.search);

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("nav-root").innerHTML = renderNav();
  document.getElementById("footer-root").innerHTML = renderFooter();
  Cart.updateBadge();
  initMegaMenu();

  buildColorFilter();
  buildSizeFilter();
  applyURLParams();
  renderProducts();
  initFilterEvents();
  initSortEvent();
  initViewToggle();
  initMobileFilter();
  initFilterToggleGroups();
});

// ── URL param → pre-fill filters ────────────────────────────
function applyURLParams() {
  const cat = params.get("category") || "";
  const sale = params.get("sale");
  const badge = params.get("badge");
  const q = params.get("q");

  if (cat) { const r = document.querySelector(`input[name="cat"][value="${cat}"]`); if (r) r.checked = true; }
  if (sale) { const r = document.querySelector(`input[name="sale"]`); if (r) r.checked = true; }
  if (badge === "NEW") { const r = document.querySelector(`input[name="new"]`); if (r) r.checked = true; }

  const bc = document.getElementById("bc-current");
  if (q) bc.textContent = `Kết quả: "${q}"`;
  else if (cat) bc.textContent = { men:"Nam", women:"Nữ", kids:"Trẻ Em", heattech:"HEATTECH", airism:"AIRism" }[cat] || cat;
  else if (sale) bc.textContent = "Sale";
}

// ── Filter state ─────────────────────────────────────────────
function getFilters() {
  const cat   = document.querySelector("input[name='cat']:checked")?.value || "";
  const price = document.querySelector("input[name='price']:checked")?.value || "";
  const sale  = document.querySelector("input[name='sale']")?.checked;
  const isNew = document.querySelector("input[name='new']")?.checked;
  const color = document.querySelector(".color-filter-btn.active")?.dataset.color || "";
  const size  = document.querySelector(".size-filter-btn.active")?.dataset.size || "";
  const q     = params.get("q") || "";
  return { cat, price, sale, isNew, color, size, q };
}

function applyFilters() {
  const f = getFilters();
  filteredProducts = PRODUCTS.filter(p => {
    if (f.cat && p.category !== f.cat) return false;
    if (f.price) {
      const [lo, hi] = f.price.split("-").map(Number);
      if (p.price < lo || p.price > hi) return false;
    }
    if (f.sale && p.badge !== "SALE") return false;
    if (f.isNew && p.badge !== "NEW") return false;
    if (f.color && !p.colors.includes(f.color)) return false;
    if (f.size && !p.sizes.includes(f.size)) return false;
    if (f.q && !p.name.toLowerCase().includes(f.q.toLowerCase())) return false;
    return true;
  });
  currentPage = 1;
  applySort();
  renderProducts();
  renderActiveFilterTags(f);
}

// ── Sort ─────────────────────────────────────────────────────
function applySort() {
  const s = document.getElementById("sort-select").value;
  filteredProducts = [...filteredProducts];
  if (s === "price-asc")  filteredProducts.sort((a,b) => a.price - b.price);
  if (s === "price-desc") filteredProducts.sort((a,b) => b.price - a.price);
  if (s === "rating")     filteredProducts.sort((a,b) => b.rating - a.rating);
  if (s === "reviews")    filteredProducts.sort((a,b) => b.reviews - a.reviews);
  if (s === "name")       filteredProducts.sort((a,b) => a.name.localeCompare(b.name));
}

// ── Render ───────────────────────────────────────────────────
function renderProducts() {
  const grid = document.getElementById("product-grid");
  const count = document.getElementById("products-count");
  const start = (currentPage - 1) * PER_PAGE;
  const page  = filteredProducts.slice(start, start + PER_PAGE);

  count.textContent = `${filteredProducts.length} sản phẩm`;

  if (page.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;padding:60px;text-align:center;color:var(--gray-400)">
      <div style="font-size:48px;margin-bottom:16px">🔍</div>
      <p style="font-size:16px;font-weight:600">Không tìm thấy sản phẩm</p>
      <p style="font-size:13px;margin-top:8px">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
    </div>`;
    document.getElementById("pagination").innerHTML = "";
    return;
  }

  grid.innerHTML = page.map(p => productCardHTML(p)).join("");
  attachCardEvents(grid);
  renderPagination();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderPagination() {
  const total = Math.ceil(filteredProducts.length / PER_PAGE);
  const pag = document.getElementById("pagination");
  if (total <= 1) { pag.innerHTML = ""; return; }

  let html = "";
  if (currentPage > 1) html += `<button class="page-btn" data-page="${currentPage-1}">‹</button>`;
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || Math.abs(i - currentPage) <= 2)
      html += `<button class="page-btn ${i===currentPage?"active":""}" data-page="${i}">${i}</button>`;
    else if (Math.abs(i - currentPage) === 3) html += `<span style="padding:0 8px;color:#aaa">…</span>`;
  }
  if (currentPage < total) html += `<button class="page-btn" data-page="${currentPage+1}">›</button>`;
  pag.innerHTML = html;

  pag.querySelectorAll(".page-btn[data-page]").forEach(btn => {
    btn.addEventListener("click", () => { currentPage = +btn.dataset.page; renderProducts(); });
  });
}

function renderActiveFilterTags(f) {
  const container = document.getElementById("active-filters");
  const tags = [];
  if (f.cat) tags.push({ label: { men:"Nam", women:"Nữ", kids:"Trẻ Em" }[f.cat] || f.cat, clear: () => { document.querySelector("input[name='cat'][value='']").checked = true; applyFilters(); } });
  if (f.price) tags.push({ label: "Lọc giá", clear: () => { document.querySelector("input[name='price'][value='']").checked = true; applyFilters(); } });
  if (f.sale) tags.push({ label: "Sale", clear: () => { document.querySelector("input[name='sale']").checked = false; applyFilters(); } });
  if (f.isNew) tags.push({ label: "Mới", clear: () => { document.querySelector("input[name='new']").checked = false; applyFilters(); } });
  if (f.q) tags.push({ label: `"${f.q}"`, clear: () => { params.delete("q"); window.history.replaceState({}, "", `${location.pathname}`); applyFilters(); } });

  container.innerHTML = tags.map((t, i) => `
    <div class="filter-tag" data-tag-idx="${i}">
      ${t.label}
      <button data-tag-idx="${i}">✕</button>
    </div>
  `).join("");

  container.querySelectorAll("button[data-tag-idx]").forEach(btn => {
    btn.addEventListener("click", () => { tags[+btn.dataset.tagIdx].clear(); });
  });
}

// ── Build color / size filters ───────────────────────────────
function buildColorFilter() {
  const colors = [...new Set(PRODUCTS.flatMap(p => p.colors))];
  const grid = document.getElementById("color-filter");
  grid.innerHTML = colors.map(c => `<button class="color-filter-btn" data-color="${c}" style="background:${c};border-color:${c === '#ffffff' ? '#ccc' : c}" title="${c}"></button>`).join("");
  grid.querySelectorAll(".color-filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const wasActive = btn.classList.contains("active");
      grid.querySelectorAll(".color-filter-btn").forEach(b => b.classList.remove("active"));
      if (!wasActive) btn.classList.add("active");
      applyFilters();
    });
  });
}

function buildSizeFilter() {
  const sizes = [...new Set(PRODUCTS.flatMap(p => p.sizes))];
  const grid = document.getElementById("size-filter");
  grid.innerHTML = sizes.map(s => `<button class="size-filter-btn" data-size="${s}">${s}</button>`).join("");
  grid.querySelectorAll(".size-filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const wasActive = btn.classList.contains("active");
      grid.querySelectorAll(".size-filter-btn").forEach(b => b.classList.remove("active"));
      if (!wasActive) btn.classList.add("active");
      applyFilters();
    });
  });
}

// ── Events ───────────────────────────────────────────────────
function initFilterEvents() {
  document.querySelectorAll("input[name='cat'], input[name='price'], input[name='sale'], input[name='new']")
    .forEach(el => el.addEventListener("change", applyFilters));
  document.getElementById("clear-filters").addEventListener("click", () => {
    document.querySelectorAll("input[name='cat']")[0].checked = true;
    document.querySelectorAll("input[name='price']")[0].checked = true;
    document.querySelector("input[name='sale']").checked = false;
    document.querySelector("input[name='new']").checked = false;
    document.querySelectorAll(".color-filter-btn,.size-filter-btn").forEach(b => b.classList.remove("active"));
    applyFilters();
  });
}
function initSortEvent() { document.getElementById("sort-select").addEventListener("change", () => { applySort(); renderProducts(); }); }

function initViewToggle() {
  document.querySelectorAll(".view-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".view-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const grid = document.getElementById("product-grid");
      grid.classList.toggle("list-view", btn.dataset.view === "list");
    });
  });
}

function initMobileFilter() {
  const btn = document.getElementById("filter-toggle-mobile");
  const sidebar = document.getElementById("filter-sidebar");
  btn?.addEventListener("click", () => sidebar.classList.toggle("mobile-open"));
}

function initFilterToggleGroups() {
  document.querySelectorAll(".filter-group__title[data-toggle]").forEach(title => {
    title.addEventListener("click", () => {
      title.nextElementSibling.classList.toggle("collapsed");
    });
  });
}
