/* صفحة تفاصيل المنتج */
document.addEventListener("DOMContentLoaded", () => {
  const p = getProduct(new URLSearchParams(location.search).get("id")) || PRODUCTS[0];
  document.title = `${p.name} | متجر بُنّ للقهوة المختصة`;

  // المعلومات الأساسية
  $("#crumbName").textContent = p.name;
  $("#pName").textContent = p.name;
  $("#pPrice").textContent = money(p.price);
  $("#pOld").textContent = p.old ? money(p.old) : "";
  $("#pDesc").textContent = p.desc;
  $("#pBadges").innerHTML = `<span class="badge bg-sand text-bunn">${CATEGORIES[p.cat].name}</span> ${p.badge ? `<span class="badge bg-gold">${p.badge}</span>` : ""}`;
  $("#pNotes").innerHTML = p.notes.map(n => `<span class="badge rounded-pill text-bg-light border px-3 py-2"><i class="bi bi-droplet ms-1 text-bunn"></i>${n}</span>`).join("");
  if (p.cat !== "beans") $("#grindBox").classList.add("d-none");

  // معرض الصور مع المصغرات
  const imgs = [p.img, p.cat === "beans" ? "g-beans" : "v60", "g-cup"].filter((v, i, a) => a.indexOf(v) === i);
  $("#thumbs").innerHTML = imgs.map((im, i) => `<img src="${imgPath(im)}" class="img-thumbnail rounded-3 ${i === 0 ? "active" : ""}" alt="صورة ${i + 1}" data-src="${imgPath(im)}">`).join("");
  $("#mainImg").src = imgPath(p.img); $("#mainImg").alt = p.name;
  $("#thumbs").addEventListener("click", e => {
    const t = e.target.closest("img"); if (!t) return;
    $$("#thumbs img").forEach(i => i.classList.remove("active")); t.classList.add("active");
    const main = $("#mainImg"); main.style.opacity = 0; setTimeout(() => { main.src = t.dataset.src; main.style.opacity = 1; }, 150);
  });
  $("#mainImg").style.transition = "opacity .15s";

  // الكمية
  const qty = $("#qty"), clamp = v => Math.max(1, Math.min(20, Number(v) || 1));
  $("#qtyPlus").onclick = () => qty.value = clamp(+qty.value + 1);
  $("#qtyMinus").onclick = () => qty.value = clamp(+qty.value - 1);
  qty.onchange = () => qty.value = clamp(qty.value);

  // الإضافة للسلة والمفضلة
  $("#addBtn").onclick = () => Cart.add(p.id, clamp(qty.value), p.cat === "beans" ? $("#grind").value : "");
  const favBtn = $("#favBtn");
  const drawFav = () => favBtn.innerHTML = `<i class="bi ${Fav.has(p.id) ? "bi-heart-fill" : "bi-heart"}"></i>`;
  favBtn.onclick = () => { Fav.toggle(p.id); drawFav(); }; drawFav();

  // التبويبات: الوصف والمواصفات
  $("#longDesc").innerHTML = `${p.desc}<br><br>${p.cat === "beans"
    ? "<b>طريقة التحضير المقترحة:</b> 15 جم قهوة لكل 250 مل ماء بحرارة 92°، طحنة متوسطة، ومدة استخلاص 2:30 إلى 3 دقائق."
    : "<b>نصيحة:</b> نظّف الأداة بعد كل استخدام بماء دافئ للحفاظ عليها أطول فترة."}`;
  const specs = { "القسم": CATEGORIES[p.cat].name, [p.cat === "beans" ? "المنشأ" : "الخامة"]: p.origin, "درجة التحميص": p.roast, [p.cat === "beans" ? "الوزن" : "الحجم"]: p.weight, "المميزات": p.notes.join("، ") };
  $("#specTable").innerHTML = Object.entries(specs).filter(([, v]) => v).map(([k, v]) => `<tr><th class="w-50">${k}</th><td>${v}</td></tr>`).join("");

  // آراء الزوار: تُحفظ في متصفحك فقط (بدون آراء جاهزة)
  const key = "bunn_reviews_" + p.id;
  const drawReviews = () => {
    const list = store.get(key, []);
    $("#reviews").innerHTML = list.length
      ? list.map(v => `<div class="d-flex gap-3 py-3 border-bottom"><div class="avatar bg-bunn flex-shrink-0">${v.n[0]}</div><div><b>${v.n}</b><p class="mb-0 small text-body-secondary">${v.t}</p></div></div>`).join("")
      : `<p class="text-body-secondary mb-0"><i class="bi bi-chat-square-text ms-1"></i>ما فيه آراء بعد. جرّب تكتب رأيك، ويظهر هنا (يُحفظ في متصفحك فقط).</p>`;
  };
  drawReviews();
  $("#reviewForm").addEventListener("submit", e => {
    e.preventDefault(); const f = e.target;
    if (!f.checkValidity()) { f.classList.add("was-validated"); return; }
    const list = store.get(key, []); list.unshift({ n: $("#revName").value.trim(), t: $("#revText").value.trim() });
    store.set(key, list); f.reset(); f.classList.remove("was-validated"); drawReviews(); toast("تمت إضافة رأيك", "success", "bi-chat-square-check");
  });

  // منتجات مشابهة من نفس القسم
  const related = PRODUCTS.filter(x => x.id !== p.id).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat) || a.id - b.id).slice(0, 4);
  $("#related").innerHTML = related.map(productCard).join("");
  observeReveal();
});
