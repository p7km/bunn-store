/* صفحة السلة */
document.addEventListener("DOMContentLoaded", () => {
  function render() {
    const items = Cart.items(), empty = !items.length;
    $("#cartWrap").classList.toggle("d-none", empty);
    $("#cartEmpty").classList.toggle("d-none", !empty);
    if (empty) return;

    $("#cartBody").innerHTML = items.map((it, i) => {
      const p = getProduct(it.id);
      return `<tr>
        <td class="ps-4"><div class="d-flex align-items-center gap-3">
          <img src="${imgPath(p.img)}" class="cart-img rounded-3 bg-cream" alt="${p.name}">
          <div><a href="product.html?id=${p.id}" class="fw-semibold text-reset text-decoration-none">${p.name}</a>${it.option ? `<br><small class="text-body-secondary">${it.option}</small>` : ""}</div>
        </div></td>
        <td class="text-nowrap">${money(p.price)}</td>
        <td><div class="input-group input-group-sm qty">
          <button class="btn btn-outline-primary" data-step="1" data-i="${i}" aria-label="زيادة"><i class="bi bi-plus"></i></button>
          <input type="number" class="form-control" value="${it.qty}" min="1" max="20" data-i="${i}" aria-label="الكمية">
          <button class="btn btn-outline-primary" data-step="-1" data-i="${i}" aria-label="إنقاص"><i class="bi bi-dash"></i></button>
        </div></td>
        <td class="fw-bold text-nowrap">${money(p.price * it.qty)}</td>
        <td><button class="btn btn-sm btn-outline-danger rounded-circle" data-del="${i}" aria-label="حذف"><i class="bi bi-x-lg"></i></button></td>
      </tr>`;
    }).join("");

    const t = Cart.totals();
    $("#sumSub").textContent = money(t.sub);
    $("#sumDisc").textContent = t.disc ? `- ${money(t.disc)} (${t.code})` : money(0);
    $("#sumShip").textContent = t.ship ? money(t.ship) : "مجاني";
    $("#sumTotal").textContent = money(t.total);
    const left = FREE_SHIPPING - (t.sub - t.disc);
    $("#shipHint").innerHTML = left > 0 ? `<i class="bi bi-truck ms-1"></i>باقي <b>${money(left)}</b> وتحصل على شحن مجاني` : `<i class="bi bi-check-circle text-success ms-1"></i>مبروك! حصلت على شحن مجاني`;
    $("#shipBar").style.width = Math.min(100, (t.sub - t.disc) / FREE_SHIPPING * 100) + "%";
    if (t.code) { $("#coupon").value = t.code; $("#couponMsg").innerHTML = `<span class="text-success">تم تطبيق الكوبون ${t.code}</span>`; }
  }

  // التحكم بالكميات والحذف
  $("#cartBody").addEventListener("click", e => {
    const step = e.target.closest("[data-step]"); if (step) { const i = +step.dataset.i; Cart.setQty(i, Cart.items()[i].qty + Number(step.dataset.step)); render(); }
    const del = e.target.closest("[data-del]"); if (del) { Cart.remove(+del.dataset.del); toast("تم حذف المنتج", "secondary", "bi-trash"); render(); }
  });
  $("#cartBody").addEventListener("change", e => { if (e.target.matches("input[data-i]")) { Cart.setQty(+e.target.dataset.i, Number(e.target.value)); render(); } });

  // الكوبون
  $("#couponForm").addEventListener("submit", e => {
    e.preventDefault(); const code = $("#coupon").value.trim().toUpperCase(), input = $("#coupon");
    if (COUPONS[code]) { store.set("bunn_coupon", code); input.classList.remove("is-invalid"); toast(`تم تطبيق خصم ${COUPONS[code] * 100}%`, "success", "bi-ticket-perforated"); }
    else { store.set("bunn_coupon", ""); input.classList.add("is-invalid"); $("#couponMsg").innerHTML = '<span class="text-danger">الكوبون غير صحيح</span>'; }
    render();
  });

  $("#confirmClear").addEventListener("click", () => { Cart.clear(); render(); toast("تم إفراغ السلة", "secondary", "bi-trash"); });
  render();
});
