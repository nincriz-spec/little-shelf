import { useState } from 'react';
import { api, lock } from '../api.js';
import { Busy, Scene, Title, useApp } from '../ui.jsx';
export default function Auth({ owner }) {
  const { cfg, enter, go } = useApp(), school = cfg.open.some(l => l < 6);
  const [mode, setMode] = useState(owner ? 'login' : 'signup'), [err, setErr] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  const swap = m => { setMode(m); setErr(''); };
  async function submit(e) {
    e.preventDefault(); setErr(''); setMsg('');
    const f = Object.fromEntries(new FormData(e.currentTarget));
    if (mode !== 'login' && f.password.length < 10) return setErr('Use a password with at least 10 characters.');
    setBusy(true);
    try {
      const password = await lock(f.email, f.password);
      if (mode === 'reset') { await api('POST', '/reset', { email: f.email, code: f.code, password }); setMsg('Your password was changed. Please log in.'); setMode('login'); }
      else enter(await api('POST', mode === 'signup' ? '/signup' : '/login', { email: f.email, password, name: f.name, who: f.who || 'reviewer', agree: f.agree === 'on' }));
    } catch (x) { setErr(x.message); }
    setBusy(false);
  }
  return <div className="split"><div>
    <Title>{mode === 'signup' ? school ? 'Learn step by step, at your own pace' : 'Get ready for the Civil Service Exam' : mode === 'login' ? 'Log in' : 'Choose a new password'}</Title>
    {mode === 'signup' && <p>Watch, read, practise, then pass a quiz. Try everything free for {cfg.trial} days. No payment needed.</p>}
    {mode === 'reset' && <p>Ask us for a reset code first. We will send it to the email on your account.</p>}
    {msg && <p className="good" role="status">{msg}</p>}
    <form onSubmit={submit}>
      {mode === 'signup' && school && <><label htmlFor="who">Who is learning?</label><select id="who" name="who"><option value="reviewer">Me, for the Civil Service Exam</option><option value="parent">My child</option></select></>}
      {mode === 'signup' && <><label htmlFor="name">Learner's nickname</label><input id="name" name="name" maxLength={40} required autoComplete="nickname" /></>}
      <label htmlFor="email">Email</label><input id="email" name="email" type="email" maxLength={254} required autoComplete="email" />
      {mode === 'reset' && <><label htmlFor="code">8-digit reset code</label><input id="code" name="code" inputMode="numeric" required autoComplete="one-time-code" /></>}
      <label htmlFor="password">{mode === 'login' ? 'Password' : 'Password, at least 10 characters'}</label><input id="password" name="password" type="password" maxLength={200} required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
      {mode === 'signup' && <div className="agree"><input id="agree" name="agree" type="checkbox" required /><label htmlFor="agree" style={{ margin: 0, fontWeight: 400 }}>I am 18 or older{school ? ', and I am the parent or guardian if this is for a child' : ''}. I accept the <button type="button" className="link" style={{ minHeight: 0, padding: 0 }} onClick={() => go('terms')}>Terms</button> and <button type="button" className="link" style={{ minHeight: 0, padding: 0 }} onClick={() => go('privacy')}>Privacy Notice</button>.</label></div>}
      {err && <p className="err" role="alert">{err}</p>}
      <Busy on={busy} className="go">{mode === 'signup' ? 'Start free trial' : mode === 'login' ? 'Log in' : 'Change password'}</Busy>
    </form>
    <p style={{ marginTop: 14 }}>{mode === 'signup' ? <button className="link" onClick={() => swap('login')}>I already have an account</button> : <><button className="link" onClick={() => swap('signup')}>Create an account</button>{' '}<button className="link" style={{ marginLeft: 18 }} onClick={() => swap(mode === 'login' ? 'reset' : 'login')}>{mode === 'login' ? 'Forgot password' : 'Back to log in'}</button></>}</p>
  </div>{school ? <Scene /> : <div className="card next" style={{ margin: 0 }}><h2>What you get</h2><p><strong>Professional:</strong> 16 chapters in verbal, analytical and numerical ability, and general information.</p><p><strong>Subprofessional:</strong> 15 chapters, including clerical ability.</p><p><strong>Practice that explains every answer,</strong> a list of your mistakes, and timed mock exams with a score for each subject.</p></div>}</div>;
}
