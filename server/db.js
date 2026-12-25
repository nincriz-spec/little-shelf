import { connect } from '@tidbcloud/serverless';
// The tables are made automatically the first time they are needed
const TABLES = [
  'CREATE TABLE IF NOT EXISTS users (id CHAR(36) PRIMARY KEY, email VARCHAR(254) NOT NULL, name VARCHAR(60) NOT NULL, who VARCHAR(12) NOT NULL, pass VARCHAR(255) NOT NULL, is_owner TINYINT NOT NULL DEFAULT 0, progress MEDIUMTEXT NOT NULL, created_at BIGINT NOT NULL, UNIQUE KEY users_email (email))',
  "ALTER TABLE users ADD COLUMN IF NOT EXISTS mobile VARCHAR(20) NOT NULL DEFAULT ''",
  "ALTER TABLE users ADD COLUMN IF NOT EXISTS address VARCHAR(250) NOT NULL DEFAULT ''",
  "ALTER TABLE users ADD COLUMN IF NOT EXISTS pay_from VARCHAR(20) NOT NULL DEFAULT ''",
  "ALTER TABLE users ADD COLUMN IF NOT EXISTS pay_with VARCHAR(10) NOT NULL DEFAULT 'gcash'",
  'ALTER TABLE users ADD COLUMN IF NOT EXISTS last_seen BIGINT NOT NULL DEFAULT 0',
  'CREATE TABLE IF NOT EXISTS sessions (token CHAR(64) PRIMARY KEY, user_id CHAR(36) NOT NULL, expires_at BIGINT NOT NULL, KEY sessions_user (user_id))',
  'CREATE TABLE IF NOT EXISTS plans (user_id CHAR(36) NOT NULL, level INT NOT NULL, expires_at BIGINT NOT NULL, PRIMARY KEY (user_id, level))',
  'CREATE TABLE IF NOT EXISTS payments (id CHAR(36) PRIMARY KEY, user_id CHAR(36) NULL, level INT NOT NULL, days INT NOT NULL, amount INT NOT NULL, reference VARCHAR(20) NOT NULL, live_reference VARCHAR(20) NULL, status VARCHAR(10) NOT NULL, created_at BIGINT NOT NULL, reviewed_at BIGINT NULL, UNIQUE KEY payments_reference (live_reference), KEY payments_status (status, created_at), KEY payments_user (user_id))',
  "ALTER TABLE payments ADD COLUMN IF NOT EXISTS method VARCHAR(10) NOT NULL DEFAULT 'gcash'",
  'CREATE TABLE IF NOT EXISTS resets (user_id CHAR(36) PRIMARY KEY, code CHAR(64) NOT NULL, expires_at BIGINT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS attempts (k VARCHAR(100) PRIMARY KEY, n INT NOT NULL, reset_at BIGINT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS settings (k VARCHAR(20) PRIMARY KEY, v VARCHAR(200) NOT NULL)',
];
export function tidb(raw) {
  // Accepts the line as TiDB shows it, even with quotes, spaces or a name in front
  const line = String(raw || '').trim().replace(/^DATABASE_URL\s*=\s*/, '').replace(/^["']|["']$/g, '').trim();
  if (!line) throw Object.assign(new Error('DATABASE_URL is missing'), { step: 1 });
  let u; try { u = new URL(line); if (!u.hostname || !u.username || !u.password) throw 0; } catch { throw Object.assign(new Error('DATABASE_URL cannot be read'), { step: 2 }); }
  const conn = connect({ host: u.hostname, username: decodeURIComponent(u.username), password: decodeURIComponent(u.password), database: 'little_shelf', fullResult: true });
  // Every query uses "?" placeholders, so typed text can never become SQL
  const wrap = c => async (sql, args = []) => { const r = await c.execute(sql, args); return { rows: r.rows || [], n: Number(r.rowsAffected || 0) }; };
  const run = wrap(conn), text = e => `${e?.message} ${e?.details?.message}`;
  const q = async (sql, args) => { try { return await run(sql, args); } catch (e) { if (!/1146|1054|doesn't exist|unknown column/i.test(text(e))) throw e; for (const t of TABLES) await run(t); return run(sql, args); } };
  return { q, async tx(fn) { const t = await conn.begin(); try { const r = await fn({ q: wrap(t) }); await t.commit(); return r; } catch (e) { try { await t.rollback(); } catch {} throw e; } } };
}
