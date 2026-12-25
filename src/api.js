export async function api(method, path, body, keepalive = false) {
  let r;
  try { r = await fetch('/api' + path, { method, keepalive, headers: body ? { 'content-type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined }); }
  catch { throw Object.assign(new Error('No connection. Please check your internet.'), { status: 0 }); }
  if (!(r.headers.get('content-type') || '').includes('json')) throw Object.assign(new Error('Log-in works on your live site, not on this test page.'), { status: 0 });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || 'Something went wrong. Please try again.'), { status: r.status });
  return d;
}
// The password never leaves this device. A slow one-way key is sent in its place.
export async function lock(email, password) {
  const t = new TextEncoder(), base = await crypto.subtle.importKey('raw', t.encode(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: t.encode('little-shelf|' + email.trim().toLowerCase()) }, base, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
