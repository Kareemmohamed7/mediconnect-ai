import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Shell, PageHead, Icon, Ring, Stars } from '../components.jsx';
import { useStore, currentUser, appointmentsOfDoctor, doctorById, todayISO, fmtDate, fmtTime, set as setStore, money, reviewsFor } from '../store.js';

export default function DoctorDash() {
  useStore();
  const u = currentUser();
  const doc = doctorById(u.doctorId || 'd1');
  const all = appointmentsOfDoctor(doc.id);
  const today = todayISO();
  const mine = all.filter(a => a.date >= today && a.status === 'مؤكد');
  const done = all.filter(a => a.status === 'مكتمل');
  const [f, setF] = useState({ apptId: mine[0]?.id || '', name: '', dose: '', time: '08:00', days: 30, kind: 'علاج' });
  const [msg, setMsg] = useState('');

  const writeRx = (e) => {
    e.preventDefault();
    const appt = all.find(a => a.id === f.apptId);
    if (!appt || !f.name.trim()) { setMsg('اختار المريض واكتب اسم الدوا'); return; }
    setStore(s => ({ ...s, meds: [{ id: 'm' + Date.now(), patientId: appt.patientId, doctorId: doc.id, doctorName: doc.name,
      name: f.name, dose: f.dose || 'حسب تعليمات الطبيب', time: f.time, days: Number(f.days) || 30, started: today, kind: f.kind }, ...s.meds] }));
    setMsg(`تمت إضافة ${f.name} لملف ${appt.patientName}.`);
    setF({ ...f, name: '', dose: '' });
  };
  const complete = (id) => setStore(s => ({ ...s, appointments: s.appointments.map(a => a.id === id ? { ...a, status: 'مكتمل' } : a) }));

  return (
    <Shell active="/doctor-dashboard">
      <PageHead title={`أهلًا ${doc.name}`} sub={`النهاردة ${mine.filter(a => a.date === today).length} مواعيد، و${mine.length} موعد قادم على الجدول.`}
        actions={<><a className="btn ghost" href="#rx"><Icon n="pill" s={16} /> اكتب وصفة</a>
          <Link className="btn" to={`/doctor/${doc.id}`}><Icon n="user" s={16} /> صفحتي</Link></>} />

      <div className="grid g4">
        <div className="stat"><div className="lb">مواعيد قادمة</div><div className="vl">{mine.length}</div><div className="dl up">{mine.filter(a => a.date === today).length} النهاردة</div><div className="xs muted-2">مؤكدة على الجدول</div></div>
        <div className="stat"><div className="lb">زيارات مكتملة</div><div className="vl">{done.length}</div><div className="dl up">سجل الزيارات</div><div className="xs muted-2">من قاعدة البيانات</div></div>
        <div className="stat"><div className="lb">تقييمي</div><div className="vl">{doc.rating}</div><div className="dl up">{doc.reviews} تقييم</div><div className="xs muted-2">متوسط كل التقييمات</div></div>
        <div className="stat"><div className="lb">الدخل من الحجوزات</div><div className="vl" style={{ fontSize: 20 }}>{money(all.filter(a => a.status !== 'ملغي').reduce((s, a) => s + a.fee, 0))}</div><div className="dl up">قبل رسوم المنصة</div><div className="xs muted-2">حجوزات مسجلة</div></div>
      </div>

      <div className="grid mt20" style={{ gridTemplateColumns: '1.6fr 1fr', alignItems: 'start' }}>
        <div className="stack" style={{ gap: 18 }}>
          <div className="card">
            <div className="card-h"><h3>جدول المواعيد</h3><span className="pill ok">{mine.length} مؤكد</span></div>
            <div className="tscroll">
              <table className="table">
                <thead><tr><th>الوقت</th><th>المريض</th><th>النوع</th><th>الحالة</th><th></th></tr></thead>
                <tbody>
                  {mine.map(a => (
                    <tr key={a.id}>
                      <td className="b nowrap">{fmtTime(a.time)}<div className="xs muted">{fmtDate(a.date)}</div></td>
                      <td><div className="who"><span className="av sm c1">{a.patientName[0]}</span>
                        <div><div className="b">{a.patientName}</div><div className="xs muted">{a.note || a.code}</div></div></div></td>
                      <td className="nowrap xs muted">{a.type}</td>
                      <td><span className="badge ok">{a.status}</span></td>
                      <td className="nowrap"><button className="btn ghost sm" onClick={() => complete(a.id)}>تم الزيارة</button></td>
                    </tr>
                  ))}
                  {!mine.length && <tr><td colSpan={5} className="small muted">مفيش مواعيد قادمة.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          <form className="card" id="rx" onSubmit={writeRx}>
            <div className="card-h"><h3>اكتب وصفة</h3><span className="xs muted">بتتضاف لملف المريض وتذكيرات الأدوية</span></div>
            <div className="pad">
              <div className="form-grid">
                <div className="field"><label>المريض</label>
                  <select className="select" value={f.apptId} onChange={e => setF({ ...f, apptId: e.target.value })}>
                    {all.map(a => <option key={a.id} value={a.id}>{a.patientName} — {fmtDate(a.date)}</option>)}
                  </select></div>
                <div className="field"><label>اسم الدوا</label><input className="input" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="مثال: كونكور 5 مجم" /></div>
                <div className="field"><label>الجرعة</label><input className="input" value={f.dose} onChange={e => setF({ ...f, dose: e.target.value })} placeholder="قرص صباحًا بعد الفطار" /></div>
                <div className="field"><label>وقت التذكير</label><input className="input" type="time" value={f.time} onChange={e => setF({ ...f, time: e.target.value })} /></div>
                <div className="field"><label>عدد الأيام</label><input className="input" type="number" value={f.days} onChange={e => setF({ ...f, days: e.target.value })} /></div>
                <div className="field"><label>التصنيف</label><input className="input" value={f.kind} onChange={e => setF({ ...f, kind: e.target.value })} /></div>
              </div>
              {msg && <div className="note ok mt12"><Icon n="check" s={15} /><div>{msg}</div></div>}
              <button className="btn mt16"><Icon n="plus" s={15} /> أضف للروشتة</button>
            </div>
          </form>
        </div>

        <div className="stack" style={{ gap: 18 }}>
          <div className="card pad center">
            <Ring pct={Math.round(doc.rating / 5 * 100)} size={112} />
            <div className="b mt12">رضا المرضى</div>
            <div className="xs muted mt8">من {doc.reviews} تقييم · {doc.rating} متوسط</div>
            <div className="row center mt12" style={{ justifyContent: 'center' }}><Stars v={doc.rating} /></div>
          </div>
          <div className="card pad">
            <div className="b small">آخر التقييمات</div>
            {reviewsFor(doc.id).slice(0, 2).map((r, i) => (
              <div key={i} className="mt12" style={{ borderTop: i ? '1px solid var(--line-2)' : 0, paddingTop: i ? 10 : 0 }}>
                <div className="row between"><div className="small b">{r.name}</div><span className="xs muted">{r.stars} ★</span></div>
                <div className="xs muted mt8" style={{ lineHeight: 1.8 }}>{r.text}</div>
              </div>
            ))}
            {!reviewsFor(doc.id).length && <div className="xs muted mt8">مفيش تقييمات لسه.</div>}
          </div>
          <div className="card pad">
            <div className="b small">أرقام سريعة</div>
            <div className="kv mt8"><span className="k">الكشف</span><span className="v">{money(doc.fee)}</span></div>
            <div className="kv"><span className="k">استشارة أونلاين</span><span className="v">{money(doc.online)}</span></div>
            <div className="kv"><span className="k">متابعة</span><span className="v">{money(doc.follow)}</span></div>
            <div className="kv"><span className="k">سنوات الخبرة</span><span className="v">{doc.years}</span></div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
