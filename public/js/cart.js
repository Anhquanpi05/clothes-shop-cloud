// ============================================================
// CART.JS
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("nav-root").innerHTML = renderNav();
  document.getElementById("footer-root").innerHTML = renderFooter();
  Cart.updateBadge();
  initMegaMenu();
  renderCartPage();
});

function renderCartPage() {
  const items = Cart.get();
  const root = document.getElementById("cart-root");

  if (items.length === 0) {
    root.innerHTML = `
      <div class="cart-empty" style="width:100%">
        <div class="cart-empty__icon">🛍️</div>
        <h2>Giỏ hàng của bạn đang trống</h2>
        <p>Hãy khám phá các sản phẩm tuyệt vời của chúng tôi</p>
        <a href="products.html" class="btn btn-primary btn-lg">Tiếp Tục Mua Sắm</a>
      </div>`;
    return;
  }

  const subtotal = Cart.total();
  const shipping = subtotal >= 500000 ? 0 : 30000;
  const originalTotal = items.reduce((s, i) => {
    const p = PRODUCTS.find(x => x.id === i.productId);
    return s + (p?.originalPrice || p?.price || i.price) * i.qty;
  }, 0);
  let voucher = null;
  try { voucher = JSON.parse(localStorage.getItem("uq_voucher") || "null"); } catch { voucher = null; }
  const voucherDiscount = voucher ? Math.round((subtotal * voucher.discount_percent) / 100) : 0;
  const saved = (originalTotal - subtotal) + voucherDiscount;
  const total = Math.max(0, subtotal - voucherDiscount) + shipping;

  root.innerHTML = `
  <div class="cart-items">
    <h1 class="cart-title">Giỏ Hàng <span>(${Cart.count()} sản phẩm)</span></h1>
    <div id="cart-items-list">
      ${items.map(item => cartItemHTML(item)).join("")}
    </div>
    <div style="margin-top:20px;display:flex;justify-content:space-between;align-items:center">
      <a href="products.html" class="btn btn-outline">← Tiếp Tục Mua Sắm</a>
      <button class="btn btn-outline btn-sm" style="color:var(--gray-600)" onclick="confirmClearCart()">🗑 Xóa Giỏ Hàng</button>
    </div>
  </div>

  <div class="cart-summary">
    <h3>Thông Tin Đơn Hàng</h3>
    <div class="summary-row"><span>Tạm Tính (${Cart.count()} sp)</span><span>${fmt(subtotal)}</span></div>
    ${saved > 0 ? `<div class="summary-row save"><span>🎉 Tiết Kiệm Được</span><span>-${fmt(saved)}</span></div>` : ""}
    <div class="summary-row"><span>Phí Vận Chuyển</span><span>${shipping === 0 ? '<span style="color:#22c55e">Miễn phí</span>' : fmt(shipping)}</span></div>
    ${shipping > 0 ? `<div style="font-size:11px;color:var(--gray-600);margin-bottom:8px">Mua thêm ${fmt(500000 - subtotal)} để được miễn phí ship</div>` : ""}

    <form class="coupon-form" onsubmit="applyCoupon(event)">
      <input type="text" id="coupon-input" placeholder="Nhập mã giảm giá..." value="${voucher ? voucher.code : ""}">
      <button type="submit">Áp Dụng</button> 
    </form>
    <div id="coupon-msg" style="font-size:12px;margin-bottom:8px">
      ${voucher ? `<span style="color:#22c55e">✓ Đang áp dụng mã ${voucher.code} (-${voucher.discount_percent}% = -${fmt(voucherDiscount)})</span>` : ""}
    </div>

    <div class="summary-row total">
      <span>Tổng Cộng</span>
      <span class="price">${fmt(total)}</span>
    </div>
    <a href="checkout.html" class="btn btn-red btn-full btn-lg" style="margin-top:16px">Tiến Hành Thanh Toán →</a>
    <div class="cart-secure">🔒 Thanh toán an toàn & bảo mật</div>
    <div style="display:flex;justify-content:center;gap:8px;margin-top:12px;font-size:20px">
      💳 🏧 💰 📱
    </div>
  </div>`;

  attachCartEvents();
}

function cartItemHTML(item) {
  return `
  <div class="cart-item" data-key="${item.key}">
    <div class="cart-item__img">
      <a href="product-detail.html?id=${item.productId}">
        <img src="${item.image}" alt="${item.name}">
      </a>
    </div>
    <div class="cart-item__info">
      <div class="cart-item__name">
        <a href="product-detail.html?id=${item.productId}">${item.name}</a>
      </div>
      <div class="cart-item__meta">
        <span>Màu: <span style="display:inline-block;width:12px;height:12px;background:${item.color};border:1px solid #ccc;border-radius:50%;vertical-align:middle"></span></span>
        <span>Size: ${item.size}</span>
      </div>
      <div>
        <span class="cart-item__price">${fmt(item.price)}</span>
        ${item.originalPrice ? `<span class="cart-item__original">${fmt(item.originalPrice)}</span>` : ""}
      </div>
      <div class="cart-item__controls">
        <div class="cart-qty">
          <button onclick="updateQty('${item.key}', ${item.qty - 1})">−</button>
          <input type="number" value="${item.qty}" min="1" max="10" onchange="updateQty('${item.key}', +this.value)">
          <button onclick="updateQty('${item.key}', ${item.qty + 1})">+</button>
        </div>
        <div>
          <strong>${fmt(item.price * item.qty)}</strong>
          <span class="cart-item__remove" onclick="removeItem('${item.key}')"> Xóa</span>
        </div>
      </div>
    </div>
  </div>`;
}

function attachCartEvents() {}

function updateQty(key, qty) {
  if (qty < 1) { removeItem(key); return; }
  Cart.updateQty(key, Math.min(10, qty));
  renderCartPage();
}

function removeItem(key) {
  Cart.remove(key);
  renderCartPage();
  Toast.show("Đã xóa sản phẩm khỏi giỏ");
}

function confirmClearCart() {
  if (confirm("Xóa toàn bộ giỏ hàng?")) { Cart.clear(); renderCartPage(); }
}

async function applyCoupon(e) {
  e.preventDefault();
  const code = document.getElementById("coupon-input").value.trim().toUpperCase();
  const msg = document.getElementById("coupon-msg");
  try {
    const data = await apiFetch(`/api/vouchers/check?code=${encodeURIComponent(code)}`);
    localStorage.setItem("uq_voucher", JSON.stringify({ code: data.code, discount_percent: data.discount_percent }));
    Toast.show(`Áp dụng mã "${data.code}" thành công! -${data.discount_percent}%`, "success");
    renderCart();
  } catch (err) {
    localStorage.removeItem("uq_voucher");
    msg.innerHTML = `<span style="color:var(--red)">✕ ${err.message || "Mã không hợp lệ"}</span>`;
  }
}
