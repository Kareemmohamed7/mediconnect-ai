import React, { useState, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Shell, Icon, Stars } from '../components.jsx';
import { useStore, doctorById, freeSlots, reviewsFor, book, addDays, iso, fmtDate, fmtDay, fmtTime, money, todayISO, currentUser } from '../store.js';

export default function Doctor() {
  useStore();
  const { id } = useParams();
  const nav = useNavigate();
  const doc = doctorById(id);
  const [type, setType] = useState('كشف في العيادة');
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [err, setErr] = useState('');

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => iso(addDays(new Date(), i))), []);
  const activeDate = date || days.find(d => freeSlots(id, d).length) || days[0];
  const slots = freeSlots(id, activeDate);
  const reviews = reviewsFor(id);
  const fee = type === 'استشارة أونلاين' ? doc?.online : type === 'متابعة' ? doc?.follow : doc?.fee;

  if (!doc) return <Shell active="/doctors"><div className="card pad">الطبيب مش موجود. <Link to="/doctors">ارجع لقائمة الأطباء</Link></div></Shell>;

  const doBook = () => {
    setErr('');
    if (!time) return setErr('اختار ميعاد الأول');
    const r = book({ doctorId: id, date: activeDate, time, type });
    if (!r.ok) return setErr(r.error);
    nav(`/booking/${r.appointment.id}`);
  };

  return (
    <Shell active="/doctors">
      <div className="row small muted" style={{ gap: 7, marginBottom: 14 }}>
        <Link to="/">الرئيسية</Link><Icon n="chev" s={12} /><Link to="/doctors">الأطباء</Link><Icon n="chev" s={12} /><span style={{ color: 'var(--ink)' }}>{doc.name}</span>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1.6fr 1fr', alignItems: 'start' }}>
        <div className="stack" style={{ gap: 18 }}>
          <div className="card pad-lg">
            <div className="row top" style={{ gap: 18 }}>
              <span className={'av xl ' + doc.av}>{doc.initials}</span>
              <div className="fill">
                <div className="row between wrap" style={{ gap: 10 }}>
                  <div><h1 style={{ fontSize: 22, fontWeight: 800 }}>{doc.name}</h1><div className="small muted">{doc.spec}</div></div>
                  <span className="pill ok"><Icon n="check" s={12} /> معتمد</span>
                </div>
                <div className="row wrap mt12" style={{ gap: 14 }}>
                  <Stars v={doc.rating} n={doc.reviews} /><span className="xs muted">·</span>
                  <span className="xs muted">{doc.years} سنة خبرة</span><span className="xs muted">·</span>
                  <span className="xs muted">{doc.consults} استشارة</span>
                </div>
                <div className="row wrap mt12" style={{ gap: 8 }}>
                  <span className="tag"><Icon n="map" s={13} /> {doc.clinic} — {doc.addr}</span>
                  <span className="tag"><Icon n="clock" s={13} /> {slots.length ? 'متاح ' + fmtDate(activeDate) : 'مفيش مواعيد في الأسبوع ده'}</span>
                </div>
              </div>
            </div>
            <div className="divider" />
            <div className="row wrap" style={{ gap: 9 }}>
              <a className="btn" href="#booking"><Icon n="calendar" s={16} /> احجز موعد</a>
              <button className="btn ghost" onClick={() => setType('استشارة أونلاين')}><Icon n="video" s={16} /> استشارة أونلاين — {doc.online} ج.م</button>
            </div>
          </div>

          <div className="card pad">
            <h3 style={{ fontSize: 15 }}>عن الطبيبة</h3>
            <p className="small muted mt8" style={{ lineHeight: 1.9 }}>{doc.about}</p>
            <div className="divider" />
            <div className="grid g2" style={{ gap: 14 }}>
              <div><div className="xs muted">اللغات</div><div className="small b mt8">العربية · الإنجليزية</div></div>
              <div><div className="xs muted">التأمين المقبول</div><div className="row wrap mt8" style={{ gap: 6 }}>{doc.insurance.map(i => <span className="tag" key={i}>{i}</span>)}</div></div>
              <div><div className="xs muted">مدة الكشف</div><div className="small b mt8">30 دقيقة</div></div>
              <div><div className="xs muted">سنوات الخبرة</div><div className="small b mt8">{doc.years} سنة</div></div>
            </div>
          </div>

          <div className="card">
            <div className="card-h"><h3>الخدمات والأسعار</h3><span className="xs muted">الدفع في العيادة</span></div>
            <div className="pad" style={{ paddingTop: 2 }}>
              {[['كشف في العيادة', doc.fee, '30 دقيقة'], ['استشارة أونلاين بالفيديو', doc.online, '20 دقيقة'], ['متابعة (خلال 14 يوم)', doc.follow, '15 دقيقة']].map(([n, p, d]) => (
                <div className="row between" key={n} style={{ padding: '11px 0', borderBottom: '1px solid var(--line-2)' }}>
                  <div><div className="small b">{n}</div><div className="xs muted">{d}</div></div>
                  <div className="row" style={{ gap: 10 }}><span className="small b">{money(p)}</span>
                    <button className="btn sm" onClick={() => { setType(n.includes('أونلاين') ? 'استشارة أونلاين' : n.includes('متابعة') ? 'متابعة' : 'كشف في العيادة'); document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' }); }}>احجز</button></div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-h"><h3>التقييمات</h3><Stars v={doc.rating} n={doc.reviews} /></div>
            <div className="pad" style={{ paddingTop: 4 }}>
              <div className="row between" style={{ gap: 18, alignItems: 'flex-start' }}>
                <div className="col center" style={{ gap: 4 }}><div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1 }}>{doc.rating}</div><div className="xs muted">{doc.reviews} تقييم</div></div>
                <div className="fill">
                  {[['5 نجوم', 84, 180], ['4 نجوم', 11, 24], ['3 نجوم', 3, 7], ['2 نجمة', 1, 2], ['1 نجمة', 1, 1]].map(([l, w, c]) => (
                    <div className="row small" key={l} style={{ gap: 8, marginTop: l === '5 نجوم' ? 0 : 8 }}>
                      <span className="xs muted" style={{ width: 40 }}>{l}</span>
                      <div className="bar fill"><i style={{ width: w + '%' }} /></div>
                      <span className="xs muted">{c}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="divider" />
              {reviews.map((r, i) => (
                <div key={i} style={{ padding: '14px 0', borderBottom: '1px solid var(--line-2)' }}>
                  <div className="row between">
                    <div className="row" style={{ gap: 9 }}><span className="av sm c2">{r.name[0]}</span>
                      <div><div className="small b">{r.name}</div><div className="xs muted">{r.when}</div></div></div>
                    <span className="stars"><Icon n="star" s={12} /> {r.stars}</span>
                  </div>
                  <div className="small mt8" style={{ lineHeight: 1.8, color: 'var(--ink-2)' }}>{r.text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="stack sticky-side" style={{ gap: 18 }} id="booking">
          <div className="card pad">
            <div className="row between"><div className="b">احجز ميعاد</div><span className="pill">{money(fee)}</span></div>
            <div className="small muted mt8">اختار نوع الزيارة واليوم والميعاد</div>
            <div className="chips mt12" style={{ gap: 6 }}>
              {['كشف في العيادة', 'استشارة أونلاين', 'متابعة'].map(t => (
                <button key={t} className={'chip' + (type === t ? ' on' : '')} style={{ height: 30, fontSize: 11.5 }} onClick={() => setType(t)}>{t}</button>
              ))}
            </div>
            <div className="row mt12" style={{ gap: 6 }}>
              {days.map(d => {
                const { day, num } = fmtDay(d);
                const free = freeSlots(id, d).length;
                const on = d === activeDate;
                return (
                  <button key={d} onClick={() => { setDate(d); setTime(null); }} disabled={!free}
                    className="col center" style={{ gap: 4, padding: '9px 6px', borderRadius: 11, flex: 1, minWidth: 48, cursor: free ? 'pointer' : 'not-allowed',
                      border: '1px solid ' + (on ? 'var(--brand)' : 'var(--line)'), background: on ? 'var(--brand-soft)' : '#fff', opacity: free ? 1 : .45 }}>
                    <span className="xs muted">{day}</span><span className="small b">{num}</span>
                  </button>
                );
              })}
            </div>
            <div className="xs muted mt16" style={{ marginBottom: 8 }}>المواعيد المتاحة — {fmtDate(activeDate)}</div>
            {slots.length ? (
              <div className="slots">
                {slots.slice(0, 9).map(t => (
                  <button key={t} className={'slot' + (time === t ? ' on' : '')} onClick={() => setTime(t)}>{fmtTime(t)}</button>
                ))}
              </div>
            ) : <div className="small muted">مفيش مواعيد فاضية في اليوم ده.</div>}
            {time && <div className="note mt16" style={{ fontSize: 11.5 }}><Icon n="clock" s={14} /><div>الميعاد المختار: <b>{fmtTime(time)}</b> · {fmtDate(activeDate)}</div></div>}
            {err && <div className="note warn mt12"><Icon n="alert" s={15} /><div>{err}</div></div>}
            <button className="btn wide mt16" onClick={doBook}>تأكيد الحجز</button>
            <div className="hr-note mt12 center">إلغاء مجاني قبل 24 ساعة من الموعد</div>
          </div>
          <div className="card pad">
            <div className="b small">ساعات العمل</div>
            <div className="mt12" style={{ fontSize: 12.5 }}>
              <div className="kv"><span className="k">السبت – الخميس</span><span className="v">{doc.hours[1]?.length ? '9:00 ص – 9:00 م' : 'حسب الجدول'}</span></div>
              <div className="kv"><span className="k">الجمعة</span><span className="v">{doc.hours[6]?.length ? '2:00 م – 8:00 م' : 'مغلق'}</span></div>
              <div className="kv"><span className="k">الاستشارة الأونلاين</span><span className="v">7:00 – 10:00 م</span></div>
            </div>
          </div>
          <div className="card pad">
            <div className="b small">العيادة على الخريطة</div>
            <div className="map mt12"><div className="pin"><Icon n="map" s={16} /></div></div>
            <div className="small mt12">{doc.clinic}</div>
            <div className="xs muted">{doc.addr}</div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
