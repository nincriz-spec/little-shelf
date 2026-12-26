import { useState } from 'react';
import { api, lock } from '../api.js';
import { nice } from '../little/pals.js';
import { TRIAL_DAYS } from '../../shared/plans.js';
import { Pip } from '../art.jsx';
import { Field, Form, Title, useApp } from '../ui.jsx';
export default function Auth({ mode: m0, why, name: from }) {
  const { P, enter, change, go } = useApp(), [mode, setMode] = useState(m0 || (from === 'auth' || !from ? 'signup' : 'login')), [msg, setMsg] = useState(''), next = ['account', 'owner'].includes(from) ? from : why ? 'subject0' : 'home';
  const short = 'Use a password with at least 10 characters.';
  async function send(v) {
    if (mode !== 'login' && v.password.length < 10) throw new Error(short);
    const password = await lock(v.email, v.password);
    if (mode === 'reset') { await api('POST', '/reset', { email: v.email, code: v.code, password }); setMsg('Your password was changed. Please log in.'); return setMode('login'); }
    const { by, ...progress } = P;
    enter(await api('POST', mode === 'login' ? '/login' : '/signup', { email: v.email, password, name: v.name, agree: v.agree === 'on', progress: mode === 'signup' && !by ? progress : undefined }));
    if (mode === 'signup' && nice(v.child)) change(p => { p.child = nice(v.child); });
    go(next === 'subject0' ? 'home' : next);
  }
  return <div className="authc"><div className="card"><div className="apip"><Pip n={5} /></div>
    <Title>{mode === 'login' ? 'Welcome back' : mode === 'signup' ? 'Create your account' : 'Choose a new password'}</Title>
    <p>{mode === 'login' ? 'Log in to continue learning.' : mode === 'signup' ? `${why ? 'This chapter needs an account. ' : ''}Everything is free for ${TRIAL_DAYS} days. No payment needed.` : 'Message us for a reset code first. We will send it to your account email.'}</p>
    {mode !== 'reset' && <div className="seg" role="group" aria-label="Log in or create account"><button aria-pressed={mode === 'login'} onClick={() => setMode('login')}>Log in</button><button aria-pressed={mode === 'signup'} onClick={() => setMode('signup')}>Create account</button></div>}
    {msg && <p className="good" role="status">{msg}</p>}
    <Form key={mode} send={send} button={mode === 'login' ? 'Log in' : mode === 'signup' ? 'Start free' : 'Change password'}>
      {mode === 'signup' && <><Field id="name" label={P.at === 0 ? "Parent's name" : 'Name'} maxLength={60} required autoComplete="name" />{(P.at === 0 || P.at == null) && <Field id="child" label="Your little one's first name or nickname" hint={P.at === 0 ? 'Our friends will say hello to them by name.' : 'Only if this is for a child aged 3 to 5.'} maxLength={24} required={P.at === 0} autoComplete="off" />}</>}
      <Field id="email" label="Email address" type="email" maxLength={254} required autoComplete="email" />
      {mode === 'reset' && <Field id="code" label="8-digit reset code" inputMode="numeric" required autoComplete="one-time-code" />}
      <Field id="password" label={mode === 'reset' ? 'New password' : 'Password'} hint={mode === 'login' ? '' : 'At least 10 characters'} type="password" maxLength={200} required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
      {mode === 'signup' && <div className="agree"><input id="agree" name="agree" type="checkbox" required /><label htmlFor="agree">I am 18 or older. If this is for a child, I am the parent or guardian. I accept the <button type="button" className="link" onClick={() => go('terms')}>Terms</button> and <button type="button" className="link" onClick={() => go('privacy')}>Privacy Notice</button>.</label></div>}
    </Form>
    {mode !== 'signup' && <p className="ctr"><button className="link" onClick={() => setMode(mode === 'login' ? 'reset' : 'login')}>{mode === 'login' ? 'Forgot password?' : 'Back to log in'}</button></p>}
    <p className="ctr sm"><button className="link" onClick={() => go('home')}>Continue without an account</button></p></div></div>;
}
