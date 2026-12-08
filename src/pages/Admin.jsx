import React, { useState } from 'react';
import { Shell, PageHead, Icon } from '../components.jsx';
import { useStore, adminStats, approveDoctor, resolveComplaint, fmtDate, fmtTime, money } from '../store.js';

export default function Admin() {
  const st = useStore();
  const stats = adminStats();
  const [filter, setFilter] = useState('الكل');
  const bookings = [...st.appointments].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
    .filter(a => filter === 'الكل' || a.status === filter);
  const pending = st.doctors.filter(d => !d.approved);
  const openComplaints = st.complaints.filter(c => c.state !== 'مغلق');
  const byMonth = {};
  st.appointments.forEach(a => { const m = a.date.slice(0, 7); byMonth[m] = (byMonth[m] || 0) + 1; });
  const months = Object.entries(byMonth).slice(-6);
  const maxM = Math.max(1, ...months.map(m => m[1]));

  return (
    <Shell active="/admin">
      <PageHead title="لوحة الإدارة" sub="الحجوزات، اعتماد الأطباء، الشكاوى، وأرقام المنصة — كلها من نفس البيانات."
        actions={<button className="btn ghost" onClick={() => window.print()}><Icon n="download" s={16} /> تصدير تقرير</button>} />

      <div className="grid g4">
        <div className="stat"><div className="lb">حجوزات مسجلة</div><div className="vl">{stats.bookingsAll}</div><div className="dl up">{stats.bookings} هذا الشهر</div><div className="xs muted-2">من {stats.patients} مريض</div></div>
        <div className="stat"><div className="lb">أطباء معتمدون</div><div className="vl">{stats.doctors}</div><div className="dl up">{st.doctors.length} إجمالي</div><div className="xs muted-2">في {new Set(st.doctors.map(d => d.spec)).size} تخصص</div></div>
        <div className="stat"><div className="lb">طلبات اعتماد معلقة</div><div className="vl">{stats.pending}</div><div className="dl down">محتاجة مراجعة</div><div className="xs muted-2">ترخيص + بيانات</div></div>
        <div className="stat"><div className="lb">شكاوى مفتوحة</div><div className="vl">{stats.complaints}</div><div className="dl up">معدل الإلغاء {stats.cancelRate}%</div><div className="xs muted-2">{stats.cancelled} حجز ملغي</div></div>
      </div>

      <div className="grid mt20" style={{ gridTemplateColumns: '1.6fr 1fr', alignItems: 'start' }}>
        <div className="stack" style={{ gap: 18 }}>
          <div className="card" id="bookings">
            <div className="card-h"><h3>أحدث الحجوزات</h3>
              <div className="row" style={{ gap: 8 }}>
                {['الكل', 'مؤكد', 'مكتمل', 'ملغي'].map(s => (
                  <button key={s} className={'chip' + (filter === s ? ' on' : '')} style={{ height: 28, fontSize: 11.5 }} onClick={() => setFilter(s)}>{s}</button>
                ))}
              </div>
            </div>
            <div className="tscroll">
              <table className="table">
                <thead><tr><th>رقم الحجز</th><th>المريض</th><th>الطبيب</th><th>الموعد</th><th>الحالة</th><th>المبلغ</th></tr></thead>
                <tbody>
                  {bookings.map(a => (
                    <tr key={a.id}>
                      <td className="b nowrap">{a.code}</td><td>{a.patientName}</td><td className="nowrap">{a.doctorName}</td>
                      <td className="nowrap xs muted">{fmtDate(a.date)} · {fmtTime(a.time)}</td>
                      <td><span className={'badge ' + (a.status === 'مؤكد' ? 'ok' : a.status === 'ملغي' ? 'bad' : '')}>{a.status}</span></td>
                      <td className="nowrap b">{money(a.fee)}</td>
                    </tr>
                  ))}
                  {!bookings.length && <tr><td colSpan={6} className="small muted">مفيش حجوزات بالفلتر ده.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" id="pending">
            <div className="card-h"><h3>طلبات اعتماد أطباء</h3><span className="pill warn">{pending.length} معلق</span></div>
            <div className="pad" style={{ paddingTop: 0 }}>
              {pending.map(d => (
                <div className="row between" key={d.id} style={{ padding: '13px 0', borderBottom: '1px solid var(--line-2)' }}>
                  <div className="row" style={{ gap: 10 }}><span className={'av sm ' + d.av}>{d.initials}</span>
                    <div><div className="small b">{d.name}</div><div className="xs muted">{d.spec} · {d.area}، {d.city} · كشف {d.fee} ج.م</div></div></div>
                  <button className="btn sm" onClick={() => approveDoctor(d.id)}>اعتماد</button>
                </div>
              ))}
              {!pending.length && <div className="small muted" style={{ padding: '12px 0' }}>مفيش طلبات معلقة.</div>}
              <div className="note mt16"><Icon n="shield" s={16} /><div>كل طبيب بيتراجع ترخيصه وبياناته قبل ما يظهر في نتائج البحث.</div></div>
            </div>
          </div>
        </div>

        <div className="stack" style={{ gap: 18 }}>
          <div className="card pad">
            <div className="row between"><div className="b small">الحجوزات حسب الشهر</div><span className="pill">{st.appointments.length}</span></div>
            <div className="row mt16" style={{ gap: 6, alignItems: 'flex-end', height: 110 }}>
              {months.map(([m, v]) => (
                <div key={m} className="col center" style={{ flex: 1, gap: 6 }}>
                  <div style={{ width: '100%', display: 'flex', alignItems: 'flex-end', height: 80 }}>
                    <i style={{ display: 'block', width: '100%', height: Math.max(8, v / maxM * 100) + '%', borderRadius: '6px 6px 3px 3px', background: 'var(--grad)' }} />
                  </div>
                  <span className="xs muted">{m.slice(5)}/{m.slice(2, 4)}</span><span className="xs b">{v}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card" id="complaints">
            <div className="card-h"><h3>شكاوى</h3><span className="pill bad">{openComplaints.length} مفتوحة</span></div>
            <div className="pad" style={{ paddingTop: 0 }}>
              {st.complaints.map(c => (
                <div className="row between" key={c.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--line-2)' }}>
                  <div><div className="small b">{c.title}</div><div className="xs muted">{c.detail} · {c.when}</div></div>
                  {c.state === 'مغلق' ? <span className="badge">مغلق</span>
                    : <button className="btn ghost sm" onClick={() => resolveComplaint(c.id)}>إغلاق</button>}
                </div>
              ))}
              {!st.complaints.length && <div className="small muted">مفيش شكاوى.</div>}
            </div>
          </div>
          <div className="card pad">
            <div className="b small">أرقام المنصة</div>
            <div className="kv mt8"><span className="k">ملفات مرفوعة</span><span className="v">{stats.files}</span></div>
            <div className="kv"><span className="k">مرضى مسجلين</span><span className="v">{stats.patients}</span></div>
            <div className="kv"><span className="k">إجمالي قيمة الحجوزات</span><span className="v">{money(stats.revenue)}</span></div>
            <div className="kv"><span className="k">معدل الإلغاء</span><span className="v">{stats.cancelRate}%</span></div>
            <div className="kv"><span className="k">محادثات المساعد</span><span className="v">{st.chats.length}</span></div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
