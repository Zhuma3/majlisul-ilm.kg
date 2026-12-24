# Part 2 of 32 bilingual slides generator (Slides 6 to 12)

def get_slide_6():
    return """
      {
        id: 6,
        part: "Part II — The Four Figures",
        partRu: "Часть II — Четыре фигуры",
        titleEn: "What Determines a Figure?",
        titleRu: "Что определяет фигуру силлогизма? Положение термина M",
        titleAr: "ما الذي يُحدّد شكل القياس؟",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part II — The Four Figures</span><span class="lang-ru">Часть II — Четыре фигуры</span></div>
              <div class="slide-title-en"><span class="lang-en">What Determines a Figure? (الأشكال الأربعة)</span><span class="lang-ru">Что определяет фигуру? Положение среднего термина M</span></div>
            </div>
            <div class="slide-title-ar">موضع الحد الأوسط وضابط الأشكال</div>
          </div>
          <div class="grid-2">
            <div>
              <div class="card highlight-navy">
                <div class="lang-en">
                  <h4>The Architectural Rule of Figures</h4>
                  <p style="font-size:0.86rem; line-height:1.6; margin-top:6px;">
                    The <strong>Figure (الشكل)</strong> is determined exclusively by the syntactic position of the <strong>Middle Term (<span class="term-badge term-m">M</span>)</strong> across the two premises, regardless of quantity or quality:
                  </p>
                </div>
                <div class="lang-ru">
                  <h4>Архитектурное правило определения фигур</h4>
                  <p style="font-size:0.86rem; line-height:1.6; margin-top:6px;">
                    <strong>Фигура силлогизма (الشكل)</strong> определяется исключительно синтаксическим положением <strong>среднего термина (<span class="term-badge term-m">M</span>)</strong> в двух посылках (субъект или предикат), безотносительно к количеству или качеству суждений:
                  </p>
                </div>
                <div class="arabic-text" style="background:var(--bg-subtle); padding:10px; border-radius:6px; margin-top:10px; font-size:0.95rem; line-height:1.8;">
                  «وَالشَّكْلُ هُوَ الْهَيْئَةُ الْحَاصِلَةُ لِلْقِيَاسِ مِنْ حَيْثُ رَبْطُ الْحَدِّ الْأَوْسَطِ بِالْأَصْغَرِ وَالْأَكْبَرِ مَوْضُوعاً وَمَحْمُولاً مِنْ غَيْرِ اعْتِبَارِ السُّورِ».
                </div>
              </div>
            </div>
            <div>
              <table class="table-custom">
                <thead>
                  <tr>
                    <th><span class="lang-en">Figure</span><span class="lang-ru">Фигура</span></th>
                    <th><span class="lang-en">Major Premise</span><span class="lang-ru">Большая посылка</span></th>
                    <th><span class="lang-en">Minor Premise</span><span class="lang-ru">Меньшая посылка</span></th>
                    <th><span class="lang-en">Arrangement of M</span><span class="lang-ru">Схема положения M</span></th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>1st (الأول)</strong></td>
                    <td><span class="term-badge term-m">M</span> — <span class="term-badge term-p">P</span></td>
                    <td><span class="term-badge term-s">S</span> — <span class="term-badge term-m">M</span></td>
                    <td><span class="lang-en">Subject in Major, Predicate in Minor</span><span class="lang-ru">Субъект в большей, предикат в меньшей</span></td>
                  </tr>
                  <tr>
                    <td><strong>2nd (الثاني)</strong></td>
                    <td><span class="term-badge term-p">P</span> — <span class="term-badge term-m">M</span></td>
                    <td><span class="term-badge term-s">S</span> — <span class="term-badge term-m">M</span></td>
                    <td><span class="lang-en">Predicate in Both Premises</span><span class="lang-ru">Предикат в обеих посылках</span></td>
                  </tr>
                  <tr>
                    <td><strong>3rd (الثالث)</strong></td>
                    <td><span class="term-badge term-m">M</span> — <span class="term-badge term-p">P</span></td>
                    <td><span class="term-badge term-m">M</span> — <span class="term-badge term-s">S</span></td>
                    <td><span class="lang-en">Subject in Both Premises</span><span class="lang-ru">Субъект в обеих посылках</span></td>
                  </tr>
                  <tr>
                    <td><strong>4th (الرابع)</strong></td>
                    <td><span class="term-badge term-p">P</span> — <span class="term-badge term-m">M</span></td>
                    <td><span class="term-badge term-m">M</span> — <span class="term-badge term-s">S</span></td>
                    <td><span class="lang-en">Predicate in Major, Subject in Minor</span><span class="lang-ru">Предикат в большей, субъект в меньшей</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        `
      }
    """

def get_slide_7():
    return """
      {
        id: 7,
        part: "Part II — The Four Figures",
        partRu: "Часть II — Четыре фигуры",
        titleEn: "The First Figure: Structure & Conditions",
        titleRu: "Первая фигура: Структура и условия продуктивности",
        titleAr: "الشكل الأول: البنية وشروط الإنتاج",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part II — The Four Figures</span><span class="lang-ru">Часть II — Четыре фигуры</span></div>
              <div class="slide-title-en"><span class="lang-en">The First Figure (الشكل الأول)</span><span class="lang-ru">Первая фигура: Структура и условия</span></div>
            </div>
            <div class="slide-title-ar">ميزان الفطرة: بنية الشكل الأول</div>
          </div>
          <div class="grid-2">
            <div>
              <div class="card highlight-turquoise">
                <h4>Structural Geometry | البنية الصورية</h4>
                <div style="background:var(--bg-subtle); padding:10px; border-radius:6px; font-family:'Cinzel', serif; font-size:1rem; margin:8px 0; text-align:center;">
                  Major: <span class="term-badge term-m">M</span> — <span class="term-badge term-p">P</span><br>
                  Minor: <span class="term-badge term-s">S</span> — <span class="term-badge term-m">M</span><br>
                  <span style="border-top:2px solid var(--navy); display:inline-block; padding-top:4px; margin-top:4px;">
                    ∴ Conclusion: <span class="term-badge term-s">S</span> — <span class="term-badge term-p">P</span>
                  </span>
                </div>
                <div class="lang-en">
                  <p style="font-size:0.86rem; line-height:1.55;">
                    The Middle Term is the <strong>Subject of the Major</strong> and <strong>Predicate of the Minor</strong>. It is the most natural arrangement: S is included in M, and M is included in P $\implies$ S is necessarily in P.
                  </p>
                </div>
                <div class="lang-ru">
                  <p style="font-size:0.86rem; line-height:1.55;">
                    Средний термин — <strong>субъект в большей посылке</strong> и <strong>предикат в меньшей</strong>. Это наиболее совершенный и естественный строй мышления: S включено в M, а M включено в P $\implies$ S с необходимостью включено в P.
                  </p>
                </div>
              </div>
            </div>
            <div>
              <div class="card highlight-gold">
                <h4>Conditions of Validity | شروط الإنتاج الخاصة</h4>
                <div class="lang-en">
                  <ol style="margin-left:20px; font-size:0.88rem; line-height:1.7; margin-top:8px;">
                    <li><strong>إيجاب الصغرى (Minor Must Be Affirmative):</strong> If the minor were negative, the conclusion must be negative, distributing P. But if the major is affirmative, P is undistributed in its premise $\implies$ Illicit Major!</li>
                    <li><strong>كلية الكبرى (Major Must Be Universal):</strong> If the major were particular, M would be undistributed in both premises $\implies$ Fallacy of Undistributed Middle!</li>
                  </ol>
                </div>
                <div class="lang-ru">
                  <ol style="margin-left:20px; font-size:0.88rem; line-height:1.7; margin-top:8px;">
                    <li><strong>Утвердительность меньшей посылки (إيجاب الصغرى):</strong> Если бы меньшая посылка была отрицательной, вывод был бы отрицательным и распределил бы P, что при утвердительной большей посылке привело бы к незаконному расширению термина P (*illicit major*).</li>
                    <li><strong>Общность большей посылки (كلية الكبرى):</strong> Если бы большая посылка была частной, средний термин M не был бы распределен ни в одной из посылок (*нераспределенный средний*).</li>
                  </ol>
                </div>
                <div class="arabic-text" style="background:var(--gold-light); border:1px solid var(--gold); padding:8px 12px; border-radius:6px; margin-top:12px; font-size:0.95rem; font-weight:700; color:var(--gold-dark); text-align:center;">
                  «بِشَرْطِ إِيجَابٍ لِصُغْرَى تُوجَدُ • وَكُلِّيَّةِ الْكُبْرَى الَّتِي تُعْتَمَدُ»
                </div>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_8():
    return """
      {
        id: 8,
        part: "Part II — The Four Figures",
        partRu: "Часть II — Четыре фигуры",
        titleEn: "The Four Valid Moods of Figure 1",
        titleRu: "Четыре правильных модуса 1-й фигуры (Barbara, Celarent, Darii, Ferio)",
        titleAr: "ضروب الشكل الأول الأربعة المنتجة",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part II — The Four Figures</span><span class="lang-ru">Часть II — Четыре фигуры</span></div>
              <div class="slide-title-en"><span class="lang-en">Valid Moods: Figure 1</span><span class="lang-ru">Правильные модусы 1-й фигуры</span></div>
            </div>
            <div class="slide-title-ar">باربرا، سيلارنت، داريي، فيريو</div>
          </div>
          <div class="grid-2">
            <div class="card highlight-navy">
              <h4 style="color:var(--navy);"><span class="badge" style="background:var(--navy); color:#FFF;">AAA</span> Barbara (باربرا)</h4>
              <div class="lang-en" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Major:</strong> All M is P (A) • <strong>Minor:</strong> All S is M (A)<br>
                <strong>∴ Conclusion:</strong> All S is P (A)<br>
                <em>All humans are mortal; All Greeks are humans ∴ All Greeks are mortal.</em>
              </div>
              <div class="lang-ru" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Большая:</strong> Все M суть P (A) • <strong>Меньшая:</strong> Все S суть M (A)<br>
                <strong>∴ Заключение:</strong> Все S суть P (A)<br>
                <em>Все люди смертны; Все греки — люди ∴ Все греки смертны.</em>
              </div>
              <div class="arabic-text" style="font-size:0.92rem; color:var(--gold-dark); margin-top:4px;">
                كل جسم مؤلف، وكل مؤلف حادث ∴ فكل جسم حادث.
              </div>
            </div>

            <div class="card highlight-turquoise">
              <h4 style="color:var(--turquoise);"><span class="badge" style="background:var(--turquoise); color:#FFF;">EAE</span> Celarent (سيلارنت)</h4>
              <div class="lang-en" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Major:</strong> No M is P (E) • <strong>Minor:</strong> All S is M (A)<br>
                <strong>∴ Conclusion:</strong> No S is P (E)<br>
                <em>No reptile has fur; All snakes are reptiles ∴ No snake has fur.</em>
              </div>
              <div class="lang-ru" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Большая:</strong> Ни одно M не есть P (E) • <strong>Меньшая:</strong> Все S суть M (A)<br>
                <strong>∴ Заключение:</strong> Ни одно S не есть P (E)<br>
                <em>Ни одна рептилия не имеет шерсти; Все змеи — рептилии ∴ Ни одна змея не имеет шерсти.</em>
              </div>
              <div class="arabic-text" style="font-size:0.92rem; color:var(--gold-dark); margin-top:4px;">
                لا شيء من الخمر بنافع، وكل مسكر خمر ∴ لا شيء من المسكر بنافع.
              </div>
            </div>

            <div class="card highlight-gold">
              <h4 style="color:var(--gold-dark);"><span class="badge" style="background:var(--gold); color:#FFF;">AII</span> Darii (داريي)</h4>
              <div class="lang-en" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Major:</strong> All M is P (A) • <strong>Minor:</strong> Some S is M (I)<br>
                <strong>∴ Conclusion:</strong> Some S is P (I)<br>
                <em>All scholars are revered; Some citizens are scholars ∴ Some citizens are revered.</em>
              </div>
              <div class="lang-ru" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Большая:</strong> Все M суть P (A) • <strong>Меньшая:</strong> Некоторые S суть M (I)<br>
                <strong>∴ Заключение:</strong> Некоторые S суть P (I)<br>
                <em>Все ученые уважаемы; Некоторые граждане — ученые ∴ Некоторые граждане уважаемы.</em>
              </div>
              <div class="arabic-text" style="font-size:0.92rem; color:var(--gold-dark); margin-top:4px;">
                كل مجتهد مثاب، وبعض الطلاب مجتهد ∴ فبعض الطلاب مثاب.
              </div>
            </div>

            <div class="card" style="border-top:4px solid #8E44AD;">
              <h4 style="color:#8E44AD;"><span class="badge" style="background:#8E44AD; color:#FFF;">EIO</span> Ferio (فيريو)</h4>
              <div class="lang-en" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Major:</strong> No M is P (E) • <strong>Minor:</strong> Some S is M (I)<br>
                <strong>∴ Conclusion:</strong> Some S is not P (O)<br>
                <em>No injustice is lasting; Some rule is injustice ∴ Some rule is not lasting.</em>
              </div>
              <div class="lang-ru" style="font-size:0.83rem; line-height:1.5; margin-top:4px;">
                <strong>Большая:</strong> Ни одно M не есть P (E) • <strong>Меньшая:</strong> Некоторые S суть M (I)<br>
                <strong>∴ Заключение:</strong> Некоторые S не суть P (O)<br>
                <em>Никакая несправедливость не вечна; Некоторая власть несправедлива ∴ Некоторая власть не вечна.</em>
              </div>
              <div class="arabic-text" style="font-size:0.92rem; color:var(--gold-dark); margin-top:4px;">
                لا شيء من الظلم بدائم، وبعض الحكم ظلم ∴ فبعض الحكم ليس بدائم.
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_9():
    return """
      {
        id: 9,
        part: "Part II — The Four Figures",
        partRu: "Часть II — Четыре фигуры",
        titleEn: "Figure 1: Critical Analysis & Fallacies",
        titleRu: "Первая фигура: Анализ и типичные ошибки",
        titleAr: "الشكل الأول: تحليل الإنتاج والمزالق الشائعة",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part II — The Four Figures</span><span class="lang-ru">Часть II — Четыре фигуры</span></div>
              <div class="slide-title-en"><span class="lang-en">Figure 1: Fallacy Analysis</span><span class="lang-ru">Первая фигура: Разбор ошибок</span></div>
            </div>
            <div class="slide-title-ar">لماذا يختل الإنتاج عند مخالفة الشروط؟</div>
          </div>
          <div class="grid-2">
            <div class="card" style="border-left:4px solid #C0392B;">
              <h4 style="color:#C0392B;"><span class="lang-en">Fallacy 1: Negative Minor (سلب الصغرى)</span><span class="lang-ru">Ошибка 1: Отрицательная меньшая посылка</span></h4>
              <div class="lang-en" style="font-size:0.85rem; line-height:1.55; margin-top:6px;">
                <p><strong>Attempted Mood:</strong> AEE-1 (Invalid in Fig 1!)</p>
                <p>• Major: All birds (M) have feathers (P). [A]<br>
                • Minor: No dog (S) is a bird (M). [E]<br>
                • False Conclusion: No dog (S) has feathers (P). [E]</p>
                <div class="step-box" style="border-left-color:#C0392B; background:#FFF5F5; margin-top:8px;">
                  <strong>Why it fails:</strong> Feathers (P) is undistributed in the affirmative major, but distributed in the negative conclusion. This is the <em>Fallacy of Illicit Major</em>!
                </div>
              </div>
              <div class="lang-ru" style="font-size:0.85rem; line-height:1.55; margin-top:6px;">
                <p><strong>Ошибочный модус:</strong> AEE-1 (Недействителен в 1-й фигуре!)</p>
                <p>• Большая: Все птицы (M) имеют перья (P). [A]<br>
                • Меньшая: Ни одна собака (S) не птица (M). [E]<br>
                • Ложное заключение: Ни одна собака (S) не имеет перьев (P). [E]</p>
                <div class="step-box" style="border-left-color:#C0392B; background:#FFF5F5; margin-top:8px;">
                  <strong>В чем ошибка:</strong> Предикат «имеют перья» (P) не распределен в большей посылке, но распределен в отрицательном заключении. Это <em>незаконное расширение большего термина (illicit major)</em>!
                </div>
              </div>
            </div>

            <div class="card" style="border-left:4px solid #C0392B;">
              <h4 style="color:#C0392B;"><span class="lang-en">Fallacy 2: Particular Major (جزئية الكبرى)</span><span class="lang-ru">Ошибка 2: Частная большая посылка</span></h4>
              <div class="lang-en" style="font-size:0.85rem; line-height:1.55; margin-top:6px;">
                <p><strong>Attempted Mood:</strong> IAA-1 (Invalid!)</p>
                <p>• Major: Some humans (M) are writers (P). [I]<br>
                • Minor: All Greeks (S) are humans (M). [A]<br>
                • False Conclusion: All Greeks (S) are writers (P). [A]</p>
                <div class="step-box" style="border-left-color:#C0392B; background:#FFF5F5; margin-top:8px;">
                  <strong>Why it fails:</strong> The Middle term "humans" (M) is undistributed in the particular major (I) and undistributed as predicate of affirmative minor (A). <em>Undistributed Middle</em>!
                </div>
              </div>
              <div class="lang-ru" style="font-size:0.85rem; line-height:1.55; margin-top:6px;">
                <p><strong>Ошибочный модус:</strong> IAA-1 (Недействителен!)</p>
                <p>• Большая: Некоторые люди (M) — писатели (P). [I]<br>
                • Меньшая: Все греки (S) — люди (M). [A]<br>
                • Ложное заключение: Все греки (S) — писатели (P). [A]</p>
                <div class="step-box" style="border-left-color:#C0392B; background:#FFF5F5; margin-top:8px;">
                  <strong>В чем ошибка:</strong> Средний термин «люди» (M) не распределен ни разу: в частной посылке субъект не распределен, и в утвердительной предикат не распределен. <em>Нераспределенный средний термин</em>!
                </div>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_10():
    return """
      {
        id: 10,
        part: "Part II — The Four Figures",
        partRu: "Часть II — Четыре фигуры",
        titleEn: "The Second Figure: Structure & Conditions",
        titleRu: "Вторая фигура: Структура и условия продуктивности",
        titleAr: "الشكل الثاني: البنية وشروط الإنتاج",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part II — The Four Figures</span><span class="lang-ru">Часть II — Четыре фигуры</span></div>
              <div class="slide-title-en"><span class="lang-en">The Second Figure (الشكل الثاني)</span><span class="lang-ru">Вторая фигура: Структура и условия</span></div>
            </div>
            <div class="slide-title-ar">ميزان التمييز والسلب: الشكل الثاني</div>
          </div>
          <div class="grid-2">
            <div>
              <div class="card highlight-navy">
                <h4>Structural Geometry | البنية الصورية</h4>
                <div style="background:var(--bg-subtle); padding:10px; border-radius:6px; font-family:'Cinzel', serif; font-size:1rem; margin:8px 0; text-align:center;">
                  Major: <span class="term-badge term-p">P</span> — <span class="term-badge term-m">M</span><br>
                  Minor: <span class="term-badge term-s">S</span> — <span class="term-badge term-m">M</span><br>
                  <span style="border-top:2px solid var(--navy); display:inline-block; padding-top:4px; margin-top:4px;">
                    ∴ Conclusion: <span class="term-badge term-s">S</span> — <span class="term-badge term-p">P</span>
                  </span>
                </div>
                <div class="lang-en">
                  <p style="font-size:0.86rem; line-height:1.55;">
                    The Middle Term is the <strong>Predicate in Both Premises</strong>. Because it is predicate in both, it serves to distinguish and separate classes rather than nest them.
                  </p>
                </div>
                <div class="lang-ru">
                  <p style="font-size:0.86rem; line-height:1.55;">
                    Средний термин служит <strong>предикатом в обеих посылках</strong>. Из-за этого вторая фигура служит не для включения классов, а для их разграничения и отрицания сходства.
                  </p>
                </div>
              </div>
            </div>
            <div>
              <div class="card highlight-gold">
                <h4>Conditions of Validity | شروط الإنتاج الخاصة</h4>
                <div class="lang-en">
                  <ol style="margin-left:20px; font-size:0.88rem; line-height:1.7; margin-top:8px;">
                    <li><strong>اختلاف المقدمتين في الكيف (Quality Must Differ):</strong> One premise must be affirmative and the other negative. If both were affirmative, M as predicate would never be distributed $\implies$ Undistributed Middle!</li>
                    <li><strong>كلية الكبرى (Major Must Be Universal):</strong> The conclusion is always negative, distributing P. Hence P must be distributed in the major $\implies$ Major must be universal (A or E)!</li>
                  </ol>
                  <div style="background:#FFF3CD; border-left:4px solid #856404; padding:8px; border-radius:4px; margin-top:8px; font-size:0.83rem;">
                    <strong>Crucial Consequence:</strong> The Second Figure NEVER yields an affirmative conclusion. It ONLY produces Negatives (E or O)!
                  </div>
                </div>
                <div class="lang-ru">
                  <ol style="margin-left:20px; font-size:0.88rem; line-height:1.7; margin-top:8px;">
                    <li><strong>Различие качества посылок (اختلاف المقدمتين في الكيف):</strong> Одна посылка обязана быть утвердительной, а другая — отрицательной. Если бы обе были утвердительными, M как предикат не был бы распределен ни разу!</li>
                    <li><strong>Общность большей посылки (كلية الكبرى):</strong> Заключение всегда отрицательное, распределяющее P. Значит, P обязан быть распределен в большей посылке $\implies$ Большая посылка должна быть общей (A или E)!</li>
                  </ol>
                  <div style="background:#FFF3CD; border-left:4px solid #856404; padding:8px; border-radius:4px; margin-top:8px; font-size:0.83rem;">
                    <strong>Важнейшее следствие:</strong> Вторая фигура НИКОГДА не дает утвердительного заключения. Все её выводы — ИСКЛЮЧИТЕЛЬНО отрицательные (E или O)!
                  </div>
                </div>
              </div>
            </div>
          </div>
        `
      }
    """

print("Slides 6-10 defined.")
