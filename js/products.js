/* صفحة المتجر: البحث والتصفية والترتيب */
document.addEventListener("DOMContentLoaded", () => {
  const grid = $("#productGrid"), state = { q: "", cat: "all", max: 300, roasts: [], sale: false, sort: "default" };

  // قراءة القسم من الرابط (مثل products.html?cat=tools)
  const urlCat = new URLSearchParams(location.search).get("cat");
  if (urlCat && CATEGORIES[urlCat]) { state.cat = urlCat; $(`#c-${urlCat}`).checked = true; }

  function render() {
    const q = state.q.trim().toLowerCase();
    let list = PRODUCTS.filter(p =>
      (state.cat === "all" || p.cat === state.cat) &&
      p.price <= state.max &&
      (!state.roasts.length || state.roasts.includes(p.roast)) &&
      (!state.sale || p.old) &&
      (!q || [p.name, p.origin, p.desc, ...p.notes].join(" ").toLowerCase().includes(q))
    );
    const sorters = { default: (a, b) => a.id - b.id, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, name: (a, b) => a.name.localeCompare(b.name, "ar") };
    list.sort(sorters[state.sort]);
    grid.innerHTML = list.map(productCard).join("");
    $("#noResults").classList.toggle("d-none", list.length > 0);
    $("#resultCount").textContent = `عرض ${list.length} من ${PRODUCTS.length} منتج`;
    observeReveal();
  }

  $("#search").addEventListener("input", e => { state.q = e.target.value; render(); });
  $("#sort").addEventListener("change", e => { state.sort = e.target.value; render(); });
  $$('#catFilter input').forEach(r => r.addEventListener("change", e => { state.cat = e.target.value; render(); }));
  $("#priceRange").addEventListener("input", e => { state.max = Number(e.target.value); $("#priceVal").textContent = money(state.max); render(); });
  $$('#roastFilter input').forEach(c => c.addEventListener("change", () => { state.roasts = $$('#roastFilter input:checked').map(x => x.value); render(); }));
  $("#saleOnly").addEventListener("change", e => { state.sale = e.target.checked; render(); });
  $("#resetFilters").addEventListener("click", () => {
    Object.assign(state, { q: "", cat: "all", max: 300, roasts: [], sale: false });
    $("#search").value = ""; $("#c-all").checked = true; $("#priceRange").value = 300; $("#priceVal").textContent = money(300);
    $$('#roastFilter input').forEach(c => c.checked = false); $("#saleOnly").checked = false; render();
  });

  render();
});
