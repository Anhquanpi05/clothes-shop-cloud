// ============================================================
// PRODUCT-DETAIL.JS
// ============================================================

let currentProduct = null;
let selectedColor = null;
let selectedSize = null;
let qty = 1;

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("nav-root").innerHTML = renderNav();
  document.getElementById("footer-root").innerHTML = renderFooter();
  Cart.updateBadge();
  initMegaMenu();

  const id = +new URLSearchParams(location.search).get("id");
  currentProduct = PRODUCTS.find(p => p.id === id) || PRODUCTS[0];

  document.getElementById("bc-name").textContent = currentProduct.name;
  document.title = `${currentProduct.name} — UNIQLO Vietnam`;

  renderDetail();
  renderRelated();
});

function renderDetail() {
  const p = currentProduct;
  selectedColor = p.colors[0];
  selectedSize = null;

  const inWish = Wishlist.has(p.id);
  const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;

  document.getElementById("product-detail-root").innerHTML = `
  <div class="pd-gallery">
    <div class="pd-gallery__main">
      <img id="main-img" src="${p.image}" alt="${p.name}">
      <button class="pd-gallery__zoom" onclick="openLightbox('${p.image}')">🔍</button>
    </div>
    <div class="pd-gallery__thumbs">
      <img src="${p.image}" alt="1" class="active" onclick="switchImg(this,'${p.image}')">
      <img src="${p.image2}" alt="2" onclick="switchImg(this,'${p.image2}')">
      ${[3,4,5].map(i=>`<img src="https://placehold.co/400x500/f0f0f0/666?text=View+${i}" alt="${i}" onclick="switchImg(this,'https://placehold.co/400x500/f0f0f0/666?text=View+${i}')">`).join("")}
    </div>
  </div>

  <div class="pd-info">
    <div class="pd-category">${p.category.toUpperCase()} / ${p.subcategory?.toUpperCase() || ""}</div>
    <h1 class="pd-name">${p.name}</h1>
    <div class="pd-rating">
      <span class="stars">${"★".repeat(Math.floor(p.rating))}</span>
      <span>${p.rating}/5</span>
      <span style="color:var(--gray-400)">(${p.reviews.toLocaleString()} đánh giá)</span>
    </div>

    <div class="pd-price">
      <span class="pd-price-current">${fmt(p.price)}</span>
      ${p.originalPrice ? `<span class="pd-price-original">${fmt(p.originalPrice)}</span><span class="pd-price-save">-${discount}%</span>` : ""}
    </div>

    <div class="pd-selector">
      <div class="pd-selector__label">
        <span>Màu Sắc: <strong id="color-name">${selectedColor}</strong></span>
      </div>
      <div class="pd-colors">
        ${p.colors.map((c,i) => `
          <button class="pd-color-btn ${i===0?"active":""}" data-color="${c}" style="background:${c};${c==='#ffffff'?'border-color:#ccc !important':''}" title="${c}" onclick="selectColor(this,'${c}')"></button>
        `).join("")}
      </div>
    </div>

    <div class="pd-selector">
      <div class="pd-selector__label">
        <span>Size: <strong id="size-name">${selectedSize || "Chưa chọn"}</strong></span>
        <span class="pd-size-guide" onclick="Toast.show('Bảng size đang được cập nhật')">📐 Bảng Size</span>
      </div>
      <div class="pd-sizes">
        ${p.sizes.map(s => `<button class="pd-size-btn" data-size="${s}" onclick="selectSize(this,'${s}')">${s}</button>`).join("")}
      </div>
    </div>

    <div class="pd-selector">
      <div class="pd-selector__label"><span>Số Lượng</span></div>
      <div class="pd-qty">
        <button onclick="changeQty(-1)">−</button>
        <input type="number" id="qty-input" value="1" min="1" max="10" onchange="qty=Math.max(1,Math.min(10,+this.value));this.value=qty">
        <button onclick="changeQty(1)">+</button>
      </div>
    </div>

    <div class="pd-cta">
      <button class="btn btn-red btn-lg" onclick="addToCart()">🛍 Thêm Vào Giỏ</button>
      <button class="btn btn-primary btn-lg" onclick="buyNow()">⚡ Mua Ngay</button>
      <button class="btn pd-wish-btn ${inWish?"active":""}" id="wish-btn" onclick="toggleWish()" title="Yêu thích">${inWish?"❤️":"🤍"}</button>
    </div>

    <div style="display:flex;gap:20px;margin-top:16px;font-size:12px;color:var(--gray-600)">
      <span>🚚 Miễn phí ship đơn từ 500k</span>
      <span>↩️ Đổi trả 30 ngày</span>
      <span>🛡️ Chính hãng 100%</span>
    </div>

    <div class="pd-tabs">
      <div class="pd-tabs__nav">
        <button class="pd-tab-btn active" onclick="switchTab(this,'desc')">Mô Tả</button>
        <button class="pd-tab-btn" onclick="switchTab(this,'material')">Chất Liệu</button>
        <button class="pd-tab-btn" onclick="switchTab(this,'care')">Hướng Dẫn Giặt</button>
        <button class="pd-tab-btn" onclick="switchTab(this,'size')">Bảng Size</button>
        <button class="pd-tab-btn" onclick="switchTab(this,'reviews');loadProductReviews(${p.id})">Đánh Giá (${p.reviews})</button>
      </div>
      <div class="pd-tab-panel active" id="tab-desc">
        <p>${p.description}</p>
        <ul style="margin-top:16px">
          <li>✓ Chất liệu cao cấp, bền màu</li>
          <li>✓ Form dáng chuẩn, thoải mái khi vận động</li>
          <li>✓ Phù hợp nhiều hoàn cảnh</li>
          <li>✓ Có nhiều màu sắc để lựa chọn</li>
        </ul>
      </div>
      <div class="pd-tab-panel" id="tab-material">
        <ul>
          <li>65% Cotton, 35% Polyester</li>
          <li>Vải dệt kim mềm mịn</li>
          <li>Không xù lông, không co rút</li>
          <li>Thân thiện với da nhạy cảm</li>
        </ul>
      </div>
      <div class="pd-tab-panel" id="tab-care">
        <ul>
          <li>🌊 Giặt máy ở 30°C</li>
          <li>🚫 Không giặt khô</li>
          <li>♨️ Ủi ở nhiệt độ thấp</li>
          <li>🌿 Phơi bóng mát, không phơi trực tiếp dưới nắng</li>
        </ul>
      </div>
      <div class="pd-tab-panel" id="tab-size">
        <table style="border-collapse:collapse;font-size:13px;width:100%">
          <thead><tr style="background:var(--gray-100)">
            <th style="padding:8px 12px;text-align:left;border:1px solid var(--gray-200)">Size</th>
            <th style="padding:8px 12px;border:1px solid var(--gray-200)">Ngực (cm)</th>
            <th style="padding:8px 12px;border:1px solid var(--gray-200)">Eo (cm)</th>
            <th style="padding:8px 12px;border:1px solid var(--gray-200)">Hông (cm)</th>
          </tr></thead>
          <tbody>
            ${["XS","S","M","L","XL","XXL"].map((s,i) => `<tr><td style="padding:8px 12px;border:1px solid var(--gray-200);font-weight:600">${s}</td><td style="padding:8px 12px;border:1px solid var(--gray-200);text-align:center">${76+i*4}</td><td style="padding:8px 12px;border:1px solid var(--gray-200);text-align:center">${62+i*4}</td><td style="padding:8px 12px;border:1px solid var(--gray-200);text-align:center">${84+i*4}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div class="pd-tab-panel" id="tab-reviews">
        <form id="review-form" onsubmit="submitProductReview(event, ${p.id})" style="margin-bottom:20px;background:var(--gray-100);padding:16px">
          <div style="display:flex;gap:12px;margin-bottom:10px;flex-wrap:wrap">
            <input type="text" id="rv-name" placeholder="Tên của bạn" style="flex:1;min-width:160px;padding:8px 10px;border:1px solid var(--gray-300)" value="${Auth.get()?.name || ''}">
            <select id="rv-rating" style="padding:8px 10px;border:1px solid var(--gray-300)">
              <option value="5">★★★★★ (5 sao)</option>
              <option value="4">★★★★☆ (4 sao)</option>
              <option value="3">★★★☆☆ (3 sao)</option>
              <option value="2">★★☆☆☆ (2 sao)</option>
              <option value="1">★☆☆☆☆ (1 sao)</option>
            </select>
          </div>
          <div style="display:flex;gap:8px">
            <input type="text" id="rv-comment" required placeholder="Chia sẻ cảm nhận về chất liệu, form dáng..." style="flex:1;padding:8px 10px;border:1px solid var(--gray-300)">
            <button type="submit" class="btn btn-primary btn-sm">Gửi Đánh Giá</button>
          </div>
        </form>
        <div id="reviews-list" style="display:flex;flex-direction:column;gap:12px"></div>
      </div>
    </div>
  </div>
  `;

  // Lightbox
  document.body.insertAdjacentHTML("beforeend", `
    <div class="lightbox" id="lightbox" onclick="closeLightbox()">
      <img id="lightbox-img" src="" alt="">
      <span class="lightbox-close">✕</span>
    </div>
  `);
}

function switchImg(el, src) {
  document.getElementById("main-img").src = src;
  document.querySelectorAll(".pd-gallery__thumbs img").forEach(i => i.classList.remove("active"));
  el.classList.add("active");
}

function openLightbox(src) {
  document.getElementById("lightbox-img").src = src;
  document.getElementById("lightbox").classList.add("open");
}
function closeLightbox() { document.getElementById("lightbox").classList.remove("open"); }

function selectColor(btn, color) {
  selectedColor = color;
  document.getElementById("color-name").textContent = color;
  document.querySelectorAll(".pd-color-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
}

function selectSize(btn, size) {
  selectedSize = size;
  document.getElementById("size-name").textContent = size;
  document.querySelectorAll(".pd-size-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
}

function changeQty(delta) {
  qty = Math.max(1, Math.min(10, qty + delta));
  document.getElementById("qty-input").value = qty;
}

function addToCart() {
  if (!selectedSize) { Toast.show("Vui lòng chọn size", "error"); return; }
  Cart.add(currentProduct, selectedColor, selectedSize, qty);
}

function buyNow() {
  if (!selectedSize) { Toast.show("Vui lòng chọn size", "error"); return; }
  Cart.add(currentProduct, selectedColor, selectedSize, qty);
  window.location.href = "cart.html";
}

function toggleWish() {
  const added = Wishlist.toggle(currentProduct.id);
  const btn = document.getElementById("wish-btn");
  btn.innerHTML = added ? "❤️" : "🤍";
  btn.classList.toggle("active", added);
}

function switchTab(btn, tabId) {
  document.querySelectorAll(".pd-tab-btn").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".pd-tab-panel").forEach(p => p.classList.remove("active"));
  btn.classList.add("active");
  document.getElementById("tab-" + tabId).classList.add("active");
}

function renderRelated() {
  const related = PRODUCTS.filter(p => p.id !== currentProduct.id && p.category === currentProduct.category).slice(0, 4);
  const grid = document.getElementById("related-grid");
  grid.innerHTML = related.map(p => productCardHTML(p)).join("");
  attachCardEvents(grid);
}

async function loadProductReviews(productId) {
  const listEl = document.getElementById("reviews-list");
  if (!listEl) return;
  try {
    const rows = await apiFetch(`/api/products/${productId}/reviews`);
    listEl.innerHTML = rows.length ? rows.map(r => `
      <div style="border-bottom:1px solid var(--gray-200);padding-bottom:10px">
        <div style="display:flex;justify-content:space-between;font-size:13px">
          <strong>${r.author_name}</strong>
          <span style="color:#f59e0b">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span>
        </div>
        <p style="font-size:13px;color:var(--gray-600);margin-top:4px">${r.comment}</p>
      </div>
    `).join("") : `<p style="font-size:13px;color:var(--gray-400)">Chưa có đánh giá nào. Hãy là người đầu tiên nhận xét!</p>`;
  } catch (err) {
    listEl.innerHTML = `<p style="color:var(--red);font-size:13px">${err.message}</p>`;
  }
}

async function submitProductReview(e, productId) {
  e.preventDefault();
  try {
    await apiFetch(`/api/products/${productId}/reviews`, {
      method: "POST",
      body: JSON.stringify({
        author_name: document.getElementById("rv-name").value.trim() || "Khách hàng",
        rating: Number(document.getElementById("rv-rating").value),
        comment: document.getElementById("rv-comment").value.trim(),
      }),
    });
    document.getElementById("rv-comment").value = "";
    Toast.show("Cảm ơn bạn đã đánh giá sản phẩm!", "success");
    loadProductReviews(productId);
  } catch (err) {
    Toast.show(err.message, "error");
  }
}
