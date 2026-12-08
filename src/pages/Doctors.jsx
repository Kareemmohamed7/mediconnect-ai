import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Shell, PageHead, Icon, Stars } from '../components.jsx';
import { useStore, searchDoctors, nextFreeDate, fmtDate, money } from '../store.js';
import { SPECIALTIES, CITIES } from '../data.js';

export default function Doctors() {
  useStore();
  const [params] = useSearchParams();
  const [q, setQ] = useState('');
  const [spec, setSpec] = useState(params.get('spec') || '');
  const [city, setCity] = useState('');
  const [maxFee, setMaxFee] = useState(0);
  const [minRating, setMinRating] = useState(0);
  const [todayOnly, setTodayOnly] = useState(false);
  const [sort, setSort] = useState('rating');

  const list = useMemo(() => {
    const r = searchDoctors({ q, spec, city, maxFee, minRating, todayOnly });
    if (sort === 'price') return [...r].sort((a, b) => a.fee - b.fee);
    if (sort === 'fast') return [...r].sort((a, b) => (nextFreeDate(a.id) || '9') .localeCompare(nextFreeDate(b.id) || '9'));
    return r;
  }, [q, spec, city, maxFee, minRating, todayOnly, sort]);

  return (
    <Shell active="/doctors">
      <PageHead title="ابحث عن طبيب" sub={`${list.length} أطباء مطابقين — المواعيد المتاحة محدّثة من جداول العيادات.`}
        actions={<Link className="btn ghost" to="/assistant"><Icon n="sparkles" s={16} /> مش عارف تخصص إيه؟</Link>} />

      <div className="card pad" style={{ padding: '16px 18px' }}>
        <div className="row wrap" style={{ gap: 10 }}>
          <div className="fill" style={{ display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 13px', border: '1px solid var(--line)', borderRadius: 11, background: '#fff', minWidth: 220 }}>
            <Icon n="search" s={17} />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="اسم الطبيب أو التخصص" style={{ border: 0, outline: 0, fontFamily: 'inherit', fontSize: 13.5, width: '100%' }} />
          </div>
          <select className="select" style={{ width: 170 }} value={city} onChange={e => setCity(e.target.value)}>
            <option value="">كل المدن</option>{CITIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <select className="select" style={{ width: 165 }} value={maxFee} onChange={e => setMaxFee(Number(e.target.value))}>
            <option value={0}>كل الأسعار</option><option value={250}>حتى 250 ج.م</option><option value={300}>حتى 300 ج.م</option><option value={350}>حتى 350 ج.م</option>
          </select>
          <select className="select" style={{ width: 165 }} value={minRating} onChange={e => setMinRating(Number(e.target.value))}>
            <option value={0}>كل التقييمات</option><option value={4.5}>4.5 وأعلى</option><option value={4.8}>4.8 وأعلى</option>
          </select>
          <label className="check" style={{ height: 44 }}><input type="checkbox" checked={todayOnly} onChange={e => setTodayOnly(e.target.checked)} /> متاح النهاردة</label>
        </div>
        <div className="chips mt16">
          <button className={'chip' + (spec === '' ? ' on' : '')} onClick={() => setSpec('')}>الكل</button>
          {SPECIALTIES.map(s => <button key={s} className={'chip' + (spec === s ? ' on' : '')} onClick={() => setSpec(spec === s ? '' : s)}>{s}</button>)}
        </div>
      </div>

      <div className="row between mt20">
        <div className="small muted"><b style={{ color: 'var(--ink)' }}>{list.length} أطباء</b> مطابقين للبحث</div>
        <div className="row" style={{ gap: 8 }}><span className="xs muted">ترتيب حسب</span>
          <select className="select" style={{ width: 160, height: 36, fontSize: 12.5 }} value={sort} onChange={e => setSort(e.target.value)}>
            <option value="rating">الأعلى تقييمًا</option><option value="fast">الأقرب ميعاد</option><option value="price">الأقل سعرًا</option>
          </select></div>
      </div>

      <div className="grid g3 mt16">
        {list.map(d => {
          const nf = nextFreeDate(d.id);
          return (
            <article className="doc-card" key={d.id}>
              <div className="doc-top">
                <span className={'av lg ' + d.av}>{d.initials}</span>
                <div className="fill">
                  <div className="row between"><h3>{d.name}</h3>{nf && nf === new Date().toISOString().slice(0, 10) ? <span className="pill ok">متاح النهاردة</span> : null}</div>
                  <div className="small muted">{d.spec}</div>
                  <div className="row mt8" style={{ gap: 10 }}><Stars v={d.rating} n={d.reviews} /><span className="xs muted-2">·</span><span className="xs muted">{d.years} سنة خبرة</span></div>
                </div>
              </div>
              <div className="doc-meta">
                <span className="row" style={{ gap: 5 }}><Icon n="map" s={13} /> {d.area}، {d.city}</span>
                <span className="row" style={{ gap: 5 }}><Icon n="clock" s={13} /> {nf ? 'أقرب ميعاد ' + fmtDate(nf) : 'مفيش مواعيد قريبة'}</span>
              </div>
              <div className="row between" style={{ borderTop: '1px solid var(--line-2)', paddingTop: 12 }}>
                <div><span className="b" style={{ fontSize: 15 }}>{d.fee}</span> <span className="xs muted">ج.م / كشف</span></div>
                <Link className="btn sm" to={`/doctor/${d.id}`}>احجز موعد</Link>
              </div>
            </article>
          );
        })}
      </div>
      {!list.length && <div className="card pad center mt16"><div className="b">مفيش نتائج بالفلتر ده</div><div className="small muted mt8">جرّب تشيل فلتر أو تختار تخصص تاني.</div></div>}

      <div className="note mt24"><Icon n="alert" s={16} /><div><b>مش عارف تخصص إيه؟</b> المساعد الذكي يقترح التخصص المناسب من اللي بتوصفه — من غير تشخيص. <Link to="/assistant" className="b" style={{ color: 'inherit', textDecoration: 'underline' }}>اسأل المساعد</Link></div></div>
    </Shell>
  );
}
