// أدوات معالجة النص العربي والتنسيق وحساب التقدير الأزهري

export function normAr(s) {
  return String(s || "")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function escHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function shuffle(arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function formatTimer(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function getAzharGrade(pct) {
  if (pct >= 85) {
    return {
      label: "امتياز",
      tone: "success",
      message: "أداء ممتاز يليق بطالب الشريعة الإسلامية، واصل المراجعة بنفس الثبات.",
    };
  }
  if (pct >= 75) {
    return {
      label: "جيد جداً",
      tone: "success",
      message: "مستوى متقدم جداً، راجع المواضع التي أخطأت فيها لتبلغ درجة الامتياز.",
    };
  }
  if (pct >= 65) {
    return {
      label: "جيد",
      tone: "info",
      message: "أساس طيب؛ خصّص وقتاً لبنك الأخطاء وتثبيت الخلافات الفقهية والضوابط.",
    };
  }
  if (pct >= 50) {
    return {
      label: "مقبول",
      tone: "gold",
      message: "اجتزت الحد الأدنى، ويُنصح بمراجعة الدروس الأساسية وحل الأسئلة مرة أخرى.",
    };
  }
  return {
    label: "يحتاج مراجعة",
    tone: "danger",
    message: "لا تقلق؛ ابدأ بقراءة الملخصات المركّزة وبطاقات المراجعة ثم أعد الاختبار.",
  };
}

export function formatArabicDate(iso) {
  try {
    const d = iso ? new Date(iso) : new Date();
    return new Intl.DateTimeFormat("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return iso || "";
  }
}

export function countWords(text) {
  const cleaned = String(text || "").trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}
