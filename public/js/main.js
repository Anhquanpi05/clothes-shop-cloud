// ============================================================
// MAIN.JS — shared across all pages
// Cart state, navigation, toast, utils
// ============================================================

// ── Cart ────────────────────────────────────────────────────
const Cart = {
  _key: "uq_cart",
  get() { try { return JSON.parse(localStorage.getItem(this._key)) || []; } catch { return []; } },
  save(items) { localStorage.setItem(this._key, JSON.stringify(items)); Cart.updateBadge(); },
  add(product, color, size, qty = 1) {
    const items = Cart.get();
    const key = `${product.id}_${color}_${size}`;
    const existing = items.find(i => i.key === key);
    if (existing) { existing.qty += qty; }
    else { items.push({ key, productId: product.id, name: product.name, price: product.price, originalPrice: product.originalPrice, image: product.image, color, size, qty }); }
    Cart.save(items);
    Toast.show(`Đã thêm vào giỏ: ${product.name}`, "success");
  },
  remove(key) {
    const items = Cart.get().filter(i => i.key !== key);
    Cart.save(items);
  },
  updateQty(key, qty) {
    const items = Cart.get();
    const item = items.find(i => i.key === key);
    if (item) { if (qty <= 0) { Cart.remove(key); return; } item.qty = qty; Cart.save(items); }
  },
  total() { return Cart.get().reduce((s, i) => s + i.price * i.qty, 0); },
  count() { return Cart.get().reduce((s, i) => s + i.qty, 0); },
  clear() { Cart.save([]); },
  updateBadge() {
    const badge = document.querySelector(".cart-badge");
    if (badge) { const c = Cart.count(); badge.textContent = c; badge.style.display = c ? "flex" : "none"; }
  }
};

// ── Wishlist ─────────────────────────────────────────────────
const Wishlist = {
  _key: "uq_wish",
  get() { try { return JSON.parse(localStorage.getItem(this._key)) || []; } catch { return []; } },
  toggle(id) {
    const list = Wishlist.get();
    const idx = list.indexOf(id);
    if (idx > -1) { list.splice(idx, 1); Toast.show("Đã xóa khỏi yêu thích"); }
    else { list.push(id); Toast.show("Đã thêm vào yêu thích ♡", "success"); }
    localStorage.setItem(Wishlist._key, JSON.stringify(list));
    return idx === -1;
  },
  has(id) { return Wishlist.get().includes(id); }
};

// ── API Helper ──────────────────────────────────────────────
async function apiFetch(url, options = {}) {
  const token = localStorage.getItem("uq_token");
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Có lỗi xảy ra");
  return data;
}

// ── Auth ─────────────────────────────────────────────────────
const Auth = {
  _key: "uq_user",
  _tokenKey: "uq_token",
  get() { try { return JSON.parse(localStorage.getItem(this._key)); } catch { return null; } },
  getToken() { return localStorage.getItem(this._tokenKey) || ""; },
  async login(email, password) {
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem(Auth._tokenKey, data.token);
      localStorage.setItem(Auth._key, JSON.stringify(data.user));
      return { ok: true, user: data.user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  },
  async register(name, email, password) {
    try {
      const data = await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });
      localStorage.setItem(Auth._tokenKey, data.token);
      localStorage.setItem(Auth._key, JSON.stringify(data.user));
      return { ok: true, user: data.user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  },
  async updateProfile(payload) {
    const data = await apiFetch("/api/auth/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    localStorage.setItem(Auth._key, JSON.stringify(data.user));
    return data.user;
  },
  logout() {
    localStorage.removeItem(Auth._key);
    localStorage.removeItem(Auth._tokenKey);
    window.location.href = "index.html";
  },
  isLoggedIn() { return !!Auth.get() && !!Auth.getToken(); }
};

// ── Orders ───────────────────────────────────────────────────
const Orders = {
  async getMy() {
    return apiFetch("/api/orders/my");
  },
  async place(orderData) {
    return apiFetch("/api/orders", {
      method: "POST",
      body: JSON.stringify(orderData),
    });
  },
  async getById(id) {
    return apiFetch(`/api/orders/${encodeURIComponent(id)}`);
  }
};

// ── Toast ─────────────────────────────────────────────────────
const Toast = {
  _container: null,
  init() {
    if (!this._container) {
      this._container = document.createElement("div");
      this._container.className = "toast-container";
      document.body.appendChild(this._container);
    }
  },
  show(msg, type = "", duration = 3000) {
    Toast.init();
    const t = document.createElement("div");
    t.className = `toast ${type}`;
    t.innerHTML = `<span style="font-size:18px">${type === "success" ? "✓" : type === "error" ? "✕" : "ℹ"}</span> ${msg}`;
    Toast._container.appendChild(t);
    setTimeout(() => { t.classList.add("hiding"); setTimeout(() => t.remove(), 300); }, duration);
  }
};

// ── Utils ────────────────────────────────────────────────────
const fmt = n => n.toLocaleString("vi-VN") + "đ";
const stars = r => "★".repeat(Math.floor(r)) + (r % 1 >= .5 ? "½" : "") + "☆".repeat(5 - Math.ceil(r));

// ── Navigation init ──────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  Cart.updateBadge();
  initMegaMenu();
  initMobileMenu();
  initSearchBar();
  initPageLoader();
});

function initPageLoader() {
  const loader = document.querySelector(".page-loader");
  if (loader) { window.addEventListener("load", () => setTimeout(() => loader.classList.add("hidden"), 300)); }
}

function initMegaMenu() {
  document.querySelectorAll(".nav-item[data-mega]").forEach(item => {
    const menu = item.querySelector(".mega-menu");
    if (!menu) return;
    item.addEventListener("mouseenter", () => menu.classList.add("open"));
    item.addEventListener("mouseleave", () => menu.classList.remove("open"));
  });
}

function initMobileMenu() {
  const toggle = document.getElementById("mobile-menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  const overlay = document.getElementById("mobile-overlay");
  if (!toggle || !drawer) return;
  toggle.addEventListener("click", () => { drawer.classList.toggle("open"); overlay.classList.toggle("open"); });
  overlay.addEventListener("click", () => { drawer.classList.remove("open"); overlay.classList.remove("open"); });
}

function initSearchBar() {
  const form = document.querySelector(".nav-search");
  if (!form) return;
  const input = form.querySelector("input");
  form.style.position = "relative";

  const box = document.createElement("div");
  box.style.cssText = "position:absolute;top:100%;left:0;right:0;background:#fff;border:1px solid #e5e7eb;box-shadow:0 8px 24px rgba(0,0,0,.12);z-index:999;display:none;max-height:340px;overflow-y:auto";
  form.appendChild(box);

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    if (!q || typeof PRODUCTS === "undefined") {
      box.style.display = "none";
      return;
    }
    const matches = PRODUCTS.filter(p => p.name.toLowerCase().includes(q)).slice(0, 5);
    if (!matches.length) {
      box.innerHTML = `<div style="padding:12px;font-size:13px;color:#888">Không tìm thấy sản phẩm phù hợp</div>`;
    } else {
      box.innerHTML = matches.map(p => `
        <a href="product-detail.html?id=${p.id}" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid #f3f4f6;color:#111;text-decoration:none">
          <img src="${p.image}" alt="${p.name}" style="width:40px;height:48px;object-fit:cover;flex-shrink:0">
          <div style="flex:1;min-width:0">
            <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.name}</div>
            <div style="font-size:12px;color:#e60012;font-weight:700">${fmt(p.price)}</div>
          </div>
        </a>
      `).join("");
    }
    box.style.display = "block";
  });

  document.addEventListener("click", (e) => {
    if (!form.contains(e.target)) box.style.display = "none";
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const q = input.value.trim();
    if (q) window.location.href = `products.html?q=${encodeURIComponent(q)}`;
  });
}

// ── Shared Nav HTML ──────────────────────────────────────────
function renderNav() {
  const user = Auth.get();
  return `
  <div class="announce-bar">
    <div class="announce-bar__track" id="announce-track">
      <span>🚚 Miễn phí vận chuyển cho đơn từ 500.000đ</span>
      <span>🔥 Sale mùa đông — Giảm đến 50% toàn bộ HEATTECH</span>
      <span>🎁 Mua 2 tặng 1 — Áo khoác Ultra Light Down</span>
      <span>⚡ Flash Sale hôm nay 20:00 — AIRism chỉ 199.000đ</span>
      <span>🚚 Miễn phí vận chuyển cho đơn từ 500.000đ</span>
      <span>🔥 Sale mùa đông — Giảm đến 50% toàn bộ HEATTECH</span>
      <span>🎁 Mua 2 tặng 1 — Áo khoác Ultra Light Down</span>
      <span>⚡ Flash Sale hôm nay 20:00 — AIRism chỉ 199.000đ</span>
    </div>
  </div>
  <header class="site-header">
    <div class="nav-top">
      <div class="nav-logo">
        <a href="index.html"><span class="nav-logo__icon">U</span>UNIQLO</a>
      </div>
      <nav class="nav-main">
        <div class="nav-item" data-mega>
          <a href="products.html?category=men">Nam <span style="font-size:10px">▾</span></a>
          <div class="mega-menu">
            <div class="mega-col"><h4>Áo</h4><ul>
              <li><a href="products.html?category=men&sub=t-shirts">Áo Thun</a></li>
              <li><a href="products.html?category=men&sub=shirts">Áo Sơ Mi</a></li>
              <li><a href="products.html?category=men&sub=polo">Polo</a></li>
            </ul></div>
            <div class="mega-col"><h4>Quần</h4><ul>
              <li><a href="products.html?category=men&sub=pants">Quần Dài</a></li>
              <li><a href="products.html?category=men&sub=jeans">Quần Jeans</a></li>
            </ul></div>
            <div class="mega-col"><h4>Áo Khoác</h4><ul>
              <li><a href="products.html?category=men&sub=jackets">Jacket & Hoodie</a></li>
              <li><a href="products.html?category=men&sub=heattech">HEATTECH</a></li>
            </ul></div>
          </div>
        </div>
        <div class="nav-item" data-mega>
          <a href="products.html?category=women">Nữ <span style="font-size:10px">▾</span></a>
          <div class="mega-menu">
            <div class="mega-col"><h4>Áo</h4><ul>
              <li><a href="products.html?category=women&sub=t-shirts">Áo Thun</a></li>
              <li><a href="products.html?category=women&sub=shirts">Áo Sơ Mi</a></li>
            </ul></div>
            <div class="mega-col"><h4>Váy & Quần</h4><ul>
              <li><a href="products.html?category=women&sub=skirts">Váy</a></li>
              <li><a href="products.html?category=women&sub=pants">Quần</a></li>
            </ul></div>
            <div class="mega-col"><h4>Áo Khoác</h4><ul>
              <li><a href="products.html?category=women&sub=jackets">Jacket & Fleece</a></li>
              <li><a href="products.html?category=women&sub=heattech">HEATTECH</a></li>
            </ul></div>
          </div>
        </div>
        <div class="nav-item"><a href="products.html?category=kids">Trẻ Em</a></div>
        <div class="nav-item"><a href="products.html?sale=true" style="color:var(--red)">GIẢM GIÁ</a></div>
        <div class="nav-item"><a href="products.html?category=heattech">GIỮ NHIỆT</a></div>
        <div class="nav-item"><a href="track-order.html">Tra Cứu Đơn</a></div>
      </nav>
      <form class="nav-search" onsubmit="event.preventDefault(); const q=this.querySelector('input').value.trim(); if(q) window.location.href='products.html?q='+encodeURIComponent(q)">
        <input type="text" placeholder="Tìm kiếm sản phẩm...">
        <button type="submit" class="nav-search__btn">🔍</button>
      </form>
      <div class="nav-icons">
        ${user && ['admin', 'super_admin'].includes(user.role) ? '<a href="admin.html" class="nav-icon-btn" title="Trang Quản Trị" style="font-size:13px;font-weight:700;color:var(--red);width:auto;padding:0 8px">⚙ Quản Trị</a>' : ''}
        <a href="${user ? 'account.html' : 'login.html'}" class="nav-icon-btn" title="${user ? user.name : 'Đăng nhập'}">👤</a>
        <a href="cart.html" class="nav-icon-btn" title="Giỏ hàng">
          🛍
          <span class="badge cart-badge" style="display:none">0</span>
        </a>
      </div>
      <button class="nav-icon-btn" id="mobile-menu-toggle" style="display:none">☰</button>
    </div>
  </header>
  <div id="mobile-overlay" style="display:none"></div>
  <div id="mobile-drawer" style="display:none"></div>`;
}

function renderFooter() {
  return `
  <footer class="site-footer">
    <div class="footer-top">
      <div class="footer-brand">
        <div class="nav-logo"><a href="index.html"><span class="nav-logo__icon">U</span>UNIQLO</a></div>
        <p>Thời trang tối giản — Chất lượng bền đẹp, giá cả hợp lý cho cuộc sống hàng ngày.</p>
        <div class="footer-social">
          <a href="https://zalo.me/0964246338" target="_blank" rel="noopener" title="Zalo: 0964246338" style="display:inline-flex;align-items:center;justify-content:center;background:#0068ff;color:#fff;border-radius:6px;padding:2px 6px;font-size:11px;font-weight:800;width:auto">Zalo</a>
          <a href="#" title="Facebook">ⓕ</a>
          <a href="#" title="Instagram">ⓘ</a>
          <a href="#" title="TikTok">⊺</a>
          <a href="#" title="YouTube">▶</a>
        </div>
      </div>
      <div class="footer-col"><h4>Sản Phẩm</h4><ul>
        <li><a href="products.html?category=men">Nam</a></li>
        <li><a href="products.html?category=women">Nữ</a></li>
        <li><a href="products.html?category=kids">Trẻ Em</a></li>
        <li><a href="products.html?sale=true">Giảm Giá</a></li>
        <li><a href="products.html?category=heattech">Giữ Nhiệt</a></li>
      </ul></div>
      <div class="footer-col"><h4>Hỗ Trợ</h4><ul>
        <li><a href="track-order.html">Tra Cứu Đơn Hàng</a></li>
        <li><a href="support.html?tab=huong-dan">Hướng Dẫn Mua Hàng</a></li>
        <li><a href="support.html?tab=doi-tra">Chính Sách Đổi Trả</a></li>
        <li><a href="support.html?tab=van-chuyen">Vận Chuyển & Giao Hàng</a></li>
        <li><a href="support.html?tab=bang-size">Bảng Size</a></li>
        <li><a href="https://zalo.me/0964246338" target="_blank" rel="noopener">Liên Hệ (Zalo: 0964246338)</a></li>
      </ul></div>
      <div class="footer-col"><h4>Về UNIQLO</h4><ul>
        <li><a href="support.html?tab=gioi-thieu">Giới Thiệu</a></li>
        <li><a href="support.html?tab=tin-tuc">Tin Tức</a></li>
        <li><a href="support.html?tab=tuyen-dung">Tuyển Dụng</a></li>
        <li><a href="support.html?tab=ben-vung">Bền Vững</a></li>
        <li><a href="support.html?tab=cua-hang">Cửa Hàng</a></li>
      </ul></div>
      <div class="footer-col"><h4>Thanh Toán</h4>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">
          ${['💳 Thẻ','🏧 ATM','💰 COD','📱 MoMo','🔵 ZaloPay'].map(p=>`<span style="background:#333;padding:4px 10px;font-size:11px;border-radius:2px;color:#ccc">${p}</span>`).join('')}
        </div>
        <h4 style="margin-top:20px">Vận Chuyển</h4>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">
          ${['🚚 GHN','📦 GHTK','⚡ Express'].map(p=>`<span style="background:#333;padding:4px 10px;font-size:11px;border-radius:2px;color:#ccc">${p}</span>`).join('')}
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2024 UNIQLO Clone — Mini Project Điện Toán Đám Mây</span>
      <div class="footer-bottom-links">
        <a href="#">Chính Sách Bảo Mật</a>
        <a href="#">Điều Khoản</a>
        <a href="#">Cookie</a>
      </div>
    </div>
  </footer>`;
}
