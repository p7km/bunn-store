/* صفحة التواصل: التحقق من النموذج + عداد الأحرف + حالة المتجر الآن */
document.addEventListener("DOMContentLoaded", () => {
  const form = $("#contactForm"), msg = $("#cMsg");
  msg.addEventListener("input", () => $("#msgCount").textContent = msg.value.length);

  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.classList.add("was-validated"); return; }
    $("#sendSpin").classList.remove("d-none");
    setTimeout(() => {
      $("#sendSpin").classList.add("d-none"); form.reset(); form.classList.remove("was-validated");
      $("#msgCount").textContent = 0; $("#contactOk").classList.remove("d-none");
      toast("تم إرسال رسالتك", "success", "bi-send-check");
    }, 1000);
  });

  // هل المتجر مفتوح الآن؟ (الجمعة 4م-12ص، باقي الأيام 9ص-11م، السبت حتى 12ص)
  const now = new Date(), d = now.getDay(), h = now.getHours();
  const open = d === 5 ? h >= 16 : d === 6 ? h >= 9 : h >= 9 && h < 23;
  const badge = $("#openNow");
  badge.textContent = open ? "مفتوح الآن" : "مغلق الآن";
  badge.className = "badge rounded-pill mt-2 " + (open ? "text-bg-success" : "text-bg-secondary");
});
