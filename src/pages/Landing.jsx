import React from 'react';
import { Link } from 'react-router-dom';
import { PublicShell, Icon, Stars, Ring } from '../components.jsx';
import { useStore, doctorById, fmtDate, nextFreeDate, money } from '../store.js';
import { SPECIALTIES } from '../data.js';

export default function Landing() {
  useStore();
  const doc = doctorById('d1');
  const next = nextFreeDate('d1');
  const feats = [
    ['steth', 'ابحث عن الطبيب المناسب', 'فلترة بالتخصص والمدينة والسعر والتقييم، ومواعيد متاحة فعلًا من جداول العيادات.'],
    ['calendar', 'احجز أو ألغي في ثانية', 'تأكيد فوري، تذكير قبل الموعد، وإلغاء مجاني قبل 24 ساعة.'],
    ['file', 'ملف طبي واحد لكل شيء', 'التحاليل والأشعة والتقارير والوصفات في مكان واحد.'],
    ['pill', 'وصفات وتذكيرات', 'جرعات الأدوية ومواعيدها، ومتابعة الالتزام بالدواء.'],
    ['sparkles', 'مساعد يفهم تقاريرك', 'يشرح المصطلحات، يلخّص التقرير، ويستخرج الأرقام من نص التحليل.'],
    ['shield', 'بدون تشخيص', 'المساعد يقترح التخصص المناسب فقط. القرار الطبي دايمًا للطبيب.'],
  ];
  const steps = [
    ['سجّل واختار نوع حسابك', 'مريض، طبيب، أو مركز طبي — في خطوتين.'],
    ['ابحث واحجز', 'اختار التخصص والمدينة، شوف المواعيد المتاحة، واحجز.'],
    ['ارفع تحاليلك', 'ارفع التحليل أو الصق نصه، والمحرك يستخرج الأرقام ويقارنها بالمدى.'],
    ['تابع خطة العلاج', 'تذكيرات الأدوية والمواعيد، وملف طبي محدّث لكل زيارة.'],
  ];
  return (
    <PublicShell active="/">
      <section className="hero"><div className="wrap inner">
        <div>
          <span className="eyebrow"><Icon n="sparkles" s={14} /> منصة طبية بمساعد ذكي</span>
          <h1>طبيبك، ملفك الطبي، ووصفاتك<br /><span>في مكان واحد</span></h1>
          <p className="lead">MediConnect AI بيربط المرضى بالأطباء والمراكز الطبية: احجز في ثانية، ارفع تحاليلك، وخُد تذكير بالأدوية والمواعيد — ومساعد ذكي يشرح لك تقريرك بلغة بسيطة.</p>
          <div className="hero-cta">
            <Link className="btn lg" to="/doctors"><Icon n="search" /> ابحث عن طبيب</Link>
            <Link className="btn ghost lg" to="/assistant"><Icon n="sparkles" /> جرّب المساعد الذكي</Link>
          </div>
          <div className="hero-meta">
            <div><b>7</b><span>أطباء معتمدون</span></div>
            <div><b>3</b><span>محافظات</span></div>
            <div><b>11</b><span>تخصص</span></div>
            <div><b>4.8</b><span>متوسط التقييم</span></div>
          </div>
        </div>
        <div>
          <div className="card pad-lg" style={{ boxShadow: 'var(--shadow-lg)', borderRadius: 'var(--r-lg)' }}>
            <div className="row between">
              <div className="row" style={{ gap: 11 }}>
                <span className="av lg c1">{doc.initials}</span>
                <div>
                  <div className="b" style={{ fontSize: 15 }}>{doc.name}</div>
                  <div className="small muted">{doc.spec}</div>
                  <div className="mt8"><Stars v={doc.rating} n={doc.reviews} /></div>
                </div>
              </div>
              <span className="pill ok"><Icon n="check" s={12} /> متاح</span>
            </div>
            <div className="divider" />
            <div className="row between small"><span className="muted">أقرب ميعاد</span><span className="b">{next ? fmtDate(next) : '—'}</span></div>
            <div className="row between small mt8"><span className="muted">الكشف</span><span className="b">{money(doc.fee)}</span></div>
            <div className="mt16">
              <div className="small b" style={{ marginBottom: 8 }}>المواعيد المتاحة</div>
              <div className="slots">
                {['16:30', '17:00', '17:30', '18:00', '18:30', '19:00'].map((t, i) => (
                  <div key={t} className={'slot' + (i === 2 ? ' on' : '')}>{t.replace(':', ':' )}</div>
                ))}
              </div>
            </div>
            <Link className="btn wide mt16" to={`/doctor/${doc.id}`}>احجز موعد</Link>
            <div className="row" style={{ gap: 11, marginTop: 16, padding: '12px 13px', borderRadius: 13, background: 'var(--ai-soft)', alignItems: 'flex-start' }}>
              <span className="av sm" style={{ background: '#fff', color: '#5433D6' }}><Icon n="sparkles" s={15} /></span>
              <div className="xs" style={{ lineHeight: 1.8, color: '#4A2FB8' }}><b>المساعد الذكي:</b> يشرح التحاليل ويقترح التخصص المناسب، ومش بيشخّص.</div>
            </div>
          </div>
        </div>
      </div></section>

      <section className="section"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">كل حاجة في مكان واحد</span><h2>من أول بحث عن طبيب لحد آخر جرعة</h2>
          <p>ستة أجزاء بتشتغل مع بعض: الحجز، الملف الطبي، الوصفات، التذكيرات، التقييمات، والمساعد الذكي.</p></div>
        <div className="grid g3">
          {feats.map(([ic, t, d]) => (
            <div className="feat" key={t}><div className="ico"><Icon n={ic} s={21} /></div><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </div></section>

      <section className="section tight" style={{ background: '#fff', borderBlock: '1px solid var(--line)' }}><div className="wrap">
        <div className="grid g2" style={{ gap: 48, alignItems: 'center' }}>
          <div>
            <span className="eyebrow">إزاي بيشتغل</span>
            <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-.5px' }}>أربع خطوات من التسجيل للاطمئنان</h2>
            <div className="stack mt24" style={{ gap: 18 }}>
              {steps.map(([t, d], i) => (
                <div className="step" key={t}><div className="n">{i + 1}</div><div><h4>{t}</h4><p>{d}</p></div></div>
              ))}
            </div>
          </div>
          <div className="card pad-lg" style={{ background: 'linear-gradient(160deg,#F7FBFA,#EEF7F5)', borderColor: '#DCEDE9' }}>
            <div className="row between"><div className="b">الملف الطبي</div><Ring pct={82} cls="sm" /></div>
            <div className="divider" />
            <div className="file-row"><span className="file-ico">PDF</span><div className="fill"><div className="small b">تحليل دهون الدم</div><div className="xs muted">12 نوفمبر 2026</div></div><span className="badge ok">تم التحليل</span></div>
            <div className="file-row"><span className="file-ico">PDF</span><div className="fill"><div className="small b">صورة دم كاملة (CBC)</div><div className="xs muted">12 نوفمبر 2026</div></div><span className="badge ok">تم التحليل</span></div>
            <div className="file-row"><span className="file-ico img">JPG</span><div className="fill"><div className="small b">تقرير إيكو على القلب</div><div className="xs muted">20 سبتمبر 2026</div></div><span className="badge">مرفوع</span></div>
            <Link className="btn ghost wide mt16" to="/file">افتح الملف الطبي</Link>
          </div>
        </div>
      </div></section>

      <section className="section"><div className="wrap">
        <div className="grid g2" style={{ gap: 46, alignItems: 'center' }}>
          <div className="card pad-lg" style={{ background: 'linear-gradient(150deg,#FBFAFF,#F1EDFF)', borderColor: '#E3DAFF' }}>
            <div className="row between">
              <div className="row" style={{ gap: 10 }}><span className="av c3" style={{ background: '#fff' }}><Icon n="sparkles" /></span>
                <div><div className="b small">مساعد MediConnect</div><div className="xs muted">متصل بالملف الطبي</div></div></div>
              <span className="pill ai">AI</span>
            </div>
            <div className="quote mt16">إيه معنى الكرياتينين 1.4 في تحليل يوم 12 نوفمبر؟</div>
            <div className="small mt12" style={{ lineHeight: 1.9 }}>الكرياتينين مادة بتطلعها العضلات وبتتخلص منها الكلى. نسبتك <b>1.4</b> أعلى شوية من المدى (0.7–1.3). <b>مش تشخيص</b> — اعرض الرقم على طبيب كلى أو باطنة.</div>
            <div className="note ai mt16"><Icon n="alert" s={16} /><div><b>مهم:</b> المساعد يشرح ويلخّص ويقترح التخصص. مش بيشخّص ومش بديل عن زيارة الطبيب.</div></div>
          </div>
          <div>
            <span className="eyebrow"><Icon n="sparkles" s={14} /> الذكاء الاصطناعي</span>
            <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-.5px' }}>يفهم تقريرك، ويقولك تروح لمين</h2>
            <p className="muted mt12" style={{ fontSize: 14.5, lineHeight: 1.9 }}>المحرك بيقرأ نص التحليل، يستخرج الأرقام والمعدلات، يلخّص التقرير في نقاط، ويقترح التخصص المناسب — بلغة بسيطة، ومع كل إجابة تنبيه إنها للفهم فقط.</p>
            <Link className="btn ai mt24" to="/assistant"><Icon n="msg" /> افتح المحادثة</Link>
          </div>
        </div>
      </div></section>

      <section className="section tight"><div className="wrap">
        <div className="sec-head"><h2>التخصصات المتاحة</h2><p>اختر التخصص وهتشوف الأطباء المتاحين والمواعيد الفاضية.</p></div>
        <div className="chips" style={{ justifyContent: 'center' }}>
          {SPECIALTIES.slice(0, 10).map(s => <Link className="chip" key={s} to={`/doctors?spec=${encodeURIComponent(s)}`}>{s}</Link>)}
        </div>
      </div></section>

      <section className="section tight"><div className="wrap">
        <div className="band">
          <div><h3>جرّب المنصة دلوقتي</h3><p>حساب مريض، أو لوحة طبيب، أو لوحة إدارة — كله جاهز في نفس التطبيق.</p></div>
          <div className="row" style={{ gap: 10 }}>
            <Link className="btn" to="/signup">إنشاء حساب</Link>
            <Link className="btn ghost" to="/login" style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,.5)' }}>دخول</Link>
          </div>
        </div>
      </div></section>
    </PublicShell>
  );
}
