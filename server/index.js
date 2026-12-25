import { handle } from './core.js';
import { tidb } from './db.js';
// Runs only for addresses that start with /api/. The website itself works even if this part is not ready.
export default {
  async fetch(req, env) {
    let db;
    try { db = tidb(env.DATABASE_URL); } catch (e) { console.error(e.message); return Response.json({ error: `Log-in is not ready yet (code DB${e.step || 2}).`, setup: true }, { status: 503 }); }
    return handle(req, { db, ip: req.headers.get('cf-connecting-ip') || 'unknown' });
  },
};
