import os

# Script generating all 32 slides with full Russian and English translations.
# Every slide has complete English body and complete Russian body.

path_deck = "/Users/masiraliuuluzhumadyl/.gemini/antigravity/scratch/alfiyyah-study-planner/syllogism/deck.html"
path_mantiq = "/Users/masiraliuuluzhumadyl/.gemini/antigravity/scratch/alfiyyah-study-planner/mantiq/deck.html"

# We will read the base deck.html and replace the `const slides = [...]` array with the fully translated slides!
with open(path_deck, "r", encoding="utf-8") as f:
    text = f.read()

print("Original deck length:", len(text))
