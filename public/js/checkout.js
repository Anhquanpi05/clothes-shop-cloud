// ============================================================
// CHECKOUT.JS
// ============================================================

let shipFee = 30000;

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("nav-root").innerHTML = renderNav();
  document.getElementById("footer-root").innerHTML = renderFooter();
  Cart.updateBadge();
  initMegaMenu();

  // Pre-fill user data
  const user = Auth.get();
  if (user) { const emailEl = document.getElementById("email"); if (emailEl) emailEl.value = user.email; }

  renderCheckoutSummary();
  initPaymentToggle();
  initShippingToggle();
  initVietnamAddress();
});

async function initVietnamAddress() {
  const cityEl = document.getElementById("city");
  const distEl = document.getElementById("district");
  if (!cityEl || !distEl) return;

  const fallback = [
    { name: "Thành phố Hà Nội", districts: [{ name: "Quận Ba Đình" }, { name: "Quận Hoàn Kiếm" }, { name: "Quận Cầu Giấy" }, { name: "Quận Đống Đa" }, { name: "Quận Hai Bà Trưng" }, { name: "Quận Thanh Xuân" }, { name: "Quận Nam Từ Liêm" }] },
    { name: "Thành phố Hồ Chí Minh", districts: [{ name: "Quận 1" }, { name: "Quận 3" }, { name: "Quận 7" }, { name: "Quận Bình Thạnh" }, { name: "Thành phố Thủ Đức" }, { name: "Quận Tân Bình" }] },
    { name: "Thành phố Đà Nẵng", districts: [{ name: "Quận Hải Châu" }, { name: "Quận Thanh Khê" }, { name: "Quận Sơn Trà" }, { name: "Quận Ngũ Hành Sơn" }] },
  ];

  let provinces = fallback;
  try {
    const res = await fetch("https://provinces.open-api.vn/api/?depth=2");
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) provinces = data;
    }
  } catch {}

  cityEl.innerHTML = `<option value="">Chọn tỉnh/thành...</option>` +
    provinces.map(p => `<option value="${p.name}">${p.name}</option>`).join("");

  cityEl.addEventListener("change", () => {
    const selected = provinces.find(p => p.name === cityEl.value);
    const districts = selected?.districts || [];
    distEl.innerHTML = `<option value="">Chọn quận/huyện...</option>` +
      districts.map(d => `<option value="${d.name}">${d.name}</option>`).join("");
  });
}

function renderCheckoutSummary() {
  const items = Cart.get();
  const container = document.getElementById("checkout-items");
  if (!container) return;

  container.innerHTML = items.map(item => `
    <div class="co-item">
      <div style="position:relative">
        <img src="${item.image}" alt="${item.name}">
        <span class="co-item__qty">${item.qty}</span>
      </div>
      <div class="co-item__info">
        <div class="co-item__name">${item.name}</div>
        <div class="co-item__meta">Size: ${item.size}</div>
      </div>
      <div class="co-item__price">${fmt(item.price * item.qty)}</div>
    </div>
  `).join("");

  updateTotals();
}

function updateTotals() {
  const subtotal = Cart.total();
  const originalTotal = Cart.get().reduce((s, i) => {
    const p = PRODUCTS.find(x => x.id === i.productId);
    return s + (p?.originalPrice || p?.price || i.price) * i.qty;
  }, 0);
  let voucher = null;
  try { voucher = JSON.parse(localStorage.getItem("uq_voucher") || "null"); } catch { voucher = null; }
  const voucherDiscount = voucher ? Math.round((subtotal * voucher.discount_percent) / 100) : 0;
  const saved = (originalTotal - subtotal) + voucherDiscount;
  const total = Math.max(0, subtotal - voucherDiscount) + shipFee;

  const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setT("co-subtotal", fmt(subtotal));
  setT("co-ship", shipFee === 0 ? "Miễn phí" : fmt(shipFee));
  setT("co-total", fmt(total));

  const saveRow = document.getElementById("co-save-row");
  if (saveRow) {
    if (saved > 0) { saveRow.hidden = false; setT("co-save", `-${fmt(saved)}`); }
    else { saveRow.hidden = true; }
  }
}

function initShippingToggle() {
  const fees = { standard: 30000, express: 60000, "same-day": 80000 };
  const subtotal = Cart.total();

  // Auto free ship for standard if above 500k
  if (subtotal >= 500000) {
    fees.standard = 0;
    const stdPrice = document.getElementById("ship-price-standard");
    if (stdPrice) stdPrice.innerHTML = '<span style="color:#22c55e">Miễn phí</span>';
  }

  document.querySelectorAll("input[name='shipping']").forEach(radio => {
    radio.addEventListener("change", () => {
      shipFee = fees[radio.value] || 30000;
      updateTotals();
    });
  });
}

function initPaymentToggle() {
  document.querySelectorAll("input[name='payment']").forEach(radio => {
    radio.addEventListener("change", () => {
      const cardForm = document.getElementById("card-form");
      if (cardForm) cardForm.style.display = radio.value === "card" ? "block" : "none";
    });
  });
}

async function placeOrder() {
  // Validate
  const required = ["email", "lastName", "firstName", "phone", "address", "city", "district"];
  let valid = true;
  required.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (!el.value.trim()) {
      el.classList.add("error"); valid = false;
      el.addEventListener("input", () => el.classList.remove("error"), { once: true });
    }
  });

  if (!valid) { Toast.show("Vui lòng điền đầy đủ thông tin", "error"); return; }
  if (Cart.get().length === 0) { Toast.show("Giỏ hàng trống", "error"); return; }

  const btn = document.getElementById("place-order-btn");
  btn.disabled = true;
  btn.textContent = "⏳ Đang xử lý...";

  try {
    let voucher = null;
    try { voucher = JSON.parse(localStorage.getItem("uq_voucher") || "null"); } catch { voucher = null; }
    const order = await Orders.place({
      email: document.getElementById("email").value.trim(),
      items: Cart.get(),
      subtotal: Cart.total(),
      shipping: shipFee,
      total: Cart.total() + shipFee,
      voucherCode: voucher?.code || "",
      shippingInfo: {
        name: `${document.getElementById("lastName").value} ${document.getElementById("firstName").value}`.trim(),
        phone: document.getElementById("phone").value.trim(),
        address: document.getElementById("address").value.trim(),
        district: document.getElementById("district").value.trim(),
        city: document.getElementById("city").value.trim(),
        note: document.getElementById("note").value.trim(),
      },
      payment: document.querySelector("input[name='payment']:checked").value,
      shippingMethod: document.querySelector("input[name='shipping']:checked").value,
    });
    Cart.clear();
    localStorage.removeItem("uq_voucher");
    window.location.href = `order-confirm.html?id=${order.id}`;
  } catch (err) {
    Toast.show(err.message, "error");
    btn.disabled = false;
    btn.textContent = "Đặt Hàng Ngay";
  }
}
