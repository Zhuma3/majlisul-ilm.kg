import os
import slides_part1
import slides_part2
import slides_part3
import slides_part4
import slides_part5

# Collect all 32 slides
all_slides = []
# Part 1
all_slides.append(slides_part1.get_slide_1())
all_slides.append(slides_part1.get_slide_2())
all_slides.append(slides_part1.get_slide_3())
all_slides.append(slides_part1.get_slide_4())
all_slides.append(slides_part1.get_slide_5())

# Part 2
all_slides.append(slides_part2.get_slide_6())
all_slides.append(slides_part2.get_slide_7())
all_slides.append(slides_part2.get_slide_8())
all_slides.append(slides_part2.get_slide_9())
all_slides.append(slides_part2.get_slide_10())

# Part 3
all_slides.append(slides_part3.get_slide_11())
all_slides.append(slides_part3.get_slide_12())
all_slides.append(slides_part3.get_slide_13())
all_slides.append(slides_part3.get_slide_14())
all_slides.append(slides_part3.get_slide_15())
all_slides.append(slides_part3.get_slide_16())
all_slides.append(slides_part3.get_slide_17())
all_slides.append(slides_part3.get_slide_18())

# Part 4
all_slides.append(slides_part4.get_slide_19())
all_slides.append(slides_part4.get_slide_20())
all_slides.append(slides_part4.get_slide_21())
all_slides.append(slides_part4.get_slide_22())
all_slides.append(slides_part4.get_slide_23())
all_slides.append(slides_part4.get_slide_24())
all_slides.append(slides_part4.get_slide_25())

# Part 5
all_slides.append(slides_part5.get_slide_26())
all_slides.append(slides_part5.get_slide_27())
all_slides.append(slides_part5.get_slide_28())
all_slides.append(slides_part5.get_slide_29())
all_slides.append(slides_part5.get_slide_30())
all_slides.append(slides_part5.get_slide_31())
all_slides.append(slides_part5.get_slide_32())

slides_js_array = "    const slides = [\n" + ",\n".join(all_slides) + "\n    ];"

# Let's read the shell from build_full_bilingual.py or write the complete file
from build_full_bilingual import html_head

js_footer = r'''
    let currentLanguage = localStorage.getItem('deck_lang') || 'ru';
    let currentSlide = 0;

    function setLanguage(lang) {
      currentLanguage = lang;
      localStorage.setItem('deck_lang', lang);
      document.body.classList.remove('lang-ru', 'lang-en', 'lang-both');
      document.body.classList.add('lang-' + lang);

      document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
      });

      updateDropdownLanguage();
      renderSlide(currentSlide);
    }

    function updateDropdownLanguage() {
      const dropdown = document.getElementById('slideDropdown');
      if (!dropdown) return;
      dropdown.innerHTML = '';
      slides.forEach((s, idx) => {
        const opt = document.createElement('option');
        opt.value = idx;
        const titleLang = (currentLanguage === 'ru' && s.titleRu) ? s.titleRu : s.titleEn;
        opt.innerText = `${idx + 1}. ${titleLang} | ${s.titleAr}`;
        dropdown.appendChild(opt);
      });
      dropdown.value = currentSlide;
    }

    function renderSlide(index) {
      if (index < 0 || index >= slides.length) return;
      currentSlide = index;
      const slide = slides[index];
      const container = document.getElementById('slideContent');
      container.innerHTML = slide.render();

      document.getElementById('slideCounter').innerText = `Slide ${index + 1} of ${slides.length}`;
      const progressPercent = ((index + 1) / slides.length) * 100;
      document.getElementById('progressBar').style.width = `${progressPercent}%`;
      document.getElementById('slideDropdown').value = index;

      document.getElementById('prevBtn').disabled = index === 0;
      document.getElementById('nextBtn').disabled = index === slides.length - 1;
    }

    function nextSlide() {
      if (currentSlide < slides.length - 1) {
        renderSlide(currentSlide + 1);
      }
    }

    function prevSlide() {
      if (currentSlide > 0) {
        renderSlide(currentSlide - 1);
      }
    }

    function goToSlide(index) {
      renderSlide(index);
    }

    function toggleFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => console.log(err));
      } else {
        if (document.exitFullscreen) document.exitFullscreen();
      }
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') nextSlide();
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || e.key === 'Backspace') prevSlide();
      else if (e.key === 'Home') goToSlide(0);
      else if (e.key === 'End') goToSlide(slides.length - 1);
    });

    window.addEventListener('DOMContentLoaded', () => {
      setLanguage(currentLanguage);
      renderSlide(0);
    });
  </script>
</body>
</html>
'''

full_html = html_head + "\n" + slides_js_array + "\n" + js_footer

targets = [
    "/Users/masiraliuuluzhumadyl/.gemini/antigravity/scratch/alfiyyah-study-planner/syllogism/deck.html",
    "/Users/masiraliuuluzhumadyl/.gemini/antigravity/scratch/alfiyyah-study-planner/mantiq/deck.html"
]

for t in targets:
    with open(t, "w", encoding="utf-8") as f:
        f.write(full_html)
    print(f"Successfully assembled complete 32-slide bilingual deck at: {t} (Size: {len(full_html)} bytes)")

print(f"Total slides verified: {len(all_slides)}")
