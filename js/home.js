/* الصفحة الرئيسية: منتجات مختارة + العداد التنازلي للعرض */
document.addEventListener("DOMContentLoaded", () => {
  // المنتجات المختارة (featured) من ملف البيانات
  const best = PRODUCTS.filter(p => p.featured);
  $("#bestSellers").innerHTML = best.map(productCard).join("");
  observeReveal();

  // العداد التنازلي: العرض ينتهي نهاية يوم الجمعة القادم
  const end = new Date(); end.setDate(end.getDate() + ((5 - end.getDay() + 7) % 7 || 7)); end.setHours(23, 59, 59, 0);
  const units = { d: 864e5, h: 36e5, m: 6e4, s: 1e3 };
  const tick = () => {
    let left = Math.max(0, end - Date.now());
    for (const [u, ms] of Object.entries(units)) { const v = Math.floor(left / ms); left -= v * ms; $(`#countdown [data-unit="${u}"]`).textContent = String(v).padStart(2, "0"); }
  };
  tick(); setInterval(tick, 1000);
});
