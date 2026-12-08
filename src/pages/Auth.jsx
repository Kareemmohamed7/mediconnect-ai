import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicShell, Icon } from '../components.jsx';
import { signup, login } from '../store.js';
import { DEMO_ACCOUNTS } from '../data.js';

const homeFor = (role) => role === 'doctor' ? '/doctor-dashboard' : role === 'admin' ? '/admin' : '/home';

export function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const r = await login(email, password);
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    nav(homeFor(r.user.role));
  };
  const fill = (acc) => { setEmail(acc.email); setPassword(acc.password); setErr(''); };

  return (
    <PublicShell active="/login">
      <div className="wrap" style={{ padding: '48px 26px 70px', maxWidth: 560 }}>
        <div className="card pad-lg">
          <h1 style={{ fontSize: 24, fontWeight: 800 }}>تسجيل الدخول</h1>
          <p className="small muted mt8">ادخل ببريدك وكلمة المرور، أو استخدم حساب تجريبي من تحت.</p>
          <form onSubmit={submit} className="mt20">
            <div className="field"><label>البريد الإلكتروني</label>
              <input className="input" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com" autoComplete="username" /></div>
            <div className="field mt12"><label>كلمة المرور</label>
              <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" /></div>
            {err && <div className="note warn mt12"><Icon n="alert" s={16} /><div>{err}</div></div>}
            <button className="btn wide mt16" disabled={busy}>{busy ? 'جاري الدخول…' : 'دخول'}</button>
          </form>
          <div className="hr-note mt12">مفيش حساب؟ <Link to="/signup" style={{ color: 'var(--brand)', fontWeight: 700 }}>أنشئ حساب جديد</Link></div>
          <div className="divider" />
          <div className="small b">حسابات تجريبية</div>
          <div className="stack mt8" style={{ gap: 8 }}>
            {DEMO_ACCOUNTS.map(a => (
              <button key={a.email} className="btn ghost sm" style={{ justifyContent: 'space-between' }} onClick={() => fill(a)}>
                <span>{a.label}</span><span className="xs muted">{a.email}</span>
              </button>
            ))}
          </div>
          <div className="hr-note mt8">كلمة المرور للحسابات التجريبية: 12345678</div>
        </div>
      </div>
    </PublicShell>
  );
}

export function Signup() {
  const nav = useNavigate();
  const [role, setRole] = useState('patient');
  const [f, setF] = useState({ name: '', email: '', password: '', phone: '', city: 'الجيزة' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const r = await signup({ ...f, role });
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    nav(homeFor(role));
  };
  const roles = [['patient', 'مريض', 'احجز، ارفع تحاليلك، وتابع وصفتك', 'heart'],
                 ['doctor', 'طبيب', 'مواعيدك وملفات مرضاك ووصفاتك', 'steth'],
                 ['center', 'مركز طبي', 'أطباء وأقسام ومواعيد في لوحة واحدة', 'users']];

  return (
    <PublicShell active="/signup">
      <div className="wrap" style={{ padding: '40px 26px 70px' }}>
        <div className="grid g2" style={{ gridTemplateColumns: '.95fr 1.05fr', gap: 52, alignItems: 'start' }}>
          <div>
            <span className="eyebrow">إنشاء حساب</span>
            <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-.8px', lineHeight: 1.35 }}>ابدأ بملف طبي واحد<br />يفضل معاك</h1>
            <p className="muted mt12" style={{ fontSize: 14.5, lineHeight: 1.9 }}>سجّل في خطوتين، اختار نوع حسابك، وابدأ تحجز أو ترفع تحاليلك. الحساب والبيانات بيتحفظوا في المتصفح اللي بتستخدمه.</p>
            <div className="card pad mt24" style={{ background: 'linear-gradient(160deg,#F7FBFA,#EFF7F5)' }}>
              <div className="row" style={{ gap: 12 }}><span className="av c3" style={{ background: '#fff' }}><Icon n="sparkles" /></span><div className="b small">بعد التسجيل هتقدر</div></div>
              <div className="stack mt12" style={{ gap: 9 }}>
                <div className="row small" style={{ gap: 8 }}><Icon n="check" s={15} /> تحجز عند أي طبيب معتمد</div>
                <div className="row small" style={{ gap: 8 }}><Icon n="check" s={15} /> ترفع تحاليلك والمحرك يقرا الأرقام</div>
                <div className="row small" style={{ gap: 8 }}><Icon n="check" s={15} /> تستلم تذكير بالمواعيد والأدوية</div>
              </div>
            </div>
          </div>

          <form className="card pad-lg" onSubmit={submit}>
            <div className="row between"><div className="b">الخطوة 1 من 2</div>
              <div className="row" style={{ gap: 5 }}><i style={{ width: 26, height: 5, borderRadius: 9, background: 'var(--brand)', display: 'block' }} /><i style={{ width: 26, height: 5, borderRadius: 9, background: 'var(--line)', display: 'block' }} /></div></div>
            <h2 style={{ fontSize: 20, fontWeight: 800, marginTop: 12 }}>بياناتك</h2>
            <p className="small muted">اختار نوع الحساب الأول، وبعدها بياناتك الأساسية.</p>
            <div className="stack mt16" style={{ gap: 10 }}>
              {roles.map(([val, t, d, ic]) => (
                <label key={val} className="card pad" style={{ cursor: 'pointer', borderColor: role === val ? 'var(--brand)' : 'var(--line)', background: role === val ? 'var(--brand-soft)' : '#fff' }}>
                  <input type="radio" name="role" value={val} checked={role === val} onChange={() => setRole(val)} style={{ display: 'none' }} />
                  <div className="row between">
                    <div className="row" style={{ gap: 10 }}>
                      <span className="av" style={{ background: role === val ? '#fff' : 'var(--brand-soft)', color: 'var(--brand)' }}><Icon n={ic} s={17} /></span>
                      <div><div className="b small">{t}</div><div className="xs muted">{d}</div></div>
                    </div>
                    <span style={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid ' + (role === val ? 'var(--brand)' : '#CFE3DF'), background: role === val ? 'var(--brand)' : '#fff', display: 'grid', placeItems: 'center', color: '#fff' }}>
                      {role === val ? <Icon n="check" s={11} w="3" /> : null}
                    </span>
                  </div>
                </label>
              ))}
            </div>
            <div className="form-grid mt20">
              <div className="field"><label>الاسم بالكامل</label><input className="input" value={f.name} onChange={set('name')} placeholder="الاسم زي البطاقة" /></div>
              <div className="field"><label>رقم الموبايل</label><input className="input" value={f.phone} onChange={set('phone')} placeholder="01xxxxxxxxx" /></div>
              <div className="field"><label>البريد الإلكتروني</label><input className="input" value={f.email} onChange={set('email')} placeholder="name@example.com" autoComplete="email" /></div>
              <div className="field"><label>كلمة المرور</label><input className="input" type="password" value={f.password} onChange={set('password')} placeholder="8 حروف على الأقل" autoComplete="new-password" /></div>
              <div className="field"><label>المدينة</label>
                <select className="select" value={f.city} onChange={set('city')}><option>الجيزة</option><option>القاهرة</option><option>الإسكندرية</option></select></div>
              <div className="field"><label>نوع الحساب</label><input className="input" value={roles.find(r => r[0] === role)[1]} readOnly /></div>
            </div>
            {err && <div className="note warn mt12"><Icon n="alert" s={16} /><div>{err}</div></div>}
            <button className="btn wide mt16" disabled={busy}>{busy ? 'جاري إنشاء الحساب…' : 'إنشاء الحساب'}</button>
            <div className="hr-note mt12">عندك حساب؟ <Link to="/login" style={{ color: 'var(--brand)', fontWeight: 700 }}>ادخل من هنا</Link></div>
          </form>
        </div>
      </div>
    </PublicShell>
  );
}
