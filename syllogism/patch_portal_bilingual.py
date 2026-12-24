# Script to add complete bilingual Russian/English support to mantiq/index.html and syllogism/index.html

import re

for filepath in [
    "/Users/masiraliuuluzhumadyl/.gemini/antigravity/scratch/alfiyyah-study-planner/mantiq/index.html",
    "/Users/masiraliuuluzhumadyl/.gemini/antigravity/scratch/alfiyyah-study-planner/syllogism/index.html"
]:
    with open(filepath, "r", encoding="utf-8") as f:
        code = f.read()

    # 1. Add setPortalLanguage function and state
    js_portal_lang = r'''
    let portalLang = localStorage.getItem('portal_lang') || 'ru';

    function setPortalLanguage(lang) {
      portalLang = lang;
      localStorage.setItem('portal_lang', lang);

      const ruBtn = document.getElementById("siteLangRuBtn");
      const enBtn = document.getElementById("siteLangEnBtn");
      if (ruBtn) ruBtn.classList.toggle("active", lang === 'ru');
      if (enBtn) enBtn.classList.toggle("active", lang === 'en');

      document.body.classList.toggle("portal-lang-ru", lang === 'ru');
      document.body.classList.toggle("portal-lang-en", lang === 'en');

      evaluateSandboxSyllogism();
      renderQuiz();

      // Forward to embedded deck iframe if loaded
      const iframe = document.getElementById("embeddedDeckIframe");
      if (iframe && iframe.contentWindow && iframe.contentWindow.setLanguage) {
        iframe.contentWindow.setLanguage(lang);
      }
    }
'''

    if "function setPortalLanguage" not in code:
        code = code.replace("let sandboxCurrentFigure = 1;", js_portal_lang + "\n    let sandboxCurrentFigure = 1;")

    # 2. Update evaluateSandboxSyllogism to produce Russian and English text based on portalLang
    old_diag_eval = r'''      if (match) {
        const concText = getPremiseText(match.conclusion, "S", "P");
        diagBox.innerHTML = `
          <div class="status-badge-banner status-valid">
            <span>✓ ضرب صحيح ومنتج (Valid Mood)</span>
            <span class="latin-font">${match.mood} (${key}-${fig})</span>
          </div>'''

    new_diag_eval = r'''      if (match) {
        const concText = getPremiseText(match.conclusion, "S", "P");
        const statusLabel = (portalLang === 'ru') 
          ? `✓ Правильный и продуктивный силлогизм (${match.mood})` 
          : `✓ ضرب صحيح ومنتج (Valid Mood: ${match.mood})`;
        const titleMaj = (portalLang === 'ru') ? "Большая посылка (الكبرى)" : "المقدمة الكبرى";
        const titleMin = (portalLang === 'ru') ? "Меньшая посылка (الصغرى)" : "المقدمة الصغرى";
        const titleConc = (portalLang === 'ru') ? "Заключение ∴ (النتيجة)" : "النتيجة الحتمية ∴";
        const descText = (portalLang === 'ru')
          ? `Модус <strong>«${match.mood}»</strong> (${match.nameAr}). ${match.descAr}. Заключение: <strong>${concText}</strong>.`
          : `يُعرف هذا الضرب بـ <strong>«${match.nameAr}»</strong> (${match.mood}). ${match.descAr}.`;

        diagBox.innerHTML = `
          <div class="status-badge-banner status-valid">
            <span>${statusLabel}</span>
            <span class="latin-font">${match.mood} (${key}-${fig})</span>
          </div>

          <div class="syllogism-structure-display">
            <div class="syllogism-row">
              <span><strong>${titleMaj}:</strong> ${majText}</span>
              <span class="latin-font">(${maj})</span>
            </div>
            <div class="syllogism-row">
              <span><strong>${titleMin}:</strong> ${minText}</span>
              <span class="latin-font">(${min})</span>
            </div>
            <div class="syllogism-row syllogism-conclusion-row">
              <span><strong>${titleConc}:</strong> ${concText}</span>
              <span class="latin-font">(${match.conclusion})</span>
            </div>
          </div>

          <div style="background:var(--emerald-light); border-right:4px solid var(--emerald); padding:10px 14px; border-radius:4px; font-size:0.9rem; margin-bottom:14px;">
            ${descText}
          </div>

          <div class="sandbox-visual-viewer">
            ${generateSimpleSvgDiagram(fig, match.conclusion)}
          </div>
        `;'''

    if old_diag_eval in code:
        code = code.replace(old_diag_eval, new_diag_eval)

    # 3. Update diagnoseFallacy to output Russian when portalLang === 'ru'
    old_diag_fallacy = r'''    function diagnoseFallacy(fig, maj, min) {
      const isMajNeg = (maj === 'E' || maj === 'O');
      const isMinNeg = (min === 'E' || min === 'O');
      const isMajPart = (maj === 'I' || maj === 'O');
      const isMinPart = (min === 'I' || min === 'O');

      // General Rule 1: Two Negatives
      if (isMajNeg && isMinNeg) {
        return "<strong>مخالفة القاعدة العامة (لا إنتاج من سالبتين):</strong> السلب في كلتا المقدمتين يقطع الصلة تماماً بين الحدين الأصغر والأكبر والحد الأوسط، فلا يُعلم هل يلتقيان أم يفترقان.";
      }
      // General Rule 2: Two Particulars
      if (isMajPart && isMinPart) {
        return "<strong>مخالفة القاعدة العامة (لا إنتاج من جزئيتين):</strong> جزئية المقدمتين تعني أن الحكم مقصور على بعض غير محدد من الأفراد، فيتعذر الجزم بانطباق الأوسط على الطرفين.";
      }'''

    new_diag_fallacy = r'''    function diagnoseFallacy(fig, maj, min) {
      const isMajNeg = (maj === 'E' || maj === 'O');
      const isMinNeg = (min === 'E' || min === 'O');
      const isMajPart = (maj === 'I' || maj === 'O');
      const isMinPart = (min === 'I' || min === 'O');

      if (portalLang === 'ru') {
        if (isMajNeg && isMinNeg) {
          return "<strong>Ошибка: Две отрицательные посылки не дают вывода (لا إنتاج من سالبتين).</strong> Отрицание в обеих посылках разрывает связь между терминами S и P со средним термином M, делая невозможным вывод об их совместимости.";
        }
        if (isMajPart && isMinPart) {
          return "<strong>Ошибка: Две частные посылки не дают вывода (لا إنتاج من جزئيتين).</strong> Частные суждения относятся к неопределенным частям объемов, поэтому связь терминов через M не гарантирована.";
        }
        if (fig === 1) {
          if (isMinNeg) return "<strong>Нарушено правило 1-й фигуры (سلب الصغرى):</strong> Меньшая посылка обязана быть утвердительной; отрицание меньшей посылки ведет к ошибке незаконного расширения большего термина (illicit major).";
          if (isMajPart) return "<strong>Нарушено правило 1-й фигуры (جزئية الكبرى):</strong> Большая посылка обязана быть общей, иначе средний термин M не будет распределен ни разу (undistributed middle).";
        } else if (fig === 2) {
          if (!isMajNeg && !isMinNeg) return "<strong>Нарушено правило 2-й фигуры (عدم اختلاف الكيف):</strong> Посылки обязаны различаться по качеству (одна + и одна -). При двух утвердительных средний термин как предикат не распределен ни разу!";
          if (isMajPart) return "<strong>Нарушено правило 2-й фигуры (جزئية الكبرى):</strong> Большая посылка обязана быть общей, так как вывод всегда отрицательный и распределяет P.";
        } else if (fig === 3) {
          if (isMinNeg) return "<strong>Нарушено правило 3-й фигуры (سلب الصغرى):</strong> Меньшая посылка обязана быть утвердительной.";
          if (isMajPart && isMinPart) return "<strong>Нарушено правило 3-й фигуры:</strong> Хотя бы одна посылка обязана быть общей.";
        } else if (fig === 4) {
          return "<strong>Нарушены специальные правила 4-й фигуры:</strong> Недопустимость объединения двух слабых признаков.";
        }
        return "Силлогизм не удовлетворяет условиям истинности.";
      }

      // General Rule 1: Two Negatives
      if (isMajNeg && isMinNeg) {
        return "<strong>مخالفة القاعدة العامة (لا إنتاج من سالبتين):</strong> السلب في كلتا المقدمتين يقطع الصلة تماماً بين الحدين الأصغر والأكبر والحد الأوسط، فلا يُعلم هل يلتقيان أم يفترقان.";
      }
      // General Rule 2: Two Particulars
      if (isMajPart && isMinPart) {
        return "<strong>مخالفة القاعدة العامة (لا إنتاج من جزئيتين):</strong> جزئية المقدمتين تعني أن الحكم مقصور على بعض غير محدد من الأفراد، فيتعذر الجزم بانطباق الأوسط على الطرفين.";
      }'''

    if old_diag_fallacy in code:
        code = code.replace(old_diag_fallacy, new_diag_fallacy)

    # 4. On load initialize portal language
    old_init = r'''    document.addEventListener("DOMContentLoaded", () => {
      evaluateSandboxSyllogism();
      renderQuiz();
    });'''

    new_init = r'''    document.addEventListener("DOMContentLoaded", () => {
      setPortalLanguage(portalLang);
    });'''

    if old_init in code:
        code = code.replace(old_init, new_init)

    with open(filepath, "w", encoding="utf-8") as f:
        f.write(code)

    print(f"Updated portal language logic in: {filepath}")
