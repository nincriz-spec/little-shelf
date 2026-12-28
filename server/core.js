import { randomBytes, randomUUID, randomInt, timingSafeEqual, createHash } from 'node:crypto';
import { PRICES, DAYS, SELL } from '../shared/plans.js';
const DAY = 864e5, SESSION = 30 * DAY;
const sha = t => createHash('sha256').update(t).digest('hex');
const same = (a, b) => timingSafeEqual(Buffer.from(sha(a), 'hex'), Buffer.from(sha(b), 'hex'));
class Stop extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const no = (status, msg) => { throw new Stop(status, msg); };
// The browser turns the password into a 256-bit key with 600,000 PBKDF2 rounds (see src/api.js), so the
// server never sees the password. Only a salted hash of that key is stored here.
const hash = k => { const salt = randomBytes(16).toString('base64url'); return salt + ':' + sha(salt + k); };
const check = (k, h) => { const [salt, v] = h.split(':'); return same(sha(salt + k), v); };
const dummy = 'none:' + '0'.repeat(64);
const mail = v => { const m = String(v || '').trim().toLowerCase(); if (m.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) no(400, 'Please check the email address.'); return m; };
const pass = v => /^[A-Za-z0-9_-]{43}$/.test(v) ? v : no(400, 'The password could not be read. Please try again.');
const named = v => String(v || '').trim().slice(0, 60) || no(400, 'Please type your name.');
const phone = v => { const p = String(v || '').trim(); if (!p) return ''; const d = p.replace(/\D/g, ''); if (!/^[+\d\s()-]+$/.test(p) || d.length < 7 || d.length > 15) no(400, 'Please check the mobile number.'); return (p.startsWith('+') ? '+' : '') + d; };
const dup = e => /duplicate entry|1062/i.test(`${e?.message} ${e?.details?.message}`);
const cookie = (t, age) => `ls=${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
// Stops password and code guessing: "max" tries in each time window
async function limit(db, k, max, ms) {
  const now = Date.now();
  await db.q('INSERT INTO attempts (k, n, reset_at) VALUES (?, 1, ?) ON DUPLICATE KEY UPDATE n = IF(reset_at < ?, 1, n + 1), reset_at = IF(reset_at < ?, ?, reset_at)', [k, now + ms, now, now, now + ms]);
  if (Number((await db.q('SELECT n FROM attempts WHERE k = ?', [k])).rows[0].n) > max) no(429, 'Too many tries. Please wait 15 minutes and try again.');
}
const WAYS = ['gcash', 'maya'], way = v => WAYS.includes(v) ? v : no(400, 'Please choose GCash or Maya.');
const refOf = v => { const r = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return r.length >= 6 && r.length <= 20 ? r : no(400, 'Please check the reference number.'); };
const KEYS = ['xp', 'days', 'at', 'best', 'tries', 'left', 'wrong', 'mocks', 'mock', 'park', 'child', 'turn', 'kid', 'time', 'limit', 'extra', 'played', 'slips', 'fav', 'books'];
function tidy(p, old) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) no(400, 'Progress could not be read.');
  const out = {}; for (const k of KEYS) if (p[k] !== undefined) out[k] = p[k];
  const best = { ...(old.best || {}) }; // Keeps the highest score when two devices are used
  for (const [k, v] of Object.entries(out.best || {})) if (/^[0-7]-\d-\d{1,2}$/.test(k) && Number.isFinite(v)) best[k] = Math.max(best[k] || 0, Math.min(10, v));
  if (out.fav !== undefined) out.fav = Array.isArray(out.fav) ? out.fav.filter(x => /^[a-z]{2,12}$/.test(x)).slice(0, 40) : [];
  if (out.books !== undefined) out.books = Object.fromEntries(Object.entries(out.books || {}).filter(([k, v]) => /^[a-z]{2,12}$/.test(k) && [1, 2, 3].includes(v)).slice(0, 80));
  if (out.child !== undefined) out.child = String(out.child || '').replace(/[<>]/g, '').slice(0, 24); out.best = best; return out;
}
export async function handle(req, { db, ip }) {
  const url = new URL(req.url), route = req.method + ' ' + url.pathname.replace(/^\/api/, '');
  const send = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });
  try {
    let body = {};
    if (req.method !== 'GET') {
      const o = req.headers.get('origin'); if (!o || new URL(o).host !== url.host) no(403, 'This request came from another site.');
      if (!(req.headers.get('content-type') || '').startsWith('application/json')) no(415, 'Wrong format.');
      const raw = await req.text(); if (raw.length > 250000) no(413, 'Too much data.');
      try { body = JSON.parse(raw || '{}') || {}; } catch { no(400, 'Wrong format.'); }
    }
    const token = /(?:^|;\s*)ls=([A-Za-z0-9_-]{43})/.exec(req.headers.get('cookie') || '')?.[1];
    const who = async () => (token && (await db.q('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > ?', [sha(token), Date.now()])).rows[0]) || no(401, 'Please log in.');
    const user = async () => { const u = await who(), t = Date.now(); if (!(t - Number(u.last_seen || 0) < 3e5)) await db.q('UPDATE users SET last_seen = ? WHERE id = ?', [t, u.id]); return u; };
    const owner = async () => { const u = await user(); if (!Number(u.is_owner)) no(403, 'Only the owner can open this.'); return u; };
    // Asks for the current password before a sensitive change
    const sure = async u => { await limit(db, 'sure:' + u.id, 10, 9e5); if (!check(String(body.password || ''), u.pass)) no(401, 'The current password is not right.'); };
    const enter = async id => { const t = randomBytes(32).toString('base64url'); await db.q('DELETE FROM sessions WHERE expires_at < ?', [Date.now()]); await db.q('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)', [sha(t), id, Date.now() + SESSION]); return { 'set-cookie': cookie(t, SESSION / 1000) }; };
    const find = async m => (await db.q('SELECT * FROM users WHERE email = ?', [m])).rows[0];
    const byId = async id => (await db.q('SELECT * FROM users WHERE id = ?', [id])).rows[0];
    const shop = async () => { const s = { gcash: '', name: '', maya: '', mname: '', contact: '' }; for (const r of (await db.q('SELECT k, v FROM settings')).rows) if (r.k in s) s[r.k] = r.v; return s; };
    const pay = r => ({ id: r.id, level: Number(r.level), days: Number(r.days), amount: Number(r.amount), method: r.method || 'gcash', ref: r.reference, status: r.status, at: Number(r.created_at) });
    const state = async u => {
      const plans = {}; for (const p of (await db.q('SELECT level, expires_at FROM plans WHERE user_id = ?', [u.id])).rows) plans[p.level] = Number(p.expires_at);
      const pays = (await db.q('SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC LIMIT 20', [u.id])).rows.map(pay);
      return { now: Date.now(), user: { name: u.name, mail: u.email, mobile: u.mobile || '', address: u.address || '', payFrom: u.pay_from || '', payWith: u.pay_with || 'gcash', owner: !!Number(u.is_owner) }, start: Number(u.created_at), plans, pays, shop: await shop(), progress: JSON.parse(u.progress || '{}') };
    };

    if (route === 'GET /me') return send(await state(await user()));
    if (route === 'GET /contact') return send({ contact: (await shop()).contact });
    if (route === 'POST /signup') {
      await limit(db, 'signup:' + ip, 10, 36e5);
      const m = mail(body.email), p = pass(body.password), name = named(body.name), id = randomUUID();
      if (body.agree !== true) no(400, 'Please tick the box to accept the Terms and Privacy Notice.');
      const prog = JSON.stringify(tidy(body.progress || {}, {}));
      try { await db.q("INSERT INTO users (id, email, name, who, pass, progress, created_at) VALUES (?, ?, ?, 'learner', ?, ?, ?)", [id, m, name, hash(p), prog, Date.now()]); }
      catch (e) { if (dup(e)) no(409, 'This email already has an account. Please log in.'); throw e; }
      return send(await state(await byId(id)), 201, await enter(id));
    }
    if (route === 'POST /login') {
      const m = mail(body.email); await limit(db, 'login:' + ip, 30, 9e5); await limit(db, 'login:' + sha(m), 10, 9e5);
      const u = await find(m), ok = check(String(body.password || ''), u?.pass || dummy); if (!u || !ok) no(401, 'The email or password is not right.');
      await db.q('DELETE FROM attempts WHERE k = ?', ['login:' + sha(m)]);
      return send(await state(u), 200, await enter(u.id));
    }
    if (route === 'POST /logout') { if (token) await db.q('DELETE FROM sessions WHERE token = ?', [sha(token)]); return send({ ok: true }, 200, { 'set-cookie': cookie('', 0) }); }
    if (route === 'POST /reset') {
      const m = mail(body.email); await limit(db, 'reset:' + ip, 10, 9e5); await limit(db, 'reset:' + sha(m), 5, 9e5);
      const p = pass(body.password), u = await find(m), r = u && (await db.q('SELECT * FROM resets WHERE user_id = ? AND expires_at > ?', [u.id, Date.now()])).rows[0];
      if (!r || !same(sha(u.id + String(body.code || '').replace(/\D/g, '')), r.code)) no(400, 'The email or code is not right, or the code has expired.');
      await db.tx(async t => { await t.q('UPDATE users SET pass = ? WHERE id = ?', [hash(p), u.id]); await t.q('DELETE FROM resets WHERE user_id = ?', [u.id]); await t.q('DELETE FROM sessions WHERE user_id = ?', [u.id]); });
      return send({ ok: true });
    }
    if (route === 'POST /progress') { const u = await user(); await db.q('UPDATE users SET progress = ? WHERE id = ?', [JSON.stringify(tidy(body, JSON.parse(u.progress || '{}'))), u.id]); return send({ ok: true }); }

    // ---- My account ----
    if (route === 'POST /profile') { const u = await user(); await db.q('UPDATE users SET name = ?, mobile = ?, address = ? WHERE id = ?', [named(body.name), phone(body.mobile), String(body.address || '').trim().slice(0, 250), u.id]); return send(await state(await byId(u.id))); }
    if (route === 'POST /method') { const u = await user(); await db.q('UPDATE users SET pay_from = ?, pay_with = ? WHERE id = ?', [phone(body.payFrom), way(body.payWith), u.id]); return send(await state(await byId(u.id))); }
    if (route === 'POST /email') {
      const u = await user(), m = mail(body.email), p = pass(body.next); await sure(u); // The email is part of the password key, so both change together
      try { await db.q('UPDATE users SET email = ?, pass = ? WHERE id = ?', [m, hash(p), u.id]); } catch (e) { if (dup(e)) no(409, 'Another account uses this email.'); throw e; }
      await db.q('DELETE FROM sessions WHERE user_id = ? AND token <> ?', [u.id, sha(token)]); return send(await state(await byId(u.id)));
    }
    if (route === 'POST /password') { const u = await user(), p = pass(body.next); await sure(u); await db.q('UPDATE users SET pass = ? WHERE id = ?', [hash(p), u.id]); await db.q('DELETE FROM sessions WHERE user_id = ? AND token <> ?', [u.id, sha(token)]); return send({ ok: true }); }
    if (route === 'POST /pay') {
      const u = await user(); await limit(db, 'pay:' + u.id, 10, 36e5); const s = await shop(), m = way(body.method); if (!(m === 'gcash' ? s.gcash && s.name : s.maya && s.mname)) no(400, 'This way to pay is not open yet.');
      if (!SELL.includes(body.level)) no(400, 'Please choose a plan.');
      const ref = refOf(body.reference);
      if ((await db.q("SELECT id FROM payments WHERE user_id = ? AND status = 'pending'", [u.id])).rows.length) no(409, 'Your last payment is still being checked.');
      try { await db.q("INSERT INTO payments (id, user_id, level, days, amount, reference, live_reference, method, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)", [randomUUID(), u.id, body.level, DAYS, PRICES[body.level], ref, ref, m, Date.now()]); }
      catch (e) { if (dup(e)) no(409, 'This reference number was already used.'); throw e; }
      return send(await state(u), 201);
    }
    if (route === 'POST /delete-account') {
      const u = await user(); await sure(u); // Payment records stay for accounting, with no link to the person
      await db.tx(async t => { await t.q("UPDATE payments SET user_id = NULL, status = IF(status = 'pending', 'rejected', status) WHERE user_id = ?", [u.id]); for (const x of ['plans', 'resets', 'sessions']) await t.q(`DELETE FROM ${x} WHERE user_id = ?`, [u.id]); await t.q('DELETE FROM users WHERE id = ?', [u.id]); });
      return send({ ok: true }, 200, { 'set-cookie': cookie('', 0) });
    }

    // ---- Owner only ----
    if (route === 'GET /owner') {
      await owner();
      const list = (await db.q("SELECT p.*, u.name, u.email, u.pay_from FROM payments p LEFT JOIN users u ON u.id = p.user_id ORDER BY (p.status = 'pending') DESC, p.created_at DESC LIMIT 100")).rows.map(r => ({ ...pay(r), name: r.name, mail: r.email, payFrom: r.pay_from }));
      const now = Date.now(), t = (await db.q("SELECT (SELECT COUNT(*) FROM users) AS joined, (SELECT COUNT(*) FROM users WHERE created_at > ?) AS fresh, (SELECT COUNT(*) FROM users WHERE last_seen > ?) AS today, (SELECT COUNT(*) FROM users WHERE last_seen > ?) AS online, (SELECT COUNT(DISTINCT user_id) FROM plans WHERE expires_at > ?) AS subscribed, (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'approved') AS total", [now - 7 * DAY, now - DAY, now - 6e5, now])).rows[0];
      const subs = {}; for (const p of (await db.q('SELECT user_id, level, expires_at FROM plans WHERE expires_at > ?', [now])).rows) (subs[p.user_id] ||= []).push([Number(p.level), Number(p.expires_at)]);
      const people = (await db.q('SELECT id, name, email, mobile, created_at, last_seen FROM users ORDER BY created_at DESC LIMIT 200')).rows.map(r => ({ name: r.name, mail: r.email, mobile: r.mobile, joined: Number(r.created_at), seen: Number(r.last_seen), plans: subs[r.id] || [] }));
      return send({ list, people, stats: Object.fromEntries(Object.entries(t).map(([k, v]) => [k, Number(v)])), shop: await shop(), now });
    }
    // A light check that runs while the owner has the site open
    if (route === 'GET /owner/alerts') { await owner(); return send({ wait: Number((await db.q("SELECT COUNT(*) AS n FROM payments WHERE status = 'pending'")).rows[0].n) }); }
    if (route === 'POST /owner/settings') { await owner(); const cut = v => String(v || '').trim().slice(0, 100), s = { gcash: phone(body.gcash), name: cut(body.name), maya: phone(body.maya), mname: cut(body.mname), contact: String(body.contact || '').trim().slice(0, 200) }; for (const [k, v] of Object.entries(s)) await db.q('REPLACE INTO settings (k, v) VALUES (?, ?)', [k, v]); return send({ shop: s }); }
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
    console.error(e); return send({ error: 'Log-in is not working right now (code DB3). Please try again soon.' }, 500);
  }
}
