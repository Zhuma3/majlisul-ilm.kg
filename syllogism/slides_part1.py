# Part 1 of 32 bilingual slides generator (Slides 1 to 10)

def get_slide_1():
    return """
      {
        id: 1,
        part: "Frontispiece & Title",
        partRu: "Титульный лист и введение",
        titleEn: "The Four Figures of the Syllogism",
        titleRu: "Четыре фигуры силлогизма в классической логике",
        titleAr: "الأشكال الأربعة للقياس الاقتراني الحملي",
        render: () => `
          <div class="title-slide">
            <span class="badge" style="background:var(--turquoise-light); color:var(--turquoise-dark); font-weight:700; padding:6px 16px; border-radius:20px; font-size:0.85rem; margin-bottom:14px; border:1px solid var(--turquoise);">
              علم المنطق الصوري والتقليدي • Classical Formal Logic
            </span>
            <div class="lang-en">
              <h1 style="font-size:2.2rem; color:var(--navy); margin-bottom:6px;">The Four Figures of the Syllogism</h1>
              <p class="subtitle" style="font-size:0.95rem; color:var(--muted); max-width:850px; margin:0 auto 16px auto; line-height:1.6;">
                Definitions, Structural Geometry, Euler & Venn Diagram Models, Conditions of Validity (شروط الإنتاج), 
                the 19 Valid Moods (الضروب المنتجة), Methods of Reduction (العكس والخلف والافتراض), and Textual Foundations from <em>Al-Sullam al-Munawraq</em>.
              </p>
            </div>
            <div class="lang-ru">
              <h1 style="font-size:2.2rem; color:var(--navy); margin-bottom:6px;">Четыре фигуры силлогизма в классической логике</h1>
              <p class="subtitle" style="font-size:0.95rem; color:var(--muted); max-width:850px; margin:0 auto 16px auto; line-height:1.6;">
                Определения, геометрическая структура, диаграммы Эйлера и круги Венна, условия продуктивности (شروط الإنتاج), 
                19 правильных модусов (الضروب المنتجة), методы редукции к первой фигуре (обращение, доказательство от противного, экстезис) и основания из поэмы <em>«Ас-Суллам аль-Мунаврак»</em>.
              </p>
            </div>
            <h2 class="arabic-heading" style="font-size:1.8rem; color:var(--gold-dark); margin-bottom:14px;">الأشكال الأربعة للقياس الاقتراني الحملي</h2>

            <div style="display:flex; justify-content:center; gap:16px; margin-bottom:20px;">
              <span class="term-badge term-s"><strong style="margin-right:4px;">S</strong> الحد الأصغر (Меньший / Minor)</span>
              <span class="term-badge term-m"><strong style="margin-right:4px;">M</strong> الحد الأوسط (Средний / Middle)</span>
              <span class="term-badge term-p"><strong style="margin-right:4px;">P</strong> الحد الأكبر (Больший / Major)</span>
            </div>

            <div class="lang-en title-metadata" style="display:flex; justify-content:center; gap:20px; font-size:0.85rem; color:var(--muted); border-top:1px solid var(--border); padding-top:12px;">
              <div><strong>Tradition:</strong> Aristotelian-Arabic Scholastic Logic</div>
              <div><strong>Core Text:</strong> السلم المنورق وشروحه (القويسني، الدمنهوري، الباجوري)</div>
              <div><strong>Visual Modeling:</strong> Block Formulas • Euler Circles • 3-Circle Venn</div>
            </div>
            <div class="lang-ru title-metadata" style="display:flex; justify-content:center; gap:20px; font-size:0.85rem; color:var(--muted); border-top:1px solid var(--border); padding-top:12px;">
              <div><strong>Традиция:</strong> Аристотелевская и исламская классическая логика</div>
              <div><strong>Первоисточник:</strong> «Ас-Суллам аль-Мунаврак» с комментариями</div>
              <div><strong>Моделирование:</strong> Блочные формулы • Круги Эйлера • Диаграммы Венна</div>
            </div>
          </div>
        `
      }
    """

def get_slide_2():
    return """
      {
        id: 2,
        part: "Part I — Foundations",
        partRu: "Часть I — Основания",
        titleEn: "Learning Objectives",
        titleRu: "Цели обучения и приобретаемые навыки",
        titleAr: "الأهداف التعليمية والمهارات المكتسبة",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part I — Foundations</span><span class="lang-ru">Часть I — Основания</span></div>
              <div class="slide-title-en"><span class="lang-en">Learning Objectives</span><span class="lang-ru">Цели обучения и приобретаемые навыки</span></div>
            </div>
            <div class="slide-title-ar">الأهداف التعليمية ومخرجات التعلم</div>
          </div>
          <div class="grid-2">
            <div class="card highlight-navy">
              <div class="lang-en">
                <h3>Core Cognitive Outcomes <span style="font-size:0.85rem; color:var(--muted);">Theoretical</span></h3>
                <ul style="margin-left:20px; margin-top:8px; line-height:1.65; font-size:0.9rem;">
                  <li><strong>Define the Syllogism (تعريف القياس):</strong> Comprehend the exact definition of categorical syllogism as formulated by Aristotle and classical Muslim logicians.</li>
                  <li><strong>Identify the Three Terms (الحدود الثلاثة):</strong> Rapidly isolate the Minor Term (<span class="term-badge term-s">S</span>), Major Term (<span class="term-badge term-p">P</span>), and Middle Term (<span class="term-badge term-m">M</span>).</li>
                  <li><strong>Grasp the Four Figures (فهم الأشكال الأربعة):</strong> Understand how the relative position of the Middle Term determines the four geometric configurations.</li>
                  <li><strong>Master the 19 Valid Moods (الضروب المنتجة الـ 19):</strong> Identify valid moods and their mnemonics (Barbara, Cesare, Darapti, Bramantip, etc.).</li>
                  <li><strong>Reduction to Figure 1 (طرق الرد إلى الشكل الأول):</strong> Master Simple Conversion (*العكس المستوي*), Reductio ad Absurdum (*برهان الخُلف*), and Ecthesis (*الافتراض*).</li>
                </ul>
              </div>
              <div class="lang-ru">
                <h3>Теоретические знания и концепции</h3>
                <ul style="margin-left:20px; margin-top:8px; line-height:1.65; font-size:0.9rem;">
                  <li><strong>Определение силлогизма (تعريف القياس):</strong> Понимание сущности категорического силлогизма (القياس الاقتراني الحملي) по Аристотелю и исламским логикам.</li>
                  <li><strong>Выделение трёх терминов (الحدود الثلاثة):</strong> Безошибочное нахождение Меньшего термина (<span class="term-badge term-s">S</span>), Большего термина (<span class="term-badge term-p">P</span>) и Среднего термина (<span class="term-badge term-m">M</span>).</li>
                  <li><strong>Четыре фигуры (فهم الأشكال الأربعة):</strong> Понимание того, как положение среднего термина определяет геометрию фигур.</li>
                  <li><strong>19 правильных модусов (الضروب المنتجة):</strong> Идентификация всех продуктивных модусов (Barbara, Cesare, Darapti, Bramantip и др.).</li>
                  <li><strong>Методы редукции (طرق الرد):</strong> Простое обращение (*العكس المستوي*), доказательство от противного (*برهان الخُلف*) и экстезис (*الافتراض*).</li>
                </ul>
              </div>
            </div>
            <div class="card highlight-turquoise">
              <div class="lang-en">
                <h3>Applied Analytical Skills</h3>
                <ul style="margin-left:20px; margin-top:8px; line-height:1.65; font-size:0.9rem;">
                  <li><strong>Apply Figure-Specific Conditions:</strong> Execute validity checks without confusing general syllogistic rules and figure conditions.</li>
                  <li><strong>Geometric Diagramming:</strong> Represent categorical syllogisms using Euler circles and Venn diagrams to verify intersection and containment.</li>
                  <li><strong>Detect Formal Fallacies:</strong> Pinpoint undistributed middle, illicit major/minor, two negative premises, and invalid existential leaps.</li>
                  <li><strong>Classical Textual Mastery:</strong> Directly read, parse, and cite the authoritative verses of Imam al-Akhdari's <em>Al-Sullam al-Munawraq</em>.</li>
                </ul>
              </div>
              <div class="lang-ru">
                <h3>Практические и аналитические навыки</h3>
                <ul style="margin-left:20px; margin-top:8px; line-height:1.65; font-size:0.9rem;">
                  <li><strong>Применение условий продуктивности:</strong> Точная проверка специальных условий фигур без смешения с общими правилами.</li>
                  <li><strong>Геометрическое моделирование:</strong> Построение кругов Эйлера и диаграмм Венна для проверки пересечения и включения классов.</li>
                  <li><strong>Обнаружение логических ошибок:</strong> Выявление нераспределённого среднего термина, незаконного расширения, двух отрицательных посылок.</li>
                  <li><strong>Работа с первоисточником:</strong> Чтение, грамматико-логический разбор и цитирование бейтов дидактической поэмы <em>«Ас-Суллам аль-Мунаврак»</em>.</li>
                </ul>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_3():
    return """
      {
        id: 3,
        part: "Part I — Foundations",
        partRu: "Часть I — Основания",
        titleEn: "What Is a Syllogism?",
        titleRu: "Что такое категорический силлогизм?",
        titleAr: "حقيقة القياس وتركيبه الصوري",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part I — Foundations</span><span class="lang-ru">Часть I — Основания</span></div>
              <div class="slide-title-en"><span class="lang-en">What Is a Syllogism? (القياس الاقتراني)</span><span class="lang-ru">Что такое силлогизм? (القياس الاقتراني الحملي)</span></div>
            </div>
            <div class="slide-title-ar">تعريف القياس وتركيبه</div>
          </div>
          <div class="grid-2">
            <div>
              <div class="card highlight" style="margin-bottom:14px;">
                <h4>Classical Definition | تعريف المناطقة</h4>
                <p class="arabic-text" style="font-size:1.15rem; font-weight:700; color:var(--navy); line-height:1.8; margin-top:4px;">
                  «القِيَاسُ: قَوْلٌ مُؤَلَّفٌ مِنْ قَضَايَا مَتَى سُلِّمَتْ لَزِمَ عَنْهَا لِذَاتِهَا قَوْلٌ آخَرُ».
                </p>
                <div class="lang-en">
                  <p style="font-size:0.86rem; color:var(--charcoal); margin-top:6px; line-height:1.5;">
                    <em>"A syllogism is a discourse in which, certain things being posited, something other than what is posited necessarily follows from their very being so."</em> (Aristotle, <em>Prior Analytics</em> I.1; al-Ghazali, <em>Mi'yar al-'Ilm</em>).
                  </p>
                </div>
                <div class="lang-ru">
                  <p style="font-size:0.86rem; color:var(--charcoal); margin-top:6px; line-height:1.5;">
                    <em>«Силлогизм (القياس) — высказывание, составленное из суждений (посылок), из признания истинности которых с необходимостью вытекает другое высказывание (заключение)».</em> (Аристотель «Первая Аналитика» I.1; аль-Газали «Ми'яр аль-Ильм»).
                  </p>
                </div>
              </div>
              <div class="card">
                <div class="lang-en">
                  <h4>Three Essential Parts of Every Syllogism</h4>
                  <ol style="margin-left:20px; margin-top:6px; font-size:0.86rem; line-height:1.55;">
                    <li><strong>المقدمة الصغرى (Minor Premise):</strong> Contains Minor Term (<span class="term-badge term-s">S</span>) and Middle Term (<span class="term-badge term-m">M</span>).</li>
                    <li><strong>المقدمة الكبرى (Major Premise):</strong> Contains Major Term (<span class="term-badge term-p">P</span>) and Middle Term (<span class="term-badge term-m">M</span>).</li>
                    <li><strong>النتيجة (Conclusion):</strong> Links S to P (<span class="term-badge term-s">S</span> — <span class="term-badge term-p">P</span>); Middle Term disappears.</li>
                  </ol>
                </div>
                <div class="lang-ru">
                  <h4>Три составные части каждого силлогизма</h4>
                  <ol style="margin-left:20px; margin-top:6px; font-size:0.86rem; line-height:1.55;">
                    <li><strong>Меньшая посылка (المقدمة الصغرى):</strong> Содержит меньший термин (<span class="term-badge term-s">S</span>) и средний (<span class="term-badge term-m">M</span>).</li>
                    <li><strong>Большая посылка (المقدمة الكبرى):</strong> Содержит больший термин (<span class="term-badge term-p">P</span>) и средний (<span class="term-badge term-m">M</span>).</li>
                    <li><strong>Заключение (النتيجة):</strong> Связывает S с P (<span class="term-badge term-s">S</span> — <span class="term-badge term-p">P</span>); средний термин M полностью устраняется.</li>
                  </ol>
                </div>
              </div>
            </div>
            <div>
              <div class="card highlight-navy">
                <h3>Exemplar Demonstrations | نماذج توضيحية</h3>
                <div class="lang-en" style="background:var(--bg-subtle); padding:12px; border-radius:var(--radius-sm); margin-top:8px;">
                  <div style="font-size:0.78rem; font-weight:700; color:var(--turquoise); text-transform:uppercase;">English Syllogism</div>
                  <div style="font-size:0.92rem; line-height:1.55; margin-top:4px;">
                    <div><strong>Major:</strong> All <span class="term-badge term-m">humans (M)</span> are <span class="term-badge term-p">mortal (P)</span>.</div>
                    <div><strong>Minor:</strong> All <span class="term-badge term-s">philosophers (S)</span> are <span class="term-badge term-m">humans (M)</span>.</div>
                    <div style="border-top:1px solid #CCC; margin-top:4px; padding-top:4px;">
                      <strong>∴ Conclusion:</strong> All <span class="term-badge term-s">philosophers (S)</span> are <span class="term-badge term-p">mortal (P)</span>.
                    </div>
                  </div>
                </div>

                <div class="lang-ru" style="background:var(--bg-subtle); padding:12px; border-radius:var(--radius-sm); margin-top:8px;">
                  <div style="font-size:0.78rem; font-weight:700; color:var(--turquoise); text-transform:uppercase;">Пример силлогизма на русском</div>
                  <div style="font-size:0.92rem; line-height:1.55; margin-top:4px;">
                    <div><strong>Большая посылка:</strong> Все <span class="term-badge term-m">люди (M)</span> <span class="term-badge term-p">смертны (P)</span>.</div>
                    <div><strong>Меньшая посылка:</strong> Все <span class="term-badge term-s">философы (S)</span> — <span class="term-badge term-m">люди (M)</span>.</div>
                    <div style="border-top:1px solid #CCC; margin-top:4px; padding-top:4px;">
                      <strong>∴ Заключение:</strong> Все <span class="term-badge term-s">философы (S)</span> <span class="term-badge term-p">смертны (P)</span>.
                    </div>
                  </div>
                </div>

                <div class="arabic-text" style="background:var(--bg-subtle); padding:12px; border-radius:var(--radius-sm); margin-top:12px;">
                  <div style="font-size:0.82rem; font-weight:700; color:var(--gold-dark); text-align:right;">النموذج العربي الكلاسيكي (الفقهي)</div>
                  <div style="font-size:1.05rem; line-height:1.75; margin-top:4px;">
                    <div><strong>المقدمة الكبرى:</strong> كُلُّ <span class="term-badge term-m">مُسْكِرٍ (M)</span> <span class="term-badge term-p">حَرَامٌ (P)</span>.</div>
                    <div><strong>المقدمة الصغرى:</strong> كُلُّ <span class="term-badge term-s">نَبِيذٍ (S)</span> <span class="term-badge term-m">مُسْكِرٌ (M)</span>.</div>
                    <div style="border-top:1px solid #CCC; margin-top:4px; padding-top:4px;">
                      <strong>النتيجة:</strong> فَكُلُّ <span class="term-badge term-s">نَبِيذٍ (S)</span> <span class="term-badge term-p">حَرَامٌ (P)</span>.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_4():
    return """
      {
        id: 4,
        part: "Part I — Foundations",
        partRu: "Часть I — Основания",
        titleEn: "The Three Terms (الحدود الثلاثة)",
        titleRu: "Три термина: Меньший (S), Больший (P) и Средний (M)",
        titleAr: "الحدود الثلاثة ووظائفها التركيبية",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part I — Foundations</span><span class="lang-ru">Часть I — Основания</span></div>
              <div class="slide-title-en"><span class="lang-en">The Three Terms (الحدود الثلاثة)</span><span class="lang-ru">Три термина: S, P, M</span></div>
            </div>
            <div class="slide-title-ar">الأصغر والأكبر والأوسط</div>
          </div>
          <div class="grid-2">
            <div>
              <div class="card highlight-navy">
                <div class="lang-en">
                  <h4 style="color:var(--term-s-text);"><span class="term-badge term-s">S</span> الحد الأصغر — The Minor Term</h4>
                  <p style="font-size:0.85rem; margin-top:3px; line-height:1.5;">
                    <strong>Definition:</strong> Subject of the conclusion. Appears in the <strong>Minor Premise (المقدمة الصغرى)</strong>.
                  </p>
                  <h4 style="color:var(--term-p-text); margin-top:10px;"><span class="term-badge term-p">P</span> الحد الأكبر — The Major Term</h4>
                  <p style="font-size:0.85rem; margin-top:3px; line-height:1.5;">
                    <strong>Definition:</strong> Predicate of the conclusion. Appears in the <strong>Major Premise (المقدمة الكبرى)</strong>.
                  </p>
                  <h4 style="color:var(--term-m-text); margin-top:10px;"><span class="term-badge term-m">M</span> الحد الأوسط — The Middle Term</h4>
                  <p style="font-size:0.85rem; margin-top:3px; line-height:1.5;">
                    <strong>Definition:</strong> Mediating bridge (العِلّة والجامع). Appears in <em>both</em> premises but <strong>must never appear in the conclusion</strong>.
                  </p>
                </div>
                <div class="lang-ru">
                  <h4 style="color:var(--term-s-text);"><span class="term-badge term-s">S</span> الحد الأصغر — Меньший термин (Minor)</h4>
                  <p style="font-size:0.85rem; margin-top:3px; line-height:1.5;">
                    <strong>Определение:</strong> Субъект заключения. В посылках расположен в <strong>меньшей посылке (المقدمة الصغرى)</strong>.
                  </p>
                  <h4 style="color:var(--term-p-text); margin-top:10px;"><span class="term-badge term-p">P</span> الحد الأكبر — Больший термин (Major)</h4>
                  <p style="font-size:0.85rem; margin-top:3px; line-height:1.5;">
                    <strong>Определение:</strong> Предикат заключения. В посылках расположен в <strong>большей посылке (المقدمة الكبرى)</strong>.
                  </p>
                  <h4 style="color:var(--term-m-text); margin-top:10px;"><span class="term-badge term-m">M</span> الحد الأوسط — Средний термин (Middle)</h4>
                  <p style="font-size:0.85rem; margin-top:3px; line-height:1.5;">
                    <strong>Определение:</strong> Связующее доказательственное звено (العلة والرابط). Присутствует в <em>обеих</em> посылках, но <strong>никогда не входит в заключение</strong>!
                  </p>
                </div>
              </div>
            </div>
            <div>
              <div class="card highlight-turquoise">
                <div class="lang-en">
                  <h4>Distribution & The Disappearance Rule</h4>
                  <p style="font-size:0.85rem; line-height:1.6; margin-top:6px;">
                    <strong>The Golden Rule of M:</strong> The middle term serves exclusively as an intellectual bridge. Once the connection between S and P is forged, M vanishes:
                  </p>
                </div>
                <div class="lang-ru">
                  <h4>Правило распределённости и исчезновения среднего термина</h4>
                  <p style="font-size:0.85rem; line-height:1.6; margin-top:6px;">
                    <strong>Золотое правило термина M:</strong> Средний термин служит исключительно мостом доказательства. Как только связь между S и P установлена, M обязан исчезнуть:
                  </p>
                </div>
                <div style="background:var(--bg-subtle); padding:10px; border-radius:6px; margin:10px 0; font-family:'Cinzel', serif; font-size:1.05rem; text-align:center;">
                  [ <span class="term-badge term-m">M</span> — <span class="term-badge term-p">P</span> ] + [ <span class="term-badge term-s">S</span> — <span class="term-badge term-m">M</span> ] ⟹ ∴ [ <span class="term-badge term-s">S</span> — <span class="term-badge term-p">P</span> ]
                </div>
                <div class="arabic-text" style="background:#FFFDF7; border:1px solid var(--border); padding:10px; border-radius:6px; font-size:0.95rem; line-height:1.8;">
                  «وَسُمِّيَ أَوْسَطَ لِتَوَسُّطِهِ بَيْنَ الْأَصْغَرِ وَالْأَكْبَرِ فِي الْمَعْنَى وَفِي مَحَلِّ الرَّبْطِ، وَيَجِبُ حَذْفُهُ مِنَ النَّتِيجَةِ حَتَّى لَا يَقَعَ التَّحْصِيلُ لِلْحَاصِلِ».
                </div>
              </div>
            </div>
          </div>
        `
      }
    """

def get_slide_5():
    return """
      {
        id: 5,
        part: "Part I — Foundations",
        partRu: "Часть I — Основания",
        titleEn: "The Four Categorical Propositions",
        titleRu: "Четыре вида категорических суждений (A, E, I, O)",
        titleAr: "القضايا الحملية المحصورة الأربع",
        render: () => `
          <div class="slide-header">
            <div>
              <div class="slide-part-tag"><span class="lang-en">Part I — Foundations</span><span class="lang-ru">Часть I — Основания</span></div>
              <div class="slide-title-en"><span class="lang-en">The Four Categorical Propositions (A, E, I, O)</span><span class="lang-ru">Четыре суждения: A, E, I, O</span></div>
            </div>
            <div class="slide-title-ar">المحصورات الأربع والاستغراق</div>
          </div>
          <table class="table-custom">
            <thead>
              <tr>
                <th><span class="lang-en">Type</span><span class="lang-ru">Тип</span></th>
                <th><span class="lang-en">Quantity & Quality</span><span class="lang-ru">Количество и качество</span></th>
                <th><span class="lang-en">Latin Formula</span><span class="lang-ru">Формула</span></th>
                <th>الصياغة العربية (السور)</th>
                <th><span class="lang-en">Subject Distribution</span><span class="lang-ru">Субъект S</span></th>
                <th><span class="lang-en">Predicate Distribution</span><span class="lang-ru">Предикат P</span></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong style="font-size:1.1rem; color:var(--turquoise);">A</strong></td>
                <td><span class="lang-en">Universal Affirmative</span><span class="lang-ru">Общеутвердительное</span></td>
                <td>All S is P</td>
                <td class="arabic-text" style="font-weight:700;">كُلُّ S هُوَ P (موجبة كلية)</td>
                <td><span style="color:#27AE60; font-weight:700;">Distributed (مستغرق)</span></td>
                <td><span style="color:#C0392B;">Undistributed (غير مستغرق)</span></td>
              </tr>
              <tr>
                <td><strong style="font-size:1.1rem; color:var(--navy);">E</strong></td>
                <td><span class="lang-en">Universal Negative</span><span class="lang-ru">Общеотрицательное</span></td>
                <td>No S is P</td>
                <td class="arabic-text" style="font-weight:700;">لَا شَيْءَ مِنْ S هُوَ P (سالبة كلية)</td>
                <td><span style="color:#27AE60; font-weight:700;">Distributed (مستغرق)</span></td>
                <td><span style="color:#27AE60; font-weight:700;">Distributed (مستغرق)</span></td>
              </tr>
              <tr>
                <td><strong style="font-size:1.1rem; color:var(--gold-dark);">I</strong></td>
                <td><span class="lang-en">Particular Affirmative</span><span class="lang-ru">Частноутвердительное</span></td>
                <td>Some S is P</td>
                <td class="arabic-text" style="font-weight:700;">بَعْضُ S هُوَ P (موجبة جزئية)</td>
                <td><span style="color:#C0392B;">Undistributed (غير مستغرق)</span></td>
                <td><span style="color:#C0392B;">Undistributed (غير مستغرق)</span></td>
              </tr>
              <tr>
                <td><strong style="font-size:1.1rem; color:#8E44AD;">O</strong></td>
                <td><span class="lang-en">Particular Negative</span><span class="lang-ru">Частноотрицательное</span></td>
                <td>Some S is not P</td>
                <td class="arabic-text" style="font-weight:700;">بَعْضُ S لَيْسَ P (سالبة جزئية)</td>
                <td><span style="color:#C0392B;">Undistributed (غير مستغرق)</span></td>
                <td><span style="color:#27AE60; font-weight:700;">Distributed (مستغرق)</span></td>
              </tr>
            </tbody>
          </table>
          <div class="lang-en" style="margin-top:12px; font-size:0.82rem; color:var(--muted); background:var(--bg-card); padding:8px 12px; border-radius:4px; border:1px solid var(--border);">
            <strong>Distribution Rule (قاعدة الاستغراق):</strong> Universal propositions distribute their Subjects (A, E). Negative propositions distribute their Predicates (E, O). Particular propositions do not distribute their Subjects (I, O). Affirmative propositions do not distribute their Predicates (A, I).
          </div>
          <div class="lang-ru" style="margin-top:12px; font-size:0.82rem; color:var(--muted); background:var(--bg-card); padding:8px 12px; border-radius:4px; border:1px solid var(--border);">
            <strong>Правило распределённости (قاعدة الاستغراق):</strong> Общие суждения распределяют свой Субъект (A, E). Отрицательные суждения распределяют свой Предикат (E, O). Частные суждения НЕ распределяют Субъект (I, O). Утвердительные суждения НЕ распределяют Предикат (A, I).
          </div>
        `
      }
    """

print("Slide functions 1-5 compiled.")
