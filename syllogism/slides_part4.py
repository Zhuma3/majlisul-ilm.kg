# Part 4 of 32 bilingual slides generator (Slides 19 to 25)

def get_slide_19():
    return """
      {
        id: 19,
        part: "Part III — Comparative Analysis",
        partRu: "Часть III — Сравнительный анализ",
        titleEn: "Master Rules of the Four Figures",
        titleRu: "Сводная таблица специальных условий продуктивности 4-х фигур",
        titleAr: "جدول شروط الإنتاج التفصيلية للأشكال الأربعة",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part III — Comparative Analysis</span><span class="lang-ru">Часть III — Сравнительный анализ</span></div>
              <div class="slide-title-en"><span class="lang-en">Rules of the Four Figures</span><span class="lang-ru">Условия продуктивности 4-х фигур</span></div>
            </div>
            <div class="slide-title-ar">شروط الإنتاج الخاصة لكل شكل</div>
          </div>
          <table class="table-custom">
            <thead>
              <tr>
                <th><span class="lang-en">Figure</span><span class="lang-ru">Фигура</span></th>
                <th><span class="lang-en">Position of M</span><span class="lang-ru">Положение M</span></th>
                <th><span class="lang-en">Specific Conditions</span><span class="lang-ru">Специальные условия продуктивности</span></th>
                <th><span class="lang-en">Allowed Conclusions</span><span class="lang-ru">Возможные выводы</span></th>
                <th><span class="lang-en">Valid Moods</span><span class="lang-ru">Модусы</span></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>1st (الأول)</strong></td>
                <td><span class="term-badge term-m">M</span>–<span class="term-badge term-p">P</span> / <span class="term-badge term-s">S</span>–<span class="term-badge term-m">M</span></td>
                <td>
                  <span class="lang-en">1. Minor must be Affirmative (إيجاب الصغرى)<br>2. Major must be Universal (كلية الكبرى)</span>
                  <span class="lang-ru">1. Меньшая посылка утвердительная<br>2. Большая посылка общая</span>
                </td>
                <td><strong>All 4: A, E, I, O</strong></td>
                <td>4 (AAA, EAE, AII, EIO)</td>
              </tr>
              <tr>
                <td><strong>2nd (الثاني)</strong></td>
                <td><span class="term-badge term-p">P</span>–<span class="term-badge term-m">M</span> / <span class="term-badge term-s">S</span>–<span class="term-badge term-m">M</span></td>
                <td>
                  <span class="lang-en">1. Quality must differ (اختلاف الكيف)<br>2. Major must be Universal (كلية الكبرى)</span>
                  <span class="lang-ru">1. Разное качество посылок (+ и -)<br>2. Большая посылка общая</span>
                </td>
                <td><strong>Negatives only: E, O</strong></td>
                <td>4 (EAE, AEE, EIO, AOO)</td>
              </tr>
              <tr>
                <td><strong>3rd (الثالث)</strong></td>
                <td><span class="term-badge term-m">M</span>–<span class="term-badge term-p">P</span> / <span class="term-badge term-m">M</span>–<span class="term-badge term-s">S</span></td>
                <td>
                  <span class="lang-en">1. Minor must be Affirmative (إيجاب الصغرى)<br>2. At least one premise Universal</span>
                  <span class="lang-ru">1. Меньшая посылка утвердительная<br>2. Хотя бы одна посылка общая</span>
                </td>
                <td><strong>Particulars only: I, O</strong></td>
                <td>6 (AAI, EAO, IAI, AII, OAO, EIO)</td>
              </tr>
              <tr>
                <td><strong>4th (الرابع)</strong></td>
                <td><span class="term-badge term-p">P</span>–<span class="term-badge term-m">M</span> / <span class="term-badge term-m">M</span>–<span class="term-badge term-s">S</span></td>
                <td>
                  <span class="lang-en">No two weaknesses (عدم اجتماع الخستين). If Major affirmative, Minor universal; If Minor affirmative, conclusion particular; If either negative, Major universal.</span>
                  <span class="lang-ru">Недопустимость двух слабостей. Если большая утвердительная, меньшая общая; если меньшая утвердительная, вывод частный; если есть отрицание, большая общая.</span>
                </td>
                <td><strong>AEE, AAI, IAI, EAO, EIO</strong></td>
                <td>5 (AAI, AEE, IAI, EAO, EIO)</td>
              </tr>
            </tbody>
          </table>
        `
      }
    """

def get_slide_20():
    return """
      {
        id: 20,
        part: "Part III — Comparative Analysis",
        partRu: "Часть III — Сравнительный анализ",
        titleEn: "Master Comparative Matrix of All Four Figures",
        titleRu: "Сравнительная матрица всех четырех фигур",
        titleAr: "المصفوفة المقارنة الشاملة لخصائص الأشكال",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part III — Comparative Analysis</span><span class="lang-ru">Часть III — Сравнительный анализ</span></div>
              <div class="slide-title-en"><span class="lang-en">Comparative Matrix</span><span class="lang-ru">Сравнительная матрица 4-х фигур</span></div>
            </div>
            <div class="slide-title-ar">المقارنة المعيارية في الوظيفة والإنتاج</div>
          </div>
          <table class="table-custom">
            <thead>
              <tr>
                <th><span class="lang-en">Figure</span><span class="lang-ru">Фигура</span></th>
                <th><span class="lang-en">Epistemological Role</span><span class="lang-ru">Эпистемологическая роль</span></th>
                <th><span class="lang-en">Naturalness</span><span class="lang-ru">Естественность</span></th>
                <th><span class="lang-en">Primary Scientific Field</span><span class="lang-ru">Основная сфера применения</span></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Figure 1 (الأول)</strong></td>
                <td><span class="lang-en">Foundation of Demonstrative Science (برهان العلوم)</span><span class="lang-ru">Основа доказательных наук (аксиоматика)</span></td>
                <td><span style="color:#27AE60; font-weight:700;">Most Natural (ميزان الفطرة)</span></td>
                <td><span class="lang-en">Mathematics, Theology (العقائد), Universal Law</span><span class="lang-ru">Математика, теология (акыда), общие законы</span></td>
              </tr>
              <tr>
                <td><strong>Figure 2 (الثاني)</strong></td>
                <td><span class="lang-en">Discrimination & Refutation of Identity (التمييز والسلب)</span><span class="lang-ru">Различение видов и опровержение тождества</span></td>
                <td><span style="color:#2980B9; font-weight:700;">High (قريب من الطبع)</span></td>
                <td><span class="lang-en">Taxonomy, Diagnosis, Negative Proofs (التنزيه)</span><span class="lang-ru">Классификация, диагностика, апофатическое богословие</span></td>
              </tr>
              <tr>
                <td><strong>Figure 3 (الثالث)</strong></td>
                <td><span class="lang-en">Exceptions & Counterexamples (النقض والأمثلة)</span><span class="lang-ru">Приведение контрпримеров и опровержение обобщений</span></td>
                <td><span style="color:#D35400; font-weight:700;">Moderate (متوسط)</span></td>
                <td><span class="lang-en">Jurisprudence (الفقه), Empirical Observation</span><span class="lang-ru">Юриспруденция (фикх), эмпирические наблюдения</span></td>
              </tr>
              <tr>
                <td><strong>Figure 4 (الرابع)</strong></td>
                <td><span class="lang-en">Inverted Classification (التصنيف المعكوس)</span><span class="lang-ru">Инвертированная классификация</span></td>
                <td><span style="color:#C0392B; font-weight:700;">Least Natural (أبعدها عن الطبع)</span></td>
                <td><span class="lang-en">Formal Logic Exercises, Reduction Drills</span><span class="lang-ru">Логические упражнения, тренинг редукции</span></td>
              </tr>
            </tbody>
          </table>
        `
      }
    """

def get_slide_21():
    return """
      {
        id: 21,
        part: "Part III — Comparative Analysis",
        partRu: "Часть III — Сравнительный анализ",
        titleEn: "Common Syllogistic Errors & Fallacies",
        titleRu: "Типичные формальные ошибки силлогизма",
        titleAr: "المغالطات الصورية الشائعة في الأقيسة الحملية",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part III — Comparative Analysis</span><span class="lang-ru">Часть III — Сравнительный анализ</span></div>
              <div class="slide-title-en"><span class="lang-en">Common Syllogistic Errors</span><span class="lang-ru">Типичные логические ошибки</span></div>
            </div>
            <div class="slide-title-ar">المزالق الثمانية في الاستدلال الصوري</div>
          </div>
          <div class="grid-2">
            <div class="card" style="border-left:4px solid #C0392B;">
              <h5 style="color:#C0392B;">1. Undistributed Middle (عدم استغراق الأوسط)</h5>
              <p style="font-size:0.83rem; line-height:1.5;">
                <span class="lang-en">M is not distributed in either premise. The premises never refer to all members of M, so S and P may relate to completely disjoint subsets!</span>
                <span class="lang-ru">Средний термин M не распределен ни разу. Посылки говорят о разных частях объема M, поэтому между S и P нет гарантированной связи!</span>
              </p>
            </div>
            <div class="card" style="border-left:4px solid #C0392B;">
              <h5 style="color:#C0392B;">2. Illicit Major / Minor (الاستغراق غير المشروع)</h5>
              <p style="font-size:0.83rem; line-height:1.5;">
                <span class="lang-en">A term is distributed in the conclusion without having been distributed in its premise. You cannot conclude about ALL when you only asserted about SOME!</span>
                <span class="lang-ru">Термин распределен в заключении, не будучи распределен в своей посылке. Нельзя судить обо ВСЕХ, зная лишь о НЕКОТОРЫХ!</span>
              </p>
            </div>
            <div class="card" style="border-left:4px solid #C0392B;">
              <h5 style="color:#C0392B;">3. Two Negative Premises (الإنتاج من سالبتين)</h5>
              <p style="font-size:0.83rem; line-height:1.5;">
                <span class="lang-en">Negative premises sever all connections between S, P, and M. Separation from a middle term gives zero information about whether S and P overlap.</span>
                <span class="lang-ru">Две отрицательные посылки полностью разрывают связь между терминами. Отделение от среднего термина не говорит, пересекаются ли S и P между собой.</span>
              </p>
            </div>
            <div class="card" style="border-left:4px solid #C0392B;">
              <h5 style="color:#C0392B;">4. Two Particular Premises (الإنتاج من جزئيتين)</h5>
              <p style="font-size:0.83rem; line-height:1.5;">
                <span class="lang-en">Particular premises never guarantee that the "some" spoken of in one premise is the same "some" spoken of in the other.</span>
                <span class="lang-ru">Две частные посылки никогда не гарантируют, что «некоторые», упомянутые в одной посылке — это те же самые «некоторые» из другой.</span>
              </p>
            </div>
          </div>
        `
      }
    """

def get_slide_22():
    return """
      {
        id: 22,
        part: "Part III — Comparative Analysis",
        partRu: "Часть III — Сравнительный анализ",
        titleEn: "General Rules of Syllogistic Validity",
        titleRu: "Общие правила истинности категорического силлогизма",
        titleAr: "القواعد العامة لإنتاج القياس الحملي",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part III — Comparative Analysis</span><span class="lang-ru">Часть III — Сравнительный анализ</span></div>
              <div class="slide-title-en"><span class="lang-en">General Rules of Validity</span><span class="lang-ru">Общие правила категорического силлогизма</span></div>
            </div>
            <div class="slide-title-ar">القواعد الكلية الحاكمة لجميع الأشكال</div>
          </div>
          <div class="grid-2">
            <div class="card highlight-navy">
              <h4>Rules of Quantity & Distribution | قواعد الاستغراق والكم</h4>
              <ol style="margin-left:20px; font-size:0.85rem; line-height:1.65; margin-top:6px;">
                <li><span class="lang-en"><strong>Exactly Three Terms:</strong> S, P, and M in the same univocal meaning (no equivocation / اشتراك لفظي).</span><span class="lang-ru"><strong>Ровно три термина:</strong> S, P и M в строго однозначном смысле (без двусмысленности).</span></li>
                <li><span class="lang-en"><strong>Middle Term Must Be Distributed:</strong> At least once in the premises.</span><span class="lang-ru"><strong>Средний термин должен быть распределен:</strong> Хотя бы один раз в посылках.</span></li>
                <li><span class="lang-en"><strong>No Term Distributed in Conclusion:</strong> Unless distributed in its premise (No illicit leap).</span><span class="lang-ru"><strong>Никакой термин не распределяется в заключении:</strong> Если он не был распределен в посылке.</span></li>
              </ol>
            </div>

            <div class="card highlight-gold">
              <h4>Rules of Quality & Consequence | قواعد الكيف والتبعية</h4>
              <ol style="margin-left:20px; font-size:0.85rem; line-height:1.65; margin-top:6px;">
                <li><span class="lang-en"><strong>No Conclusion from Two Negatives:</strong> لا إنتاج من سالبتين.</span><span class="lang-ru"><strong>Из двух отрицательных посылок вывод не следует:</strong> لا إنتاج من سالبتين.</span></li>
                <li><span class="lang-en"><strong>Conclusion Follows the Weaker Premise:</strong> النتيجة تتبع أخس المقدمتين (Negative over affirmative; Particular over universal).</span><span class="lang-ru"><strong>Вывод следует за более слабой посылкой:</strong> (Отрицание слабее утверждения; Частное слабее общего).</span></li>
                <li><span class="lang-en"><strong>Two Affirmative Premises:</strong> Yield an Affirmative conclusion exclusively.</span><span class="lang-ru"><strong>Две утвердительные посылки:</strong> Дают исключительно утвердительное заключение.</span></li>
              </ol>
            </div>
          </div>
        `
      }
    """

def get_slide_23():
    return """
      {
        id: 23,
        part: "Part IV — Classical Textual Foundation",
        partRu: "Часть IV — Первоисточник",
        titleEn: "Al-Sullam al-Munawraq: Classical Foundation",
        titleRu: "«Ас-Суллам аль-Мунаврак»: Текстологическая основа",
        titleAr: "السلم المنورق: التأصيل المتني الموثق",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part IV — Classical Text</span><span class="lang-ru">Часть IV — Первоисточник</span></div>
              <div class="slide-title-en"><span class="lang-en">Al-Sullam al-Munawraq (السلم المنورق)</span><span class="lang-ru">«Ас-Суллам аль-Мунаврак» имама аль-Ахдари</span></div>
            </div>
            <div class="slide-title-ar">نظم الإمام الأخضري (ت 983 هـ)</div>
          </div>
          <div class="grid-2">
            <div class="card highlight">
              <div class="arabic-text" style="font-size:1.15rem; font-weight:700; color:var(--navy); line-height:2; text-align:center;">
                الشَّكْلُ عِنْدَهُمْ هُوَ الْهَيْئَةُ الْحَاصِلَهْ ... مِنْ غَيْرِ أَنْ تُعْتَبَرَ السُّورِيَّهْ<br>
                مِنْ حَمْلٍ أَوْ وَضْعٍ لِذَا الْأَوْسَطِ فِي ... مَقَامِهِ، فَهْيَ أَرْبَعٌ تُفِي<br>
                حَمْلٌ بِصُغْرَى، وَضْعُهُ بِكُبْرَى ... يُدْعَى بِشَكْلٍ أَوَّلٍ وَيُدْرَى<br>
                وَحَمْلُهُ فِي الْكُلِّ ثَانٍ، وَعُكِسْ ... فِي ثَالِثٍ، وَرَابِعٌ قَدِ انْتَكَسْ
              </div>
            </div>

            <div class="card highlight-turquoise">
              <div class="lang-en">
                <h4>Scholarly Translation & Exposition</h4>
                <p style="font-size:0.86rem; line-height:1.6; margin-top:4px;">
                  <em>"A figure to them is the structural form obtained, without considering the quantifier; from the middle term's role as predicate or subject in its place. These are four complete figures: Predicate in minor, subject in major is known as the First. Predicate in both is the Second; reversed (subject in both) is the Third; and the Fourth is inverted."</em>
                </p>
                <div style="font-size:0.8rem; color:var(--muted); margin-top:8px; border-top:1px dashed var(--border); padding-top:6px;">
                  Source: <em>Sharh al-Sullam</em> by Shaykh Ahmad al-Damanhuri (d. 1192 AH) and al-Bajuri.
                </div>
              </div>
              <div class="lang-ru">
                <h4>Академический перевод и комментарий</h4>
                <p style="font-size:0.86rem; line-height:1.6; margin-top:4px;">
                  <em>«Фигура у логиков — это форма строения, получаемая без учета квантора суждения, из роли среднего термина как предиката или субъекта. Таковых полных четыре фигуры: предикат в меньшей, субъект в большей — именуется Первой. Предикат в обеих — Вторая; обратная ей (субъект в обеих) — Третья; а Четвертая — инвертированная».</em>
                </p>
                <div style="font-size:0.8rem; color:var(--muted); margin-top:8px; border-top:1px dashed var(--border); padding-top:6px;">
                  Источник: «Идах аль-Мубхам» шейха ад-Даманхури (1192 г.х.) и комментарии имама аль-Баджури.
                </div>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_24():
    return """
      {
        id: 24,
        part: "Part V — Practice & Revision",
        partRu: "Часть V — Практика и повторение",
        titleEn: "Memory Techniques & Mental Maps",
        titleRu: "Мнемоника и ментальные карты для запоминания",
        titleAr: "تقنيات التذكر والخرائط الذهنية للأشكال",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part V — Practice & Revision</span><span class="lang-ru">Часть V — Практика и повторение</span></div>
              <div class="slide-title-en"><span class="lang-en">Memory Techniques & Maps</span><span class="lang-ru">Мнемонические карты фигур</span></div>
            </div>
            <div class="slide-title-ar">الخريطة الذهنية لضبط مواضع الأوسط</div>
          </div>
          <div class="grid-4">
            <div class="card highlight-navy" style="text-align:center;">
              <h4 style="color:var(--navy);">Fig 1: Center Bridge</h4>
              <div style="font-size:2rem; margin:8px 0; color:var(--turquoise);">↘</div>
              <div class="lang-en" style="font-size:0.8rem;">Subject in Major, Predicate in Minor. Downward forward stroke.</div>
              <div class="lang-ru" style="font-size:0.8rem;">Субъект в большей, предикат в меньшей. Диагональ вниз вправо.</div>
            </div>
            <div class="card highlight-turquoise" style="text-align:center;">
              <h4 style="color:var(--turquoise);">Fig 2: Right Wall</h4>
              <div style="font-size:2rem; margin:8px 0; color:var(--navy);">⫸</div>
              <div class="lang-en" style="font-size:0.8rem;">Predicate in Both. M is on the right side of both premises.</div>
              <div class="lang-ru" style="font-size:0.8rem;">Предикат в обеих. M стоит справа в обеих посылках.</div>
            </div>
            <div class="card highlight-gold" style="text-align:center;">
              <h4 style="color:var(--gold-dark);">Fig 3: Left Pillar</h4>
              <div style="font-size:2rem; margin:8px 0; color:var(--gold);">⫷</div>
              <div class="lang-en" style="font-size:0.8rem;">Subject in Both. M is on the left side of both premises.</div>
              <div class="lang-ru" style="font-size:0.8rem;">Субъект в обеих. M стоит слева (субъектом) в обеих посылках.</div>
            </div>
            <div class="card" style="border-top:4px solid #8E44AD; text-align:center;">
              <h4 style="color:#8E44AD;">Fig 4: Inverse Zigzag</h4>
              <div style="font-size:2rem; margin:8px 0; color:#8E44AD;">↗</div>
              <div class="lang-en" style="font-size:0.8rem;">Predicate in Major, Subject in Minor. Backward diagonal stroke.</div>
              <div class="lang-ru" style="font-size:0.8rem;">Предикат в большей, субъект в меньшей. Обратная диагональ.</div>
            </div>
          </div>
        `
      }
    """

def get_slide_25():
    return """
      {
        id: 25,
        part: "Part V — Practice & Revision",
        partRu: "Часть V — Практика и повторение",
        titleEn: "Practical Exercises: Set A (Exercises 1–5)",
        titleRu: "Практические упражнения: Набор А (Задачи 1–5)",
        titleAr: "تدريبات عملية تطبيقية: المجموعة الأولى (١ - ٥)",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part V — Practice & Revision</span><span class="lang-ru">Часть V — Практика и повторение</span></div>
              <div class="slide-title-en"><span class="lang-en">Exercises: Set A</span><span class="lang-ru">Задачи: Набор А (1–5)</span></div>
            </div>
            <div class="slide-title-ar">التطبيقات العملية لاختبار صحة الأقيسة</div>
          </div>
          <div class="grid-2">
            <div class="card">
              <h5>Exercise 1: All metals conduct; Copper is metal</h5>
              <div class="lang-en" style="font-size:0.82rem; margin-top:4px;">
                Major: All metals (M) conduct heat (P) [A]<br>
                Minor: All copper (S) is metal (M) [A]<br>
                <strong>Solution:</strong> Fig 1, Mood AAA (Barbara) ⟹ ∴ All copper conducts heat (Valid ✔).
              </div>
              <div class="lang-ru" style="font-size:0.82rem; margin-top:4px;">
                Большая: Все металлы (M) проводят тепло (P) [A]<br>
                Меньшая: Вся медь (S) — металл (M) [A]<br>
                <strong>Решение:</strong> Фигура 1, Модус AAA (Barbara) ⟹ ∴ Вся медь проводит тепло (Правильно ✔).
              </div>
            </div>
            <div class="card">
              <h5>Exercise 2: No mammal has gills; Whales are mammals</h5>
              <div class="lang-en" style="font-size:0.82rem; margin-top:4px;">
                Major: No mammal (M) has gills (P) [E]<br>
                Minor: All whales (S) are mammals (M) [A]<br>
                <strong>Solution:</strong> Fig 1, Mood EAE (Celarent) ⟹ ∴ No whale has gills (Valid ✔).
              </div>
              <div class="lang-ru" style="font-size:0.82rem; margin-top:4px;">
                Большая: Ни одно млекопитающее (M) не имеет жабр (P) [E]<br>
                Меньшая: Все киты (S) — млекопитающие (M) [A]<br>
                <strong>Решение:</strong> Фигура 1, Модус EAE (Celarent) ⟹ ∴ Ни один кит не имеет жабр (Правильно ✔).
              </div>
            </div>
            <div class="card">
              <h5>Exercise 3: All dogs are mammals; All cats are mammals</h5>
              <div class="lang-en" style="font-size:0.82rem; margin-top:4px;">
                Major: All dogs (P) are mammals (M) [A]<br>
                Minor: All cats (S) are mammals (M) [A]<br>
                <strong>Solution:</strong> Fig 2, Mood AAA ⟹ Undistributed Middle (Invalid ✖).
              </div>
              <div class="lang-ru" style="font-size:0.82rem; margin-top:4px;">
                Большая: Все собаки (P) — млекопитающие (M) [A]<br>
                Меньшая: Все кошки (S) — млекопитающие (M) [A]<br>
                <strong>Решение:</strong> Фигура 2, Модус AAA ⟹ Нераспределенный средний термин (Недействителен ✖).
              </div>
            </div>
            <div class="card">
              <h5>Exercise 4: No mineral is plant; All minerals are bodies</h5>
              <div class="lang-en" style="font-size:0.82rem; margin-top:4px;">
                Major: No mineral (M) is plant (P) [E]<br>
                Minor: All minerals (M) are bodies (S) [A]<br>
                <strong>Solution:</strong> Fig 3, Mood EAO (Felapton) ⟹ ∴ Some bodies are not plants (Valid ✔).
              </div>
              <div class="lang-ru" style="font-size:0.82rem; margin-top:4px;">
                Большая: Ни один минерал (M) не есть растение (P) [E]<br>
                Меньшая: Все минералы (M) — тела (S) [A]<br>
                <strong>Решение:</strong> Фигура 3, Модус EAO (Felapton) ⟹ ∴ Некоторые тела не суть растения (Правильно ✔).
              </div>
            </div>
          </div>
        `
      }
    """

print("Part 4 (Slides 19 to 25) compiled.")
