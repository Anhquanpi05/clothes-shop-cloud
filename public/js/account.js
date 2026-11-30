// ============================================================
// ACCOUNT.JS
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("nav-root").innerHTML = renderNav();
  document.getElementById("footer-root").innerHTML = renderFooter();
  Cart.updateBadge();
  initMegaMenu();

  const user = Auth.get();
  if (!user) { window.location.href = "login.html"; return; }

  // Avatar
  document.getElementById("avatar-block").innerHTML = `
    <div class="avatar-circle">${user.name.charAt(0).toUpperCase()}</div>
    <div class="avatar-name">${user.name}</div>
    <div class="avatar-email">${user.email}</div>
  `;

  // Tab navigation
  document.querySelectorAll(".account-nav-item[data-tab]").forEach(link => {
    link.addEventListener("click", e => {
      e.preventDefault();
      const tab = link.dataset.tab;
      document.querySelectorAll(".account-nav-item").forEach(l => l.classList.remove("active"));
      document.querySelectorAll(".account-tab").forEach(t => t.classList.remove("active"));
      link.classList.add("active");
      document.getElementById("tab-" + tab).classList.add("active");
    });
  });

  // Logout
  document.querySelector(".account-nav-item.logout").addEventListener("click", e => {
    e.preventDefault();
    if (confirm("Bạn muốn đăng xuất?")) Auth.logout();
  });

  renderOrders();
  renderWishlist();
  renderProfileForm(user);
});

async function renderOrders() {
  const container = document.getElementById("orders-list");
  let orders = [];
  try {
    orders = await Orders.getMy();
  } catch (err) {
    container.innerHTML = `<p style="color:var(--red)">Không tải được đơn hàng: ${err.message}</p>`;
    return;
  }

  if (orders.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:60px 0;color:var(--gray-400)">
        <div style="font-size:48px;margin-bottom:16px">📦</div>
        <p style="font-size:16px;font-weight:600;color:var(--black)">Chưa có đơn hàng nào</p>
        <p style="font-size:13px;margin-top:8px;margin-bottom:20px">Hãy khám phá sản phẩm và đặt hàng ngay!</p>
        <a href="products.html" class="btn btn-primary">Mua Sắm Ngay</a>
      </div>`;
    return;
  }

  const statusMap = { pending_payment: "Chờ Thanh Toán", confirmed: "Đã Xác Nhận", shipping: "Đang Giao", delivered: "Đã Giao", cancelled: "Đã Hủy" };
  container.innerHTML = orders.map(order => `
    <div class="order-card">
      <div class="order-card__header">
        <div>
          <div class="order-id">#${order.id}</div>
          <div class="order-date">${new Date(order.createdAt).toLocaleDateString("vi-VN", { year:"numeric", month:"long", day:"numeric", hour:"2-digit", minute:"2-digit" })}</div>
        </div>
        <span class="order-status ${order.status}" style="${order.status==='pending_payment'?'background:#fef3c7;color:#92400e':''}">${statusMap[order.status] || order.status}</span>
      </div>
      <div class="order-items">
        ${order.items.map(item => `<img class="order-item-thumb" src="${item.image}" alt="${item.name}" title="${item.name}">`).join("")}
      </div>
      <div class="order-card__footer">
        <div>
          <div class="order-total-label">${order.items.reduce((s,i) => s + i.qty, 0)} sản phẩm</div>
          <div class="order-total-price">${fmt(order.total)}</div>
        </div>
        <div style="display:flex;gap:8px">
          ${order.status === "pending_payment" ? `<a href="order-confirm.html?id=${order.id}" class="btn btn-primary btn-sm">Thanh Toán QR</a>` : ""}
          <a href="order-confirm.html?id=${order.id}" class="btn btn-outline btn-sm">Xem Chi Tiết</a>
          ${["confirmed", "pending_payment"].includes(order.status) ? `<button class="btn btn-sm" style="background:#fee2e2;color:#b91c1c" onclick="cancelMyOrder('${order.id}')">Hủy Đơn</button>` : ""}
        </div>
      </div>
    </div>
  `).join("");
}

function renderWishlist() {
  const ids = Wishlist.get();
  const grid = document.getElementById("wishlist-grid");
  if (ids.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px 0;color:var(--gray-400)">
      <div style="font-size:48px;margin-bottom:16px">🤍</div>
      <p style="font-size:16px;font-weight:600;color:var(--black)">Chưa có sản phẩm yêu thích</p>
      <p style="font-size:13px;margin-top:8px;margin-bottom:20px">Nhấn ♡ trên sản phẩm để lưu vào đây</p>
      <a href="products.html" class="btn btn-primary">Khám Phá Ngay</a>
    </div>`;
    return;
  }
  const products = PRODUCTS.filter(p => ids.includes(p.id));
  grid.innerHTML = products.map(p => productCardHTML(p)).join("");
  attachCardEvents(grid);
}

function renderProfileForm(user) {
  document.getElementById("profile-form-wrap").innerHTML = `
    <form class="profile-form" onsubmit="saveProfile(event)">
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Họ</label>
          <input type="text" class="form-input" id="pf-last" value="${user.name.split(' ')[0] || ''}" placeholder="Nguyễn">
        </div>
        <div class="form-group">
          <label class="form-label">Tên</label>
          <input type="text" class="form-input" id="pf-first" value="${user.name.split(' ').slice(1).join(' ') || ''}" placeholder="Văn A">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Email</label>
        <input type="email" class="form-input" value="${user.email}" disabled style="background:var(--gray-100)">
        <div style="font-size:11px;color:var(--gray-400);margin-top:4px">Email không thể thay đổi</div>
      </div>
      <div class="form-group">
        <label class="form-label">Số Điện Thoại</label>
        <input type="tel" class="form-input" id="pf-phone" value="${user.phone || ''}" placeholder="0901234567">
      </div>
      <div class="form-group">
        <label class="form-label">Giới Tính</label>
        <select class="form-select" id="pf-gender">
          <option value="">Không muốn chia sẻ</option>
          <option value="male" ${user.gender==='male'?'selected':''}>Nam</option>
          <option value="female" ${user.gender==='female'?'selected':''}>Nữ</option>
          <option value="other" ${user.gender==='other'?'selected':''}>Khác</option>
        </select>
      </div>
      <button type="submit" class="btn btn-primary" style="margin-top:8px">Lưu Thay Đổi</button>
    </form>

    <hr style="margin:28px 0;border:none;border-top:1px solid var(--gray-200)">
    <h3 style="font-size:16px;font-weight:700;margin-bottom:14px">Đổi Mật Khẩu</h3>
    <form class="profile-form" id="pw-change-form" onsubmit="changePassword(event)">
      <div class="form-group">
        <label class="form-label">Mật Khẩu Hiện Tại *</label>
        <input type="password" class="form-input" id="pw-old" required placeholder="••••••••">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Mật Khẩu Mới *</label>
          <input type="password" class="form-input" id="pw-new" required minlength="6" placeholder="Ít nhất 6 ký tự">
        </div>
        <div class="form-group">
          <label class="form-label">Xác Nhận Mật Khẩu Mới *</label>
          <input type="password" class="form-input" id="pw-confirm" required placeholder="Nhập lại mật khẩu mới">
        </div>
      </div>
      <button type="submit" class="btn btn-outline">Cập Nhật Mật Khẩu</button>
    </form>
  `;
}

async function cancelMyOrder(id) {
  if (!confirm(`Xác nhận hủy đơn hàng #${id}?`)) return;
  try {
    await apiFetch(`/api/orders/${encodeURIComponent(id)}/cancel`, { method: "PATCH" });
    Toast.show(`Đã hủy đơn #${id} và hoàn lại tồn kho`, "success");
    renderOrders();
  } catch (err) {
    Toast.show(err.message, "error");
  }
}

async function saveProfile(e) {
  e.preventDefault();
  const name = `${document.getElementById("pf-last").value} ${document.getElementById("pf-first").value}`.trim();
  const phone = document.getElementById("pf-phone").value;
  const gender = document.getElementById("pf-gender").value;
  try {
    await Auth.updateProfile({ name, phone, gender });
    Toast.show("Đã lưu thông tin thành công!", "success");
  } catch (err) {
    Toast.show(err.message, "error");
  }
}

async function changePassword(e) {
  e.preventDefault();
  const currentPassword = document.getElementById("pw-old").value;
  const newPassword = document.getElementById("pw-new").value;
  const confirm = document.getElementById("pw-confirm").value;
  if (newPassword !== confirm) {
    Toast.show("Mật khẩu xác nhận không khớp", "error");
    return;
  }
  try {
    const res = await apiFetch("/api/auth/password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    Toast.show(res.message, "success");
    document.getElementById("pw-change-form").reset();
  } catch (err) {
    Toast.show(err.message, "error");
  }
}
