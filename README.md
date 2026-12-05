# Deutsch jeden Tag

A personal German learning app (A1 → B1) for daily life in Germany. It works on a phone and can be installed to the home screen.

**Daily routine (~30 min)**
1. **Review**: spaced-repetition sentence cards. Read the English, then say or type the German.
2. **Grammar**: 18 patterns from verb endings to the passive, each with rules, Urdu-speaker tips, two rounds of 10 sentences, and unlimited new sentences from Gemini ("More practice").
3. **Write**: writing tasks for daily life and the B1 exam. LanguageTool and Gemini (free tier) correct and explain your mistakes. Corrected sentences become review cards.

**Setup**
- Open the app and go to Settings. Paste a free Gemini API key from https://aistudio.google.com/apikey.
- The key is stored in your browser, and in your private sync database if you turn sync on. It is never part of this repository.

**Sync between phone and laptop (optional)**
1. In Vercel, open this project, then **Storage → Create Database → Upstash for Redis** (free plan). Connect it to this project and redeploy.
2. In the app, go to **Settings → Sync phone & laptop**, choose a sync password (8+ characters) and tap **Connect**. The first device sets the password.
3. On your other devices, enter the same password.

Progress from all devices is merged, so nothing done on one device is lost. The password is stored only as a salted hash. To use your own password from Vercel instead, set a `SYNC_SECRET` environment variable.

**Files**
- `index.html`: layout and styles
- `app.js`: app logic (spaced repetition, drills, AI correction)
- `data.js`: grammar patterns, example sentences and writing tasks. Edit this file to add content.
- `words.js`: "Word help" for each sentence (English word = German dictionary form)
- `api/sync.js`: Vercel function that stores progress in Upstash Redis
- `sw.js`, `manifest.webmanifest`: offline support and installing to the home screen

Hosted on Vercel: plain static files plus one serverless function. No build step.
