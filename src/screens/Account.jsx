import { useState } from 'react';
import { api, lock } from '../api.js';
import { AGES, date, peso } from '../engine.js';
import { DAYS, PRICES, SELL } from '../../shared/plans.js';
import { Icon } from '../art.jsx';
import Dashboard from './Owner.jsx';
import { Back, Busy, Field, Form, Title, useApp } from '../ui.jsx';
const min = p => { if (p.length < 10) throw new Error('Use a password with at least 10 characters.'); };
const Row = ({ label, value, children }) => { const [on, set] = useState(false); return <div className="setr"><div className="row sp"><div><strong>{label}</strong><p className="sm">{value}</p></div><button onClick={() => set(!on)}>{on ? 'Close' : 'Change'}</button></div>{on && children(() => set(false))}</div>; };

function Personal() {
  const { me, setMe, leave } = useApp(), u = me.user, [del, setDel] = useState(false);
  return <><section className="card"><h2>Personal info</h2><Form className="two2" button="Save changes" done="Saved" send={async v => setMe(await api('POST', '/profile', v))}>
      <Field id="name" label="Name" defaultValue={u.name} maxLength={60} required autoComplete="name" /><Field id="mobile" label="Mobile number (optional)" defaultValue={u.mobile} inputMode="tel" maxLength={20} autoComplete="tel" placeholder="0917 123 4567" />
      <Field id="address" label="Address (optional)" defaultValue={u.address} rows={2} maxLength={250} autoComplete="street-address" /></Form></section>
    <section className="card"><h2>Log-in details</h2>
      <Row label="Email address" value={u.mail}>{shut => <Form button="Change email" send={async v => { setMe(await api('POST', '/email', { email: v.newmail, password: await lock(u.mail, v.cur), next: await lock(v.newmail, v.cur) })); shut(); }}><Field id="newmail" label="New email address" type="email" required maxLength={254} autoComplete="email" /><Field id="cur" label="Current password" type="password" required autoComplete="current-password" /></Form>}</Row>
      <Row label="Password" value="••••••••••">{() => <Form button="Change password" done="Your password was changed" send={async (v, f) => { min(v.new1); if (v.new1 !== v.new2) throw new Error('The two new passwords are not the same.'); await api('POST', '/password', { password: await lock(u.mail, v.curp), next: await lock(u.mail, v.new1) }); f.reset(); }}><Field id="curp" label="Current password" type="password" required autoComplete="current-password" /><Field id="new1" label="New password" hint="At least 10 characters" type="password" required autoComplete="new-password" /><Field id="new2" label="Type the new password again" type="password" required autoComplete="new-password" /></Form>}</Row></section>
    <p className="row"><button onClick={() => leave(true)}><Icon i="out" />Log out</button><button className="link" onClick={() => setDel(!del)}>Delete my account</button></p>
    {del && <section className="card"><h2>Delete my account</h2><p>This removes your details, scores and any active subscription. It cannot be undone.</p><Form button="Delete permanently" send={async v => { await api('POST', '/delete-account', { password: await lock(u.mail, v.dp) }); leave(); }}><Field id="dp" label="Type your password to confirm" type="password" required autoComplete="current-password" /></Form></section>}</>;
}
export const WAY = { gcash: 'GCash', maya: 'Maya (PayMaya)' };
const Ways = ({ v, set, open = ['gcash', 'maya'] }) => <div className="ways" role="group" aria-label="Payment method">{open.map(k => <button type="button" key={k} className={k} aria-pressed={v === k} onClick={() => set(k)}><Icon i={v === k ? 'check' : 'card'} />{WAY[k]}</button>)}</div>;
const STATUS = { pending: 'Being checked', approved: 'Paid', rejected: 'Not found' };
function Billing() {
  const { me, setMe, go, now, trial, refresh } = useApp(), subs = Object.entries(me.plans).filter(([, t]) => t > now), wait = me.pays.find(p => p.status === 'pending'), [busy, setBusy] = useState(false), [w, setW] = useState(me.user.payWith);
  return <><section className="card"><h2>Subscription</h2>
      {wait && <div className="stat wait"><Icon i="clock" /><div><strong>We are checking your payment</strong><p>{AGES[wait.level].n}, {peso(wait.amount)}. Your lessons open as soon as we confirm it.</p></div><Busy on={busy} onClick={async () => { setBusy(true); try { await refresh(); } catch {} setBusy(false); }}>Check again</Busy></div>}
      {subs.map(([l, t]) => <div className="stat yes" key={l}><Icon i="check" /><div><strong>{AGES[l].n}</strong><p>Active until {date(t)}</p></div>{!wait && SELL.includes(+l) && <button onClick={() => go('checkout', { level: +l })}>Add {DAYS} days</button>}</div>)}
      {!subs.length && !wait && <div className="stat"><Icon i={trial ? 'star' : 'lock'} /><div><strong>{trial ? `Free trial: ${trial} day${trial === 1 ? '' : 's'} left` : 'Free plan'}</strong><p>{trial ? 'Every chapter is open during your trial.' : 'Chapter 1 of every subject and your passed chapters stay open.'}</p></div></div>}
      {!wait && <button className={subs.length ? '' : 'go'} onClick={() => go('plans')}>{subs.length ? 'See all plans' : 'Choose a plan'}</button>}<p className="sm" style={{ margin: '14px 0 0' }}>Nothing renews by itself. You pay only when you want more days.</p></section>
    <section className="card"><h2>Payment method</h2><Ways v={w} set={setW} /><p className="sm">You send the payment in your own {WAY[w]} app.</p>
      <Form button="Save" done="Saved" send={async v => setMe(await api('POST', '/method', { payFrom: v.payFrom, payWith: w }))}><Field id="payFrom" label={`${WAY[w]} number you pay from (optional)`} hint="This helps us find your payment faster. We never ask for your MPIN." defaultValue={me.user.payFrom} inputMode="tel" maxLength={20} placeholder="0917 123 4567" /></Form></section>
    <section className="card"><h2>Payment history</h2>{me.pays.length ? me.pays.map(p => <div className="hist" key={p.id}><div><strong>{AGES[p.level].n}</strong><p className="sm">{date(p.at)}, {WAY[p.method]}, reference {p.ref}</p></div><div><strong>{peso(p.amount)}</strong><span className={'tag ' + p.status}>{STATUS[p.status]}</span></div></div>) : <p className="sm" style={{ margin: 0 }}>You have no payments yet.</p>}</section></>;
}
export function Account({ tab: t0 }) {
  const { me, wait } = useApp(), [tab, setTab] = useState(t0 || (me.user.owner ? 'dash' : 'info')), T = [...(me.user.owner ? [['dash', 'star', 'Dashboard']] : []), ['info', 'user', 'Personal info'], ['bill', 'card', 'Billing']];
  return <div className="acc"><aside><div className="who"><i>{me.user.name[0].toUpperCase()}</i><div><Title>My account</Title><p className="sm">{me.user.name}</p></div></div>
    <nav aria-label="My account">{T.map(([k, i, l]) => <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}><Icon i={i} />{l}{k === 'dash' && wait > 0 && <span className="badge">{wait}</span>}</button>)}</nav></aside>
    <div>{tab === 'dash' && me.user.owner ? <Dashboard /> : tab === 'bill' ? <Billing /> : <Personal />}</div></div>;
}
export function Plans() {
  const { me, go, active, ends, a, P } = useApp();
  const row = ls => <div className="plans">{ls.map(i => { const on = active(i), ok = SELL.includes(i); return <div className={'card plan' + (i === a && P.at != null ? ' mine' : '')} key={i}><h3>{AGES[i].n.replace('Civil Service: ', '')}</h3><p className="cost">{peso(PRICES[i])}<small> for {DAYS} days</small></p><p className="sm">{on ? `Active until ${date(ends(i))}` : ok ? i > 5 ? 'Every chapter, practice and mock exams' : 'Every chapter, video and quiz' : 'Free for now. More lessons are coming.'}</p>{ok && <button className="go" onClick={() => go('checkout', { level: i })}>{on ? `Add ${DAYS} days` : 'Subscribe'}</button>}</div>; })}</div>;
  return <><Title>Simple prices</Title><p>Try everything free for 7 days. Pay with GCash or Maya only if you want to continue.</p><h2>Children and students</h2>{row([0, 1, 2, 3, 4, 5])}<h2>Civil Service Exam</h2>{row([7, 6])}<p className="sm">Nothing renews by itself.</p>{!me && <button className="go lg" onClick={() => go('auth')}>Start free</button>}</>;
}
export function Checkout({ level, ended }) {
  const { me, setMe, go } = useApp(), sh = me.shop, ways = [...(sh.gcash && sh.name ? ['gcash'] : []), ...(sh.maya && sh.mname ? ['maya'] : [])], [w, setW] = useState(ways.includes(me.user.payWith) ? me.user.payWith : ways[0]), [cp, setCp] = useState(false), num = w === 'maya' ? sh.maya : sh.gcash, amt = PRICES[level], g = AGES[level], wait = me.pays.some(p => p.status === 'pending'), bill = () => go('account', { tab: 'bill' });
  if (wait) return <div className="narrow card"><Title>We are checking your payment</Title><p>Your lessons open as soon as we confirm it.</p><button className="go" onClick={bill}>Go to billing</button></div>;
  return <div className="narrow"><Back to={() => ended ? go('home') : go('plans')}>Back</Back><Title>{ended ? 'Keep learning' : 'Subscribe'}</Title>{ended && <p>Your free trial has ended. Your scores are safe.</p>}
    <div className="card order"><div><strong>{g.n}</strong><p className="sm">{DAYS} days, does not renew by itself</p></div><p className="cost">{peso(amt)}</p></div>
    {ways.length ? <div className="card"><h2>How do you want to pay?</h2><Ways v={w} set={k => { setW(k); setCp(false); }} open={ways} /><ol className="todo"><li><div><strong>Open {WAY[w]} and send exactly {peso(amt)}</strong><p className="gc"><span>Number</span><b>{num}</b><span>Name</span><b>{w === 'maya' ? sh.mname : sh.name}</b></p><button type="button" onClick={() => navigator.clipboard?.writeText(num).then(() => setCp(true)).catch(() => {})}>{cp ? 'Copied' : 'Copy number'}</button><p className="sm" style={{ marginTop: 10 }}>Check that the app shows this name before you send.</p></div></li><li><div><strong>Type the reference number from your receipt</strong>
      <Form button="I have paid" send={async v => { setMe(await api('POST', '/pay', { level, method: w, reference: v.ref })); bill(); }}><Field id="ref" label="Reference number" maxLength={30} autoCapitalize="characters" required autoComplete="off" /></Form></div></li></ol><p className="sm" style={{ margin: 0 }}>Never share your MPIN or one-time code with anyone, including us.</p></div>
      : <div className="card"><h2>Payments open soon</h2><p style={{ margin: 0 }}>You can keep using the free chapters. Please check again later.</p></div>}</div>;
}
