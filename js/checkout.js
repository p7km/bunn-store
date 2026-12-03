/* صفحة إتمام الطلب: الملخص + التحقق من النموذج */
document.addEventListener("DOMContentLoaded", () => {
  const form = $("#checkoutForm"), cardBox = bootstrap.Collapse.getOrCreateInstance($("#cardFields"), { toggle: false });
  const extra = () => Number($('input[name="ship"]:checked').value);
  const payMethod = () => $('input[name="pay"]:checked').value;

  function summary() {
    const items = Cart.items();
    if (!items.length) {
      $("#orderItems").innerHTML = `<div class="alert alert-info small mb-0">سلتك فاضية. <a href="products.html">تسوّق الآن</a></div>`;
      $("#placeOrder").disabled = true;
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
  $$('input[name="pay"]').forEach(r => r.addEventListener("change", () => payMethod() === "mada" ? cardBox.show() : cardBox.hide()));

  // تنسيق رقم البطاقة وتاريخ الانتهاء أثناء الكتابة
  $("#cNum").addEventListener("input", e => e.target.value = e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim());
  $("#cExp").addEventListener("input", e => { let v = e.target.value.replace(/\D/g, "").slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2); e.target.value = v; });
  $("#cCvv").addEventListener("input", e => e.target.value = e.target.value.replace(/\D/g, "").slice(0, 3));

  // حقول البطاقة معطّلة لأن المتجر تجريبي، فلا نطلب تعبئتها
  function checkCard() {
    const need = false;
    const rules = [["#cNum", v => v.replace(/\s/g, "").length === 16], ["#cExp", v => /^(0[1-9]|1[0-2])\/\d{2}$/.test(v)], ["#cCvv", v => /^\d{3}$/.test(v)]];
    let ok = true;
    rules.forEach(([sel, test]) => { const el = $(sel); const valid = !need || test(el.value); el.setCustomValidity(valid ? "" : "invalid"); ok = ok && valid; });
    return ok;
  }

  form.addEventListener("submit", e => {
    e.preventDefault(); checkCard();
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      form.querySelector(":invalid")?.focus();
      toast("تأكد من تعبئة الحقول المطلوبة", "danger", "bi-exclamation-circle");
      return;
    }
    const btn = $("#placeOrder"); btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm ms-2"></span>جاري إنشاء طلب تجريبي…';
    setTimeout(() => {
      const order = { demo: true, no: "DEMO-" + Date.now().toString().slice(-6), total: summary().total, date: new Date().toISOString() };
      store.set("bunn_last_order", order); Cart.clear();
      $("#orderNo").textContent = order.no; $("#sName").textContent = $("#fName").value.trim().split(" ")[0];
      $("#sDays").textContent = extra() ? "24 ساعة" : "2-4 أيام عمل";
      bootstrap.Modal.getOrCreateInstance($("#successModal")).show();
      btn.innerHTML = '<i class="bi bi-check-lg ms-1"></i>تم (طلب تجريبي)';
    }, 1200);
  });
  ["#cNum", "#cExp", "#cCvv"].forEach(s => $(s).addEventListener("input", () => form.classList.contains("was-validated") && checkCard()));

  summary();
});
