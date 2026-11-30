// ============================================================
// HOME.JS — trang chủ: render sản phẩm, collections, carousel
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
  // Inject nav + footer
  document.getElementById("nav-root").innerHTML = renderNav();
  document.getElementById("footer-root").innerHTML = renderFooter();
  Cart.updateBadge();
  initMegaMenu();

  renderFeatured();
  renderCollections();
  renderNewArrivals();
  renderSaleProducts();
  initHeroSwiper();
  initNewsletter();
});

function renderFeatured() {
  const grid = document.getElementById("featured-grid");
  const items = PRODUCTS.filter(p => p.featured).slice(0, 8);
  grid.innerHTML = items.map(p => productCardHTML(p)).join("");
  attachCardEvents(grid);
}

function renderNewArrivals() {
  const grid = document.getElementById("new-grid");
  const items = PRODUCTS.filter(p => p.badge === "NEW");
  grid.innerHTML = items.map(p => productCardHTML(p)).join("");
  attachCardEvents(grid);
}

function renderSaleProducts() {
  const grid = document.getElementById("sale-grid");
  const items = PRODUCTS.filter(p => p.badge === "SALE").slice(0, 8);
  grid.innerHTML = items.map(p => productCardHTML(p)).join("");
  attachCardEvents(grid);
}

function renderCollections() {
  const grid = document.getElementById("collections-grid");
  grid.innerHTML = COLLECTIONS.map(c => `
    <div class="collection-card" onclick="location.href='${c.href}'" style="cursor:pointer">
      <img src="${c.image}" alt="${c.name}">
      <div class="collection-card__info">
        <h3>${c.name}</h3>
        <p>${c.desc}</p>
        <a href="${c.href}">Khám Phá →</a>
      </div>
    </div>
  `).join("");
}

function productCardHTML(p) {
  const inWish = Wishlist.has(p.id);
  const badgeClass = p.badge === "NEW" ? "new" : "";
  return `
  <div class="product-card" data-id="${p.id}">
    <div class="product-card__img-wrap">
      <img src="${p.image}" alt="${p.name}" loading="lazy">
      <img src="${p.image2}" alt="${p.name} back" class="product-card__img-back" loading="lazy">
      ${p.badge ? `<span class="product-card__badge ${badgeClass}">${p.badge}</span>` : ""}
      <button class="product-card__wishlist ${inWish ? "active" : ""}" data-wish="${p.id}" title="Yêu thích">
        ${inWish ? "❤️" : "🤍"}
      </button>
      <div class="product-card__actions">
        <a href="product-detail.html?id=${p.id}" class="btn btn-sm btn-outline" style="background:#fff">Chi Tiết</a>
        <button class="btn btn-sm btn-primary quick-add" data-id="${p.id}">+ Thêm</button>
      </div>
    </div>
    <div class="product-card__info">
      <a href="product-detail.html?id=${p.id}">
        <div class="product-card__name">${p.name}</div>
      </a>
      <div class="product-card__price">
        <span class="product-card__price-current">${fmt(p.price)}</span>
        ${p.originalPrice ? `<span class="product-card__price-original">${fmt(p.originalPrice)}</span>` : ""}
      </div>
      <div class="product-card__colors">
        ${p.colors.map((c,i) => `<span class="color-dot ${i===0?"active":""}" style="background:${c}" title="${c}"></span>`).join("")}
      </div>
      <div class="product-card__rating">
        <span class="stars">${"★".repeat(Math.floor(p.rating))}</span>
        <span>${p.rating} (${p.reviews.toLocaleString()})</span>
      </div>
    </div>
  </div>`;
}

function attachCardEvents(container) {
  // Wishlist toggle
  container.querySelectorAll("[data-wish]").forEach(btn => {
    btn.addEventListener("click", e => {
      e.preventDefault(); e.stopPropagation();
      const id = +btn.dataset.wish;
      const added = Wishlist.toggle(id);
      btn.innerHTML = added ? "❤️" : "🤍";
      btn.classList.toggle("active", added);
    });
  });

  // Quick add to cart — pick first size + first color
  container.querySelectorAll(".quick-add").forEach(btn => {
    btn.addEventListener("click", e => {
      e.preventDefault();
      const p = PRODUCTS.find(x => x.id === +btn.dataset.id);
      if (!p) return;
      Cart.add(p, p.colors[0], p.sizes[0]);
    });
  });
}

function initHeroSwiper() {
  new Swiper(".hero-swiper", {
    loop: true,
    autoplay: { delay: 5000, disableOnInteraction: false },
    effect: "fade",
    fadeEffect: { crossFade: true },
    pagination: { el: ".swiper-pagination", clickable: true },
    navigation: { prevEl: ".swiper-button-prev", nextEl: ".swiper-button-next" },
    speed: 800,
  });
}

function initNewsletter() {
  document.getElementById("newsletter-form").addEventListener("submit", async e => {
    e.preventDefault();
    const input = e.target.querySelector("input");
    const email = input.value.trim();
    try {
      const data = await apiFetch("/api/subscribers", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      Toast.show(data.message || `Đã đăng ký thành công: ${email}`, "success");
      e.target.reset();
    } catch (err) {
      Toast.show(err.message, "error");
    }
  });
}
