'use strict';
{
/* ---------- basics ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const view = $('#view');
const DAY = 864e5;
const KEY = 'deutsch.v1';
const GEMINI = 'https://generativelanguage.googleapis.com/v1beta/';
const LT_URL = 'https://api.languagetool.org/v2/check';
const SPEAK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>';
const MIC_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg>';
const LANGS = { en: 'simple English', ur: 'Urdu written in Urdu script', ru: 'Roman Urdu (Urdu written with Latin letters)' };

/* ---------- storage ---------- */
function fill(s) {
  s = s && typeof s === 'object' ? s : {};
  return Object.assign({ v: 1, cards: {}, custom: [], patterns: {}, days: {}, writes: [] }, s,
    { settings: Object.assign({ key: '', model: '', lang: 'en', rate: 0.9, newPerDay: 0, drill: 'write' }, s.settings || {},
        { sync: Object.assign({ on: false, pw: '', last: 0 }, (s.settings && s.settings.sync) || {}) }) });
}
function load() { try { return fill(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return fill({}); } }
// can this browser keep data? (private mode or blocked storage cannot)
const storageOK = (() => { try { localStorage.setItem('deutsch.t', '1'); localStorage.removeItem('deutsch.t'); return true; } catch (e) { return false; } })();
let S = load();
function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save progress on this device'); } }
// every change: remember when, store locally, and sync a few seconds later
function save() { S.updatedAt = Date.now(); saveLocal(); queueSync(); }
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}

const dkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => dkey(new Date());
function mark(kind, n = 1) { const t = today(); const d = S.days[t] || (S.days[t] = {}); d[kind] = (d[kind] || 0) + n; save(); paintStreak(); }
function streak() {
  const d = new Date(); let n = 0;
  if (!S.days[dkey(d)]) d.setDate(d.getDate() - 1);
  while (S.days[dkey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function paintStreak() { $('#streak').textContent = '🔥 ' + streak(); }

/* ---------- sentences ---------- */
function parse(raw) {
  const parts = []; const gaps = [];
  raw.split(/(\[[^\]]+\])/).forEach(p => {
    if (!p) return;
    if (p[0] === '[') { const t = p.slice(1, -1); parts.push({ t, gap: true }); gaps.push(t); }
    else parts.push({ t: p });
  });
  return { text: parts.map(p => p.t).join(''), parts, gaps };
}
const SENT = {};
PATTERNS.forEach((p, pi) => p.s.forEach(([de, en, alts], i) => {
  const id = p.id + '-' + i;
  SENT[id] = { id, pid: p.id, pnum: pi + 1, raw: de, de: parse(de).text, en, alts: alts || [] };
}));
const pat = id => PATTERNS.find(p => p.id === id);
function card(id) {
  if (SENT[id]) return SENT[id];
  const c = S.custom.find(c => c.id === id);
  return c ? { id, de: c.de, en: c.en, src: c.src, alts: [] } : null;
}
function addCustom(de, en, src, words) {
  de = String(de || '').trim(); en = String(en || '').trim();
  if (!de || !en) return false;
  if (S.custom.some(c => norm(c.de) === norm(de))) return false;
  const id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  S.custom.push(Object.assign({ id, de, en, src }, Array.isArray(words) && words.length ? { words } : {}));
  S.cards[id] = { ivl: 0, ease: 2.5, reps: 0, lapses: 0, due: Date.now(), last: Date.now() };
  save(); return true;
}

/* ---------- checking answers ---------- */
function norm(s, keepCase) {
  let x = String(s || '').normalize('NFC');
  if (!keepCase) x = x.toLowerCase();
  x = x.replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
       .replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue');
  return x.replace(/[.,!?;:„“”"'‚‘’()«»–—…-]/g, ' ').replace(/\s+/g, ' ').trim();
}
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
// result: 'ok' | 'case' (only capital letters wrong) | 'close' (small typo) | 'bad'
function judge(user, answer) {
  const a = norm(user), b = norm(answer);
  if (!a) return 'bad';
  if (a === b) return norm(user, true) === norm(answer, true) ? 'ok' : 'case';
  const d = lev(a, b);
  return d <= Math.max(1, Math.floor(b.length * 0.06)) ? 'close' : 'bad';
}
// word diff: returns {user: html, ans: html}
function diff(user, answer) {
  const U = String(user).trim().split(/\s+/).filter(Boolean), A = String(answer).trim().split(/\s+/);
  const u = U.map(w => norm(w)), a = A.map(w => norm(w));
  const L = Array.from({ length: U.length + 1 }, () => new Array(A.length + 1).fill(0));
  for (let i = U.length - 1; i >= 0; i--) for (let j = A.length - 1; j >= 0; j--)
    L[i][j] = u[i] === a[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const keepU = new Set(), keepA = new Set();
  let i = 0, j = 0;
  while (i < U.length && j < A.length) {
    if (u[i] === a[j]) { keepU.add(i); keepA.add(j); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  return {
    user: U.map((w, k) => keepU.has(k) ? esc(w) : '<del>' + esc(w) + '</del>').join(' '),
    ans: A.map((w, k) => keepA.has(k) ? esc(w) : '<mark class="add">' + esc(w) + '</mark>').join(' ')
  };
}

// check against the main answer and every other correct answer; returns the best match
const RANK = { ok: 3, case: 2, close: 1, bad: 0 };
function judgeBest(user, c) {
  let best = { v: 'bad', ans: c.de };
  for (const a of [c.de, ...(c.alts || [])]) {
    const v = judge(user, a);
    if (RANK[v] > RANK[best.v]) best = { v, ans: a };
  }
  return best;
}
// the other correct forms, so you learn them too (e.g. Nachbar / Nachbarin)
function alsoCorrect(c, shown) {
  const others = [c.de, ...(c.alts || [])].filter(a => a !== shown).slice(0, 2);
  return others.length ? `<p class="also">Also correct: ${others.map(a => `<span>${esc(a)}</span>`).join(' · ')}</p>` : '';
}
// English prompt with (du) (Sie) (female) (male) shown as small tags
const HINTS = { du: 'du · informal', Sie: 'Sie · polite', female: 'female', male: 'male' };
const enHTML = en => esc(en).replace(/\((du|Sie|female|male)\)/g, (_, k) => `<span class="hint">${HINTS[k]}</span>`);

/* ---------- word help: dictionary forms, hidden until opened ---------- */
const parseWords = str => String(str || '').split('|').map(x => x.split('=').map(t => t.trim())).filter(x => x.length === 2 && x[0] && x[1]);
function wordsFor(id) {
  const s = SENT[id];
  if (s) { const i = +id.split('-')[1]; return parseWords(((window.WORDS || {})[s.pid] || [])[i]); }
  const c = S.custom.find(c => c.id === id);
  return c && Array.isArray(c.words) ? c.words : null;
}
const wordList = ws => `<ul class="wl">${ws.map(([en, de]) => `<li><span>${esc(en)}</span><b lang="de">${esc(de)}</b></li>`).join('')}</ul>`;
function wordHelp(id, given) {
  const ws = given && given.length ? given : wordsFor(id);
  return `<details class="wordhelp" id="wh"><summary>Word help <small>— only if you need it</small></summary>
    <div class="whbody">${ws ? wordList(ws) + '<p class="muted" style="font-size:14px">Dictionary forms only. You add the endings, the case and the word order.</p>' : `<button class="ghost" data-act="aiwords" data-id="${esc(id)}">Get the words from Gemini</button>`}</div></details>`;
}
async function aiWords(b) {
  const c = card(b.dataset.id) || (L && L.items.map(x => x.s).find(x => x && x.id === b.dataset.id)); if (!c) return;
  const box = b.parentElement; box.innerHTML = '<p><span class="spin"></span> Getting the words…</p>';
  try {
    const r = await gemini(`You help a German learner (A1–A2) translate this English sentence themselves: "${c.en}". The correct German is: "${c.de}".
List the content words they need as dictionary forms only: verbs as infinitive (separable verbs joined, e.g. anrufen; reflexive with sich), nouns with der/die/das, adjectives and adverbs in base form. Do NOT give conjugated forms, case endings or the word order. Skip ich/du/er/sie/es/wir/ihr and articles. Order them as they appear in the English sentence.
Reply ONLY with JSON: {"words": [["English word", "German dictionary form"]]}`);
    const ws = (Array.isArray(r.words) ? r.words : []).filter(x => Array.isArray(x) && x.length >= 2).map(x => [String(x[0]), String(x[1])]);
    if (!ws.length) throw new Error('No words came back. Try again.');
    const cc = S.custom.find(x => x.id === c.id); if (cc) { cc.words = ws; save(); } else c.words = ws;
    box.innerHTML = wordList(ws);
  } catch (e) { box.innerHTML = `<p class="bad">${esc(e.message)}</p>${e.nokey ? '<a href="#settings">Open Settings</a>' : ''}`; }
}

/* ---------- spaced repetition ---------- */
// q: 0 again, 1 hard, 2 good, 3 easy
function grade(id, q) {
  const c = S.cards[id] || (S.cards[id] = { ivl: 0, ease: 2.5, reps: 0, lapses: 0, due: 0 });
  const now = Date.now();
  c.last = now;
  if (q === 0) {
    c.lapses++; c.reps = 0; c.ivl = 0; c.ease = Math.max(1.3, c.ease - 0.2); c.due = now + 10 * 60e3;
  } else {
    if (c.reps === 0) c.ivl = [0, 1, 1, 3][q];
    else if (c.reps === 1) c.ivl = [0, 2, 3, 6][q];
    else c.ivl = Math.round(c.ivl * [0, 1.2, c.ease, c.ease * 1.3][q] * 10) / 10;
    c.ease = Math.min(3, Math.max(1.3, c.ease + [0, -0.15, 0, 0.15][q]));
    c.reps++;
    c.due = now + c.ivl * DAY - 3 * 3600e3; // a little early so a daily habit catches it
  }
  save();
}
function nextLabel(id, q) {
  const c = S.cards[id] || { ivl: 0, ease: 2.5, reps: 0 };
  if (q === 0) return '10 min';
  const d = c.reps === 0 ? [0, 1, 1, 3][q] : c.reps === 1 ? [0, 2, 3, 6][q] : c.ivl * [0, 1.2, c.ease, c.ease * 1.3][q];
  return d < 1.5 ? '1 day' : d < 45 ? Math.round(d) + ' days' : Math.round(d / 30) + ' mo';
}
const dueIds = () => { const now = Date.now(); return Object.keys(S.cards).filter(id => card(id) && S.cards[id].due <= now).sort((a, b) => S.cards[a].due - S.cards[b].due); };

/* ---------- speech ---------- */
let voices = [];
function loadVoices() { try { voices = speechSynthesis.getVoices(); } catch (e) {} }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function speak(text) {
  if (!('speechSynthesis' in window)) return toast('This browser has no speech voice');
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE'; u.rate = +S.settings.rate || 0.9;
    const v = voices.find(v => /^de[-_]DE/i.test(v.lang)) || voices.find(v => /^de/i.test(v.lang));
    if (v) u.voice = v; else if (!voices.length) loadVoices();
    speechSynthesis.speak(u);
  } catch (e) { toast('Could not play audio'); }
}
const sayBtn = t => `<button class="say" data-act="say" data-t="${esc(t)}" aria-label="Listen">${SPEAK_ICON}</button>`;
function listen(target, btn) {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) return toast('Speaking is not supported here — please use Chrome');
  if (btn.classList.contains('rec')) return;
  const r = new R(); r.lang = 'de-DE'; r.interimResults = false; r.maxAlternatives = 1;
  btn.classList.add('rec');
  r.onresult = e => {
    const t = e.results[0][0].transcript;
    target.value = (target.value.trim() ? target.value.trim() + ' ' : '') + t;
    target.dispatchEvent(new Event('input', { bubbles: true }));
  };
  r.onerror = e => toast(e.error === 'not-allowed' ? 'Please allow the microphone' : 'Microphone: ' + e.error);
  r.onend = () => btn.classList.remove('rec');
  try { r.start(); } catch (e) { btn.classList.remove('rec'); }
}
// textarea + umlaut keys + mic
const answerBox = (id, ph = 'Type in German…', rows = 3) => `
  <textarea id="${id}" rows="${rows}" placeholder="${esc(ph)}" autocapitalize="sentences" autocomplete="off" spellcheck="false" lang="de"></textarea>
  <div class="keys">${['ä', 'ö', 'ü', 'ß'].map(k => `<button class="k" data-act="key" data-k="${k}" data-for="${id}" aria-label="type ${k}">${k}</button>`).join('')}
    <button class="k mic" data-act="mic" data-for="${id}" aria-label="Speak">${MIC_ICON}</button></div>`;

/* ---------- AI: Gemini + LanguageTool ---------- */
function apiError(status, body) {
  const b = String(body || '');
  if (status === 400 && /API_KEY_INVALID|API key not valid/i.test(b)) return new Error('Your Gemini key is not valid. Check it in Settings.');
  if (status === 403) return new Error('Gemini refused this key. Check it in Settings.');
  if (status === 429) return new Error('Free Gemini limit reached for now. It resets daily — the grammar checker still works.');
  if (status >= 500) return new Error('Gemini is busy right now. Try again in a minute.');
  return new Error('Gemini error ' + status);
}
async function pickModel(key) {
  const r = await fetch(GEMINI + 'models?pageSize=200', { headers: { 'x-goog-api-key': key } });
  if (!r.ok) throw apiError(r.status, await r.text());
  const j = await r.json();
  const names = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//, ''));
  if (names.includes('gemini-flash-latest')) return 'gemini-flash-latest';
  const score = n => {
    if (!/^gemini-/.test(n) || !/flash/.test(n) || /image|tts|audio|live|embed|vision|exp/.test(n)) return -1;
    let v = parseFloat((n.match(/^gemini-(\d+(?:\.\d+)?)/) || [])[1] || 0) * 10;
    if (/lite/.test(n)) v -= 4; if (/preview/.test(n)) v -= 2;
    return v;
  };
  const best = names.map(n => [n, score(n)]).filter(x => x[1] >= 0).sort((a, b) => b[1] - a[1])[0];
  if (best) return best[0];
  if (names.length) return names[0];
  throw new Error('No Gemini model available for this key.');
}
function parseJSON(t) {
  t = String(t || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  try { return JSON.parse(t); } catch (e) {
    const m = t.match(/\{[\s\S]*\}/); if (m) return JSON.parse(m[0]);
    throw new Error('Gemini sent an unreadable answer. Try again.');
  }
}
// Fallback when the main model is overloaded: Google's "lite" alias is lighter and usually free.
const FALLBACK = 'gemini-flash-lite-latest';
async function callModel(model, key, prompt) {
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 60000);
  try {
    return await fetch(GEMINI + 'models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, signal: ctl.signal,
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, responseMimeType: 'application/json' } })
    });
  } catch (e) { return { ok: false, status: 0, text: async () => String(e && e.name) }; }
  finally { clearTimeout(tm); }
}
async function gemini(prompt) {
  const key = (S.settings.key || '').trim();
  if (!key) throw Object.assign(new Error('Add your free Gemini key in Settings to get AI corrections.'), { nokey: true });
  if (!navigator.onLine) throw new Error('You are offline.');
  if (!S.settings.model) { S.settings.model = await pickModel(key); save(); }
  let r = await callModel(S.settings.model, key, prompt);
  // model retired or renamed: pick a current one and try again
  if (r.status === 404 || (r.status === 400 && !/API_KEY/i.test(await r.clone().text()) && /model/i.test(await r.clone().text()))) {
    S.settings.model = await pickModel(key); save();
    r = await callModel(S.settings.model, key, prompt);
  }
  // overloaded, timed out or network hiccup: wait a moment, then try the lighter model (then the main one again)
  for (const m of [FALLBACK, S.settings.model]) {
    if (r.ok || !(r.status === 0 || r.status >= 500 || r.status === 429)) break;
    if (r.status === 429 && m === S.settings.model) break;
    await new Promise(res => setTimeout(res, 1500));
    r = await callModel(m, key, prompt);
  }
  if (!r.ok) throw r.status === 0 ? new Error('Could not reach Gemini (slow or no internet). Try again.') : apiError(r.status, await r.text());
  const j = await r.json();
  const parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
  const text = parts.filter(p => !p.thought).map(p => p.text || '').join('');
  if (!text) throw new Error('Gemini gave no answer. Try again.');
  return parseJSON(text);
}
async function ltCheck(text) {
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(LT_URL, { method: 'POST', body: new URLSearchParams({ text, language: 'de-DE', motherTongue: 'en' }), signal: ctl.signal });
    if (!r.ok) throw new Error(r.status === 429 ? 'Grammar checker is busy — wait a minute.' : 'Grammar checker error ' + r.status);
    const j = await r.json(); return j.matches || [];
  } finally { clearTimeout(tm); }
}
const TEACHER = () => `You are a patient, encouraging German teacher. The learner is an adult living in Germany, level A1–A2, aiming for B1. Their native language is Urdu and they speak English fluently. Write every explanation in ${LANGS[S.settings.lang] || LANGS.en}, short and concrete, naming the grammar rule (e.g. "verb position 2", "accusative: der → den", "separable verb"). Keep German examples in German.`;

/* ---------- toast ---------- */
let tt;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3200); }

/* ---------- sync between devices (Vercel function + database) ---------- */
// Merge two copies of the progress so nothing done on either device is lost.
function mergeStates(a, b) {
  if (!b) return a;
  const out = fill(JSON.parse(JSON.stringify(a)));
  const ua = a.updatedAt || 0, ub = b.updatedAt || 0;
  // "Delete all progress" on one device wins over older progress on the other
  if ((a.resetAt || 0) > ub) return out;
  const base = (b.resetAt || 0) > ua ? fill({ settings: a.settings }) : out;
  base.resetAt = Math.max(a.resetAt || 0, b.resetAt || 0);
  for (const [id, cb] of Object.entries(b.cards || {})) {
    const ca = base.cards[id];
    if (!ca || (cb.last || 0) > (ca.last || 0) || ((cb.last || 0) === (ca.last || 0) && (cb.reps || 0) > (ca.reps || 0))) base.cards[id] = cb;
  }
  const ids = new Set(base.custom.map(c => c.id));
  (b.custom || []).forEach(c => { if (!ids.has(c.id)) { base.custom.push(c); ids.add(c.id); } });
  for (const [id, pb] of Object.entries(b.patterns || {})) {
    const pa = base.patterns[id];
    if (!pa) { base.patterns[id] = pb; continue; }
    const rounds = Object.assign({}, pa.rounds || {});
    for (const [k, rb] of Object.entries(pb.rounds || {})) { const ra = rounds[k]; rounds[k] = ra ? { done: !!(ra.done || rb.done), best: Math.max(ra.best || 0, rb.best || 0), at: Math.max(ra.at || 0, rb.at || 0) } : rb; }
    base.patterns[id] = { done: !!(pa.done || pb.done), best: Math.max(pa.best || 0, pb.best || 0), times: Math.max(pa.times || 0, pb.times || 0), at: Math.max(pa.at || 0, pb.at || 0), rounds };
  }
  for (const [d, kb] of Object.entries(b.days || {})) {
    const ka = base.days[d] || (base.days[d] = {});
    for (const [k, n] of Object.entries(kb)) ka[k] = Math.max(ka[k] || 0, n);
  }
  const seen = new Set(base.writes.map(w => w.date + '|' + w.text));
  (b.writes || []).forEach(w => { if (!seen.has(w.date + '|' + w.text)) base.writes.push(w); });
  base.writes.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0));
  base.writes = base.writes.slice(-30);
  // settings: the newer device wins, but this device keeps its own sync login, and a key is never replaced by "no key"
  if (ub > ua && b.settings) {
    const mine = base.settings;
    base.settings = Object.assign({}, mine, b.settings, { sync: mine.sync, key: b.settings.key || mine.key });
    if (base.settings.key !== mine.key) base.settings.model = b.settings.model || '';
  } else if (!base.settings.key && b.settings && b.settings.key) { base.settings.key = b.settings.key; base.settings.model = b.settings.model || ''; }
  base.updatedAt = Math.max(ua, ub);
  return base;
}
const forUpload = st => { const c = JSON.parse(JSON.stringify(st)); delete c.settings.sync; return c; };
let syncTimer = null, syncing = null, syncErrShown = false;
function queueSync() { if (!S.settings.sync.on) return; clearTimeout(syncTimer); syncTimer = setTimeout(() => sync(), 4000); }
async function syncFetch(method, body) {
  const r = await fetch('api/sync', {
    method, cache: 'no-store',
    headers: Object.assign({ 'x-sync-secret': S.settings.sync.pw }, body ? { 'content-type': 'application/json' } : {}),
    body: body ? JSON.stringify(body) : undefined
  });
  let j = {}; try { j = await r.json(); } catch (e) {}
  if (!r.ok) {
    const msg = r.status === 404 ? 'Sync only works on your Vercel address.' : j.message || 'Sync error ' + r.status;
    throw Object.assign(new Error(msg), { status: r.status, code: j.error });
  }
  return j;
}
// pull → merge → push. Returns a short status text.
function sync(manual) {
  if (!S.settings.sync.on) return Promise.resolve('off');
  if (!navigator.onLine) return Promise.resolve('offline');
  if (syncing) return syncing;
  clearTimeout(syncTimer);
  syncing = (async () => {
    try {
      const before = JSON.stringify(forUpload(S));
      const { state, created } = await syncFetch('GET');
      const merged = mergeStates(S, state ? fill(state) : null);
      merged.settings.sync = S.settings.sync;
      const changedHere = JSON.stringify(forUpload(merged)) !== before;
      S = merged;
      if (!state || JSON.stringify(forUpload(fill(state))) !== JSON.stringify(forUpload(S))) await syncFetch('PUT', { state: forUpload(S) });
      S.settings.sync.last = Date.now();
      saveLocal();
      if (changedHere) refreshAfterSync();
      syncErrShown = false;
      paintSyncStatus();
      return created ? 'created' : 'ok';
    } catch (e) {
      if (e.status === 401) { S.settings.sync.on = false; saveLocal(); }
      if (manual || !syncErrShown) { toast(e.message); syncErrShown = true; }
      paintSyncStatus(e.message);
      throw e;
    } finally { syncing = null; }
  })();
  return syncing;
}
// redraw only calm screens, never an exercise in progress
function refreshAfterSync() {
  const h = (location.hash || '#home').slice(1);
  if (['home', 'grammar'].includes(h) || h === '') route(true);
  paintStreak();
}
function agoText(t) {
  if (!t) return 'never';
  const m = Math.round((Date.now() - t) / 60e3);
  return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago';
}
function paintSyncStatus(err) {
  const el = $('#syncstat'); if (!el) return;
  el.innerHTML = err ? '<b class="bad">' + esc(err) + '</b>' : S.settings.sync.on ? '<b class="ok">Synced ✓</b> ' + esc(agoText(S.settings.sync.last)) : 'Not connected on this device.';
}
addEventListener('online', () => sync().catch(() => {}));
document.addEventListener('visibilitychange', () => { if (S.settings.sync.on) sync().catch(() => {}); });

/* ---------- router ---------- */
const ROUTES = { home, review, grammar, write, settings };
function route(keepScroll) {
  const h = (location.hash || '#home').slice(1);
  const [name, arg] = h.split(/-(.+)/);
  $$('nav a').forEach(a => a.classList.toggle('on', a.dataset.tab === (name === 'lesson' ? 'grammar' : name)));
  try { speechSynthesis.cancel(); } catch (e) {}
  if (name === 'lesson' && pat(arg)) lesson(arg);
  else (ROUTES[name] || home)();
  if (!keepScroll) window.scrollTo(0, 0);
  paintStreak();
}
addEventListener('hashchange', route);

/* ---------- clicks ---------- */
const ACT = {};
let lastField = null;
document.addEventListener('focusin', e => { if (e.target.matches('textarea,input[type=text]')) lastField = e.target; });
document.addEventListener('pointerdown', e => { if (e.target.closest('.keys .k:not(.mic)')) e.preventDefault(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const f = ACT[b.dataset.act]; if (f) { e.preventDefault(); f(b, e); }
});
ACT.say = b => speak(b.dataset.t);
ACT.key = b => {
  const f = $('#' + b.dataset.for) || lastField; if (!f) return;
  const s = f.selectionStart ?? f.value.length, e = f.selectionEnd ?? f.value.length;
  f.value = f.value.slice(0, s) + b.dataset.k + f.value.slice(e);
  f.focus(); f.setSelectionRange(s + 1, s + 1);
  f.dispatchEvent(new Event('input', { bubbles: true }));
};
ACT.mic = b => { const f = $('#' + b.dataset.for); if (f) listen(f, b); };
ACT.go = b => { location.hash = b.dataset.to; };
ACT.rules = b => openRules(b.dataset.p, b);
ACT.aiwords = aiWords;
ACT.round = b => startRound(pat(b.dataset.p), +b.dataset.r);
ACT.aipractice = b => startPractice(pat(b.dataset.p));
ACT.relesson = b => { if (location.hash === '#lesson-' + b.dataset.p) { lesson(b.dataset.p); scrollTo(0, 0); } else location.hash = 'lesson-' + b.dataset.p; };

/* ---------- rules panel: the pattern's rules, available during every exercise ---------- */
const BOOK_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/></svg>';
const rulesBtn = (pid, label = 'Rules') => `<button class="rulesbtn" data-act="rules" data-p="${pid}" aria-haspopup="dialog">${BOOK_ICON}${esc(label)}</button>`;
let sheetOpener = null;
function rulesHTML(p) {
  const num = PATTERNS.indexOf(p) + 1;
  return `<span class="chip ${p.lvl}">Pattern ${num} · ${p.lvl}</span>
    <h2 id="sheet-title" style="font-size:24px">${esc(p.title)}</h2>
    <ul class="rules">${p.rules.map(x => `<li>${x}</li>`).join('')}</ul>
    ${p.tip ? `<div class="tip"><b>Tip for you</b><br>${p.tip}</div>` : ''}
    <h3>Examples</h3>
    ${p.s.slice(0, 3).map(([de, en]) => `<div class="ex">${sayBtn(parse(de).text)}<div><span class="de" style="font-size:17px">${parse(de).parts.map(x => x.gap ? '<b style="color:var(--red)">' + esc(x.t) + '</b>' : esc(x.t)).join('')}</span><small>${enHTML(en)}</small></div></div>`).join('')}`;
}
function openRules(pid, opener) {
  const p = pat(pid); if (!p) return;
  sheetOpener = opener || document.activeElement;
  let sh = $('#sheet');
  if (!sh) {
    sh = document.createElement('div'); sh.id = 'sheet';
    sh.innerHTML = `<div class="sheet-bg" data-close></div>
      <section class="sheet-panel" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <div class="sheet-head"><span class="grab" aria-hidden="true"></span><button class="icon-btn" data-close aria-label="Close rules">✕</button></div>
        <div class="sheet-body"></div></section>`;
    document.body.appendChild(sh);
    sh.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeRules(); });
  }
  $('.sheet-body', sh).innerHTML = rulesHTML(p);
  $('.sheet-body', sh).scrollTop = 0;
  sh.classList.add('open'); document.body.classList.add('sheet-open');
  setTimeout(() => $('.sheet-head .icon-btn', sh).focus({ preventScroll: true }), 30);
}
function closeRules() {
  const sh = $('#sheet'); if (!sh || !sh.classList.contains('open')) return;
  sh.classList.remove('open'); document.body.classList.remove('sheet-open');
  if (sheetOpener && sheetOpener.isConnected) sheetOpener.focus({ preventScroll: true });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeRules(); });
addEventListener('hashchange', closeRules);

/* ================= HOME ================= */
function nextPattern() { return PATTERNS.find(p => !(S.patterns[p.id] && S.patterns[p.id].done)); }
function taskOfDay() {
  const done = PATTERNS.filter(p => S.patterns[p.id] && S.patterns[p.id].done).map(p => p.id);
  const pool = TASKS.filter(t => !t.p || done.includes(t.p));
  const list = pool.length > 1 ? pool : TASKS.slice(0, 2);
  const n = Math.floor(Date.now() / DAY);
  return TASKS.indexOf(list[n % list.length]);
}
function home() {
  const due = dueIds().length, t = S.days[today()] || {};
  const done = PATTERNS.filter(p => S.patterns[p.id] && S.patterns[p.id].done).length;
  const known = Object.values(S.cards).filter(c => c.reps >= 2).length;
  const ns = nextStep(); const task = TASKS[taskOfDay()];
  const total = Object.keys(S.cards).length;
  view.innerHTML = `
    <h2>${greeting()}</h2>
    <p class="muted">${total ? 'Three steps, about 30 minutes. Do them every day.' : 'Start with grammar pattern 1. Each pattern you practise adds 10 sentences to your daily review.'}</p>
    <div class="stats">
      <div class="stat"><b>${due}</b><span>cards due</span></div>
      <div class="stat"><b>${done}/${PATTERNS.length}</b><span>patterns</span></div>
      <div class="stat"><b>${known}</b><span>sentences known</span></div>
    </div>
    <a class="step ${total && !due ? 'done' : ''}" href="#review">
      <span class="n">${total && !due ? '✓' : 1}</span>
      <div><b>Review</b><small>${total ? (due ? due + ' sentences waiting — say them in German' : 'All done for now. Well done!') : 'Cards appear after your first pattern'}</small></div><span class="go">›</span></a>
    <a class="step ${t.les ? 'done' : ''}" href="${ns ? '#lesson-' + ns.p.id : '#grammar'}">
      <span class="n">${t.les ? '✓' : 2}</span>
      <div><b>Grammar</b><small>${ns ? 'Pattern ' + (PATTERNS.indexOf(ns.p) + 1) + ': ' + esc(ns.p.title) + ' · Round ' + ns.r : 'All done — use More practice on the hard ones'}</small></div><span class="go">›</span></a>
    <a class="step ${t.wr ? 'done' : ''}" href="#write">
      <span class="n">${t.wr ? '✓' : 3}</span>
      <div><b>Write</b><small>${esc(task.t)}</small></div><span class="go">›</span></a>
    ${!storageOK ? '<div class="notice bad"><b>Your progress is not being saved</b> — this browser blocks storage (private/incognito mode?). Open the app in normal Chrome or from the home-screen icon.</div>' : S.settings.key ? '' : '<div class="notice">No Gemini key saved on this phone yet. Add it in <a href="#settings">Settings</a> so the app can explain your mistakes.</div>'}
    <p class="muted" style="margin-top:18px">Then use one sentence from today with a real person — the baker, a neighbour, the bus driver.</p>`;
}
function greeting() { const h = new Date().getHours(); return h < 11 ? 'Guten Morgen!' : h < 18 ? 'Guten Tag!' : 'Guten Abend!'; }

/* ================= REVIEW ================= */
let R = null;
function review() {
  if (!R || R.finished) R = { queue: dueIds().slice(0, 40), i: 0, right: 0, n: 0, finished: false };
  if (!Object.keys(S.cards).length) {
    view.innerHTML = `<h2>Review</h2><div class="card"><p>No cards yet. Practise your first grammar pattern — its 10 sentences then come here every day, at the right time for your memory.</p>
      <div class="row"><button data-act="go" data-to="lesson-p1">Start pattern 1</button></div></div>`;
    return;
  }
  if (R.i >= R.queue.length) {
    R.finished = true;
    view.innerHTML = `<h2>${R.n ? 'Fertig! Done for now.' : 'Nothing to review'}</h2>
      <div class="card">${R.n ? `<p><b>${R.right} of ${R.n}</b> right the first time.</p>` : ''}
      <p>Cards come back when your memory needs them. ${nextDueText()}</p>
      <div class="row"><button data-act="go" data-to="home">Back to today</button></div></div>`;
    return;
  }
  const id = R.queue[R.i], c = card(id);
  const from = SENT[id] ? 'Pattern ' + SENT[id].pnum + ' · ' + pat(SENT[id].pid).title : c.src === 'ask' ? 'You asked' : c.src === 'practice' ? 'Extra practice' : 'From your writing';
  view.innerHTML = `
    <div class="bar" aria-label="progress"><i style="width:${Math.round(R.i / R.queue.length * 100)}%"></i></div>
    <p class="muted">${R.i + 1} of ${R.queue.length}</p>
    <div class="card">
      <div class="toprow"><span class="chip">${esc(from)}</span>${SENT[id] ? rulesBtn(SENT[id].pid) : ''}</div>
      <p class="prompt">${enHTML(c.en)}</p>
      ${wordHelp(id)}
      ${answerBox('ans', 'Say it or type it in German…', 2)}
      <div class="row"><button id="check">Check</button><button class="ghost" id="idk">Show answer</button></div>
      <div id="out"></div>
    </div>`;
  const ta = $('#ans');
  ta.focus();
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#check').click(); } });
  $('#check').onclick = () => reveal(id, ta.value);
  $('#idk').onclick = () => reveal(id, '');
}
function nextDueText() {
  const ds = Object.entries(S.cards).filter(([id]) => card(id)).map(([, c]) => c.due).sort((a, b) => a - b);
  if (!ds.length) return '';
  const m = Math.round((ds[0] - Date.now()) / 60e3);
  return m <= 0 ? '' : 'Next card in ' + (m < 60 ? m + ' min.' : m < 1440 ? Math.round(m / 60) + ' h.' : Math.round(m / 1440) + ' days.');
}
function reveal(id, user) {
  const c = card(id), jb = user.trim() ? judgeBest(user, c) : { v: 'bad', ans: c.de }, v = jb.v, ans = jb.ans;
  const firstTry = !R.seen || !R.seen.has(id);
  R.seen = R.seen || new Set(); R.seen.add(id);
  $('#check').disabled = $('#idk').disabled = true;
  const d = user.trim() ? diff(user, ans) : null;
  const msg = { ok: ['ok', 'Richtig!'], case: ['ok', 'Richtig! Watch the capital letters — German nouns start with a capital.'], close: ['meh', 'Almost — small spelling mistake.'], bad: ['bad', user.trim() ? 'Not quite.' : 'Here is the answer.'] }[v];
  const good = v !== 'bad';
  $('#out').innerHTML = `
    <div class="fb ${msg[0]}">
      <div class="verdict ${msg[0]}">${esc(msg[1])}</div>
      ${d && v !== 'ok' ? `<p class="muted">You wrote:</p><p>${d.user}</p>` : ''}
      <p class="de">${d ? d.ans : esc(ans)} ${sayBtn(ans)}</p>
      ${alsoCorrect(c, ans)}
      ${!good && user.trim() ? `<div id="ai"><button class="ghost" id="askai">Is my answer also correct? Ask AI</button></div>` : ''}
    </div>
    <p class="muted" style="margin-top:14px">How well did you know it?</p>
    <div class="seg">
      <button class="again" data-q="0">Again<small>${nextLabel(id, 0)}</small></button>
      <button class="ghost" data-q="1">Hard<small>${nextLabel(id, 1)}</small></button>
      <button data-q="2">Good<small>${nextLabel(id, 2)}</small></button>
      <button class="ghost" data-q="3">Easy<small>${nextLabel(id, 3)}</small></button>
    </div>`;
  speak(ans);
  if (!good) $$('.seg button').forEach(b => { if (b.dataset.q !== '0') b.classList.add('ghost'); });
  $$('.seg button').forEach(b => b.onclick = () => {
    const q = +b.dataset.q; grade(id, q); mark('rev');
    if (firstTry) { R.n++; if (q > 0 && good) R.right++; }
    if (q === 0) R.queue.push(id);
    R.i++; review();
  });
  const ask = $('#askai');
  if (ask) ask.onclick = () => askAlt($('#ai'), c, user);
}
async function askAlt(box, c, user) {
  box.innerHTML = '<p><span class="spin"></span> Asking Gemini…</p>';
  try {
    const r = await gemini(`${TEACHER()}
The learner had to translate this English sentence into German: "${c.en}"
Expected answer: "${c.de}"
Learner's answer: "${user}"
Is the learner's answer also correct German with the same meaning? Ignore missing final punctuation and small capitalisation slips.
Reply ONLY with JSON: {"correct": true|false, "explanation": "1–3 short sentences", "fixed": "the learner's sentence corrected with minimal changes (same as theirs if correct)"}`);
    box.innerHTML = `<div class="fb ${r.correct ? 'ok' : 'bad'}" style="background:var(--bg)">
      <div class="verdict ${r.correct ? 'ok' : 'bad'}">${r.correct ? 'Yes, yours is correct too!' : 'Not correct'}</div>
      <p dir="auto">${esc(r.explanation)}</p>
      ${!r.correct && r.fixed ? `<p class="de">${esc(r.fixed)} ${sayBtn(r.fixed)}</p>` : ''}
      ${r.correct ? '<p class="muted">Press “Good” below.</p>' : ''}</div>`;
    if (r.correct) $$('.seg button').forEach(b => b.classList.toggle('ghost', b.dataset.q !== '2' && b.dataset.q !== '0'));
  } catch (e) { box.innerHTML = `<p class="bad">${esc(e.message)}</p>${e.nokey ? '<a href="#settings">Open Settings</a>' : ''}`; }
}

/* ================= GRAMMAR LIST ================= */
const ROUND = 10;
const roundsOf = p => Math.ceil(p.s.length / ROUND);
// pattern progress, with rounds (older progress counts as round 1)
function pst(pid) {
  const st = S.patterns[pid];
  if (!st) return { done: false, best: 0, times: 0, rounds: {} };
  if (!st.rounds) st.rounds = (st.done || st.best) ? { 1: { done: !!st.done, best: st.best || 0, at: st.at || 0 } } : {};
  return st;
}
const roundDone = (pid, r) => !!(pst(pid).rounds[r] && pst(pid).rounds[r].done);
// what to practise next: round 2 of yesterday's pattern first, then a new pattern
function nextStep() {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  for (const p of PATTERNS) {
    const r1 = pst(p.id).rounds[1];
    if (r1 && r1.done && !roundDone(p.id, 2) && (r1.at || 0) < start.getTime()) return { p, r: 2 };
  }
  const np = nextPattern(); if (np) return { p: np, r: 1 };
  const p2 = PATTERNS.find(p => !roundDone(p.id, 2));
  return p2 ? { p: p2, r: 2 } : null;
}
function roundLabel(pid) {
  const p = pat(pid);
  return Array.from({ length: roundsOf(p) }, (_, k) => 'Round ' + (k + 1) + (roundDone(pid, k + 1) ? ' ✓' : '')).join(' · ');
}
function grammar() {
  const np = nextPattern();
  view.innerHTML = `<h2>Grammar path</h2>
    <p class="muted">18 patterns from A1 to B1, in the order that unlocks sentence-making fastest. Each pattern has 2 rounds of 10 sentences, plus unlimited new sentences from Gemini.</p>
    <div class="card plist">${PATTERNS.map((p, i) => {
      const st = S.patterns[p.id];
      const cls = st && st.done ? 'done' : p === np ? 'next' : '';
      return `<a href="#lesson-${p.id}"><span class="num ${cls}">${st && st.done ? '✓' : i + 1}</span>
        <div><b>${esc(p.title)}</b><small>${esc(p.goal)}</small>${st ? `<small class="ok">${esc(roundLabel(p.id))}</small>` : ''}</div>
        <span class="chip ${p.lvl}">${p.lvl}</span></a>`;
    }).join('')}</div>`;
}

/* ================= LESSON ================= */
let L = null;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function lesson(pid) {
  const p = pat(pid), num = PATTERNS.indexOf(p) + 1, st = pst(pid), ns = nextStep();
  const rec = ns && ns.p === p ? ns.r : (roundDone(pid, 1) ? (roundDone(pid, 2) ? 0 : 2) : 1);
  L = null;
  view.innerHTML = `
    <p><a href="#grammar" class="muted">‹ All patterns</a></p>
    <span class="chip ${p.lvl}">Pattern ${num} · ${p.lvl}</span>
    <h2>${esc(p.title)}</h2>
    <p class="muted">${esc(p.goal)}</p>
    <div class="card"><ul class="rules">${p.rules.map(r => `<li>${r}</li>`).join('')}</ul></div>
    ${p.tip ? `<div class="tip"><b>Tip for you</b><br>${p.tip}</div>` : ''}
    <h3>Listen and read</h3>
    <div class="card">${p.s.slice(0, 4).map(([de, en]) => `<div class="ex">${sayBtn(parse(de).text)}<div><span class="de" style="font-size:18px">${parse(de).parts.map(x => x.gap ? '<b style="color:var(--red)">' + esc(x.t) + '</b>' : esc(x.t)).join('')}</span><small>${enHTML(en)}</small></div></div>`).join('')}</div>
    <h3>Practise</h3>
    <div class="rounds">
      ${Array.from({ length: roundsOf(p) }, (_, k) => {
        const r = k + 1, rs = st.rounds[r];
        return `<button class="${r === rec ? '' : 'ghost'}" data-act="round" data-p="${p.id}" data-r="${r}">
          <span>Round ${r}${rs && rs.done ? ' ✓' : ''}</span><small>Sentences ${k * ROUND + 1}–${Math.min(p.s.length, r * ROUND)}${rs ? ' · best ' + Math.round(rs.best * 100) + '%' : ''}</small></button>`;
      }).join('')}
      <button class="${rec === 0 ? '' : 'ghost'}" data-act="aipractice" data-p="${p.id}"><span>More practice</span><small>10 new sentences from Gemini</small></button>
    </div>
    <p class="muted">${S.settings.drill === 'mixed' ? 'Mixed mode: gaps, word order and full sentences.' : 'You write every sentence yourself. Word help is there if you need it.'} Do Round 2 the day after Round 1 — the review in between makes it stick.</p>`;
}
function startRound(p, r) {
  const idx = []; for (let i = (r - 1) * ROUND; i < Math.min(p.s.length, r * ROUND); i++) idx.push(i);
  const ids = shuffle(idx.map(i => p.id + '-' + i));
  L = { pid: p.id, round: r, i: 0, wrong: [], items: ids.map((id, k) => ({ id, type: S.settings.drill === 'mixed' ? (k < 4 ? 'gap' : k < 7 ? 'order' : 'tr') : 'tr' })) };
  drill();
}
const TOPICS = ['doctor and pharmacy', 'Ausländerbehörde and Bürgeramt', 'landlord, apartment and neighbours', 'supermarket and shopping', 'work and colleagues', 'bus, train and travel', 'family and children', 'weather and free time', 'bank and post office', 'restaurant and café', 'German course and school', 'phone calls and appointments'];
async function startPractice(p) {
  view.innerHTML = `<p><a href="#lesson-${p.id}" data-act="relesson" data-p="${p.id}" class="muted">‹ ${esc(p.title)}</a></p>
    <div class="card"><p><span class="spin"></span> Gemini is writing 10 new sentences with “${esc(p.title)}”…</p></div>`;
  try {
    const topics = shuffle(TOPICS).slice(0, 4).join(', ');
    const rules = p.rules.map(r => r.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).join(' / ');
    const r = await gemini(`${TEACHER()}
Create 10 NEW practice sentences for the German grammar pattern "${p.title}" (level ${p.lvl}). The rules: ${rules}
Requirements:
- Every sentence clearly uses this pattern. Natural, 100% correct, everyday German for an adult living in Germany. Topics: ${topics}.
- Level ${p.lvl === 'B1' ? 'B1' : 'A2'}, 5–12 words, common vocabulary. All 10 different from each other and from these: ${p.s.map(x => parse(x[0]).text).join(' | ')}
- Use the usual short forms (zum, zur, im, am, beim, ins) wherever a German would.
- "de" is plain German only, never with tags or brackets.
- "en": natural, idiomatic English as an English speaker would say it, NOT a word-for-word translation (keep normal English word order). If the German uses du, end the English with " (du)"; if it uses Sie as polite you, end with " (Sie)". If the gender of a person is not clear in English (neighbour, doctor, colleague, friend, teacher…), put "(female)" or "(male)" right after that word.
- "alts": only other translations a German teacher would mark fully correct in standard written German (for example time or place first), at most 2. Keep the same sentence type: a question stays a real German question (verb first or W-word first), a request stays a request. If unsure, leave it empty.
- "words": the content words as [English, German dictionary form] pairs, in English sentence order: verbs as infinitive (separable verbs joined, reflexive with sich), nouns with der/die/das, adjectives in base form. No conjugated forms, no articles, no personal pronouns.
Reply ONLY with JSON: {"sentences":[{"de":"…","en":"…","alts":["…"],"words":[["…","…"]]}]}`);
    const clean = t => String(t).replace(/\s*\((du|Sie|female|male)\)/g, '').trim();
    const list = (Array.isArray(r.sentences) ? r.sentences : []).filter(x => x && typeof x.de === 'string' && typeof x.en === 'string' && x.de.trim() && x.en.trim()).slice(0, 10);
    if (list.length < 5) throw new Error('Gemini did not send enough sentences. Try again.');
    L = { pid: p.id, round: 'ai', i: 0, wrong: [], items: list.map((x, k) => ({ type: 'tr', s: {
      id: 'ai-' + k, pid: p.id, de: clean(x.de), raw: clean(x.de), en: x.en.trim(),
      alts: (Array.isArray(x.alts) ? x.alts : []).filter(a => typeof a === 'string' && a.trim()).map(clean).filter(a => a !== clean(x.de)).slice(0, 2),
      words: (Array.isArray(x.words) ? x.words : []).filter(w => Array.isArray(w) && w.length >= 2).map(w => [String(w[0]), String(w[1])])
    } })) };
    drill();
  } catch (e) {
    view.innerHTML = `<p><a href="#lesson-${p.id}" data-act="relesson" data-p="${p.id}" class="muted">‹ ${esc(p.title)}</a></p>
      <div class="card"><p class="bad">${esc(e.message)}</p>${e.nokey ? '<a href="#settings">Open Settings</a>' : ''}
      <div class="row"><button data-act="aipractice" data-p="${p.id}">Try again</button></div></div>`;
  }
}
function drill() {
  const p = pat(L.pid);
  if (L.i >= L.items.length) return lessonEnd();
  const it = L.items[L.i], s = it.s || SENT[it.id], ps = parse(s.raw || s.de);
  const head = `<p><a href="#lesson-${p.id}" data-act="relesson" data-p="${p.id}" class="muted">‹ ${esc(p.title)}</a></p>
    <div class="bar"><i style="width:${Math.round(L.i / L.items.length * 100)}%"></i></div>
    <div class="toprow"><p class="muted">${L.round === 'ai' ? 'Extra practice · ' : 'Round ' + L.round + ' · '}${L.i + 1} of ${L.items.length}</p>${rulesBtn(p.id)}</div>`;
  if (it.type === 'gap') {
    let g = 0;
    const line = ps.parts.map(x => x.gap ? `<input type="text" class="gap" data-g="${g++}" size="${Math.max(3, x.t.length + 1)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="missing word">` : esc(x.t)).join('');
    view.innerHTML = head + `<div class="card"><span class="chip">Fill the gap</span>
      <p class="prompt" style="font-size:17px;font-weight:500">${enHTML(s.en)}</p>
      <div class="gapline">${line}</div>
      <div class="keys">${['ä', 'ö', 'ü', 'ß'].map(k => `<button class="k" data-act="key" data-k="${k}" aria-label="type ${k}">${k}</button>`).join('')}</div>
      <div class="row"><button id="check">Check</button></div><div id="out"></div></div>`;
    const ins = $$('.gap');
    ins[0].focus();
    ins.forEach((inp, k) => inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); (ins[k + 1] || $('#check')).focus(); if (!ins[k + 1]) $('#check').click(); } }));
    $('#check').onclick = () => {
      let all = true;
      ins.forEach((inp, k) => { const v = judge(inp.value, ps.gaps[k]); const ok = v === 'ok' || v === 'case'; inp.classList.add(ok ? 'ok' : 'bad'); if (!ok) all = false; inp.readOnly = true; });
      result(all, s, null);
    };
  } else if (it.type === 'order') {
    const words = s.de.replace(/[.,!?]/g, '').split(/\s+/);
    let pool = shuffle(words.map((w, k) => ({ w, k })));
    if (pool.map(x => x.w).join(' ') === words.join(' ')) pool = pool.reverse();
    const picked = [];
    view.innerHTML = head + `<div class="card"><span class="chip">Put the words in order</span>
      <p class="prompt" style="font-size:17px;font-weight:500">${enHTML(s.en)}</p>
      <div class="tiles ans" id="ansT" aria-label="your sentence"></div><div class="tiles" id="poolT"></div>
      <div class="row"><button id="check" disabled>Check</button><button class="ghost" id="clear">Clear</button></div><div id="out"></div></div>`;
    const paint = () => {
      $('#ansT').innerHTML = picked.map((x, k) => `<button class="tile" data-a="${k}">${esc(x.w)}</button>`).join('');
      $('#poolT').innerHTML = pool.map((x, k) => `<button class="tile" data-p="${k}">${esc(x.w)}</button>`).join('');
      $('#check').disabled = pool.length > 0;
      $$('#ansT .tile').forEach(b => b.onclick = () => { if (L.locked) return; pool.push(picked.splice(+b.dataset.a, 1)[0]); paint(); });
      $$('#poolT .tile').forEach(b => b.onclick = () => { if (L.locked) return; picked.push(pool.splice(+b.dataset.p, 1)[0]); paint(); });
    };
    L.locked = false; paint();
    $('#clear').onclick = () => { if (L.locked) return; pool.push(...picked.splice(0)); paint(); };
    $('#check').onclick = () => {
      L.locked = true; $('#clear').disabled = true;
      const user = picked.map(x => x.w).join(' ');
      const hit = [s.de, ...s.alts].find(a => norm(user) === norm(a));
      result(!!hit, s, hit ? null : user, hit ? 'ok' : 'bad', hit || s.de);
    };
  } else {
    view.innerHTML = head + `<div class="card"><span class="chip">Say it in German</span>
      <p class="prompt">${enHTML(s.en)}</p>${wordHelp(s.id, s.words)}${answerBox('ans', 'Write the whole sentence in German…', 2)}
      <div class="row"><button id="check">Check</button></div><div id="out"></div></div>`;
    const ta = $('#ans'); ta.focus();
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#check').click(); } });
    $('#check').onclick = () => {
      const jb = judgeBest(ta.value, s); ta.readOnly = true;
      result(jb.v !== 'bad', s, jb.v === 'ok' ? null : ta.value, jb.v, jb.ans);
    };
  }
}
function result(ok, s, user, v, ans) {
  ans = ans || s.de;
  $('#check').disabled = true;
  if (!ok) L.wrong.push(s.id);
  const d = user && user.trim() ? diff(user, ans) : null;
  const label = ok ? (v === 'case' ? 'Richtig! Remember: nouns start with a capital letter.' : v === 'close' ? 'Almost — check the spelling.' : 'Richtig!') : 'Not quite.';
  $('#out').innerHTML = `<div class="fb ${ok ? (v === 'close' ? 'meh' : 'ok') : 'bad'}">
    <div class="verdict ${ok ? 'ok' : 'bad'}">${esc(label)}</div>
    ${d && !ok ? `<p>${d.user}</p>` : ''}
    <p class="de">${d ? d.ans : esc(ans)} ${sayBtn(ans)}</p>
    ${alsoCorrect(s, ans)}
    ${!ok && user && user.trim() ? '<div id="ai"><button class="ghost" id="askai">Is mine also correct? Ask AI</button></div>' : ''}
    </div><div class="row"><button id="next">Next</button></div>`;
  speak(ans);
  const ask = $('#askai');
  if (ask) ask.onclick = async () => {
    await askAlt($('#ai'), s, user);
    if ($('#ai .verdict.ok')) { L.wrong = L.wrong.filter(x => x !== s.id); }
  };
  $('#next').onclick = () => { L.i++; drill(); };
  $('#next').focus({ preventScroll: true });
  $('#out').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function lessonEnd() {
  if (L.round === 'ai') return practiceEnd();
  const p = pat(L.pid), r = L.round, n = L.items.length, wrong = new Set(L.wrong), right = n - wrong.size, score = right / n;
  const st = pst(p.id);
  const rs = st.rounds[r] || (st.rounds[r] = { done: false, best: 0, at: 0 });
  rs.best = Math.max(rs.best || 0, score); rs.at = Date.now(); if (score >= 0.6) rs.done = true;
  st.best = Math.max(st.best || 0, score); st.times = (st.times || 0) + 1; st.at = Date.now();
  st.done = Object.values(st.rounds).some(x => x.done);
  S.patterns[p.id] = st;
  let added = 0;
  L.items.forEach(({ id }) => {
    if (!S.cards[id]) { S.cards[id] = { ivl: 0, ease: 2.5, reps: 0, lapses: 0, due: wrong.has(id) ? Date.now() : Date.now() + DAY - 3 * 3600e3, last: Date.now() }; added++; }
    else if (wrong.has(id)) { S.cards[id].due = Math.min(S.cards[id].due, Date.now()); S.cards[id].last = Date.now(); }
  });
  save(); mark('les');
  const next = PATTERNS[PATTERNS.indexOf(p) + 1], pass = score >= 0.6, more = r < roundsOf(p);
  view.innerHTML = `<h2>${score >= 0.8 ? 'Sehr gut!' : pass ? 'Gut gemacht!' : 'Keep going!'}</h2>
    <div class="card"><p><b>${right} of ${n}</b> correct in Round ${r}.</p>
    <p>${added ? added + ' sentences were added to your review. ' : ''}${wrong.size ? 'The ones you missed come back in Review today.' : 'They come back tomorrow.'}</p>
    ${!pass ? '<p>Open 📖 Rules once more and try again — 6 of 10 completes the round.</p>' : more ? `<p>Round ${r + 1} has 10 new sentences with this pattern. Best time: tomorrow, after your review.</p>` : '<p>Pattern finished. Want more? Gemini can write new sentences for you any time.</p>'}
    <div class="row">
      ${!pass ? `<button data-act="round" data-p="${p.id}" data-r="${r}">Try Round ${r} again</button>`
        : `<button data-act="go" data-to="write">Now write with it</button>`}
      ${pass && more ? `<button class="ghost" data-act="round" data-p="${p.id}" data-r="${r + 1}">Round ${r + 1} now</button>` : ''}
      ${pass && !more ? `<button class="ghost" data-act="aipractice" data-p="${p.id}">More practice</button>` : ''}
      ${pass && next ? `<button class="ghost" data-act="go" data-to="lesson-${next.id}">Next pattern</button>` : ''}
    </div></div>`;
}
function practiceEnd() {
  const p = pat(L.pid), n = L.items.length, wrong = new Set(L.wrong), right = n - wrong.size;
  let added = 0;
  L.items.forEach(({ s }) => { if (wrong.has(s.id) && addCustom(s.de, s.en, 'practice', s.words)) added++; });
  mark('les');
  const rest = L.items.filter(({ s }) => !wrong.has(s.id));
  view.innerHTML = `<h2>${right / n >= 0.8 ? 'Sehr gut!' : 'Gut gemacht!'}</h2>
    <div class="card"><p><b>${right} of ${n}</b> correct.</p>
    <p>${added ? added + ' sentences you missed were added to your review.' : 'No mistakes to review.'}</p>
    <div class="row"><button data-act="aipractice" data-p="${p.id}">10 more sentences</button>
    ${rest.length ? `<button class="ghost" id="addrest">Add the other ${rest.length} to review too</button>` : ''}
    <button class="ghost" data-act="relesson" data-p="${p.id}">Back to the pattern</button></div></div>`;
  const ar = $('#addrest');
  if (ar) ar.onclick = () => { let k = 0; rest.forEach(({ s }) => { if (addCustom(s.de, s.en, 'practice', s.words)) k++; }); toast(k + ' sentences added to review'); ar.disabled = true; };
}

/* ================= WRITE ================= */
let W = { task: null, text: '' };
function write() {
  if (W.task === null) W.task = taskOfDay();
  const t = TASKS[W.task];
  view.innerHTML = `<h2>Write &amp; get corrected</h2>
    <p class="muted">Write 3–6 sentences. Mistakes become review cards automatically.</p>
    <div class="card">
      <label for="task">Task</label>
      <select id="task">${TASKS.map((x, i) => `<option value="${i}" ${i === W.task ? 'selected' : ''}>${x.p ? 'P' + (PATTERNS.indexOf(pat(x.p)) + 1) + ' · ' : ''}${esc(x.t.length > 70 ? x.t.slice(0, 68) + '…' : x.t)}</option>`).join('')}</select>
      <p class="prompt" style="font-size:18px;margin-top:12px">${esc(t.t)}</p>
      <p class="muted">Start like this: <i>${esc(t.h)}</i></p>
      ${t.p ? `<div class="toprow" style="justify-content:flex-start">${rulesBtn(t.p, 'Rules for this task')}</div>` : ''}
      ${answerBox('txt', 'Schreib hier…', 6)}
      <div class="row"><button id="chk">Check my German</button></div>
      <div id="res"></div>
    </div>
    <h3>How do I say…?</h3>
    <div class="card">
      <p class="muted">Something you need in real life — in English or Urdu. You get the German, an explanation, and a review card.</p>
      <textarea id="ask" rows="2" placeholder="e.g. My child has a fever, can we come today?" dir="auto"></textarea>
      <div class="row"><button id="askb" class="ghost">Translate &amp; explain</button></div>
      <div id="askres"></div>
    </div>
    ${S.writes.length ? `<details class="card"><summary>Earlier texts (${S.writes.length})</summary>${S.writes.slice().reverse().map(w => `<div class="mist"><small class="muted">${esc(w.date)}</small><p>${esc(w.text)}</p>${w.fixed && w.fixed !== w.text ? `<p class="ok">${esc(w.fixed)}</p>` : ''}</div>`).join('')}</details>` : ''}`;
  const txt = $('#txt'); txt.value = W.text;
  txt.addEventListener('input', () => { W.text = txt.value; });
  $('#task').onchange = e => { W.task = +e.target.value; write(); };
  $('#chk').onclick = () => checkText(t, txt.value);
  $('#askb').onclick = () => howToSay($('#ask').value);
}
function ltHighlight(text, matches) {
  let out = '', pos = 0;
  matches.slice().sort((a, b) => a.offset - b.offset).forEach(m => {
    if (m.offset < pos) return;
    out += esc(text.slice(pos, m.offset)) + `<mark class="lt" title="${esc(m.message)}">${esc(text.substr(m.offset, m.length))}</mark>`;
    pos = m.offset + m.length;
  });
  return out + esc(text.slice(pos));
}
async function checkText(task, text) {
  text = text.trim();
  if (text.length < 3) return toast('Write a few words first');
  const res = $('#res'), btn = $('#chk');
  btn.disabled = true;
  res.innerHTML = `<div id="ltbox"><p><span class="spin"></span> Grammar checker…</p></div><div id="aibox"></div>`;
  let lt = null;
  try {
    lt = await ltCheck(text);
    $('#ltbox').innerHTML = `<h3>Grammar checker</h3>
      ${lt.length ? `<p class="de" style="font-weight:500">${ltHighlight(text, lt)}</p>
      ${lt.map(m => `<div class="mist"><b>${esc(text.substr(m.offset, m.length))}</b>${m.replacements && m.replacements.length ? ' → <span class="ok"><b>' + esc(m.replacements.slice(0, 3).map(r => r.value).join(' / ')) + '</b></span>' : ''}<div class="why muted">${esc(m.message)}</div></div>`).join('')}`
      : '<p class="ok"><b>No grammar or spelling problems found.</b></p>'}`;
  } catch (e) {
    $('#ltbox').innerHTML = `<p class="muted">Grammar checker not reachable (${esc(e.name === 'AbortError' ? 'timeout' : e.message)}).</p>`;
  }
  $('#aibox').innerHTML = S.settings.key ? '<p><span class="spin"></span> Gemini is reading your text…</p>' : '';
  let ai = null;
  if (S.settings.key) {
    try {
      const hints = lt && lt.length ? '\nAn automatic grammar checker flagged: ' + lt.slice(0, 12).map(m => `"${text.substr(m.offset, m.length)}" (${m.message})`).join('; ') + '. Use this only as a hint; it can be wrong.' : '';
      ai = await gemini(`${TEACHER()}
Writing task: "${task.t}"
Learner's text:
"""${text}"""${hints}
Correct the text. Keep the learner's meaning and words; change only what is wrong. Ignore a missing final full stop.
Reply ONLY with JSON:
{"corrected": "full corrected text",
 "natural": "how a friendly native speaker would write it at B1 level (may equal corrected)",
 "mistakes": [{"wrong": "exact wrong words from the learner's text", "right": "correction", "rule": "2–4 word rule name", "why": "one or two short sentences"}],
 "praise": "one short, specific encouraging sentence",
 "cards": [{"de": "each corrected sentence that HAD a mistake", "en": "its English translation"}]}`);
      const ms = Array.isArray(ai.mistakes) ? ai.mistakes : [];
      let added = 0;
      (Array.isArray(ai.cards) ? ai.cards : []).slice(0, 8).forEach(c => { if (addCustom(c.de, c.en, 'write')) added++; });
      const d = diff(text, ai.corrected || text);
      $('#aibox').innerHTML = `<h3>Your teacher</h3>
        ${ai.praise ? `<p dir="auto">${esc(ai.praise)}</p>` : ''}
        ${ms.length ? `<div class="fb meh" style="background:var(--bg)"><p class="muted">Corrected:</p><p class="de" style="font-weight:500">${d.ans} ${sayBtn(ai.corrected)}</p></div>
          ${ms.map(m => `<div class="mist"><span class="type">${esc(m.rule || '')}</span><div><del>${esc(m.wrong)}</del> → <b class="ok">${esc(m.right)}</b></div><div class="why" dir="auto">${esc(m.why)}</div></div>`).join('')}`
        : '<div class="fb ok"><div class="verdict ok">No mistakes. Super!</div></div>'}
        ${ai.natural && norm(ai.natural) !== norm(ai.corrected || '') ? `<p class="muted" style="margin-top:12px">A native speaker might say:</p><p>${esc(ai.natural)} ${sayBtn(ai.natural)}</p>` : ''}
        ${added ? `<p class="muted">${added} corrected sentence${added > 1 ? 's' : ''} added to your review.</p>` : ''}`;
    } catch (e) {
      $('#aibox').innerHTML = `<p class="bad">${esc(e.message)}</p>`;
    }
  } else {
    $('#aibox').innerHTML = '<div class="notice">Add your free Gemini key in <a href="#settings">Settings</a> to get explanations and a corrected version.</div>';
  }
  S.writes.push({ date: today(), task: task.t, text, fixed: ai && ai.corrected || '' });
  if (S.writes.length > 30) S.writes.shift();
  save(); mark('wr');
  W.text = text; btn.disabled = false;
}
async function howToSay(q) {
  q = q.trim(); if (!q) return toast('Type what you want to say');
  const box = $('#askres'); box.innerHTML = '<p><span class="spin"></span> Thinking…</p>';
  try {
    const r = await gemini(`${TEACHER()}
The learner wants to say this in German (written in English or Urdu): "${q}"
Give natural, everyday German at A2–B1 level. Use "Sie" if talking to officials, doctors or strangers seems likely, otherwise "du".
Reply ONLY with JSON: {"de": "German sentence(s)", "en": "English meaning", "notes": ["2–4 short notes on the key words and grammar"], "informal": "a du/informal version or empty string"}`);
    const notes = Array.isArray(r.notes) ? r.notes : [];
    box.innerHTML = `<div class="fb ok" style="background:var(--bg)"><p class="de">${esc(r.de)} ${sayBtn(r.de)}</p><p class="muted">${esc(r.en)}</p>
      ${notes.length ? `<ul class="rules">${notes.map(n => `<li dir="auto">${esc(n)}</li>`).join('')}</ul>` : ''}
      ${r.informal ? `<p class="muted">Informal: ${esc(r.informal)}</p>` : ''}
      <div class="row"><button id="addc" class="ghost">Add to my review cards</button></div></div>`;
    $('#addc').onclick = () => { const ok = addCustom(r.de, r.en, 'ask'); toast(ok ? 'Added to review' : 'Already in your cards'); $('#addc').disabled = true; };
  } catch (e) { box.innerHTML = `<p class="bad">${esc(e.message)}</p>${e.nokey ? '<a href="#settings">Open Settings</a>' : ''}`; }
}

/* ================= SETTINGS ================= */
function settings() {
  const st = S.settings;
  view.innerHTML = `<h2>Settings</h2>
    <div class="card">
      <h3 style="margin-top:0">Free AI corrections (Gemini)</h3>
      <ol class="rules">
        <li>Open <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> and sign in with a Google account.</li>
        <li>Tap <b>Create API key</b> and copy it.</li>
        <li>Paste it here and tap <b>Save &amp; test</b>.</li>
      </ol>
      <p class="muted">The key is kept on this device (and in your private sync database if sync is on). On the free tier Google may use what you send to improve its products, so don't type private details (address, ID numbers, health data).</p>
      <label for="key">Gemini API key</label>
      <input type="password" id="key" value="${esc(st.key)}" autocomplete="off" spellcheck="false" placeholder="AIza…">
      <div class="row"><button id="savek">Save &amp; test</button><button class="ghost" id="showk">Show</button></div>
      <p id="kstat" class="muted">${st.key ? '<b class="ok">Key saved on this phone ✓</b> (ends in …' + esc(st.key.slice(-4)) + ')' + (st.model ? ' · using ' + esc(st.model) : '') : 'No key saved on this phone yet. Grammar drills and review work without it.'}</p>
      ${storageOK ? '' : '<p class="bad"><b>This browser is not saving anything</b> (private/incognito mode or blocked storage). Open the app in normal Chrome or from the home-screen icon.</p>'}
    </div>
    <div class="card">
      <h3 style="margin-top:0">Sync phone &amp; laptop</h3>
      <p class="muted">Keeps your progress, cards and Gemini key the same on all your devices. Use the same sync password everywhere. The first device you connect sets the password (at least 8 characters).</p>
      ${st.sync.on ? `
        <p id="syncstat"></p>
        <div class="row"><button id="syncnow">Sync now</button><button class="ghost" id="syncoff">Disconnect this device</button></div>`
      : `
        <label for="syncpw">Sync password</label>
        <input type="password" id="syncpw" autocomplete="current-password" spellcheck="false" placeholder="e.g. a sentence only you know">
        <div class="row"><button id="syncon">Connect</button></div>
        <p id="syncstat" class="muted"></p>`}
    </div>
    <div class="card">
      <label for="lang" style="margin-top:0">Explain my mistakes in</label>
      <select id="lang">${Object.entries({ en: 'English', ur: 'اردو (Urdu)', ru: 'Roman Urdu' }).map(([k, v]) => `<option value="${k}" ${st.lang === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
      <label for="drill">Lesson exercises</label>
      <select id="drill"><option value="write" ${st.drill !== 'mixed' ? 'selected' : ''}>Write every sentence yourself (recommended)</option><option value="mixed" ${st.drill === 'mixed' ? 'selected' : ''}>Mixed: gaps, word order, sentences (easier)</option></select>
      <label for="rate">German voice speed</label>
      <select id="rate">${[[0.7, 'Slow'], [0.9, 'Normal'], [1, 'Natural']].map(([v, l]) => `<option value="${v}" ${+st.rate === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <div class="row"><button class="ghost" data-act="say" data-t="Hallo! Ich lerne jeden Tag Deutsch.">Test the voice</button></div>
    </div>
    <div class="card">
      <h3 style="margin-top:0">Backup</h3>
      <p class="muted">${st.sync.on ? 'Sync keeps a copy online. An extra backup in a note never hurts.' : 'Without sync, your progress is saved on this device only. Copy a backup now and then (e.g. into a note or email to yourself).'}</p>
      <div class="row"><button class="ghost" id="exp">Copy backup</button><button class="ghost" id="imp">Restore backup</button></div>
      <textarea id="bk" rows="3" placeholder="Paste a backup here, then tap Restore backup" style="margin-top:10px"></textarea>
      <div class="row"><button class="red" id="reset">Delete all progress</button></div>
    </div>`;
  paintSyncStatus();
  const on = $('#syncon');
  if (on) on.onclick = async () => {
    const pw = $('#syncpw').value;
    if (pw.length < 8) return toast('Use at least 8 characters');
    S.settings.sync = { on: true, pw, last: 0 }; saveLocal();
    on.disabled = true; $('#syncstat').innerHTML = '<span class="spin"></span> Connecting…';
    try {
      const r = await sync(true);
      toast(r === 'created' ? 'Sync set up — use this password on your other devices' : 'Connected and synced');
      settings();
    } catch (e) { S.settings.sync.on = false; saveLocal(); on.disabled = false; }
  };
  const now = $('#syncnow');
  if (now) now.onclick = async () => {
    now.disabled = true; $('#syncstat').innerHTML = '<span class="spin"></span> Syncing…';
    try { await sync(true); toast('Synced'); } catch (e) {}
    if (S.settings.sync.on) now.disabled = false; else settings();
  };
  const off = $('#syncoff');
  if (off) off.onclick = () => { S.settings.sync = { on: false, pw: '', last: 0 }; saveLocal(); toast('This device is disconnected. Your progress stays here.'); settings(); };
  $('#showk').onclick = () => { const k = $('#key'); k.type = k.type === 'password' ? 'text' : 'password'; $('#showk').textContent = k.type === 'password' ? 'Show' : 'Hide'; };
  // save the key as soon as it is pasted or typed, so leaving Settings never loses it
  $('#key').addEventListener('input', e => {
    const k = e.target.value.trim();
    if (k === S.settings.key) return;
    S.settings.key = k; S.settings.model = ''; save();
    $('#kstat').innerHTML = k ? '<b class="ok">Saved on this phone ✓</b> Tap “Save &amp; test” to check it works.' : 'Key removed.';
  });
  $('#savek').onclick = async () => {
    const k = $('#key').value.trim(); const ks = $('#kstat');
    S.settings.key = k; S.settings.model = ''; save();
    if (!k) { ks.textContent = 'Key removed.'; return; }
    ks.innerHTML = '<span class="spin"></span> Testing…';
    try { S.settings.model = await pickModel(k); save(); ks.innerHTML = '<b class="ok">Connected ✓</b> Using ' + esc(S.settings.model); }
    catch (e) { ks.innerHTML = '<b class="bad">' + esc(e.message) + '</b>'; }
  };
  $('#lang').onchange = e => { S.settings.lang = e.target.value; save(); toast('Saved'); };
  $('#drill').onchange = e => { S.settings.drill = e.target.value; save(); toast('Saved'); };
  $('#rate').onchange = e => { S.settings.rate = +e.target.value; save(); toast('Saved'); };
  $('#exp').onclick = async () => {
    const data = JSON.stringify(Object.assign({}, S, { settings: Object.assign({}, S.settings, { key: '', sync: undefined }) }));
    $('#bk').value = data;
    try { await navigator.clipboard.writeText(data); toast('Backup copied'); } catch (e) { $('#bk').select(); toast('Select the text and copy it'); }
  };
  $('#imp').onclick = () => {
    try {
      const d = JSON.parse($('#bk').value);
      if (!d || d.v !== 1 || !d.cards) throw new Error();
      const key = S.settings.key, sy = S.settings.sync; S = fill(d); if (!S.settings.key) S.settings.key = key; S.settings.sync = sy; save(); toast('Backup restored'); location.hash = '#home';
    } catch (e) { toast('That is not a valid backup'); }
  };
  let armed = false;
  $('#reset').onclick = () => {
    if (!armed) { armed = true; $('#reset').textContent = 'Tap again to delete everything'; setTimeout(() => { armed = false; const b = $('#reset'); if (b) b.textContent = 'Delete all progress'; }, 4000); return; }
    const key = S.settings.key, sy = S.settings.sync; S = fill({ settings: { key, sync: sy }, resetAt: Date.now() }); save(); toast('Progress deleted'); location.hash = '#home';
  };
}

/* ---------- start ---------- */
route();
if (S.settings.sync.on) sync().catch(() => {});
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
// test hook
window.__app = { get S() { return S; }, judge, diff, norm, grade, mergeStates, sync };
}
