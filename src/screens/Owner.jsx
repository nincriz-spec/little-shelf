import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { AGES, peso } from '../engine.js';
import { Back, Field, Form, Title, useApp } from '../ui.jsx';
// The server checks the owner on every request. Hiding this page is not what protects it.
export default function Owner() {
  const { me, go, refresh } = useApp(), [d, setD] = useState(null), [err, setErr] = useState(''), [busy, setBusy] = useState(''), [code, setCode] = useState('');
  const load = useCallback(() => api('GET', '/owner').then(setD).catch(e => setErr(e.message)), []);
  useEffect(() => { if (me.user.owner) load(); }, [me.user.owner, load]);
  if (!me.user.owner) return <div className="card narrow"><Title>Owner page</Title><p>This page is only for the owner of the site.</p><button onClick={() => go('home')}>Back to lessons</button></div>;
  const act = async (p, approve) => { setErr(''); setBusy(p.id); try { await api('POST', '/owner/review', { id: p.id, approve }); } catch (e) { setErr(e.message); } await load(); setBusy(''); };
  const wait = d?.list.filter(p => p.status === 'pending') || [], old = d?.list.filter(p => p.status !== 'pending') || [];
  const line = p => <div><p><strong>{peso(p.amount)}</strong>, reference <strong>{p.ref}</strong></p><p>{AGES[p.level].n}, {p.days} days</p><p className="sm">{p.name ? `${p.name}, ${p.mail}` : 'Deleted account'}{p.payFrom ? `. Pays from ${p.payFrom}` : ''}. {new Date(p.at).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}</p></div>;
  return <><Back to={() => go('account')}>My account</Back><Title>Owner page</Title>{err && <p className="err" role="alert">{err}</p>}
    {d && <div className="plans nums">{[[wait.length, 'To check'], [d.active, 'Paying learners'], [peso(d.total), 'Total paid'], [d.users, 'Accounts']].map(([n, l]) => <div className="card" key={l}><p className="cost">{n}</p><p className="sm">{l}</p></div>)}</div>}
    <section className="card"><div className="row sp"><h2>Payments to check</h2><button onClick={load}>Refresh</button></div><p>Look in your own GCash first. Approve only if the amount and reference number both match. Never rely on a screenshot.</p>{wait.map(p => <div className="payrow" key={p.id}>{line(p)}<div className="row"><button className="go" disabled={busy === p.id} onClick={() => act(p, true)}>Approve</button><button disabled={busy === p.id} onClick={() => act(p, false)}>Reject</button></div></div>)}{d && !wait.length && <p style={{ margin: 0 }}><strong>Nothing to check right now.</strong></p>}</section>
    {d && <section className="card"><h2>Where customers pay</h2><Form button="Save" done="Saved" send={async v => { await api('POST', '/owner/settings', v); await refresh(); }}><Field id="gcash" label="Your GCash number" defaultValue={d.shop.gcash} inputMode="tel" maxLength={20} /><Field id="name" label="Name shown in GCash" defaultValue={d.shop.name} maxLength={100} /><Field id="contact" label="How customers can reach you" hint="Shown to everyone, for example an email address" defaultValue={d.shop.contact} maxLength={200} /></Form></section>}
    <section className="card"><h2>Help someone who forgot their password</h2><p>Make a code and send it only to the email on their account. It works once, for 30 minutes.</p><Form button="Make a code" send={async v => { setCode(''); setCode((await api('POST', '/owner/reset-code', { email: v.re })).code); }}><Field id="re" label="Their account email" type="email" required autoComplete="off" /></Form>{code && <p className="cost" role="status">{code}</p>}</section>
    {old.length > 0 && <section className="card"><h2>Checked payments</h2>{old.map(p => <div className="payrow" key={p.id}>{line(p)}<span className={'tag ' + p.status}>{p.status === 'approved' ? 'Approved' : 'Rejected'}</span></div>)}</section>}</>;
}
