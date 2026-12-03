/* =========================================================
   main.js — وظائف مشتركة بين كل الصفحات
   (السلة، المفضلة، الإشعارات، الوضع الليلي، بطاقة المنتج)
   ========================================================= */

/* ---------- أدوات مساعدة ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const money = n => Number(n).toLocaleString("ar-SA-u-nu-latn", { maximumFractionDigits: 2 }) + " ر.س";
const getProduct = id => PRODUCTS.find(p => p.id === Number(id));
const imgPath = name => `images/products/${name}.svg`;

/* ---------- التخزين ---------- */
const store = {
  get(key, def) { try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; } },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
};

/* ---------- السلة ---------- */
const Cart = {
  items() { return store.get("bunn_cart", []); },
  save(items) { store.set("bunn_cart", items); updateCartUI(); },
  count() { return this.items().reduce((s, i) => s + i.qty, 0); },
  subtotal() { return this.items().reduce((s, i) => s + (getProduct(i.id)?.price || 0) * i.qty, 0); },
  add(id, qty = 1, option = "") {
    const items = this.items();
    const found = items.find(i => i.id === id && i.option === option);
    if (found) found.qty = Math.min(20, found.qty + qty); else items.push({ id, qty, option });
    this.save(items);
    const p = getProduct(id);
    toast(`أُضيف <b>${p.name}</b> إلى السلة`, "success", "bi-bag-check");
  },
  setQty(index, qty) { const items = this.items(); if (!items[index]) return; items[index].qty = Math.max(1, Math.min(20, qty)); this.save(items); },
  remove(index) { const items = this.items(); items.splice(index, 1); this.save(items); },
  clear() { this.save([]); store.set("bunn_coupon", ""); },
  // حساب الإجمالي: المجموع، الخصم (الكوبون)، الشحن
  totals(extraShipping = 0) {
    const sub = this.subtotal(), code = store.get("bunn_coupon", ""), rate = COUPONS[code] || 0;
    const disc = Math.round(sub * rate * 100) / 100;
    const ship = sub === 0 ? 0 : (sub - disc >= FREE_SHIPPING ? 0 : SHIPPING_COST) + extraShipping;
    return { sub, disc, ship, total: sub - disc + ship, code: rate ? code : "" };
  }
};

/* ---------- المفضلة ---------- */
const Fav = {
  list() { return store.get("bunn_fav", []); },
  has(id) { return this.list().includes(id); },
  toggle(id) {
    const list = this.list(); const i = list.indexOf(id);
    if (i >= 0) { list.splice(i, 1); toast("أُزيل من المفضلة", "secondary", "bi-heart"); }
    else { list.push(id); toast("أُضيف إلى المفضلة", "danger", "bi-heart-fill"); }
    store.set("bunn_fav", list);
    $$(`.fav-btn[data-id="${id}"]`).forEach(b => { b.classList.toggle("on", this.has(id)); b.innerHTML = `<i class="bi ${this.has(id) ? "bi-heart-fill" : "bi-heart"}"></i>`; });
  }
};

/* ---------- الإشعارات (Toast) ---------- */
function toast(message, type = "success", icon = "bi-check-circle") {
  const box = $("#toastBox"); if (!box) return;
  const el = document.createElement("div");
  el.className = `toast align-items-center text-bg-${type} border-0`;
  el.setAttribute("role", "status");
  el.innerHTML = `<div class="d-flex"><div class="toast-body"><i class="bi ${icon} ms-2"></i>${message}</div>
    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="إغلاق"></button></div>`;
  box.appendChild(el);
  const t = new bootstrap.Toast(el, { delay: 2600 }); t.show();
  el.addEventListener("hidden.bs.toast", () => el.remove());
}

/* ---------- بطاقة المنتج (تُستخدم في الرئيسية والمتجر وصفحة المنتج) ---------- */
function productCard(p) {
  const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
  const no = "No." + String(p.id).padStart(2, "0");
  const notes = (p.notes || []).slice(0, 3).map(n => `<span>${n}</span>`).join("");
  return `
  <div class="col">
    <article class="card product-card reveal">
      <div class="label-top"><span>${p.origin && p.cat === "beans" ? p.origin : CATEGORIES[p.cat].name}</span><span class="mono">${no}</span></div>
      <div class="img-wrap">
        <a href="product.html?id=${p.id}"><img src="${imgPath(p.img)}" class="card-img-top img-fluid" alt="${p.name}" loading="lazy" width="800" height="800"></a>
        <div class="badges">
          ${p.badge ? `<span class="badge bg-gold">${p.badge}</span>` : ""}
          ${off ? `<span class="badge text-bg-dark">-${off}%</span>` : ""}
        </div>
        <button class="fav-btn ${Fav.has(p.id) ? "on" : ""}" data-id="${p.id}" title="المفضلة" aria-label="إضافة للمفضلة"><i class="bi ${Fav.has(p.id) ? "bi-heart-fill" : "bi-heart"}"></i></button>
        <button class="btn btn-light btn-sm quick" data-quick="${p.id}"><i class="bi bi-eye"></i><span class="d-none d-md-inline me-1">نظرة سريعة</span></button>
      </div>
      <div class="card-body d-flex flex-column gap-2">
        <h3 class="card-title fw-bold mb-0"><a class="text-reset text-decoration-none" href="product.html?id=${p.id}">${p.name}</a></h3>
        <p class="small text-body-secondary mb-0">${p.weight}${p.cat === "beans" ? " · تحميص " + p.roast : ""}</p>
        ${notes ? `<div class="notes">${notes}</div>` : ""}
      </div>
      <div class="add-bar">
        <div class="price-box"><span class="price fs-5">${money(p.price)}</span>${p.old ? `<span class="old-price">${money(p.old)}</span>` : ""}</div>
        <button class="add" data-add="${p.id}" aria-label="أضف ${p.name} للسلة"><i class="bi bi-plus-lg"></i><span class="d-none d-sm-inline">أضف</span></button>
      </div>
    </article>
  </div>`;
}

/* ---------- نافذة النظرة السريعة (Modal) ---------- */
function openQuickView(id) {
  const p = getProduct(id); const modalEl = $("#quickModal"); if (!p || !modalEl) return;
  $("#quickBody").innerHTML = `
    <div class="row g-4 align-items-center">
      <div class="col-md-6"><img src="${imgPath(p.img)}" class="img-fluid rounded-4" alt="${p.name}"></div>
      <div class="col-md-6">
        <span class="badge bg-sand text-bunn mb-2">${CATEGORIES[p.cat].name}</span>
        <h3 class="h4">${p.name}</h3>
        <p class="text-body-secondary">${p.desc}</p>
        <div class="d-flex flex-wrap gap-1 mb-3">${p.notes.map(n => `<span class="badge rounded-pill text-bg-light border">${n}</span>`).join("")}</div>
        <div class="mb-3"><span class="price fs-3">${money(p.price)}</span> ${p.old ? `<span class="old-price">${money(p.old)}</span>` : ""}</div>
        <div class="d-flex gap-2">
          <button class="btn btn-primary rounded-pill px-4" data-add="${p.id}" data-bs-dismiss="modal"><i class="bi bi-bag-plus ms-1"></i>أضف للسلة</button>
          <a href="product.html?id=${p.id}" class="btn btn-outline-primary rounded-pill">التفاصيل</a>
        </div>
      </div>
    </div>`;
  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

/* ---------- واجهة السلة (العداد + السلة الجانبية) ---------- */
function updateCartUI() {
  $$(".cart-count").forEach(b => { const c = Cart.count(); b.textContent = c; b.classList.toggle("d-none", c === 0); });
  const list = $("#miniCart"); if (!list) return;
  const items = Cart.items();
  if (!items.length) {
    list.innerHTML = `<div class="text-center py-5 empty-state"><i class="bi bi-bag"></i><p class="mt-3 text-body-secondary">سلتك فاضية</p><a href="products.html" class="btn btn-primary rounded-pill">تسوّق الآن</a></div>`;
    $("#miniTotal").textContent = money(0); $("#miniFooter").classList.add("d-none"); return;
  }
  $("#miniFooter").classList.remove("d-none");
  list.innerHTML = items.map((it, i) => { const p = getProduct(it.id); return `
    <div class="d-flex align-items-center gap-3 py-3 border-bottom">
      <img src="${imgPath(p.img)}" class="cart-img rounded-3 bg-cream" alt="${p.name}">
      <div class="flex-grow-1"><div class="fw-semibold small">${p.name}</div>${it.option ? `<small class="text-body-secondary">${it.option}</small><br>` : ""}<small class="text-body-secondary">${it.qty} × ${money(p.price)}</small></div>
      <button class="btn btn-sm btn-outline-danger rounded-circle" data-remove="${i}" aria-label="حذف"><i class="bi bi-trash"></i></button>
    </div>`; }).join("");
  $("#miniTotal").textContent = money(Cart.subtotal());
}

/* ---------- الوضع الليلي ---------- */
function applyTheme(t) {
  document.documentElement.setAttribute("data-bs-theme", t);
  $$(".theme-toggle i").forEach(i => i.className = t === "dark" ? "bi bi-sun" : "bi bi-moon-stars");
}

/* ---------- عدّ الأرقام (من نحن) ---------- */
function countUp(el) {
  const target = Number(el.dataset.count), dur = 1600, start = performance.now();
  const step = now => { const p = Math.min(1, (now - start) / dur); el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString("en-US") + (el.dataset.suffix || ""); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ---------- تشغيل عام عند فتح أي صفحة ---------- */
applyTheme(store.get("bunn_theme", "light"));

document.addEventListener("DOMContentLoaded", () => {
  updateCartUI();

  // زر الوضع الليلي
  $$(".theme-toggle").forEach(b => b.addEventListener("click", () => {
    const t = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
    store.set("bunn_theme", t); applyTheme(t);
  }));

  // تمييز الرابط النشط في القائمة
  const page = location.pathname.split("/").pop() || "index.html";
  $$(".navbar .nav-link").forEach(a => { if (a.getAttribute("href") === page) { a.classList.add("active"); a.setAttribute("aria-current", "page"); } });

  // ظل القائمة وزر الصعود عند التمرير
  const nav = $(".navbar"), toTop = $("#toTop");
  const onScroll = () => { nav?.classList.toggle("scrolled", scrollY > 10); toTop?.classList.toggle("show", scrollY > 500); };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  toTop?.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

  // أزرار عامة بالتفويض: إضافة للسلة، نظرة سريعة، مفضلة، حذف من السلة الجانبية
  document.addEventListener("click", e => {
    const add = e.target.closest("[data-add]"); if (add) { Cart.add(Number(add.dataset.add)); return; }
    const quick = e.target.closest("[data-quick]"); if (quick) { openQuickView(quick.dataset.quick); return; }
    const fav = e.target.closest(".fav-btn"); if (fav) { e.preventDefault(); Fav.toggle(Number(fav.dataset.id)); return; }
    const rm = e.target.closest("#miniCart [data-remove]"); if (rm) { Cart.remove(Number(rm.dataset.remove)); toast("تم حذف المنتج", "secondary", "bi-trash"); }
  });

  // ظهور العناصر عند التمرير
  window.revealObserver = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("visible"); if (en.target.dataset.count) countUp(en.target); revealObserver.unobserve(en.target); }
  }), { threshold: .15 });
  observeReveal();

  // تفعيل التلميحات (Tooltips)
  $$('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));

  // النشرة البريدية في التذييل
  $$(".newsletter-form").forEach(f => f.addEventListener("submit", e => {
    e.preventDefault(); const input = $("input", f);
    if (!input.checkValidity()) { input.classList.add("is-invalid"); return; }
    input.classList.remove("is-invalid"); input.value = ""; toast("تم اشتراكك في النشرة البريدية ☕", "success", "bi-envelope-check");
  }));

  $$(".year").forEach(y => y.textContent = new Date().getFullYear());
});

function observeReveal() { $$(".reveal:not(.visible), [data-count]").forEach(el => window.revealObserver?.observe(el)); }

/* نافذة تنبيه أول زيارة: الموقع مشروع دراسي وليس متجراً حقيقياً */
document.addEventListener("DOMContentLoaded", () => {
  if (store.get("bunn_notice_seen", false) || !window.bootstrap) return;
  document.body.insertAdjacentHTML("beforeend", `
  <div class="modal fade" id="demoNotice" tabindex="-1" aria-labelledby="demoNoticeTitle" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered"><div class="modal-content rounded-4 text-center p-4">
      <div class="display-5 text-warning"><i class="bi bi-exclamation-triangle"></i></div>
      <h2 class="h4 fw-bold mt-2" id="demoNoticeTitle">هذا الموقع غير حقيقي</h2>
      <p class="text-body-secondary mb-3">«بُنّ» متجر تجريبي صُمم كمشروع دراسي لمقرر تقنيات الإنترنت المتقدمة.</p>
      <ul class="text-start small d-grid gap-1 mb-4">
        <li>لا يوجد بيع ولا دفع ولا شحن حقيقي.</li>
        <li>المنتجات والأسعار والكوبونات أمثلة للعرض.</li>
        <li>لا تكتب أي بيانات بنكية أو شخصية حقيقية.</li>
      </ul>
      <button class="btn btn-primary rounded-pill px-4" data-bs-dismiss="modal">فهمت، أكمل التصفح</button>
    </div></div>
  </div>`);
  const el = $("#demoNotice");
  el.addEventListener("hidden.bs.modal", () => store.set("bunn_notice_seen", true));
  bootstrap.Modal.getOrCreateInstance(el).show();
});
