import React from 'react';
import { Link } from 'react-router-dom';
import { Shell, PageHead, Icon, Ring, Stars } from '../components.jsx';
import { useStore, currentUser, upcomingFor, medsOf, adherence, filesOf, fileCompleteness, remindersOf, fmtDate, fmtTime, medsLeft, doseTaken, logDose, doctorById, searchDoctors } from '../store.js';

export default function Home() {
  useStore();
  const u = currentUser();
  const files = filesOf(u.id);
  const appts = upcomingFor(u.id);
  const next = appts[0];
  const meds = medsOf(u.id);
  const adh = adherence(u.id);
  const comp = fileCompleteness(u, files);
  const rems = remindersOf(u.id).filter(r => r.on).slice(0, 3);
  const suggested = searchDoctors({}).slice(0, 2);
  const todayMeds = meds.map(m => ({ ...m, taken: doseTaken(m.id), left: medsLeft(m) }));

  const stats = [
    ['مواعيد قادمة', String(appts.length), next ? `أقرب موعد ${fmtDate(next.date)}` : 'مفيش مواعيد', 'up', next ? fmtTime(next.time) : '—'],
    ['تحاليل وتقارير', String(files.length), files[0] ? `آخر رفع ${files[0].date}` : 'مفيش ملفات', 'up', files.filter(f => f.status === 'analyzed').length + ' محلّل'],
    ['اكتمال الملف', comp + '%', comp < 100 ? 'ناقص بيانات' : 'مكتمل', comp < 100 ? 'down' : 'up', comp < 100 ? 'كمّل الناقص' : 'تمام'],
    ['التزام الأدوية', adh.pct + '%', 'آخر 30 يوم', adh.pct >= 90 ? 'up' : 'down', `${adh.taken} جرعة`],
  ];

  return (
    <Shell active="/home">
      <PageHead title={`أهلًا ${u.name.split(' ')[0]}`}
        sub={next ? <>عندك موعد مع {next.doctorName} يوم {fmtDate(next.date)} الساعة {fmtTime(next.time)}.</> : 'لسه مفيش موعد قادم — احجز من صفحة الأطباء.'}
        actions={<>
          <Link className="btn ghost" to="/file"><Icon n="upload" s={16} /> ارفع تحليل</Link>
          <Link className="btn" to="/doctors"><Icon n="search" s={16} /> احجز موعد</Link>
        </>} />

      <div className="grid g4">
        {stats.map(([l, v, n, d, dl]) => (
          <div className="stat" key={l}><div className="lb">{l}</div><div className="vl">{v}</div>
            <div className={'dl ' + d}>{dl}</div><div className="xs muted-2">{n}</div></div>
        ))}
      </div>

      <div className="grid mt20" style={{ gridTemplateColumns: '1.55fr 1fr', alignItems: 'start' }}>
        <div className="stack" style={{ gap: 18 }}>
          <div className="card">
            <div className="card-h"><h3>الموعد القادم</h3>{next ? <span className="pill ok"><Icon n="check" s={12} /> مؤكد</span> : <span className="pill gray">مفيش موعد</span>}</div>
            <div className="pad">
              {next ? (<>
                <div className="row top" style={{ gap: 14 }}>
                  <span className="av lg c1">{doctorById(next.doctorId)?.initials || 'د'}</span>
                  <div className="fill">
                    <div className="b" style={{ fontSize: 16 }}>{next.doctorName}</div>
                    <div className="small muted">{doctorById(next.doctorId)?.spec} · {doctorById(next.doctorId)?.clinic}</div>
                    <div className="row wrap mt8" style={{ gap: 8 }}>
                      <span className="tag"><Icon n="calendar" s={13} /> {fmtDate(next.date)}</span>
                      <span className="tag"><Icon n="clock" s={13} /> {fmtTime(next.time)}</span>
                      <span className="tag">{next.type}</span>
                    </div>
                  </div>
                  <div className="col" style={{ alignItems: 'flex-end', gap: 8 }}>
                    <span className="small muted">رقم الحجز</span><span className="b">{next.code}</span>
                  </div>
                </div>
                <div className="note mt16"><Icon n="alert" s={16} /><div>متاح إلغاء أو تعديل مجانًا قبل الموعد بـ 24 ساعة. بعد كده بيتحسب 50% من قيمة الكشف.</div></div>
                <div className="row mt16" style={{ gap: 9 }}>
                  <Link className="btn sm" to={`/booking/${next.id}`}>تفاصيل الحجز</Link>
                  <Link className="btn ghost sm" to={`/doctor/${next.doctorId}`}>صفحة الطبيب</Link>
                </div>
              </>) : <div className="small muted">اختار طبيب واحجز أول موعد. <Link to="/doctors" style={{ color: 'var(--brand)', fontWeight: 700 }}>الأطباء المتاحين</Link></div>}
            </div>
          </div>

          <div className="card">
            <div className="card-h"><h3>أدوية النهاردة</h3><Link className="small b" to="/prescription" style={{ color: 'var(--brand)' }}>كل التذكيرات</Link></div>
            <div className="pad" style={{ paddingTop: 4 }}>
              {todayMeds.length ? todayMeds.map(m => (
                <div className="med-row" key={m.id}>
                  <div className="med-ico"><Icon n="pill" s={19} /></div>
                  <div className="fill"><div className="small b">{m.name}</div>
                    <div className="xs muted">{m.dose} · متبقي {m.left} يوم</div></div>
                  <button className={'switch' + (m.taken ? ' on' : '')} onClick={() => logDose(m.id)} aria-label="تم أخذ الجرعة" />
                </div>
              )) : <div className="small muted">مفيش أدوية مسجلة.</div>}
              <div className="row between mt12"><span className="small muted">تم أخذ {todayMeds.filter(m => m.taken).length} من {todayMeds.length}</span>
                <span className="pill">الالتزام {adh.pct}%</span></div>
            </div>
          </div>

          <div className="card">
            <div className="card-h"><h3>آخر الملفات المرفوعة</h3><Link className="small b" to="/file" style={{ color: 'var(--brand)' }}>الملف الطبي</Link></div>
            <div className="pad" style={{ paddingTop: 6 }}>
              {files.slice(0, 3).map(f => (
                <div className="file-row" key={f.id}>
                  <span className={'file-ico' + (f.type === 'JPG' || f.type === 'PNG' ? ' img' : '')}>{f.type}</span>
                  <div className="fill"><div className="small b">{f.name}</div><div className="xs muted">{f.date} · {f.source}</div></div>
                  <span className={'badge' + (f.status === 'analyzed' ? ' ok' : '')}>{f.status === 'analyzed' ? 'تم التحليل' : 'مرفوع'}</span>
                </div>
              ))}
              {!files.length && <div className="small muted">لسه مفيش ملفات — ارفع أول تحليل.</div>}
            </div>
          </div>
        </div>

        <div className="stack" style={{ gap: 18 }}>
          <div className="card pad center">
            <Ring pct={comp} size={112} />
            <div className="b mt12">ملفك الطبي مكتمل {comp}%</div>
            <div className="xs muted mt8" style={{ lineHeight: 1.8 }}>كل ما ترفع تحليل وبياناتك تكمل، الملف يبقى أدق.</div>
            <Link className="btn soft sm mt16" to="/file">كمّل ملفك</Link>
          </div>
          <div className="card">
            <div className="card-h"><h3>تذكيرات مفعّلة</h3><span className="pill gray">{rems.length}</span></div>
            <div className="pad">
              <div className="timeline">
                {rems.map(r => <div className="tl-item" key={r.id}><div className="small b">{r.title}</div><div className="xs muted">{r.detail}</div></div>)}
                {!rems.length && <div className="small muted">مفيش تذكيرات مفعّلة.</div>}
              </div>
            </div>
          </div>
          <div className="card pad" style={{ background: 'linear-gradient(150deg,#FBFAFF,#F1EDFF)', borderColor: '#E3DAFF' }}>
            <div className="row" style={{ gap: 10 }}><span className="av c3" style={{ background: '#fff' }}><Icon n="sparkles" s={17} /></span>
              <div><div className="b small">المساعد الذكي</div><div className="xs muted">يشرح وياخّص، مش بيشخّص</div></div></div>
            <div className="small mt12" style={{ lineHeight: 1.8 }}>عايز تفهم تحليل من ملفك أو تعرف تخصص إيه؟ اسألني.</div>
            <Link className="btn ai sm wide mt12" to="/assistant">افتح المحادثة</Link>
          </div>
          <div className="card pad">
            <div className="b small" style={{ marginBottom: 8 }}>أطباء مقترحون لك</div>
            {suggested.map(d => (
              <div className="row between mt12" key={d.id}>
                <div className="row" style={{ gap: 9 }}><span className={'av sm ' + d.av}>{d.initials}</span>
                  <div><div className="small b">{d.name}</div><div className="xs muted">{d.spec} · {d.rating}</div></div></div>
                <Link className="small b" to={`/doctor/${d.id}`} style={{ color: 'var(--brand)' }}>احجز</Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}
