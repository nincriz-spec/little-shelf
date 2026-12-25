import { randomBytes, randomUUID, randomInt, timingSafeEqual, createHash } from 'node:crypto';
import { OPEN, PRICES, TRIAL_DAYS } from '../shared/plans.js';
const DAY = 864e5, SESSION = 30 * DAY;
const sha = t => createHash('sha256').update(t).digest('hex');
const same = (a, b) => timingSafeEqual(Buffer.from(sha(a), 'hex'), Buffer.from(sha(b), 'hex'));
class Stop extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const no = (status, msg) => { throw new Stop(status, msg); };
// The browser turns the password into a 256-bit key with 600,000 PBKDF2 rounds (see src/api.js), so the
// server never sees the password. Only a salted hash of that key is stored here.
const hash = k => { const salt = randomBytes(16).toString('base64url'); return salt + ':' + sha(salt + k); };
const check = (k, h) => { const [salt, v] = h.split(':'); return same(sha(salt + k), v); };
// Compared when no account is found, so a wrong email takes the same path as a wrong password
const dummy = 'none:' + '0'.repeat(64);
const mail = v => { const m = String(v || '').trim().toLowerCase(); if (m.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) no(400, 'Please check the email address.'); return m; };
const pass = v => /^[A-Za-z0-9_-]{43}$/.test(v) ? v : no(400, 'The password could not be read. Please try again.');
const dup = e => /duplicate entry|1062/i.test(String(e?.message) + e?.code + e?.details?.message);
const cookie = (t, age) => `ls=${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;

// Stops password and code guessing: "max" tries in each time window
async function limit(db, k, max, ms) {
  const now = Date.now();
  await db.q('INSERT INTO attempts (k, n, reset_at) VALUES (?, 1, ?) ON DUPLICATE KEY UPDATE n = IF(reset_at < ?, 1, n + 1), reset_at = IF(reset_at < ?, ?, reset_at)', [k, now + ms, now, now, now + ms]);
  const r = (await db.q('SELECT n FROM attempts WHERE k = ?', [k])).rows[0];
  if (Number(r.n) > max) no(429, 'Too many tries. Please wait 15 minutes and try again.');
}
const KEYS = ['age', 'at', 'free', 'best', 'tries', 'left', 'wrong', 'mocks', 'mock'];
function tidy(p, old) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) no(400, 'Progress could not be read.');
  const out = {}; for (const k of KEYS) if (p[k] !== undefined) out[k] = p[k];
  // Keep the highest score when two devices are used
  const best = { ...(old.best || {}) };
  for (const [k, v] of Object.entries(out.best || {})) if (/^[0-7]-\d-\d{1,2}$/.test(k) && Number.isFinite(v)) best[k] = Math.max(best[k] || 0, Math.min(10, v));
  out.best = best; return out;
}

export async function handle(req, { db, env, ip }) {
  const url = new URL(req.url), path = url.pathname.replace(/^\/api/, ''), headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
  const send = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { ...headers, ...extra } });
  try {
    let body = {};
    if (req.method !== 'GET') {
      const o = req.headers.get('origin'); if (!o || new URL(o).host !== url.host) no(403, 'This request came from another site.');
      if (!(req.headers.get('content-type') || '').startsWith('application/json')) no(415, 'Wrong format.');
      const raw = await req.text(); if (raw.length > 250000) no(413, 'Too much data.');
      try { body = JSON.parse(raw || '{}') || {}; } catch { no(400, 'Wrong format.'); }
    }
    const token = /(?:^|;\s*)ls=([A-Za-z0-9_-]{43})/.exec(req.headers.get('cookie') || '')?.[1];
    const user = async () => { if (!token) no(401, 'Please log in.'); const u = (await db.q('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > ?', [sha(token), Date.now()])).rows[0]; return u || no(401, 'Please log in.'); };
    const owner = async () => { const u = await user(); if (!Number(u.is_owner)) no(403, 'Only the owner can open this.'); return u; };
    const enter = async id => { const t = randomBytes(32).toString('base64url'); await db.q('DELETE FROM sessions WHERE expires_at < ?', [Date.now()]); await db.q('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)', [sha(t), id, Date.now() + SESSION]); return { 'set-cookie': cookie(t, SESSION / 1000) }; };
    const state = async u => {
      const plans = {}; for (const p of (await db.q('SELECT level, expires_at FROM plans WHERE user_id = ?', [u.id])).rows) plans[p.level] = Number(p.expires_at);
      const p = (await db.q("SELECT level, amount, reference, status FROM payments WHERE user_id = ? ORDER BY created_at DESC LIMIT 1", [u.id])).rows[0];
      return { now: Date.now(), user: { name: u.name, mail: u.email, who: u.who, owner: !!Number(u.is_owner) }, start: Number(u.created_at), plans, pay: p ? { a: Number(p.level), amt: Number(p.amount), ref: p.reference, status: p.status } : null, gcash: { number: env.GCASH_NUMBER || '', name: env.GCASH_NAME || '' }, support: env.SUPPORT_CONTACT || '', progress: JSON.parse(u.progress || '{}') };
    };
    const find = async m => (await db.q('SELECT * FROM users WHERE email = ?', [m])).rows[0];
    const route = req.method + ' ' + path;

    if (route === 'GET /config') return send({ open: OPEN, prices: PRICES, trial: TRIAL_DAYS });
    if (route === 'GET /me') return send(await state(await user()));

    if (route === 'POST /signup') {
      await limit(db, 'signup:' + ip, 10, 36e5);
      const m = mail(body.email), p = pass(body.password), name = String(body.name || '').trim().slice(0, 40);
      if (!name) no(400, 'Please type a nickname.');
      if (body.agree !== true) no(400, 'Please read and accept the Terms and Privacy Notice.');
      const id = randomUUID();
      try { await db.q('INSERT INTO users (id, email, name, who, pass, progress, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [id, m, name, body.who === 'parent' ? 'parent' : 'reviewer', hash(p), '{}', Date.now()]); }
      catch (e) { if (dup(e)) no(409, 'This email already has an account. Please log in.'); throw e; }
      return send(await state(await find(m)), 201, await enter(id));
    }
    if (route === 'POST /login') {
      const m = mail(body.email); await limit(db, 'login:' + ip, 30, 9e5); await limit(db, 'login:' + sha(m), 10, 9e5);
      const u = await find(m); 
      const ok = check(String(body.password || ''), u?.pass || dummy);
      if (!u || !ok) no(401, 'The email or password is not right.');
      await db.q('DELETE FROM attempts WHERE k = ?', ['login:' + sha(m)]);
      return send(await state(u), 200, await enter(u.id));
    }
    if (route === 'POST /logout') { if (token) await db.q('DELETE FROM sessions WHERE token = ?', [sha(token)]); return send({ ok: true }, 200, { 'set-cookie': cookie('', 0) }); }
    if (route === 'POST /reset') {
      const m = mail(body.email); await limit(db, 'reset:' + ip, 10, 9e5); await limit(db, 'reset:' + sha(m), 5, 9e5);
      const p = pass(body.password), u = await find(m), r = u && (await db.q('SELECT * FROM resets WHERE user_id = ? AND expires_at > ?', [u.id, Date.now()])).rows[0];
      if (!r || !same(sha(u.id + String(body.code || '').replace(/\D/g, '')), r.code)) no(400, 'The email or code is not right, or the code has expired.');
      const h = hash(p);
      await db.tx(async t => { await t.q('UPDATE users SET pass = ? WHERE id = ?', [h, u.id]); await t.q('DELETE FROM resets WHERE user_id = ?', [u.id]); await t.q('DELETE FROM sessions WHERE user_id = ?', [u.id]); });
      return send({ ok: true });
    }
    if (route === 'PUT /progress') { const u = await user(), p = JSON.stringify(tidy(body, JSON.parse(u.progress || '{}'))); await db.q('UPDATE users SET progress = ? WHERE id = ?', [p, u.id]); return send({ ok: true }); }
    if (route === 'POST /pay') {
      const u = await user(); await limit(db, 'pay:' + u.id, 10, 36e5);
      const level = body.level, price = OPEN.includes(level) && Number.isInteger(body.choice) && PRICES[level][body.choice]; if (!price) no(400, 'Please choose a plan.');
      const ref = String(body.reference || '').replace(/\D/g, ''); if (ref.length < 8 || ref.length > 20) no(400, 'Please check the reference number.');
      if ((await db.q("SELECT id FROM payments WHERE user_id = ? AND status = 'pending'", [u.id])).rows.length) no(409, 'Your last payment is still being checked.');
      try { await db.q("INSERT INTO payments (id, user_id, level, days, amount, reference, live_reference, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)", [randomUUID(), u.id, level, price[1], price[0], ref, ref, Date.now()]); }
      catch (e) { if (dup(e)) no(409, 'This reference number was already used. Contact us if you think this is a mistake.'); throw e; }
      return send(await state(u), 201);
    }
    if (route === 'POST /delete-account') {
      const u = await user(); await limit(db, 'delete:' + u.id, 5, 9e5); if (!check(String(body.password || ''), u.pass)) no(401, 'The password is not right.');
      // Payment records stay for accounting, with no link to the person
      await db.tx(async t => { await t.q("UPDATE payments SET user_id = NULL, status = IF(status = 'pending', 'rejected', status) WHERE user_id = ?", [u.id]); for (const x of ['plans', 'resets', 'sessions']) await t.q(`DELETE FROM ${x} WHERE user_id = ?`, [u.id]); await t.q('DELETE FROM users WHERE id = ?', [u.id]); });
      return send({ ok: true }, 200, { 'set-cookie': cookie('', 0) });
    }

    // ---- Owner only ----
    if (route === 'POST /owner/claim') { const u = await user(); await limit(db, 'claim:' + ip, 5, 9e5); if (!env.OWNER_CODE || env.OWNER_CODE.length < 16 || !same(String(body.code || ''), env.OWNER_CODE)) no(403, 'The owner code is not right.'); await db.q('UPDATE users SET is_owner = 1 WHERE id = ?', [u.id]); return send({ ok: true }); }
    if (route === 'GET /owner/payments') {
      await owner();
      const list = (await db.q("SELECT p.id, p.level, p.days, p.amount, p.reference, p.status, p.created_at, u.name, u.email FROM payments p LEFT JOIN users u ON u.id = p.user_id ORDER BY (p.status = 'pending') DESC, p.created_at DESC LIMIT 100")).rows.map(r => ({ ...r, level: Number(r.level), days: Number(r.days), amount: Number(r.amount), created_at: Number(r.created_at) }));
      const t = (await db.q("SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(DISTINCT user_id) FROM plans WHERE expires_at > ?) AS active, (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'approved') AS total", [Date.now()])).rows[0];
      return send({ list, users: Number(t.users), active: Number(t.active), total: Number(t.total) });
    }
    if (route === 'POST /owner/review') {
      await owner(); if (typeof body.approve !== 'boolean') no(400, 'Choose approve or reject.');
      await db.tx(async t => {
        const now = Date.now(), id = String(body.id || '');
        // Only a payment that is still waiting can change, so two clicks never add time twice
        const r = await t.q("UPDATE payments SET status = ?, reviewed_at = ?, live_reference = IF(?, live_reference, NULL) WHERE id = ? AND status = 'pending' AND user_id IS NOT NULL", [body.approve ? 'approved' : 'rejected', now, body.approve ? 1 : 0, id]);
        if (r.n !== 1) no(409, 'This payment was already checked.');
        if (body.approve) { const p = (await t.q('SELECT user_id, level, days FROM payments WHERE id = ?', [id])).rows[0], ms = Number(p.days) * DAY; await t.q('INSERT INTO plans (user_id, level, expires_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE expires_at = GREATEST(expires_at, ?) + ?', [p.user_id, Number(p.level), now + ms, now, ms]); }
      });
      return send({ ok: true });
    }
    if (route === 'POST /owner/reset-code') { await owner(); const u = await find(mail(body.email)); if (!u) no(404, 'No account uses this email.'); const code = String(randomInt(0, 1e8)).padStart(8, '0'); await db.q('REPLACE INTO resets (user_id, code, expires_at) VALUES (?, ?, ?)', [u.id, sha(u.id + code), Date.now() + 18e5]); return send({ code }); }
    no(404, 'Not found.');
  } catch (e) {
    if (e instanceof Stop) return send({ error: e.message }, e.status);
    console.error(e); return send({ error: 'Something went wrong. Please try again.' }, 500);
  }
}
