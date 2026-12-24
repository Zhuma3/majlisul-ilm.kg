# Part 3 of 32 bilingual slides generator (Slides 11 to 18)

def get_slide_11():
    return """
      {
        id: 11,
        part: "Part II — The Four Figures",
        partRu: "Часть II — Четыре фигуры",
        titleEn: "The Four Valid Moods of Figure 2",
        titleRu: "Четыре правильных модуса 2-й фигуры (Cesare, Camestres, Festino, Baroco)",
        titleAr: "ضروب الشكل الثاني الأربعة المنتجة",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part II — The Four Figures</span><span class="lang-ru">Часть II — Четыре фигуры</span></div>
              <div class="slide-title-en"><span class="lang-en">Valid Moods: Figure 2</span><span class="lang-ru">Правильные модусы 2-й фигуры</span></div>
            </div>
            <div class="slide-title-ar">سيزاري، كاميستريس، فيستينو، باروكو</div>
          </div>
          <div class="grid-2">
            <div class="card highlight-navy">
              <h4 style="color:var(--navy);"><span class="badge" style="background:var(--navy); color:#FFF;">EAE</span> Cesare (سيزاري)</h4>
              <div class="lang-en" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Major:</strong> No P is M (E) • <strong>Minor:</strong> All S is M (A)<br>
                <strong>∴ Conclusion:</strong> No S is P (E)<br>
                <em>No stone is animate; All horses are animate ∴ No horse is a stone.</em>
              </div>
              <div class="lang-ru" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Большая:</strong> Ни одно P не есть M (E) • <strong>Меньшая:</strong> Все S суть M (A)<br>
                <strong>∴ Заключение:</strong> Ни одно S не есть P (E)<br>
                <em>Ни один камень не одушевлен; Все лошади одушевлены ∴ Ни одна лошадь не камень.</em>
              </div>
              <div class="arabic-text" style="font-size:0.92rem; color:var(--gold-dark); margin-top:4px;">
                لا شيء من الجماد بحساس، وكل فرس حساس ∴ لا شيء من الفرس بجماد.
              </div>
            </div>

            <div class="card highlight-turquoise">
              <h4 style="color:var(--turquoise);"><span class="badge" style="background:var(--turquoise); color:#FFF;">AEE</span> Camestres (كاميستريس)</h4>
              <div class="lang-en" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Major:</strong> All P is M (A) • <strong>Minor:</strong> No S is M (E)<br>
                <strong>∴ Conclusion:</strong> No S is P (E)<br>
                <em>All stars illuminate; No planet illuminates ∴ No planet is a star.</em>
              </div>
              <div class="lang-ru" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Большая:</strong> Все P суть M (A) • <strong>Меньшая:</strong> Ни одно S не есть M (E)<br>
                <strong>∴ Заключение:</strong> Ни одно S не есть P (E)<br>
                <em>Все звезды светят; Ни одна планета не светит ∴ Ни одна планета не звезда.</em>
              </div>
              <div class="arabic-text" style="font-size:0.92rem; color:var(--gold-dark); margin-top:4px;">
                كل مؤمن صادق، ولا شيء من المنافق بصادق ∴ لا شيء من المنافق بمؤمن.
              </div>
            </div>

            <div class="card highlight-gold">
              <h4 style="color:var(--gold-dark);"><span class="badge" style="background:var(--gold); color:#FFF;">EIO</span> Festino (فيستينو)</h4>
              <div class="lang-en" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Major:</strong> No P is M (E) • <strong>Minor:</strong> Some S is M (I)<br>
                <strong>∴ Conclusion:</strong> Some S is not P (O)<br>
                <em>No vice is noble; Some act is noble ∴ Some act is not vice.</em>
              </div>
              <div class="lang-ru" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Большая:</strong> Ни одно P не есть M (E) • <strong>Меньшая:</strong> Некоторые S суть M (I)<br>
                <strong>∴ Заключение:</strong> Некоторые S не суть P (O)<br>
                <em>Ни один порок не благороден; Некоторые поступки благородны ∴ Некоторые поступки не порок.</em>
              </div>
              <div class="arabic-text" style="font-size:0.92rem; color:var(--gold-dark); margin-top:4px;">
                لا شيء من الخيانة بشرف، وبعض الفعل شرف ∴ فبعض الفعل ليس بخيانة.
              </div>
            </div>

            <div class="card" style="border-top:4px solid #C0392B;">
              <h4 style="color:#C0392B;"><span class="badge" style="background:#C0392B; color:#FFF;">AOO</span> Baroco (باروكو)</h4>
              <div class="lang-en" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Major:</strong> All P is M (A) • <strong>Minor:</strong> Some S is not M (O)<br>
                <strong>∴ Conclusion:</strong> Some S is not P (O)<br>
                <em>All just laws protect citizens; Some decrees do not protect citizens ∴ Some decrees are not just laws.</em>
              </div>
              <div class="lang-ru" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Большая:</strong> Все P суть M (A) • <strong>Меньшая:</strong> Некоторые S не суть M (O)<br>
                <strong>∴ Заключение:</strong> Некоторые S не суть P (O)<br>
                <em>Все справедливые законы защищают граждан; Некоторые указы не защищают граждан ∴ Некоторые указы не суть справедливые законы.</em>
              </div>
              <div class="arabic-text" style="font-size:0.92rem; color:var(--gold-dark); margin-top:4px;">
                كل عدل واجب، وبعض الحكم ليس بواجب ∴ فبعض الحكم ليس بعدل.
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_12():
    return """
      {
        id: 12,
        part: "Part II — The Four Figures",
        partRu: "Часть II — Четыре фигуры",
        titleEn: "Figure 2: Fallacy Breakdown",
        titleRu: "Вторая фигура: Разбор ошибок и ложное утверждение",
        titleAr: "الشكل الثاني: سوء التأليف ومغالطة الإيجاب المزدوج",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part II — The Four Figures</span><span class="lang-ru">Часть II — Четыре фигуры</span></div>
              <div class="slide-title-en"><span class="lang-en">Figure 2: Fallacy Breakdown</span><span class="lang-ru">Вторая фигура: Разбор ошибок</span></div>
            </div>
            <div class="slide-title-ar">مغالطة الإيجاب المزدوج في الشكل الثاني</div>
          </div>
          <div class="grid-2">
            <div class="card" style="border-left:4px solid #C0392B;">
              <h4 style="color:#C0392B;"><span class="lang-en">Attempted Mood: AAA in Figure 2 (Invalid!)</span><span class="lang-ru">Ошибочный модус: AAA во второй фигуре (Недействителен!)</span></h4>
              <div class="lang-en" style="font-size:0.85rem; line-height:1.55; margin-top:6px;">
                <p>• Major: All horses (P) are animals (M). [A]<br>
                • Minor: All humans (S) are animals (M). [A]<br>
                • False Conclusion: ∴ All humans (S) are horses (P)! [A] (Absurd!)</p>
                <div class="step-box" style="border-left-color:#C0392B; background:#FFF5F5; margin-top:8px;">
                  <strong>Exact Logical Defect:</strong> The Middle Term "animals" (M) is the predicate of two affirmative propositions. The predicate of an affirmative proposition is <strong>undistributed</strong>. Thus, M is never distributed $\implies$ <em>Undistributed Middle!</em>
                </div>
              </div>
              <div class="lang-ru" style="font-size:0.85rem; line-height:1.55; margin-top:6px;">
                <p>• Большая: Все лошади (P) — животные (M). [A]<br>
                • Меньшая: Все люди (S) — животные (M). [A]<br>
                • Ложное заключение: ∴ Все люди (S) — лошади (P)! [A] (Абсурд!)</p>
                <div class="step-box" style="border-left-color:#C0392B; background:#FFF5F5; margin-top:8px;">
                  <strong>Точная причина ошибки:</strong> Средний термин «животные» (M) является предикатом двух утвердительных суждений. Предикат утвердительного суждения <strong>нераспределен</strong>. Следовательно, M не распределен ни разу $\implies$ <em>Нераспределенный средний термин!</em>
                </div>
              </div>
            </div>

            <div class="card highlight-navy">
              <h4>Theoretical Insight | التحقيق المنطقي</h4>
              <div class="lang-en" style="font-size:0.86rem; line-height:1.6; margin-top:6px;">
                <p>To conclude that two classes (S and P) are linked because both share a common genus (M) is completely invalid. Sharing a genus only proves they are under a broader class, not that they are identical.</p>
                <p style="margin-top:8px;"><strong>Rule of Separation:</strong> Two classes can only be separated if one has a property that the other entirely lacks $\implies$ Exactly one premise must be negative!</p>
              </div>
              <div class="lang-ru" style="font-size:0.86rem; line-height:1.6; margin-top:6px;">
                <p>Заключать, что два класса (S и P) тождественны лишь потому, что оба входят в общий род (M) — грубейшая ошибка. Вхождение в один род не означает совпадение видов.</p>
                <p style="margin-top:8px;"><strong>Закон разграничения:</strong> Два класса могут быть различены только если один из них обладает признаком, которого другой полностью лишен $\implies$ Ровно одна посылка обязана быть отрицательной!</p>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_13():
    return """
      {
        id: 13,
        part: "Part II — The Four Figures",
        partRu: "Часть II — Четыре фигуры",
        titleEn: "The Third Figure: Structure & Conditions",
        titleRu: "Третья фигура: Структура и условия продуктивности",
        titleAr: "الشكل الثالث: البنية وشروط الإنتاج",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part II — The Four Figures</span><span class="lang-ru">Часть II — Четыре фигуры</span></div>
              <div class="slide-title-en"><span class="lang-en">The Third Figure (الشكل الثالث)</span><span class="lang-ru">Третья фигура: Структура и условия</span></div>
            </div>
            <div class="slide-title-ar">ميزان التمثيل: بنية الشكل الثالث</div>
          </div>
          <div class="grid-2">
            <div>
              <div class="card highlight-navy">
                <h4>Structural Geometry | البنية الصورية</h4>
                <div style="background:var(--bg-subtle); padding:10px; border-radius:6px; font-family:'Cinzel', serif; font-size:1rem; margin:8px 0; text-align:center;">
                  Major: <span class="term-badge term-m">M</span> — <span class="term-badge term-p">P</span><br>
                  Minor: <span class="term-badge term-m">M</span> — <span class="term-badge term-s">S</span><br>
                  <span style="border-top:2px solid var(--navy); display:inline-block; padding-top:4px; margin-top:4px;">
                    ∴ Conclusion: <span class="term-badge term-s">S</span> — <span class="term-badge term-p">P</span>
                  </span>
                </div>
                <div class="lang-en">
                  <p style="font-size:0.86rem; line-height:1.55;">
                    The Middle Term is the <strong>Subject in Both Premises</strong>. This figure is primarily used to produce counterexamples, establish properties, and disprove universal claims.
                  </p>
                </div>
                <div class="lang-ru">
                  <p style="font-size:0.86rem; line-height:1.55;">
                    Средний термин — <strong>субъект в обеих посылках</strong>. Эта фигура служит преимущественно для приведения контрпримеров, установления свойств и опровержения всеобщих тезисов оппонента.
                  </p>
                </div>
              </div>
            </div>
            <div>
              <div class="card highlight-gold">
                <h4>Conditions of Validity | شروط الإنتاج الخاصة</h4>
                <div class="lang-en">
                  <ol style="margin-left:20px; font-size:0.88rem; line-height:1.7; margin-top:8px;">
                    <li><strong>إيجاب الصغرى (Minor Must Be Affirmative):</strong> If minor were negative, conclusion would be negative, distributing P, requiring P to be distributed in major $\implies$ Illicit major!</li>
                    <li><strong>أن تكون إحدى المقدمتين كلية (At Least One Premise Universal):</strong> To ensure M is distributed at least once.</li>
                  </ol>
                  <div style="background:#EBF5FB; border-left:4px solid #2980B9; padding:8px; border-radius:4px; margin-top:8px; font-size:0.83rem;">
                    <strong>Crucial Consequence:</strong> The Third Figure NEVER yields a Universal conclusion. Its conclusions are ALWAYS Particular (I or O)!
                  </div>
                </div>
                <div class="lang-ru">
                  <ol style="margin-left:20px; font-size:0.88rem; line-height:1.7; margin-top:8px;">
                    <li><strong>Утвердительность меньшей посылки (إيجاب الصغرى):</strong> Если бы меньшая посылка была отрицательной, вывод был бы отрицательным и распределил бы P, что повлекло бы ошибку illicit major.</li>
                    <li><strong>Общность хотя бы одной из посылок:</strong> Чтобы средний термин M был распределен хотя бы один раз.</li>
                  </ol>
                  <div style="background:#EBF5FB; border-left:4px solid #2980B9; padding:8px; border-radius:4px; margin-top:8px; font-size:0.83rem;">
                    <strong>Важнейшее следствие:</strong> Третья фигура НИКОГДА не дает общих выводов. Все её заключения — ИСКЛЮЧИТЕЛЬНО Частные (I или O)!
                  </div>
                </div>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_14():
    return """
      {
        id: 14,
        part: "Part II — The Four Figures",
        partRu: "Часть II — Четыре фигуры",
        titleEn: "The Six Valid Moods of Figure 3",
        titleRu: "Шесть правильных модусов 3-й фигуры",
        titleAr: "ضروب الشكل الثالث الستة المنتجة",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part II — The Four Figures</span><span class="lang-ru">Часть II — Четыре фигуры</span></div>
              <div class="slide-title-en"><span class="lang-en">Valid Moods: Figure 3 (6 Moods)</span><span class="lang-ru">Правильные модусы 3-й фигуры (6 модусов)</span></div>
            </div>
            <div class="slide-title-ar">دارابتي، فيلابتون، ديساميس، داتيسي، بوكاردو، فيريسون</div>
          </div>
          <div class="grid-3">
            <div class="card highlight-navy">
              <h5 style="color:var(--navy);">AAI — Darapti (دارابتي)</h5>
              <div class="lang-en" style="font-size:0.78rem; line-height:1.45;">
                All M is P (A) • All M is S (A)<br>∴ Some S is P (I)<br>
                <em>All birds are animals; All birds have wings ∴ Some winged beings are animals.</em>
              </div>
              <div class="lang-ru" style="font-size:0.78rem; line-height:1.45;">
                Все M суть P (A) • Все M суть S (A)<br>∴ Некоторые S суть P (I)<br>
                <em>Все птицы — животные; Все птицы крылаты ∴ Некоторые крылатые — животные.</em>
              </div>
            </div>

            <div class="card highlight-turquoise">
              <h5 style="color:var(--turquoise);">EAO — Felapton (فيلابتون)</h5>
              <div class="lang-en" style="font-size:0.78rem; line-height:1.45;">
                No M is P (E) • All M is S (A)<br>∴ Some S is not P (O)<br>
                <em>No mineral is plant; All minerals are bodies ∴ Some bodies are not plants.</em>
              </div>
              <div class="lang-ru" style="font-size:0.78rem; line-height:1.45;">
                Ни одно M не есть P (E) • Все M суть S (A)<br>∴ Некоторые S не суть P (O)<br>
                <em>Ни один минерал не растение; Все минералы — тела ∴ Некоторые тела не растения.</em>
              </div>
            </div>

            <div class="card highlight-gold">
              <h5 style="color:var(--gold-dark);">IAI — Disamis (ديساميس)</h5>
              <div class="lang-en" style="font-size:0.78rem; line-height:1.45;">
                Some M is P (I) • All M is S (A)<br>∴ Some S is P (I)<br>
                <em>Some metals are liquid; All metals are elements ∴ Some elements are liquid.</em>
              </div>
              <div class="lang-ru" style="font-size:0.78rem; line-height:1.45;">
                Некоторые M суть P (I) • Все M суть S (A)<br>∴ Некоторые S суть P (I)<br>
                <em>Некоторые металлы жидкие; Все металлы — элементы ∴ Некоторые элементы жидкие.</em>
              </div>
            </div>

            <div class="card highlight-navy">
              <h5 style="color:var(--navy);">AII — Datisi (داتيسي)</h5>
              <div class="lang-en" style="font-size:0.78rem; line-height:1.45;">
                All M is P (A) • Some M is S (I)<br>∴ Some S is P (I)<br>
                <em>All scholars are pious; Some scholars are poor ∴ Some poor are pious.</em>
              </div>
              <div class="lang-ru" style="font-size:0.78rem; line-height:1.45;">
                Все M суть P (A) • Некоторые M суть S (I)<br>∴ Некоторые S суть P (I)<br>
                <em>Все ученые благочестивы; Некоторые ученые бедны ∴ Некоторые бедные благочестивы.</em>
              </div>
            </div>

            <div class="card" style="border-top:4px solid #C0392B;">
              <h5 style="color:#C0392B;">OAO — Bocardo (بوكاردو)</h5>
              <div class="lang-en" style="font-size:0.78rem; line-height:1.45;">
                Some M is not P (O) • All M is S (A)<br>∴ Some S is not P (O)<br>
                <em>Some humans are not just; All humans are rational ∴ Some rational beings are not just.</em>
              </div>
              <div class="lang-ru" style="font-size:0.78rem; line-height:1.45;">
                Некоторые M не суть P (O) • Все M суть S (A)<br>∴ Некоторые S не суть P (O)<br>
                <em>Некоторые люди не справедливы; Все люди разумны ∴ Некоторые разумные не справедливы.</em>
              </div>
            </div>

            <div class="card highlight-turquoise">
              <h5 style="color:var(--turquoise);">EIO — Ferison (فيريسون)</h5>
              <div class="lang-en" style="font-size:0.78rem; line-height:1.45;">
                No M is P (E) • Some M is S (I)<br>∴ Some S is not P (O)<br>
                <em>No lie is virtue; Some lies are pleasant ∴ Some pleasant things are not virtue.</em>
              </div>
              <div class="lang-ru" style="font-size:0.78rem; line-height:1.45;">
                Ни одно M не есть P (E) • Некоторые M суть S (I)<br>∴ Некоторые S не суть P (O)<br>
                <em>Никакая ложь не добродетель; Некоторая ложь приятна ∴ Нечто приятное не добродетель.</em>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_15():
    return """
      {
        id: 15,
        part: "Part II — The Four Figures",
        partRu: "Часть II — Четыре фигуры",
        titleEn: "Figure 3: Dedicated Incorrect vs. Correct Comparison",
        titleRu: "Третья фигура: Сравнение правильного вывода и ошибки",
        titleAr: "الشكل الثالث: مقارنة تفصيلية بين الصواب والمغالطة",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part II — The Four Figures</span><span class="lang-ru">Часть II — Четыре фигуры</span></div>
              <div class="slide-title-en"><span class="lang-en">Figure 3: Comparison</span><span class="lang-ru">Третья фигура: Правильный вывод vs Ошибка</span></div>
            </div>
            <div class="slide-title-ar">المقارنة الدقيقة: دارابتي الصواب مقابل مغالطة الكلية</div>
          </div>
          <div class="grid-2">
            <div class="card" style="border-left:4px solid #27AE60;">
              <h4 style="color:#27AE60;">✔ Valid: Darapti (AAI-3) | الضرب الصحيح</h4>
              <div class="lang-en" style="font-size:0.86rem; line-height:1.6; margin-top:6px;">
                <p>• Major: All birds (M) are animals (P). [A]<br>
                • Minor: All birds (M) have feathers (S). [A]<br>
                <strong>∴ Valid Conclusion:</strong> Some feathered beings (S) are animals (P). [I]</p>
                <div class="step-box" style="border-left-color:#27AE60; background:#EAFAF1; margin-top:8px;">
                  <strong>Why it holds:</strong> Since birds share both being animals and having feathers, there is an established overlap between animals and feathered beings.
                </div>
              </div>
              <div class="lang-ru" style="font-size:0.86rem; line-height:1.6; margin-top:6px;">
                <p>• Большая: Все птицы (M) — животные (P). [A]<br>
                • Меньшая: Все птицы (M) имеют перья (S). [A]<br>
                <strong>∴ Правильное заключение:</strong> Некоторые пернатые (S) — животные (P). [I]</p>
                <div class="step-box" style="border-left-color:#27AE60; background:#EAFAF1; margin-top:8px;">
                  <strong>Почему это верно:</strong> Поскольку класс птиц обладает обоими свойствами, установлено пересечение классов пернатых и животных.
                </div>
              </div>
            </div>

            <div class="card" style="border-left:4px solid #C0392B;">
              <h4 style="color:#C0392B;">✖ Fallacy: Illicit Minor (AAA in Figure 3) | خطأ الكلية</h4>
              <div class="lang-en" style="font-size:0.86rem; line-height:1.6; margin-top:6px;">
                <p>• Major: All birds (M) are animals (P). [A]<br>
                • Minor: All birds (M) have feathers (S). [A]<br>
                <strong>∴ Invalid Leap:</strong> All feathered beings (S) are animals (P)! [A] (False!)</p>
                <div class="step-box" style="border-left-color:#C0392B; background:#FFF5F5; margin-top:8px;">
                  <strong>Why it fails:</strong> The Minor Term "feathered beings" (S) is the predicate of an affirmative minor, so it is <strong>undistributed</strong>. Concluding "All S is P" distributes S $\implies$ <em>Fallacy of Illicit Minor!</em>
                </div>
              </div>
              <div class="lang-ru" style="font-size:0.86rem; line-height:1.6; margin-top:6px;">
                <p>• Большая: Все птицы (M) — животные (P). [A]<br>
                • Меньшая: Все птицы (M) имеют перья (S). [A]<br>
                <strong>∴ Ложный скачок:</strong> Все пернатые (S) — животные (P)! [A] (Ошибка!)</p>
                <div class="step-box" style="border-left-color:#C0392B; background:#FFF5F5; margin-top:8px;">
                  <strong>В чем ошибка:</strong> Меньший термин «пернатые» (S) является предикатом меньшей посылки и <strong>нераспределен</strong>. В заключении же он распределяется всеобщностью $\implies$ <em>Незаконное расширение меньшего термина (Illicit Minor)!</em>
                </div>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_16():
    return """
      {
        id: 16,
        part: "Part II — The Four Figures",
        partRu: "Часть II — Четыре фигуры",
        titleEn: "The Fourth Figure: Structure & Conditions",
        titleRu: "Четвертая фигура: Структура и условия продуктивности",
        titleAr: "الشكل الرابع: البنية وشروط الإنتاج",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part II — The Four Figures</span><span class="lang-ru">Часть II — Четыре фигуры</span></div>
              <div class="slide-title-en"><span class="lang-en">The Fourth Figure (الشكل الرابع)</span><span class="lang-ru">Четвертая фигура: Структура и условия</span></div>
            </div>
            <div class="slide-title-ar">ميزان العكس: بنية الشكل الرابع</div>
          </div>
          <div class="grid-2">
            <div>
              <div class="card highlight-navy">
                <h4>Structural Geometry | البنية الصورية</h4>
                <div style="background:var(--bg-subtle); padding:10px; border-radius:6px; font-family:'Cinzel', serif; font-size:1rem; margin:8px 0; text-align:center;">
                  Major: <span class="term-badge term-p">P</span> — <span class="term-badge term-m">M</span><br>
                  Minor: <span class="term-badge term-m">M</span> — <span class="term-badge term-s">S</span><br>
                  <span style="border-top:2px solid var(--navy); display:inline-block; padding-top:4px; margin-top:4px;">
                    ∴ Conclusion: <span class="term-badge term-s">S</span> — <span class="term-badge term-p">P</span>
                  </span>
                </div>
                <div class="lang-en">
                  <p style="font-size:0.86rem; line-height:1.55;">
                    The Middle Term is <strong>Predicate in the Major</strong> and <strong>Subject in the Minor</strong>. It is the direct inverse of the First Figure (الشكل المنعكس).
                  </p>
                </div>
                <div class="lang-ru">
                  <p style="font-size:0.86rem; line-height:1.55;">
                    Средний термин — <strong>предикат в большей посылке</strong> и <strong>субъект в меньшей</strong>. Это прямо противоположное расположение по отношению к первой фигуре (обратная фигура).
                  </p>
                </div>
              </div>
            </div>
            <div>
              <div class="card highlight-gold">
                <h4>Conditions of Validity | شروط الإنتاج الخاصة</h4>
                <div class="lang-en">
                  <p style="font-size:0.86rem; line-height:1.6;">
                    The traditional condition is the <strong>Absence of the Two Weaknesses (عدم اجتماع الخستين)</strong>:
                  </p>
                  <ul style="margin-left:20px; font-size:0.84rem; line-height:1.6; margin-top:4px;">
                    <li>If the Major is affirmative, the Minor must be Universal.</li>
                    <li>If the Minor is affirmative, the Conclusion must be Particular.</li>
                    <li>If either premise is negative, the Major must be Universal.</li>
                  </ul>
                </div>
                <div class="lang-ru">
                  <p style="font-size:0.86rem; line-height:1.6;">
                    Традиционное классическое правило — <strong>недопустимость объединения двух слабостей (عدم اجتماع الخستين)</strong>:
                  </p>
                  <ul style="margin-left:20px; font-size:0.84rem; line-height:1.6; margin-top:4px;">
                    <li>Если большая посылка утвердительная, меньшая обязана быть общей.</li>
                    <li>Если меньшая посылка утвердительная, заключение обязано быть частным.</li>
                    <li>Если хотя бы одна посылка отрицательная, большая обязана быть общей.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_17():
    return """
      {
        id: 17,
        part: "Part II — The Four Figures",
        partRu: "Часть II — Четыре фигуры",
        titleEn: "The Five Valid Moods of Figure 4",
        titleRu: "Пять правильных модусов 4-й фигуры",
        titleAr: "ضروب الشكل الرابع الخمسة المنتجة",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part II — The Four Figures</span><span class="lang-ru">Часть II — Четыре фигуры</span></div>
              <div class="slide-title-en"><span class="lang-en">Valid Moods: Figure 4 (5 Moods)</span><span class="lang-ru">Правильные модусы 4-й фигуры (5 модусов)</span></div>
            </div>
            <div class="slide-title-ar">برامانتيب، كامينيس، ديماريس، فيسابو، فريزيسون</div>
          </div>
          <div class="grid-2">
            <div class="card highlight-navy">
              <h5 style="color:var(--navy);">AAI — Bramantip (برامانتيب)</h5>
              <div class="lang-en" style="font-size:0.82rem; line-height:1.45;">
                All P is M (A) • All M is S (A) ∴ Some S is P (I)<br>
                <em>All apples are fruits; All fruits are plants ∴ Some plants are apples.</em>
              </div>
              <div class="lang-ru" style="font-size:0.82rem; line-height:1.45;">
                Все P суть M (A) • Все M суть S (A) ∴ Некоторые S суть P (I)<br>
                <em>Все яблоки — плоды; Все плоды — растения ∴ Некоторые растения — яблоки.</em>
              </div>
            </div>

            <div class="card highlight-turquoise">
              <h5 style="color:var(--turquoise);">AEE — Camenes (كامينيس)</h5>
              <div class="lang-en" style="font-size:0.82rem; line-height:1.45;">
                All P is M (A) • No M is S (E) ∴ No S is P (E)<br>
                <em>All trees are plants; No plant is mineral ∴ No mineral is a tree.</em>
              </div>
              <div class="lang-ru" style="font-size:0.82rem; line-height:1.45;">
                Все P суть M (A) • Ни одно M не есть S (E) ∴ Ни одно S не есть P (E)<br>
                <em>Все деревья — растения; Ни одно растение не минерал ∴ Ни один минерал не дерево.</em>
              </div>
            </div>

            <div class="card highlight-gold">
              <h5 style="color:var(--gold-dark);">IAI — Dimaris (ديماريس)</h5>
              <div class="lang-en" style="font-size:0.82rem; line-height:1.45;">
                Some P is M (I) • All M is S (A) ∴ Some S is P (I)<br>
                <em>Some scholars are poets; All poets are artists ∴ Some artists are scholars.</em>
              </div>
              <div class="lang-ru" style="font-size:0.82rem; line-height:1.45;">
                Некоторые P суть M (I) • Все M суть S (A) ∴ Некоторые S суть P (I)<br>
                <em>Некоторые ученые — поэты; Все поэты — творцы ∴ Некоторые творцы — ученые.</em>
              </div>
            </div>

            <div class="card highlight-navy">
              <h5 style="color:var(--navy);">EAO — Fesapo (فيسابو)</h5>
              <div class="lang-en" style="font-size:0.82rem; line-height:1.45;">
                No P is M (E) • All M is S (A) ∴ Some S is not P (O)<br>
                <em>No quadrupeds are birds; All birds are vertebrates ∴ Some vertebrates are not quadrupeds.</em>
              </div>
              <div class="lang-ru" style="font-size:0.82rem; line-height:1.45;">
                Ни одно P не есть M (E) • Все M суть S (A) ∴ Некоторые S не суть P (O)<br>
                <em>Ни одно четвероногое не птица; Все птицы — позвоночные ∴ Некоторые позвоночные не четвероногие.</em>
              </div>
            </div>

            <div class="card highlight-turquoise" style="grid-column: span 2;">
              <h5 style="color:var(--turquoise);">EIO — Fresison (فريزيسون)</h5>
              <div class="lang-en" style="font-size:0.82rem; line-height:1.45;">
                No P is M (E) • Some M is S (I) ∴ Some S is not P (O)<br>
                <em>No vice is laudable; Some laudable things are difficult ∴ Some difficult things are not vice.</em>
              </div>
              <div class="lang-ru" style="font-size:0.82rem; line-height:1.45;">
                Ни одно P не есть M (E) • Некоторые M суть S (I) ∴ Некоторые S не суть P (O)<br>
                <em>Никакой порок не похвален; Нечто похвальное трудно ∴ Нечто трудное не порок.</em>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_18():
    return """
      {
        id: 18,
        part: "Part II — The Four Figures",
        partRu: "Часть II — Четыре фигуры",
        titleEn: "Figure 4: Cognition & Conversion",
        titleRu: "Четвертая фигура: Удаленность от интуиции и редукция",
        titleAr: "الشكل الرابع: البُعد عن الطبع والرجوع بالعكس",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part II — The Four Figures</span><span class="lang-ru">Часть II — Четыре фигуры</span></div>
              <div class="slide-title-en"><span class="lang-en">Figure 4: Cognition & Conversion</span><span class="lang-ru">Четвертая фигура: Интуиция и сведение</span></div>
            </div>
            <div class="slide-title-ar">علاقة الشكل الرابع بالعكس المستوي</div>
          </div>
          <div class="grid-2">
            <div class="card highlight-navy">
              <h4>Why Is It Remote from Intuition? | أبعد الأشكال عن الطبع</h4>
              <div class="lang-en" style="font-size:0.86rem; line-height:1.6; margin-top:6px;">
                <p>Classical Muslim logicians (such as Avicenna and al-Akhdari) observed that the Fourth Figure runs counter to the natural flow of thought:</p>
                <p style="margin-top:6px;">In human reason, we naturally predicate the higher genus (P) of the species (S). In Figure 4, we place P as subject and S as predicate in the premises, and then flip them back in the conclusion.</p>
              </div>
              <div class="lang-ru" style="font-size:0.86rem; line-height:1.6; margin-top:6px;">
                <p>Классические исламские логики (Ибн Сина, аль-Фараби, аль-Ахдари) единодушно отмечали, что 4-я фигура противоречит естественному ходу мысли:</p>
                <p style="margin-top:6px;">Человеческий разум естественно высказывает высший род (P) о виде (S). В 4-й же фигуре мы берем P субъектом, а S предикатом, чтобы затем перевернуть их в заключении.</p>
              </div>
            </div>

            <div class="card highlight-turquoise">
              <h4>Relationship to Conversion | الرجوع إلى الأول بالعكس</h4>
              <div class="lang-en" style="font-size:0.86rem; line-height:1.6; margin-top:6px;">
                <p>Every mood of the Fourth Figure is mathematically reducible to the First Figure by simply <strong>converting the premises</strong> or <strong>transposing the premises and converting the conclusion</strong>:</p>
                <div style="background:var(--bg-subtle); padding:10px; border-radius:6px; margin-top:8px; font-size:0.83rem;">
                  <strong>Example:</strong> Transposing the premises of <em>Camenes (AEE-4)</em> immediately yields <em>Celarent (EAE-1)</em> with conclusion "No P is S", which by simple conversion yields "No S is P"!
                </div>
              </div>
              <div class="lang-ru" style="font-size:0.86rem; line-height:1.6; margin-top:6px;">
                <p>Каждый модус 4-й фигуры математически сводится к 1-й фигуре путем <strong>простого обращения посылок</strong> или <strong>перестановки посылок с обращением заключения</strong>:</p>
                <div style="background:var(--bg-subtle); padding:10px; border-radius:6px; margin-top:8px; font-size:0.83rem;">
                  <strong>Пример:</strong> Перестановка посылок в <em>Camenes (AEE-4)</em> мгновенно дает модус <em>Celarent (EAE-1)</em> с выводом «Ни одно P не есть S», что при простом обращении дает «Ни одно S не есть P»!
                </div>
              </div>
            </div>
          </div>
        `
      }
    """

print("Part 3 (Slides 11 to 18) compiled.")
