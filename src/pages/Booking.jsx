import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Shell, PageHead, Icon } from '../components.jsx';
import { useStore, doctorById, fmtDate, fmtTime, money, cancelAppointment, appointmentsFor, currentUser } from '../store.js';

export default function Booking() {
  useStore();
  const { id } = useParams();
  const u = currentUser();
  const appt = appointmentsFor(u.id).find(a => a.id === id) || null;
  if (!appt) return <Shell active="/doctors"><div className="card pad">الحجز مش موجود. <Link to="/doctors">ارجع للأطباء</Link></div></Shell>;
  const doc = doctorById(appt.doctorId);
  const cancelled = appt.status === 'ملغي';

  return (
    <Shell active="/doctors">
      <PageHead title="تأكيد الحجز" sub="خطوة واحدة فاضلة ونتقابل مع الطبيب." actions={<Link className="btn ghost" to="/doctors"><Icon n="search" s={16} /> ابحث تاني</Link>} />
      <div className="grid" style={{ gridTemplateColumns: '1.5fr 1fr', alignItems: 'start' }}>
        <div className="stack" style={{ gap: 18 }}>
          <div className="card pad-lg center" style={{ background: cancelled ? 'linear-gradient(160deg,#FDF6F5,#FBEDEB)' : 'linear-gradient(160deg,#F4FBF9,#EAF7F4)', borderColor: cancelled ? '#F3D6D4' : '#D6EDE7' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: cancelled ? 'var(--bad)' : 'var(--brand)', color: '#fff', display: 'grid', placeItems: 'center', margin: '0 auto 14px' }}>
              <Icon n={cancelled ? 'x' : 'check'} s={30} w="2.4" />
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 800 }}>{cancelled ? 'الحجز ملغي' : 'تم تأكيد الحجز'}</h2>
            <p className="small muted mt8">وصلت رسالة تأكيد على {u.phone || 'موبايلك'} وفي بريدك. رقم الحجز:</p>
            <div className="row center mt16" style={{ justifyContent: 'center', gap: 10 }}>
              <span className="pill" style={{ height: 34, fontSize: 14, padding: '0 16px' }}>{appt.code}</span>
              <button className="btn ghost sm" onClick={() => navigator.clipboard?.writeText(appt.code)}>نسخ الرقم</button>
            </div>
          </div>

          <div className="card">
            <div className="card-h"><h3>تفاصيل الموعد</h3><span className={'pill ' + (cancelled ? 'bad' : 'ok')}>{appt.status}</span></div>
            <div className="pad">
              <div className="row" style={{ gap: 14, alignItems: 'flex-start' }}>
                <span className={'av lg ' + (doc?.av || 'c1')}>{doc?.initials}</span>
                <div className="fill"><div className="b" style={{ fontSize: 16 }}>{appt.doctorName}</div>
                  <div className="small muted">{doc?.spec}</div></div>
                <Link className="btn ghost sm" to={`/doctor/${appt.doctorId}`}>صفحة الطبيب</Link>
              </div>
              <div className="divider" />
              <div className="grid g2" style={{ gap: 14 }}>
                <div><div className="xs muted">التاريخ</div><div className="small b mt8">{fmtDate(appt.date)}</div></div>
                <div><div className="xs muted">الوقت</div><div className="small b mt8">{fmtTime(appt.time)} — 30 دقيقة</div></div>
                <div><div className="xs muted">المكان</div><div className="small b mt8">{doc?.clinic}</div></div>
                <div><div className="xs muted">العنوان</div><div className="small b mt8">{doc?.addr}</div></div>
                <div><div className="xs muted">نوع الزيارة</div><div className="small b mt8">{appt.type}</div></div>
                <div><div className="xs muted">التأمين</div><div className="small b mt8">{doc?.insurance?.[0] || '—'} — مقبول</div></div>
              </div>
              <div className="divider" />
              <div className="kv"><span className="k">قيمة الكشف</span><span className="v">{money(appt.fee)}</span></div>
              <div className="kv"><span className="k">رسوم خدمة المنصة</span><span className="v">{money(appt.service)}</span></div>
              <div className="kv"><span className="k b" style={{ color: 'var(--ink)' }}>الإجمالي</span><span className="v" style={{ fontSize: 16 }}>{money(appt.fee + appt.service)}</span></div>
              <div className="hr-note mt8">الدفع في العيادة كاش أو فيزا. المنصة مش بتخصم أي مبلغ دلوقتي.</div>
              <div className="row mt16" style={{ gap: 9 }}>
                <a className="btn sm" href={`data:text/calendar;charset=utf-8,${encodeURIComponent(`BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${appt.doctorName}\nDTSTART:${appt.date.replace(/-/g, '')}T${appt.time.replace(':', '')}00\nEND:VEVENT\nEND:VCALENDAR`)}`} download="mediconnect.ics"><Icon n="calendar" s={15} /> أضف للتقويم</a>
                <Link className="btn ghost sm" to="/prescription"><Icon n="bell" s={15} /> فعّل التذكير</Link>
                {!cancelled && <button className="btn ghost sm" style={{ marginInlineStart: 'auto', color: 'var(--bad)', borderColor: '#F3D6D4' }} onClick={() => cancelAppointment(appt.id)}>إلغاء الحجز</button>}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-h"><h3>قبل ما تيجي</h3></div>
            <div className="pad">
              <div className="timeline">
                <div className="tl-item"><div className="small b">خد معاك آخر تحليل</div><div className="xs muted">أو ابعته من الملف الطبي قبل الزيارة</div></div>
                <div className="tl-item"><div className="small b">اكتب الأدوية اللي بتاخدها دلوقتي</div><div className="xs muted">حتى الفيتامينات والمكملات</div></div>
                <div className="tl-item"><div className="small b">امتنع عن الأكل 8 ساعات لو هيتطلب تحليل</div><div className="xs muted">العيادة هتبلغك لو محتاج تحليل صايم</div></div>
                <div className="tl-item"><div className="small b">وصل قبل الموعد 10 دقايق</div><div className="xs muted">عشان تسجيل الدخول والقياسات</div></div>
              </div>
            </div>
          </div>
        </div>

        <div className="stack sticky-side" style={{ gap: 18 }}>
          <div className="card pad">
            <div className="b small">حالة الحجز</div>
            <div className="timeline mt12">
              <div className="tl-item"><div className="small b">تم التأكيد</div><div className="xs muted">{new Date(appt.createdAt).toLocaleString('ar-EG')}</div></div>
              <div className="tl-item"><div className="small b">تذكير قبل الموعد بـ 24 ساعة</div><div className="xs muted">{fmtDate(appt.date)}</div></div>
              <div className="tl-item"><div className="small b">زيارة العيادة</div><div className="xs muted">{fmtDate(appt.date)} — {fmtTime(appt.time)}</div></div>
            </div>
          </div>
          <div className="card pad">
            <div className="b small">مكان العيادة</div>
            <div className="map mt12"><div className="pin"><Icon n="map" s={16} /></div></div>
            <div className="small mt12 b">{doc?.clinic}</div>
            <div className="xs muted">{doc?.addr}</div>
          </div>
          <div className="card pad">
            <div className="b small">سياسة الإلغاء</div>
            <p className="xs muted mt8" style={{ lineHeight: 1.9 }}>إلغاء أو تعديل مجاني لحد 24 ساعة قبل الموعد. بعد كده بيتحسب 50% من قيمة الكشف. لو الطبيب لغى الموعد، بتختار ميعاد تاني بدون رسوم.</p>
          </div>
        </div>
      </div>
    </Shell>
  );
}
