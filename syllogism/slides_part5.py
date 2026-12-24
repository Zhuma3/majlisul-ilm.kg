# Part 5 of 32 bilingual slides generator (Slides 26 to 32)

def get_slide_26():
    return """
      {
        id: 26,
        part: "Part V — Practice & Revision",
        partRu: "Часть V — Практика и повторение",
        titleEn: "Practical Exercises: Set B (Exercises 6–10)",
        titleRu: "Практические упражнения: Набор B (Задачи 6–10)",
        titleAr: "تدريبات عملية تطبيقية: المجموعة الثانية (٦ - ١٠)",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part V — Practice & Revision</span><span class="lang-ru">Часть V — Практика и повторение</span></div>
              <div class="slide-title-en"><span class="lang-en">Exercises: Set B</span><span class="lang-ru">Задачи: Набор B (6–10)</span></div>
            </div>
            <div class="slide-title-ar">التطبيقات العملية: فحص الإنتاج والمغالطات</div>
          </div>
          <div class="grid-2">
            <div class="card">
              <h5>Exercise 6: All squares are rectangles; All squares are rhombuses</h5>
              <div class="lang-en" style="font-size:0.82rem; margin-top:4px;">
                Major: All squares (M) are rectangles (P) [A]<br>
                Minor: All squares (M) are rhombuses (S) [A]<br>
                <strong>Solution:</strong> Fig 3, Mood AAI (Darapti) ⟹ ∴ Some rhombuses are rectangles (Valid ✔).
              </div>
              <div class="lang-ru" style="font-size:0.82rem; margin-top:4px;">
                Большая: Все квадраты (M) — прямоугольники (P) [A]<br>
                Меньшая: Все квадраты (M) — ромбы (S) [A]<br>
                <strong>Решение:</strong> Фигура 3, Модус AAI (Darapti) ⟹ ∴ Некоторые ромбы — прямоугольники (Правильно ✔).
              </div>
            </div>
            <div class="card">
              <h5>Exercise 7: No circle is polygon; Some geometric figures are circles</h5>
              <div class="lang-en" style="font-size:0.82rem; margin-top:4px;">
                Major: No circle (M) is polygon (P) [E]<br>
                Minor: Some figures (S) are circles (M) [I]<br>
                <strong>Solution:</strong> Fig 1, Mood EIO (Ferio) ⟹ ∴ Some figures are not polygons (Valid ✔).
              </div>
              <div class="lang-ru" style="font-size:0.82rem; margin-top:4px;">
                Большая: Ни один круг (M) не есть многоугольник (P) [E]<br>
                Меньшая: Некоторые фигуры (S) — круги (M) [I]<br>
                <strong>Решение:</strong> Фигура 1, Модус EIO (Ferio) ⟹ ∴ Некоторые фигуры не суть многоугольники (Правильно ✔).
              </div>
            </div>
            <div class="card">
              <h5>Exercise 8: All philosophers are thinkers; Some humans are not thinkers</h5>
              <div class="lang-en" style="font-size:0.82rem; margin-top:4px;">
                Major: All philosophers (P) are thinkers (M) [A]<br>
                Minor: Some humans (S) are not thinkers (M) [O]<br>
                <strong>Solution:</strong> Fig 2, Mood AOO (Baroco) ⟹ ∴ Some humans are not philosophers (Valid ✔).
              </div>
              <div class="lang-ru" style="font-size:0.82rem; margin-top:4px;">
                Большая: Все философы (P) — мыслители (M) [A]<br>
                Меньшая: Некоторые люди (S) не суть мыслители (M) [O]<br>
                <strong>Решение:</strong> Фигура 2, Модус AOO (Baroco) ⟹ ∴ Некоторые люди не суть философы (Правильно ✔).
              </div>
            </div>
            <div class="card">
              <h5>Exercise 9: Some students are athletes; Some students are musicians</h5>
              <div class="lang-en" style="font-size:0.82rem; margin-top:4px;">
                Major: Some students (M) are athletes (P) [I]<br>
                Minor: Some students (M) are musicians (S) [I]<br>
                <strong>Solution:</strong> Fig 3, Mood III ⟹ Two Particular Premises (Invalid ✖).
              </div>
              <div class="lang-ru" style="font-size:0.82rem; margin-top:4px;">
                Большая: Некоторые студенты (M) — спортсмены (P) [I]<br>
                Меньшая: Некоторые студенты (M) — музыканты (S) [I]<br>
                <strong>Решение:</strong> Фигура 3, Модус III ⟹ Две частные посылки не дают вывода (Недействителен ✖).
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_27():
    return """
      {
        id: 27,
        part: "Part V — Practice & Revision",
        partRu: "Часть V — Практика и повторение",
        titleEn: "Practical Exercises: Set C (Exercises 11–14)",
        titleRu: "Практические упражнения: Набор C (Задачи 11–14)",
        titleAr: "تدريبات عملية تطبيقية: المجموعة الثالثة (١١ - ١٤)",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part V — Practice & Revision</span><span class="lang-ru">Часть V — Практика и повторение</span></div>
              <div class="slide-title-en"><span class="lang-en">Exercises: Set C</span><span class="lang-ru">Задачи: Набор C (11–14)</span></div>
            </div>
            <div class="slide-title-ar">التطبيقات العملية: تمارين متقدمة</div>
          </div>
          <div class="grid-2">
            <div class="card">
              <h5>Exercise 11: No reptile is warm-blooded; All snakes are reptiles</h5>
              <div class="lang-en" style="font-size:0.82rem; margin-top:4px;">
                Major: No reptile (M) is warm-blooded (P) [E]<br>
                Minor: All snakes (S) are reptiles (M) [A]<br>
                <strong>Solution:</strong> Fig 1, Mood EAE (Celarent) ⟹ ∴ No snake is warm-blooded (Valid ✔).
              </div>
              <div class="lang-ru" style="font-size:0.82rem; margin-top:4px;">
                Большая: Ни одна рептилия (M) не теплокровна (P) [E]<br>
                Меньшая: Все змеи (S) — рептилии (M) [A]<br>
                <strong>Решение:</strong> Фигура 1, Модус EAE (Celarent) ⟹ ∴ Ни одна змея не теплокровна (Правильно ✔).
              </div>
            </div>
            <div class="card">
              <h5>Exercise 12: All poets are writers; Some writers are novelists</h5>
              <div class="lang-en" style="font-size:0.82rem; margin-top:4px;">
                Major: All poets (P) are writers (M) [A]<br>
                Minor: Some novelists (S) are writers (M) [I]<br>
                <strong>Solution:</strong> Fig 2, Mood AI? ⟹ Two affirmative premises in Figure 2! Undistributed Middle (Invalid ✖).
              </div>
              <div class="lang-ru" style="font-size:0.82rem; margin-top:4px;">
                Большая: Все поэты (P) — писатели (M) [A]<br>
                Меньшая: Некоторые романисты (S) — писатели (M) [I]<br>
                <strong>Решение:</strong> Фигура 2, Модус AI? ⟹ Две утвердительные посылки во 2-й фигуре! Нераспределенный средний термин (Недействителен ✖).
              </div>
            </div>
            <div class="card">
              <h5>Exercise 13: All roses are flowers; All roses have thorns</h5>
              <div class="lang-en" style="font-size:0.82rem; margin-top:4px;">
                Major: All roses (M) are flowers (P) [A]<br>
                Minor: All roses (M) have thorns (S) [A]<br>
                <strong>Solution:</strong> Fig 3, Mood AAI (Darapti) ⟹ ∴ Some thorny plants are flowers (Valid ✔).
              </div>
              <div class="lang-ru" style="font-size:0.82rem; margin-top:4px;">
                Большая: Все розы (M) — цветы (P) [A]<br>
                Меньшая: Все розы (M) колючи (S) [A]<br>
                <strong>Решение:</strong> Фигура 3, Модус AAI (Darapti) ⟹ ∴ Нечто колючее есть цветок (Правильно ✔).
              </div>
            </div>
            <div class="card">
              <h5>Exercise 14: All stars are suns; No planet is a sun</h5>
              <div class="lang-en" style="font-size:0.82rem; margin-top:4px;">
                Major: All stars (P) are suns (M) [A]<br>
                Minor: No planet (S) is a sun (M) [E]<br>
                <strong>Solution:</strong> Fig 2, Mood AEE (Camestres) ⟹ ∴ No planet is a star (Valid ✔).
              </div>
              <div class="lang-ru" style="font-size:0.82rem; margin-top:4px;">
                Большая: Все звезды (P) — солнца (M) [A]<br>
                Меньшая: Ни одна планета (S) не есть солнце (M) [E]<br>
                <strong>Решение:</strong> Фигура 2, Модус AEE (Camestres) ⟹ ∴ Ни одна планета не есть звезда (Правильно ✔).
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_28():
    return """
      {
        id: 28,
        part: "Part V — Practice & Revision",
        partRu: "Часть V — Практика и повторение",
        titleEn: "Comprehensive Summary & Synthesis",
        titleRu: "Итоговый синтез и методологическое резюме",
        titleAr: "الخلاصة الكلية والتركيب المنهجي",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part V — Practice & Revision</span><span class="lang-ru">Часть V — Практика и повторение</span></div>
              <div class="slide-title-en"><span class="lang-en">Comprehensive Summary</span><span class="lang-ru">Итоговый синтез курса</span></div>
            </div>
            <div class="slide-title-ar">الخلاصة الكلية لقوانين الأشكال</div>
          </div>
          <div class="grid-2">
            <div class="card highlight-navy">
              <h4>5-Step Syllogistic Algorithm | خوارزمية الفحص الصوري</h4>
              <ol style="margin-left:20px; font-size:0.85rem; line-height:1.65; margin-top:6px;">
                <li><span class="lang-en"><strong>Locate the Three Terms:</strong> Identify S (minor), P (major), and M (mediating).</span><span class="lang-ru"><strong>Выделите три термина:</strong> S (субъект заключения), P (предикат заключения) и M (повторяющийся в посылках).</span></li>
                <li><span class="lang-en"><strong>Determine the Figure:</strong> By checking the position of M across both premises.</span><span class="lang-ru"><strong>Определите фигуру:</strong> По расположению термина M в посылках (1, 2, 3 или 4).</span></li>
                <li><span class="lang-en"><strong>Check General Rules:</strong> Ensure at least one premise is affirmative and at least one is universal.</span><span class="lang-ru"><strong>Проверьте общие правила:</strong> Хотя бы одна посылка утвердительна и хотя бы одна общая.</span></li>
                <li><span class="lang-en"><strong>Apply Figure-Specific Rules:</strong> Verify the conditions of the identified figure.</span><span class="lang-ru"><strong>Проверьте специальные правила фигуры:</strong> Исключите специфические ошибки фигуры.</span></li>
                <li><span class="lang-en"><strong>Formulate Conclusion:</strong> Follow the weaker premise in quality and quantity.</span><span class="lang-ru"><strong>Сформулируйте вывод:</strong> Заключение следует за слабейшей посылкой.</span></li>
              </ol>
            </div>

            <div class="card highlight-turquoise">
              <h4>The 19 Productive Moods at a Glance | الضروب الـ 19</h4>
              <div style="font-size:0.86rem; line-height:1.8; margin-top:6px;">
                • <strong>Figure 1 (4):</strong> Barbara, Celarent, Darii, Ferio.<br>
                • <strong>Figure 2 (4):</strong> Cesare, Camestres, Festino, Baroco.<br>
                • <strong>Figure 3 (6):</strong> Darapti, Felapton, Disamis, Datisi, Bocardo, Ferison.<br>
                • <strong>Figure 4 (5):</strong> Bramantip, Camenes, Dimaris, Fesapo, Fresison.<br>
                <div style="border-top:1px solid var(--border); padding-top:6px; margin-top:6px; color:var(--gold-dark); font-weight:700;">
                  Total Valid Combinations: 19 out of 256 mathematically possible moods!
                </div>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_29():
    return """
      {
        id: 29,
        part: "Part V — Practice & Revision",
        partRu: "Часть V — Практика и повторение",
        titleEn: "Questions & Critical Epilogue",
        titleRu: "Вопросы для дискуссии и заключение",
        titleAr: "أسئلة للنقاش والتفكير النقدي وخاتمة",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part V — Practice & Revision</span><span class="lang-ru">Часть V — Практика и повторение</span></div>
              <div class="slide-title-en"><span class="lang-en">Questions & Discussion</span><span class="lang-ru">Вопросы для размышления</span></div>
            </div>
            <div class="slide-title-ar">أسئلة لتعميق الفهم وخاتمة الدورة</div>
          </div>
          <div class="grid-2">
            <div class="card highlight-navy">
              <h4>Critical Discussion Questions | أسئلة التفكير النقدي</h4>
              <ul style="margin-left:20px; font-size:0.85rem; line-height:1.7; margin-top:6px;">
                <li><span class="lang-en">Why did Aristotle only treat three figures, leaving the fourth to later logicians?</span><span class="lang-ru">Почему Аристотель подробно исследовал три фигуры, оставив четвертую ученикам (Теофрасту и Галену)?</span></li>
                <li><span class="lang-en">How do Euler circles provide a spatial proof of syllogistic validity?</span><span class="lang-ru">Каким образом круги Эйлера дают наглядное пространственное доказательство истинности вывода?</span></li>
                <li><span class="lang-en">Why is the Baroco (AOO-2) mood impossible to reduce by simple conversion?</span><span class="lang-ru">Почему модус Baroco (AOO-2) невозможно свести методом простого обращения?</span></li>
              </ul>
            </div>

            <div class="card highlight-gold">
              <h4>Academic Epilogue | خاتمة علمية</h4>
              <div class="lang-en" style="font-size:0.86rem; line-height:1.6; margin-top:6px;">
                <p>Mastering categorical syllogisms is not merely a historical study; it provides the rigorous foundation of logical consistency, mathematical proof, legal argumentation, and critical thinking.</p>
                <p class="arabic-text" style="font-size:1.1rem; color:var(--gold-dark); margin-top:10px; font-weight:700;">
                  «وَهَذَا آخِرُ مَا أَرَدْنَاهُ مِنْ بَيَانِ الْأَشْكَالِ الْأَرْبَعَةِ، وَالْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ».
                </p>
              </div>
              <div class="lang-ru" style="font-size:0.86rem; line-height:1.6; margin-top:6px;">
                <p>Освоение категорического силлогизма — это не просто исторический экскурс, а выработка фундаментального аппарата строгости мышления, математического доказательства, юридической аргументации и критики софизмов.</p>
                <p class="arabic-text" style="font-size:1.1rem; color:var(--gold-dark); margin-top:10px; font-weight:700;">
                  «وَهَذَا آخِرُ مَا أَرَدْنَاهُ مِنْ بَيَانِ الْأَشْكَالِ الْأَرْبَعَةِ، وَالْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ».
                </p>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_30():
    return """
      {
        id: 30,
        part: "Part VI — Advanced Reductions & Visual Modeling",
        partRu: "Часть VI — Моделирование и редукция",
        titleEn: "Euler & Venn Diagram Modeling",
        titleRu: "Геометрическое моделирование: Круги Эйлера и диаграммы Венна",
        titleAr: "التمثيل الهندسي الشامل: دوائر أويلر ومخططات فَنّ",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part VI — Visual Modeling</span><span class="lang-ru">Часть VI — Моделирование и редукция</span></div>
              <div class="slide-title-en"><span class="lang-en">Euler & Venn Diagrams</span><span class="lang-ru">Круги Эйлера и диаграммы Венна</span></div>
            </div>
            <div class="slide-title-ar">التمثيل الهندسي الرياضي لقضايا القياس</div>
          </div>
          <div class="grid-2">
            <div class="card highlight-navy">
              <h4>Euler Circles (دوائر أويلر)</h4>
              <div class="lang-en" style="font-size:0.85rem; line-height:1.6; margin-top:6px;">
                <p>Euler circles represent <strong>actual class containment and disjointness</strong>:</p>
                <ul style="margin-left:20px; margin-top:4px;">
                  <li><strong>A (All S is P):</strong> The S circle is drawn entirely inside the P circle.</li>
                  <li><strong>E (No S is P):</strong> S and P are completely separated circles.</li>
                  <li><strong>I (Some S is P):</strong> S and P intersect; shaded or marked overlapping region.</li>
                  <li><strong>O (Some S is not P):</strong> A point exists in S outside of P.</li>
                </ul>
              </div>
              <div class="lang-ru" style="font-size:0.85rem; line-height:1.6; margin-top:6px;">
                <p>Круги Эйлера наглядно выражают <strong>реальное включение и разделение объемов понятий</strong>:</p>
                <ul style="margin-left:20px; margin-top:4px;">
                  <li><strong>A (Все S суть P):</strong> Круг S целиком находится внутри круга P.</li>
                  <li><strong>E (Ни одно S не есть P):</strong> Круги S и P полностью изолированы друг от друга.</li>
                  <li><strong>I (Некоторые S суть P):</strong> Круги S и P пересекаются.</li>
                  <li><strong>O (Некоторые S не суть P):</strong> В объеме S существует область вне круга P.</li>
                </ul>
              </div>
            </div>

            <div class="card highlight-turquoise">
              <h4>Three-Circle Venn Diagrams (مخططات فَنّ الثلاثية)</h4>
              <div class="lang-en" style="font-size:0.85rem; line-height:1.6; margin-top:6px;">
                <p>Venn diagrams use three mutually overlapping circles (S, P, M) dividing space into 8 distinct zones:</p>
                <ul style="margin-left:20px; margin-top:4px;">
                  <li><strong>Shading:</strong> Indicates that a specific region is completely empty (no members).</li>
                  <li><strong>Marking 'X':</strong> Indicates that a region definitely contains at least one entity.</li>
                  <li><strong>Validity Criterion:</strong> If diagramming the premises automatically diagrams the conclusion without any extra marking, the syllogism is unconditionally valid!</li>
                </ul>
              </div>
              <div class="lang-ru" style="font-size:0.85rem; line-height:1.6; margin-top:6px;">
                <p>Диаграммы Венна используют три взаимно пересекающихся круга (S, P, M), делящих пространство на 8 зон:</p>
                <ul style="margin-left:20px; margin-top:4px;">
                  <li><strong>Штриховка:</strong> Обозначает, что соответствующая область пуста (нет элементов).</li>
                  <li><strong>Знак 'X':</strong> Обозначает, что в данной области гарантированно есть хотя бы один элемент.</li>
                  <li><strong>Критерий истинности:</strong> Если после нанесения посылок заключение уже оказалось нанесённым на диаграмму — силлогизм безусловно верен!</li>
                </ul>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_31():
    return """
      {
        id: 31,
        part: "Part VI — Advanced Reductions & Visual Modeling",
        partRu: "Часть VI — Моделирование и редукция",
        titleEn: "The Classical Methods of Reduction",
        titleRu: "Классические методы сведения к первой фигуре",
        titleAr: "طرق رد الأشكال إلى الشكل الأول",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part VI — Reductions</span><span class="lang-ru">Часть VI — Моделирование и редукция</span></div>
              <div class="slide-title-en"><span class="lang-en">Methods of Reduction (طرق الرد)</span><span class="lang-ru">Три метода сведения (редукции)</span></div>
            </div>
            <div class="slide-title-ar">العكس المستوي وبرهان الخُلف والافتراض</div>
          </div>
          <div class="grid-3">
            <div class="card highlight-navy">
              <h4>1. Simple Conversion (العكس المستوي)</h4>
              <div class="lang-en" style="font-size:0.82rem; line-height:1.55; margin-top:6px;">
                Direct conversion of premises to match Figure 1 (M–P, S–M).<br>
                • Universal Negative (E) converts to E: "No A is B" $\iff$ "No B is A".<br>
                • Universal Affirmative (A) converts by limitation to I.<br>
                • Particular Affirmative (I) converts to I.<br>
                • Particular Negative (O) <strong>cannot be converted</strong>!
              </div>
              <div class="lang-ru" style="font-size:0.82rem; line-height:1.55; margin-top:6px;">
                Прямое обращение посылок для приведения к структуре 1-й фигуры (M–P, S–M).<br>
                • Общеотрицательное (E) обращается в E: «Ни одно A не есть B» $\iff$ «Ни одно B не есть A».<br>
                • Общеутвердительное (A) обращается с ограничением в I.<br>
                • Частноутвердительное (I) обращается в I.<br>
                • Частноотрицательное (O) <strong>обращению НЕ подлежит</strong>!
              </div>
            </div>

            <div class="card highlight-turquoise">
              <h4>2. Reductio ad Absurdum (برهان الخُلف)</h4>
              <div class="lang-en" style="font-size:0.82rem; line-height:1.55; margin-top:6px;">
                Used when a premise is O (Baroco and Bocardo):<br>
                Assume the contradictory of the conclusion is true.<br>
                Combine that assumption with one granted premise in Figure 1.<br>
                Deduce a conclusion that directly contradicts the other granted premise!<br>
                ∴ The assumption is impossible $\implies$ Original conclusion is true.
              </div>
              <div class="lang-ru" style="font-size:0.82rem; line-height:1.55; margin-top:6px;">
                Применяется, когда посылка суждение O (Baroco и Bocardo):<br>
                Допускаем истинность противоречащего суждения.<br>
                Объединяем допущение с одной из истинных посылок в 1-й фигуре.<br>
                Получаем следствие, прямо противоречащее второй истинной посылке!<br>
                ∴ Допущение ложно $\implies$ Исходное заключение доказано.
              </div>
            </div>

            <div class="card highlight-gold">
              <h4>3. Ecthesis / Exposition (الافتراض)</h4>
              <div class="lang-en" style="font-size:0.82rem; line-height:1.55; margin-top:6px;">
                Avicenna's intuitive proof method:<br>
                Isolates a specific individual or subclass ($d$) falling under the subject.<br>
                Shows that $d$ possesses both properties P and S simultaneously.<br>
                Concludes that an existential overlap necessarily exists: "Some S is P".
              </div>
              <div class="lang-ru" style="font-size:0.82rem; line-height:1.55; margin-top:6px;">
                Метод Ибн Сины (выделение индивида):<br>
                Выделяется конкретный существующий индивид или подмножество ($d$).<br>
                Показывается, что $d$ одновременно обладает свойствами P и S.<br>
                Делается вывод о наличии реального пересечения: «Некоторые S суть P».
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_32():
    return """
      {
        id: 32,
        part: "Part VI — Advanced Reductions & Visual Modeling",
        partRu: "Часть VI — Моделирование и редукция",
        titleEn: "Step-by-Step Proofs: Baroco & Bocardo",
        titleRu: "Пошаговые доказательства от противного: Бароко и Бокардо",
        titleAr: "التطبيق البرهاني لبرهان الخُلف: إثبات باروكو وبوكاردو",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part VI — Formal Proofs</span><span class="lang-ru">Часть VI — Моделирование и редукция</span></div>
              <div class="slide-title-en"><span class="lang-en">Proofs of Baroco & Bocardo</span><span class="lang-ru">Доказательства модусов Baroco и Bocardo</span></div>
            </div>
            <div class="slide-title-ar">برهان الخُلف لرد باروكو وبوكاردو إلى باربرا</div>
          </div>
          <div class="grid-2">
            <div class="card highlight-navy">
              <h4>Proof of Baroco (AOO-2) via Barbara</h4>
              <div class="lang-en">
                <div style="font-size:0.82rem; margin-top:4px;">
                  <strong>Given:</strong> Major: All P is M (A). Minor: Some S is not M (O).<br>
                  <strong>To Prove:</strong> ∴ Some S is not P (O).
                </div>
                <div class="step-box" style="margin-top:8px;">
                  <strong>Step 1:</strong> Assume conclusion is false $\implies$ Its contradictory is true: <strong>All S is P</strong> (A).
                </div>
                <div class="step-box">
                  <strong>Step 2:</strong> Combine Assumption with original Major in Figure 1:<br>
                  • Major: All P is M (A) [Granted]<br>
                  • Minor: All S is P (A) [Assumption]
                </div>
                <div class="step-box">
                  <strong>Step 3:</strong> Deduce via Barbara (AAA-1): <strong>All S is M</strong> (A).
                </div>
                <div class="step-box" style="border-left-color:#C53030; background:#FFF5F5;">
                  <strong>Step 4: Impossibility!</strong> "All S is M" directly contradicts the granted Minor: <em>"Some S is not M"</em> (O)!<br>
                  ∴ The assumption is false $\implies$ Original conclusion <strong>Some S is not P</strong> is definitively true. $\blacksquare$
                </div>
              </div>
              <div class="lang-ru">
                <div style="font-size:0.82rem; margin-top:4px;">
                  <strong>Дано:</strong> Большая: Все P суть M (A). Меньшая: Некоторые S не суть M (O).<br>
                  <strong>Требуется доказать:</strong> ∴ Некоторые S не суть P (O).
                </div>
                <div class="step-box" style="margin-top:8px;">
                  <strong>Шаг 1:</strong> Допустим, заключение ложно $\implies$ Истинно противоречащее: <strong>Все S суть P</strong> (A).
                </div>
                <div class="step-box">
                  <strong>Шаг 2:</strong> Соединим допущение с исходной большей посылкой в 1-й фигуре:<br>
                  • Большая: Все P суть M (A) [Исходная]<br>
                  • Меньшая: Все S суть P (A) [Допущение]
                </div>
                <div class="step-box">
                  <strong>Шаг 3:</strong> По модусу Barbara (AAA-1) выводим: <strong>Все S суть M</strong> (A).
                </div>
                <div class="step-box" style="border-left-color:#C53030; background:#FFF5F5;">
                  <strong>Шаг 4: Противоречие!</strong> «Все S суть M» прямо противоречит истинной исходной меньшей посылке: <em>«Некоторые S не суть M»</em> (O)!<br>
                  ∴ Допущение ложно $\implies$ Исходное заключение <strong>Некоторые S не суть P</strong> истинно. $\blacksquare$
                </div>
              </div>
            </div>

            <div class="card highlight-turquoise">
              <h4>Proof of Bocardo (OAO-3) via Barbara</h4>
              <div class="lang-en">
                <div style="font-size:0.82rem; margin-top:4px;">
                  <strong>Given:</strong> Major: Some M is not P (O). Minor: All M is S (A).<br>
                  <strong>To Prove:</strong> ∴ Some S is not P (O).
                </div>
                <div class="step-box" style="margin-top:8px;">
                  <strong>Step 1:</strong> Assume conclusion is false $\implies$ Its contradictory is true: <strong>All S is P</strong> (A).
                </div>
                <div class="step-box">
                  <strong>Step 2:</strong> Combine Assumption with original Minor in Figure 1:<br>
                  • Major: All S is P (A) [Assumption]<br>
                  • Minor: All M is S (A) [Granted]
                </div>
                <div class="step-box">
                  <strong>Step 3:</strong> Deduce via Barbara (AAA-1): <strong>All M is P</strong> (A).
                </div>
                <div class="step-box" style="border-left-color:#C53030; background:#FFF5F5;">
                  <strong>Step 4: Impossibility!</strong> "All M is P" directly contradicts the granted Major: <em>"Some M is not P"</em> (O)!<br>
                  ∴ The assumption is false $\implies$ Original conclusion <strong>Some S is not P</strong> is definitively true. $\blacksquare$
                </div>
              </div>
              <div class="lang-ru">
                <div style="font-size:0.82rem; margin-top:4px;">
                  <strong>Дано:</strong> Большая: Некоторые M не суть P (O). Меньшая: Все M суть S (A).<br>
                  <strong>Требуется доказать:</strong> ∴ Некоторые S не суть P (O).
                </div>
                <div class="step-box" style="margin-top:8px;">
                  <strong>Шаг 1:</strong> Допустим, заключение ложно $\implies$ Истинно противоречащее: <strong>Все S суть P</strong> (A).
                </div>
                <div class="step-box">
                  <strong>Шаг 2:</strong> Соединим допущение с исходной меньшей посылкой в 1-й фигуре:<br>
                  • Большая: Все S суть P (A) [Допущение]<br>
                  • Меньшая: Все M суть S (A) [Исходная]
                </div>
                <div class="step-box">
                  <strong>Шаг 3:</strong> По модусу Barbara (AAA-1) выводим: <strong>Все M суть P</strong> (A).
                </div>
                <div class="step-box" style="border-left-color:#C53030; background:#FFF5F5;">
                  <strong>Шаг 4: Противоречие!</strong> «Все M суть P» прямо противоречит исходной истинной большей посылке: <em>«Некоторые M не суть P»</em> (O)!<br>
                  ∴ Допущение ложно $\implies$ Исходное заключение <strong>Некоторые S не суть P</strong> истинно. $\blacksquare$
                </div>
              </div>
            </div>
          </div>
        `
      }
    """

print("Part 5 (Slides 26 to 32) compiled.")
