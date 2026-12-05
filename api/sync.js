// Sync endpoint for "Deutsch jeden Tag".
// Stores one learner's progress in Upstash Redis (connected in Vercel → Storage).
// GET  /api/sync  → { state }   PUT /api/sync { state } → { ok }
// Every request must carry the sync password in the "x-sync-secret" header.
// The first device that connects chooses the password (stored only as a salted hash),
// unless SYNC_SECRET is set in Vercel's environment variables.
const crypto = require('crypto');

const STATE_KEY = 'deutsch:state';
const PW_KEY = 'deutsch:pw';

function creds() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return { url, token };
  // some setups only provide a redis:// URL; Upstash accepts its password as REST token
  const raw = process.env.KV_URL || process.env.UPSTASH_KV_URL || process.env.REDIS_URL;
  if (raw) {
    try {
      const u = new URL(raw);
      if (/upstash\.io$/i.test(u.hostname) && u.password) return { url: 'https://' + u.hostname, token: decodeURIComponent(u.password) };
    } catch (e) { /* ignore */ }
  }
  return null;
}

async function redis(c, cmd) {
  const r = await fetch(c.url, {
    method: 'POST',
    headers: { authorization: 'Bearer ' + c.token, 'content-type': 'application/json' },
    body: JSON.stringify(cmd)
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error || 'database error ' + r.status);
  return j.result;
}

const sha = s => crypto.createHash('sha256').update(String(s)).digest();
const same = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const hashPw = (pw, salt) => crypto.scryptSync(String(pw), salt, 32).toString('hex');

async function checkPassword(c, given) {
  if (process.env.SYNC_SECRET) return same(given, process.env.SYNC_SECRET) ? 'ok' : 'wrong';
  const stored = await redis(c, ['GET', PW_KEY]);
  if (!stored) {
    if (String(given).length < 8) return 'short';
    const salt = crypto.randomBytes(16).toString('hex');
    // NX: only the very first device sets the password
    const set = await redis(c, ['SET', PW_KEY, salt + ':' + hashPw(given, salt), 'NX']);
    if (set === 'OK') return 'created';
    return checkPassword(c, given);
  }
  const [salt, hash] = String(stored).split(':');
  return same(hashPw(given, salt), hash) ? 'ok' : 'wrong';
}

module.exports = async (req, res) => {
  res.setHeader('cache-control', 'no-store');
  const c = creds();
  if (!c) return res.status(500).json({ error: 'setup', message: 'No database is connected to this Vercel project yet.' });
  const given = req.headers['x-sync-secret'] || '';
  let pw;
  try { pw = await checkPassword(c, given); } catch (e) { return res.status(502).json({ error: 'db', message: 'Database not reachable: ' + e.message }); }
  if (pw === 'short') return res.status(400).json({ error: 'short', message: 'Choose a sync password with at least 8 characters.' });
  if (pw === 'wrong') { await new Promise(r => setTimeout(r, 800)); return res.status(401).json({ error: 'auth', message: 'Wrong sync password.' }); }
  try {
    if (req.method === 'GET') {
      const v = await redis(c, ['GET', STATE_KEY]);
      return res.status(200).json({ state: v ? JSON.parse(v) : null, created: pw === 'created' });
    }
    if (req.method === 'PUT' || req.method === 'POST') {
      let b = req.body;
      if (typeof b === 'string') b = JSON.parse(b);
      if (!b || !b.state || b.state.v !== 1) return res.status(400).json({ error: 'bad', message: 'Invalid data.' });
      const s = JSON.stringify(b.state);
      if (s.length > 900000) return res.status(413).json({ error: 'big', message: 'Progress data is too large.' });
      await redis(c, ['SET', STATE_KEY, s]);
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    return res.status(502).json({ error: 'db', message: 'Database error: ' + e.message });
  }
};
