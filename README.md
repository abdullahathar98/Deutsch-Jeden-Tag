# Deutsch jeden Tag

A personal German learning app (A1 → B1) for daily life in Germany. It works on a phone and can be installed to the home screen.

**Daily routine (~30 min)**
1. **Review**: spaced-repetition sentence cards. Read the English, then say or type the German.
2. **Grammar**: 18 patterns from verb endings to the passive, each with rules, Urdu-speaker tips and 10 exercises.
3. **Write**: writing tasks for daily life and the B1 exam. LanguageTool and Gemini (free tier) correct and explain your mistakes. Corrected sentences become review cards.

**Setup**
- Open the app and go to Settings. Paste a free Gemini API key from https://aistudio.google.com/apikey.
- The key is stored only in your browser (localStorage). It is never part of this repository.

**Files**
- `index.html`: layout and styles
- `app.js`: app logic (spaced repetition, drills, AI correction)
- `data.js`: grammar patterns, example sentences and writing tasks. Edit this file to add content.
- `sw.js`, `manifest.webmanifest`: offline support and installing to the home screen

Hosted with GitHub Pages: no build step, plain static files.
