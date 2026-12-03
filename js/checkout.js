/* صفحة إتمام الطلب: الملخص + التحقق من النموذج */
document.addEventListener("DOMContentLoaded", () => {
  const form = $("#checkoutForm");
  const extra = () => Number($('input[name="ship"]:checked').value);

  function summary() {
    const items = Cart.items();
    if (!items.length) {
      $("#orderItems").innerHTML = `<div class="alert alert-info small mb-0">سلتك فاضية. <a href="products.html">تسوّق الآن</a></div>`;
    } else {
      $("#orderItems").innerHTML = items.map(it => { const p = getProduct(it.id); return `
        <div class="d-flex align-items-center gap-2 mb-2"><div class="position-relative"><img src="${imgPath(p.img)}" class="rounded-3 bg-cream" width="52" height="52" alt=""><span class="position-absolute top-0 start-0 translate-middle badge rounded-pill bg-secondary">${it.qty}</span></div>
        <div class="flex-grow-1 small">${p.name}${it.option ? `<br><span class="text-body-secondary">${it.option}</span>` : ""}</div><b class="small text-nowrap">${money(p.price * it.qty)}</b></div>`; }).join("");
    }
    const t = Cart.totals(extra());
    $("#oSub").textContent = money(t.sub); $("#oDisc").textContent = t.disc ? "- " + money(t.disc) : money(0);
    $("#oShip").textContent = t.ship ? money(t.ship) : "مجاني"; $("#oTotal").textContent = money(t.total);
    return t;
  }

  $$('input[name="ship"]').forEach(r => r.addEventListener("change", summary));

  // الدفع ممنوع نهائياً: المتجر مشروع دراسي، فلا يُرسل النموذج ولا يُنشأ أي طلب
  form.addEventListener("submit", e => {
    e.preventDefault();
    toast("ممنوع: هذا مشروع دراسي ولا يمكن الدفع بأي طريقة", "danger", "bi-exclamation-triangle");
  });

  summary();
});
