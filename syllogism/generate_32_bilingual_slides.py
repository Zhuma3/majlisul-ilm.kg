import os

# Complete 32-slide generator with 100% rigorous bilingual Russian and English content
path_deck = "/Users/masiraliuuluzhumadyl/.gemini/antigravity/scratch/alfiyyah-study-planner/syllogism/deck.html"
path_mantiq = "/Users/masiraliuuluzhumadyl/.gemini/antigravity/scratch/alfiyyah-study-planner/mantiq/deck.html"

with open(path_deck, "r", encoding="utf-8") as f:
    orig_code = f.read()

start_pos = orig_code.find("const slides = [")
end_pos = orig_code.find("let currentSlide = 0;")
if end_pos == -1:
    end_pos = orig_code.find("function getSlideHeader")

pre_slides = orig_code[:start_pos]
post_slides = orig_code[end_pos:]

print(f"Pre length: {len(pre_slides)}, Post length: {len(post_slides)}")
