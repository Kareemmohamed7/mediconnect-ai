import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Shell, PageHead, Icon, Ring } from '../components.jsx';
import { useStore, currentUser, medsOf, remindersOf, adherence, toggleReminder, addReminder, removeReminder, medsLeft, doseTaken, logDose, upcomingFor, fmtDate, fmtTime } from '../store.js';

export default function Prescription() {
  useStore();
  const u = currentUser();
  const meds = medsOf(u.id);
  const rems = remindersOf(u.id);
  const adh = adherence(u.id);
  const next = upcomingFor(u.id)[0];
  const [f, setF] = useState({ title: '', detail: '', freq: 'كل يوم' });
  const [added, setAdded] = useState(false);
  const on = rems.filter(r => r.on).length;

  const submit = (e) => {
    e.preventDefault();
    if (!f.title.trim()) return;
    addReminder(f); setF({ title: '', detail: '', freq: 'كل يوم' }); setAdded(true);
  };

  return (
    <Shell active="/prescription">
      <PageHead title="الوصفات والتذكيرات" sub="الروشتة الحالية، جرعات النهاردة، وتنبيهات المواعيد والتحاليل."
        actions={<>
          <a className="btn ghost" href="#new-reminder"><Icon n="plus" s={16} /> أضف تذكير</a>
          <Link className="btn" to="/assistant"><Icon n="sparkles" s={16} /> اسأل عن دوا</Link>
        </>} />

      <div className="grid" style={{ gridTemplateColumns: '1.55fr 1fr', alignItems: 'start' }}>
        <div className="stack" style={{ gap: 18 }}>
          <div className="card">
            <div className="card-h"><h3>الروشتة الحالية</h3><span className="pill ok">نشطة</span></div>
            <div className="pad" style={{ paddingTop: 0 }}>
              {meds.length ? meds.map(m => (
                <div className="med-row" key={m.id}>
                  <div className="med-ico"><Icon n="pill" s={19} /></div>
                  <div className="fill">
                    <div className="small b">{m.name}</div>
                    <div className="xs muted">{m.doctorName} · {m.started} · {m.dose}</div>
                    <div className="row mt8" style={{ gap: 10 }}>
                      <div className="bar thin fill" style={{ maxWidth: 180 }}><i style={{ width: Math.max(4, 100 - Math.round(medsLeft(m) / m.days * 100)) + '%' }} /></div>
                      <span className="xs muted">متبقي {medsLeft(m)} يوم</span>
                    </div>
                  </div>
                  <div className="col" style={{ alignItems: 'flex-end', gap: 6 }}>
                    <button className={'switch' + (doseTaken(m.id) ? ' on' : '')} onClick={() => logDose(m.id)} aria-label="جرعة النهاردة" />
                    <span className="xs muted">{m.kind}</span>
                  </div>
                </div>
              )) : <div className="small muted">مفيش أدوية في الروشتة.</div>}
              <div className="note mt16"><Icon n="alert" s={16} /><div>لو نسيت جرعة، خدها أول ما تفتكر — إلا لو قرب ميعاد الجرعة اللي بعدها. متضاعفش الجرعة.</div></div>
            </div>
          </div>

          <div className="card">
            <div className="card-h"><h3>تذكيرات</h3><span className="pill gray">{on} من {rems.length} مفعّل</span></div>
            <div className="pad" style={{ paddingTop: 0 }}>
              {rems.map(r => (
                <div className="row between" key={r.id} style={{ padding: '13px 0', borderBottom: '1px solid var(--line-2)' }}>
                  <div className="row" style={{ gap: 11 }}>
                    <span className="av sm" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}><Icon n={r.icon === 'calendar' ? 'calendar' : r.icon === 'doc' ? 'doc2' : 'pill'} s={15} /></span>
                    <div><div className="small b">{r.title}</div><div className="xs muted">{r.detail} · {r.freq}</div></div>
                  </div>
                  <div className="row" style={{ gap: 8 }}>
                    <button className={'switch' + (r.on ? ' on' : '')} onClick={() => toggleReminder(r.id)} aria-label="تفعيل" />
                    <button className="icon-btn" style={{ width: 30, height: 30 }} onClick={() => removeReminder(r.id)} aria-label="حذف"><Icon n="trash" s={14} /></button>
                  </div>
                </div>
              ))}
              {!rems.length && <div className="small muted">مفيش تذكيرات.</div>}
            </div>
          </div>
        </div>

        <div className="stack sticky-side" style={{ gap: 18 }}>
          <div className="card pad center">
            <Ring pct={adh.pct} size={112} />
            <div className="b mt12">التزام الأدوية {adh.pct}%</div>
            <div className="xs muted mt8">آخر 30 يوم — محسوب من الجرعات المسجّلة</div>
            <div className="grid g2 mt16" style={{ gap: 10 }}>
              <div className="card pad flat" style={{ padding: 12 }}><div className="xs muted">جرعات تم أخذها</div><div className="b" style={{ fontSize: 17 }}>{adh.taken}</div></div>
              <div className="card pad flat" style={{ padding: 12 }}><div className="xs muted">جرعات فائتة</div><div className="b" style={{ fontSize: 17 }}>{adh.missed}</div></div>
            </div>
          </div>

          <form className="card pad" id="new-reminder" onSubmit={submit}>
            <div className="row between"><div className="b small">تذكير جديد</div><Icon n="bell" s={16} /></div>
            <div className="field mt12"><label>العنوان</label><input className="input" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="مثال: تحليل سكر صايم" /></div>
            <div className="field mt12"><label>التفاصيل</label><input className="input" value={f.detail} onChange={e => setF({ ...f, detail: e.target.value })} placeholder="الوقت أو المكان" /></div>
            <div className="field mt12"><label>التكرار</label>
              <select className="select" value={f.freq} onChange={e => setF({ ...f, freq: e.target.value })}>
                <option>كل يوم</option><option>أيام محددة</option><option>مرة واحدة</option>
              </select></div>
            {added && <div className="note ok mt12"><Icon n="check" s={15} /><div>تم إضافة التذكير.</div></div>}
            <button className="btn wide mt16">حفظ التذكير</button>
          </form>

          {next && (
            <div className="card pad">
              <div className="b small">الموعد القادم</div>
              <div className="row mt12" style={{ gap: 10 }}>
                <span className="av sm c1">{next.doctorName.replace('د. ', '')[0]}</span>
                <div><div className="small b">{next.doctorName}</div><div className="xs muted">{fmtDate(next.date)} · {fmtTime(next.time)}</div></div>
              </div>
              <Link className="btn ghost sm wide mt12" to={`/booking/${next.id}`}>تفاصيل الحجز</Link>
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
