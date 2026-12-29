// شاشة بطاقات المراجعة ثلاثية الأبعاد مع دعم لوحة المفاتيح باتجاه عربي RTL
import { FLASHCARDS } from "../data/flashcards.js";
import { SUBJECTS, SUBJECT_MAP } from "../data/syllabus.js";
import { getState, isBookmarked, markCardKnown, markCardReview, toggleBookmark } from "../state/store.js";
import { escHtml, shuffle } from "../utils/arabic.js";
import { ICONS } from "../utils/icons.js";

export function renderCards(container, app, params = {}) {
  let subject = params.subject && SUBJECT_MAP[params.subject] ? params.subject : "all";
  let deckMode = ["all", "hot", "review", "saved"].includes(params.deck) ? params.deck : "all";
  let deck = [];
  let idx = 0;
  let flipped = false;

  function buildDeck(keepShuffle = false) {
    const state = getState();
    let list = FLASHCARDS.filter((c) => {
      if (subject !== "all" && c.subject !== subject) return false;
      if (deckMode === "hot" && !c.hot) return false;
      if (deckMode === "review" && !state.reviewCards[c.id]) return false;
      if (deckMode === "saved" && !isBookmarked("card", c.id)) return false;
      return true;
    });
    if (keepShuffle) list = shuffle(list);
    deck = list;
    if (params.id) {
      const found = deck.findIndex((c) => c.id === params.id);
      idx = found >= 0 ? found : 0;
      params.id = null;
    } else {
      idx = 0;
    }
    flipped = false;
  }

  function nextCard() {
    if (!deck.length) return;
    idx = (idx + 1) % deck.length;
    flipped = false;
    draw();
  }

  function prevCard() {
    if (!deck.length) return;
    idx = (idx - 1 + deck.length) % deck.length;
    flipped = false;
    draw();
  }

  function flipCard() {
    if (!deck.length) return;
    flipped = !flipped;
    const el = container.querySelector("#fcCardEl");
    if (el) el.classList.toggle("is-flipped", flipped);
  }

  function handleKnown() {
    if (!deck.length) return;
    const card = deck[idx];
    markCardKnown(card.id);
    app.showToast("سُجّلت البطاقة ضمن البطاقات المتقنة.");
    if (deckMode === "review") {
      deck = deck.filter((c) => c.id !== card.id);
      if (idx >= deck.length) idx = Math.max(0, deck.length - 1);
      flipped = false;
      draw();
      return;
    }
    nextCard();
  }

  function handleReview() {
    if (!deck.length) return;
    const card = deck[idx];
    markCardReview(card.id);
    app.showToast("أُعيدت البطاقة إلى قائمة المراجعة.");
    // إعادة إدراجها لاحقاً داخل الجلسة لتكرارها
    if (deck.length > 2) {
      deck.splice(idx, 1);
      const insertAt = Math.min(deck.length, idx + 2);
      deck.splice(insertAt, 0, card);
      if (idx >= deck.length) idx = 0;
      flipped = false;
      draw();
    } else {
      nextCard();
    }
  }

  function draw() {
    const state = getState();
    const scope = FLASHCARDS.filter((c) => subject === "all" || c.subject === subject);
    const knownCount = scope.filter((c) => state.knownCards[c.id]).length;
    const reviewCount = scope.filter((c) => state.reviewCards[c.id]).length;
    const card = deck[idx];

    container.innerHTML = `
      <div class="view-stack">
        <header class="page-head">
          <div>
            <h1>بطاقات المراجعة السريعة</h1>
            <p class="page-subtitle">متقنة: ${knownCount}/${scope.length} · تحتاج مراجعة: ${reviewCount}</p>
          </div>
          <div class="page-actions">
            <button type="button" class="btn btn-sm btn-secondary" id="fcShuffleBtn">
              ${ICONS.shuffle}
              <span>خلط البطاقات</span>
            </button>
          </div>
        </header>

        <section class="filter-bar" aria-label="اختيار مجموعة البطاقات">
          <div class="subject-tabs">
            <button type="button" class="chip ${subject === "all" ? "active" : ""}" data-subj="all">جميع المواد (${FLASHCARDS.length})</button>
            ${SUBJECTS.map((s) => {
              const cnt = FLASHCARDS.filter((x) => x.subject === s.id).length;
              return `<button type="button" class="chip ${subject === s.id ? "active" : ""}" data-subj="${s.id}">${escHtml(s.name)} (${cnt})</button>`;
            }).join("")}
          </div>
          <div class="filter-controls">
            <button type="button" class="chip ${deckMode === "all" ? "active" : ""}" data-deck="all">كل البطاقات</button>
            <button type="button" class="chip chip-gold ${deckMode === "hot" ? "active" : ""}" data-deck="hot">الأهم للامتحان</button>
            <button type="button" class="chip ${deckMode === "review" ? "active" : ""}" data-deck="review">تحتاج مراجعة (${reviewCount})</button>
            <button type="button" class="chip ${deckMode === "saved" ? "active" : ""}" data-deck="saved">المحفوظات</button>
          </div>
        </section>

        ${
          card
            ? (() => {
                const subj = SUBJECT_MAP[card.subject];
                const saved = isBookmarked("card", card.id);
                const isKnown = Boolean(state.knownCards[card.id]);
                const isReview = Boolean(state.reviewCards[card.id]);
                return `
                  <section class="fc-wrap" aria-label="منصة البطاقات">
                    <div class="fc-topbar">
                      <span class="tag">${idx + 1} / ${deck.length}</span>
                      <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        ${isKnown ? `<span class="tag tag-success">متقنة</span>` : ""}
                        ${isReview ? `<span class="tag tag-hot">للمراجعة</span>` : ""}
                        <button type="button" class="btn btn-sm btn-ghost" id="fcSaveBtn">
                          ${saved ? ICONS.bookmarkFill : ICONS.bookmark}
                          <span>${saved ? "محفوظة" : "حفظ"}</span>
                        </button>
                      </div>
                    </div>

                    <div class="fc-stage">
                      <div class="fc-card ${flipped ? "is-flipped" : ""}" id="fcCardEl" role="button" tabindex="0" aria-label="انقر لقلب البطاقة">
                        <div class="fc-face fc-front">
                          <div class="fc-face-head">
                            <span class="tag tag-subj-${card.subject}">${escHtml(subj?.name || card.subject)}</span>
                            ${card.hot ? `<span class="tag tag-hot">مهم للامتحان</span>` : `<span></span>`}
                          </div>
                          <div class="fc-center">
                            <div class="fc-term">${escHtml(card.ar)}</div>
                            <p class="fc-question">${escHtml(card.q)}</p>
                          </div>
                          <div class="fc-hint">انقر على البطاقة أو اضغط «مسافة» لإظهار الإجابة</div>
                        </div>

                        <div class="fc-face fc-back">
                          <div class="fc-face-head">
                            <span class="tag tag-subj-${card.subject}">الإجابة المعتمدة</span>
                            <span class="tag">${escHtml(card.ar)}</span>
                          </div>
                          <div class="fc-center">
                            <p class="fc-answer">${escHtml(card.a)}</p>
                          </div>
                          <div class="fc-hint">قيّم إتقانك للبطاقة أدناه أو انقر للعودة إلى السؤال</div>
                        </div>
                      </div>
                    </div>

                    <div class="fc-controls">
                      <button type="button" class="btn btn-primary" id="fcKnownBtn">
                        ${ICONS.check}
                        <span>أتقنتها</span>
                      </button>
                      <button type="button" class="btn btn-secondary" id="fcReviewBtn">
                        <span>↻ أعد مراجعتها</span>
                      </button>
                    </div>

                    <div class="fc-nav-row">
                      <button type="button" class="btn btn-sm btn-secondary" id="fcPrevBtn">
                        ${ICONS.arrowRight}
                        <span>السابقة</span>
                      </button>
                      <button type="button" class="btn btn-sm btn-ghost" id="fcFlipBtn">قلب البطاقة</button>
                      <button type="button" class="btn btn-sm btn-secondary" id="fcNextBtn">
                        <span>التالية</span>
                        ${ICONS.arrowLeft}
                      </button>
                    </div>

                    <div class="fc-kbd-bar">
                      اختصارات لوحة المفاتيح: مسافة (قلب البطاقة) · السهم الأيسر (التالية) · السهم الأيمن (السابقة) · الرقم 1 (أتقنتها) · الرقم 2 (مراجعة)
                    </div>
                  </section>
                `;
              })()
            : `
              <div class="empty-state">
                <h3>لا توجد بطاقات في هذه المجموعة حالياً</h3>
                <p>${deckMode === "review" ? "أحسنت! لا توجد بطاقات معلّمة للمراجعة في هذا النطاق." : "اختر مجموعة أخرى أو اعرض جميع البطاقات."}</p>
                <button type="button" class="btn btn-sm btn-secondary" id="fcShowAllBtn">عرض جميع البطاقات</button>
              </div>
            `
        }
      </div>
    `;

    container.querySelectorAll("[data-subj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        subject = btn.dataset.subj;
        buildDeck(false);
        draw();
      });
    });

    container.querySelectorAll("[data-deck]").forEach((btn) => {
      btn.addEventListener("click", () => {
        deckMode = btn.dataset.deck;
        buildDeck(false);
        draw();
      });
    });

    container.querySelector("#fcShuffleBtn")?.addEventListener("click", () => {
      buildDeck(true);
      app.showToast("تم خلط ترتيب البطاقات.");
      draw();
    });

    container.querySelector("#fcShowAllBtn")?.addEventListener("click", () => {
      deckMode = "all";
      buildDeck(false);
      draw();
    });

    container.querySelector("#fcCardEl")?.addEventListener("click", flipCard);
    container.querySelector("#fcFlipBtn")?.addEventListener("click", flipCard);
    container.querySelector("#fcNextBtn")?.addEventListener("click", nextCard);
    container.querySelector("#fcPrevBtn")?.addEventListener("click", prevCard);
    container.querySelector("#fcKnownBtn")?.addEventListener("click", handleKnown);
    container.querySelector("#fcReviewBtn")?.addEventListener("click", handleReview);
    container.querySelector("#fcSaveBtn")?.addEventListener("click", () => {
      if (!card) return;
      const saved = toggleBookmark("card", card.id);
      app.showToast(saved ? "حُفظت البطاقة في المفضلة." : "أُزيلت البطاقة من المحفوظات.");
      draw();
    });
  }

  buildDeck(false);
  draw();

  // إرجاع دالة التعامل مع لوحة المفاتيح للراوتر
  return {
    onKeyDown(e) {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      if (e.code === "Space") {
        e.preventDefault();
        flipCard();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        nextCard();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        prevCard();
      } else if (e.key === "1") {
        handleKnown();
      } else if (e.key === "2") {
        handleReview();
      }
    },
    destroy() {},
  };
}
