import { connect } from '@tidbcloud/serverless';
// Every query uses "?" placeholders, so typed text can never become SQL.
export function tidb(url) {
  if (!url) throw new Error('DATABASE_URL is missing');
  const conn = connect({ url, fullResult: true });
  const wrap = c => ({ q: async (sql, args = []) => { const r = await c.execute(sql, args); return { rows: r.rows || [], n: Number(r.rowsAffected || 0) }; } });
  return { ...wrap(conn), async tx(fn) { const t = await conn.begin(); try { const r = await fn(wrap(t)); await t.commit(); return r; } catch (e) { try { await t.rollback(); } catch {} throw e; } } };
}
