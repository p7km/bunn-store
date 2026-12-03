/* صفحة بيانات المتدرب: نسخ البيانات */
document.addEventListener("DOMContentLoaded", () => {
  $("#copyInfo").addEventListener("click", async () => {
    const text = "الاسم: مخفي\nالرقم الأكاديمي: مخفي\nالشعبة: مخفي\nالمقرر: تقنيات الإنترنت المتقدمة";
    try { await navigator.clipboard.writeText(text); toast("تم نسخ البيانات", "success", "bi-clipboard-check"); }
    catch { toast("تعذّر النسخ", "danger", "bi-x-circle"); }
  });
});
