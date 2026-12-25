import { handle } from './core.js';
import { tidb } from './db.js';
// Cloudflare runs this for every address that starts with /api/. React files are served separately.
export default {
  async fetch(req, env) {
    let db;
    try { db = tidb(env.DATABASE_URL); } catch (e) { console.error(e.message); return Response.json({ error: 'The site is not connected to its database yet.' }, { status: 503 }); }
    return handle(req, { db, env, ip: req.headers.get('cf-connecting-ip') || 'unknown' });
  },
};
