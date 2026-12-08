import React, { useState } from 'react';
import { Shell, PageHead, Icon } from '../components.jsx';
import { useStore, currentUser, updateUser } from '../store.js';

export default function Profile() {
  useStore();
  const u = currentUser();
  const [f, setF] = useState({ name: u.name, age: u.age || '', sex: u.sex || 'ذكر', city: u.city || '', phone: u.phone || '',
    blood: u.blood || '', height: u.height || '', weight: u.weight || '',
    allergies: (u.allergies || []).join('، '), chronic: (u.chronic || []).join('، ') });
  const [saved, setSaved] = useState(false);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setSaved(false); };
  const save = (e) => {
    e.preventDefault();
    updateUser({ ...f, allergies: f.allergies.split(/[،,]/).map(s => s.trim()).filter(Boolean), chronic: f.chronic.split(/[،,]/).map(s => s.trim()).filter(Boolean) });
    setSaved(true);
  };
  return (
    <Shell active="/file">
      <PageHead title="بياناتي" sub="البيانات دي بتظهر في ملفك الطبي للطبيب اللي بتحجز عنده." />
      <form className="card pad-lg" onSubmit={save} style={{ maxWidth: 820 }}>
        <div className="form-grid">
          <div className="field"><label>الاسم</label><input className="input" value={f.name} onChange={set('name')} /></div>
          <div className="field"><label>الموبايل</label><input className="input" value={f.phone} onChange={set('phone')} /></div>
          <div className="field"><label>السن</label><input className="input" value={f.age} onChange={set('age')} /></div>
          <div className="field"><label>النوع</label><select className="select" value={f.sex} onChange={set('sex')}><option>ذكر</option><option>أنثى</option></select></div>
          <div className="field"><label>المدينة</label><input className="input" value={f.city} onChange={set('city')} /></div>
          <div className="field"><label>فصيلة الدم</label><input className="input" value={f.blood} onChange={set('blood')} placeholder="O+" /></div>
          <div className="field"><label>الطول</label><input className="input" value={f.height} onChange={set('height')} placeholder="176 سم" /></div>
          <div className="field"><label>الوزن</label><input className="input" value={f.weight} onChange={set('weight')} placeholder="84 كجم" /></div>
          <div className="field"><label>الحساسية (فاصلة بين كل واحدة)</label><input className="input" value={f.allergies} onChange={set('allergies')} /></div>
          <div className="field"><label>أمراض مزمنة</label><input className="input" value={f.chronic} onChange={set('chronic')} /></div>
        </div>
        {saved && <div className="note ok mt16"><Icon n="check" s={16} /><div>تم حفظ البيانات.</div></div>}
        <button className="btn mt16">حفظ</button>
      </form>
    </Shell>
  );
}
