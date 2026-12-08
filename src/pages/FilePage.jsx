import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shell, PageHead, Icon, Ring } from '../components.jsx';
import { useStore, currentUser, filesOf, addFile, updateFileExtracted, deleteFile, fileCompleteness, medsOf } from '../store.js';
import { parseLabText, summarize } from '../ai.js';

const statusLabel = { high: ['أعلى من المدى', 'warn'], low: ['أقل من المدى', 'warn'], normal: ['طبيعي', 'ok'], unknown: ['—', ''] };

export default function FilePage() {
  useStore();
  const u = currentUser();
  const files = filesOf(u.id);
  const comp = fileCompleteness(u, files);
  const meds = medsOf(u.id);
  const [tab, setTab] = useState('all');
  const [msg, setMsg] = useState(null);
  const [pasteFor, setPasteFor] = useState(null);
  const [pasteText, setPasteText] = useState('');
  const inputRef = useRef(null);
  const allExtracted = files.filter(f => f.extracted?.length).flatMap(f => f.extracted);

  const onPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) { setMsg({ kind: 'warn', text: 'الملف أكبر من 4 ميجا — صغّره الأول.' }); return; }
    const size = file.size > 1024 * 1024 ? (file.size / 1048576).toFixed(1) + ' ميجابايت' : Math.round(file.size / 1024) + ' كيلوبايت';
    const ext = (file.name.split('.').pop() || '').toUpperCase();
    let extracted = [];
    let dataUrl = null;
    if (file.type.startsWith('text/') || ext === 'TXT' || ext === 'CSV') {
      const text = await file.text();
      extracted = parseLabText(text);
    } else if (file.type.startsWith('image/')) {
      dataUrl = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(file); });
    }
    const f = addFile({ name: file.name.replace(/\.[^.]+$/, ''), type: ext || 'FILE', size, source: 'رفع من الجهاز', dataUrl, extracted });
    setMsg(extracted.length
      ? { kind: 'ok', text: `تم رفع الملف واستخراج ${extracted.length} قياس من النص.` }
      : { kind: 'info', text: 'تم رفع الملف. لو عندك نص التحليل، الصقه وهنستخرج الأرقام ونقارنها بالمدى.' });
    setPasteFor(f.id);
    e.target.value = '';
  };

  const runParse = (id) => {
    const rows = parseLabText(pasteText);
    if (!rows.length) { setMsg({ kind: 'warn', text: 'مفيش أرقام معروفة في النص. جرّب سطر زي: Creatinine 1.4 mg/dL' }); return; }
    updateFileExtracted(id, rows);
    setMsg({ kind: 'ok', text: `تم استخراج ${rows.length} قياس ومقارنتها بالمدى المعتاد.` });
    setPasteText(''); setPasteFor(null);
  };

  const summary = allExtracted.length ? summarize(allExtracted, 'آخر التحاليل') : null;

  return (
    <Shell active="/file">
      <PageHead title="ملفي الطبي" sub="كل التحاليل والتقارير والوصفات في مكان واحد — والمشاهدة بتتشارك مع الطبيب اللي تختاره بس."
        actions={<>
          <button className="btn ghost" onClick={() => window.print()}><Icon n="download" s={16} /> طباعة / PDF</button>
          <button className="btn" onClick={() => inputRef.current?.click()}><Icon n="upload" s={16} /> ارفع ملف</button>
          <input ref={inputRef} type="file" hidden accept="image/*,.pdf,.txt,.csv" onChange={onPick} />
        </>} />

      {msg && <div className={'note ' + (msg.kind === 'warn' ? 'warn' : msg.kind === 'ok' ? 'ok' : '')} style={{ marginBottom: 16 }}>
        <Icon n={msg.kind === 'ok' ? 'check' : 'alert'} s={16} /><div>{msg.text}</div></div>}

      <div className="card pad-lg">
        <div className="row between wrap" style={{ gap: 18 }}>
          <div className="row" style={{ gap: 16 }}>
            <span className="av xl">{u.name[0]}</span>
            <div>
              <div className="b" style={{ fontSize: 18 }}>{u.name}</div>
              <div className="small muted">{u.age || '—'} سنة · {u.sex || '—'} · {u.city || '—'}</div>
              <div className="row wrap mt8" style={{ gap: 7 }}>
                {u.blood && <span className="tag">فصيلة الدم {u.blood}</span>}
                {(u.allergies || []).map(a => <span className="tag" key={a}><Icon n="alert" s={12} /> حساسية: {a}</span>)}
                {(u.chronic || []).map(c => <span className="tag" key={c}>{c}</span>)}
                {u.height && <span className="tag">{u.height} · {u.weight}</span>}
              </div>
            </div>
          </div>
          <div className="row" style={{ gap: 20 }}>
            <Ring pct={comp} size={112} />
            <div><div className="small b">اكتمال الملف</div>
              <div className="xs muted" style={{ maxWidth: 180, lineHeight: 1.8 }}>{comp < 100 ? 'ناقص بيانات أو تحليل محلّل' : 'الملف مكتمل'}</div>
              <Link className="btn soft sm mt8" to="/profile">عدّل بياناتي</Link></div>
          </div>
        </div>
      </div>

      <div className="tabs mt24">
        <button className={'tab' + (tab === 'all' ? ' on' : '')} onClick={() => setTab('all')}>نظرة عامة</button>
        <button className={'tab' + (tab === 'labs' ? ' on' : '')} onClick={() => setTab('labs')}>التحاليل والتقارير <span className="n">{files.length}</span></button>
        <button className={'tab' + (tab === 'rx' ? ' on' : '')} onClick={() => setTab('rx')}>الوصفات <span className="n">{meds.length}</span></button>
        <button className={'tab' + (tab === 'hist' ? ' on' : '')} onClick={() => setTab('hist')}>التاريخ المرضي</button>
      </div>

      {(tab === 'all' || tab === 'labs') && (
        <div className="grid" style={{ gridTemplateColumns: '1.5fr 1fr', alignItems: 'start' }}>
          <div className="stack" style={{ gap: 18 }}>
            <div className="card">
              <div className="card-h"><h3>التحاليل والتقارير</h3><span className="xs muted">{files.length} ملف</span></div>
              <div className="tscroll">
                <table className="table">
                  <thead><tr><th>الملف</th><th>التاريخ</th><th>الحجم</th><th>الحالة</th><th></th></tr></thead>
                  <tbody>
                    {files.map(f => (
                      <tr key={f.id}>
                        <td><div className="who"><span className={'file-ico' + (f.type === 'JPG' || f.type === 'PNG' ? ' img' : '')}>{f.type}</span>
                          <div><div className="b">{f.name}</div><div className="xs muted">{f.source}</div></div></div></td>
                        <td className="nowrap">{f.date}</td>
                        <td className="nowrap xs muted">{f.size}</td>
                        <td>{f.status === 'analyzed' ? <span className="badge ok">تم التحليل</span> : <span className="badge">مرفوع</span>}</td>
                        <td className="nowrap">
                          <button className="btn ghost sm" onClick={() => { setPasteFor(pasteFor === f.id ? null : f.id); setPasteText(''); }}>
                            {f.extracted?.length ? 'تعديل الأرقام' : 'استخراج الأرقام'}
                          </button>
                          <button className="icon-btn" style={{ width: 30, height: 30, marginInlineStart: 6 }} onClick={() => deleteFile(f.id)} aria-label="حذف"><Icon n="trash" s={14} /></button>
                        </td>
                      </tr>
                    ))}
                    {!files.length && <tr><td colSpan={5} className="small muted">لسه مفيش ملفات — ارفع أول تحليل.</td></tr>}
                  </tbody>
                </table>
              </div>
              {pasteFor && (
                <div className="pad" style={{ borderTop: '1px solid var(--line-2)' }}>
                  <div className="small b">الصق نص التحليل (سطر لكل قياس) — مثال: Creatinine 1.4 mg/dL</div>
                  <textarea className="input mt8" rows={5} value={pasteText} onChange={e => setPasteText(e.target.value)}
                    placeholder={'Creatinine 1.4 mg/dL\nLDL 138 mg/dL\nسكر صائم 96 mg/dL'} />
                  <div className="row mt8" style={{ gap: 8 }}>
                    <button className="btn sm" onClick={() => runParse(pasteFor)}><Icon n="scan" s={15} /> استخرج وقارن</button>
                    <button className="btn ghost sm" onClick={() => { setPasteFor(null); setPasteText(''); }}>إلغاء</button>
                  </div>
                  <div className="hr-note mt8">المحرك بيقرأ الأرقام ويقارنها بالمدى المعتاد لكل قياس — مش تشخيص.</div>
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-h"><h3>بيانات مستخرجة من التحاليل</h3><span className="pill ai"><Icon n="scan" s={12} /> محرّك القياسات</span></div>
              <div className="tscroll">
                <table className="table">
                  <thead><tr><th>القياس</th><th>النتيجة</th><th>الوحدة</th><th>الحالة</th></tr></thead>
                  <tbody>
                    {allExtracted.map((r, i) => {
                      const [lbl, cls] = statusLabel[r.status] || statusLabel.unknown;
                      return <tr key={i}><td className="b">{r.label}</td>
                        <td className="b" style={{ color: r.status === 'high' || r.status === 'low' ? 'var(--warn)' : 'var(--ink)' }}>{r.value}</td>
                        <td className="xs muted">{r.unit}</td><td><span className={'badge ' + cls}>{lbl}</span></td></tr>;
                    })}
                    {!allExtracted.length && <tr><td colSpan={4} className="small muted">مفيش أرقام مستخرجة لسه.</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="pad" style={{ paddingTop: 0 }}>
                <div className="note ai" style={{ marginTop: 14 }}><Icon n="alert" s={16} /><div>الأرقام دي مستخرجة آليًا من النص اللي دخلته. راجعها مع الطبيب — الاستخراج ممكن يغلط في القراءة.</div></div>
              </div>
            </div>
          </div>

          <div className="stack" style={{ gap: 18 }}>
            <div className="card pad">
              <div className="b small">ارفع ملف جديد</div>
              <div className="dropzone mt12" onClick={() => inputRef.current?.click()} style={{ cursor: 'pointer' }}>
                <div className="ico"><Icon n="upload" s={21} /></div>
                <div className="small b">اسحب الملف هنا أو اضغط للاختيار</div>
                <div className="xs muted mt8">صورة أو PDF أو نص · لحد 4 ميجا</div>
              </div>
              <div className="hr-note mt12">ملفات النص بتتحلل تلقائيًا. الصور بتتحفظ في ملفك، ولو عندك نص التحليل الصقه وهنستخرج الأرقام.</div>
            </div>
            <div className="card pad">
              <div className="b small">ملخص سريع</div>
              <div className="kv mt8"><span className="k">عدد الملفات</span><span className="v">{files.length}</span></div>
              <div className="kv"><span className="k">تحاليل محلّلة</span><span className="v">{files.filter(f => f.status === 'analyzed').length}</span></div>
              <div className="kv"><span className="k">وصفات نشطة</span><span className="v">{meds.length}</span></div>
              <div className="kv"><span className="k">الحساسية</span><span className="v">{(u.allergies || []).join('، ') || '—'}</span></div>
              <div className="kv"><span className="k">أمراض مزمنة</span><span className="v">{(u.chronic || []).join('، ') || '—'}</span></div>
            </div>
            {summary && (
              <div className="card pad" style={{ background: 'linear-gradient(150deg,#FBFAFF,#F1EDFF)', borderColor: '#E3DAFF' }}>
                <div className="row" style={{ gap: 10 }}><span className="av c3" style={{ background: '#fff' }}><Icon n="sparkles" s={17} /></span>
                  <div><div className="b small">ملخص المحرّك</div><div className="xs muted">من أرقام تحاليلك</div></div></div>
                <div className="small mt12" style={{ lineHeight: 1.9 }}>{summary.headline}</div>
                {summary.abnormalCount > 0 && <ul className="xs muted mt8" style={{ paddingInlineStart: 16, lineHeight: 1.9 }}>
                  {summary.bullets.filter(b => b.kind === 'warn').slice(0, 4).map((b, i) => <li key={i}>{b.text}</li>)}
                </ul>}
                <Link className="btn ai sm wide mt12" to="/assistant">اسأل المساعد</Link>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'rx' && (
        <div className="card">
          <div className="card-h"><h3>الوصفات</h3><span className="xs muted">{meds.length} أدوية نشطة</span></div>
          <div className="pad">
            {meds.map(m => (
              <div className="med-row" key={m.id}>
                <div className="med-ico"><Icon n="pill" s={19} /></div>
                <div className="fill"><div className="small b">{m.name}</div>
                  <div className="xs muted">{m.doctorName} · {m.started} · {m.dose}</div></div>
                <span className="pill ok">نشطة</span>
              </div>
            ))}
            {!meds.length && <div className="small muted">مفيش وصفات.</div>}
            <Link className="btn soft sm mt16" to="/prescription">كل التذكيرات</Link>
          </div>
        </div>
      )}

      {tab === 'hist' && (
        <div className="grid g2">
          <div className="card pad"><div className="b small">التاريخ المرضي</div>
            <div className="timeline mt12">
              {(u.chronic || []).map(c => <div className="tl-item" key={c}><div className="small b">{c}</div><div className="xs muted">حالة مزمنة — متابعة دورية</div></div>)}
              {(u.allergies || []).map(a => <div className="tl-item" key={a}><div className="small b">حساسية {a}</div><div className="xs muted">مؤكدة — ممنوع الاستخدام</div></div>)}
              {!(u.chronic || []).length && !(u.allergies || []).length && <div className="small muted">مفيش بيانات مسجلة.</div>}
            </div>
          </div>
          <div className="card pad"><div className="b small">بيانات أساسية</div>
            <div className="kv mt8"><span className="k">السن</span><span className="v">{u.age || '—'}</span></div>
            <div className="kv"><span className="k">فصيلة الدم</span><span className="v">{u.blood || '—'}</span></div>
            <div className="kv"><span className="k">الطول / الوزن</span><span className="v">{u.height || '—'} / {u.weight || '—'}</span></div>
            <div className="kv"><span className="k">تاريخ التسجيل</span><span className="v">{u.member}</span></div>
            <div className="note warn mt12"><Icon n="alert" s={15} /><div>بياناتك الطبية بتتشارك مع الطبيب اللي بتحجز عنده بس.</div></div>
          </div>
        </div>
      )}
    </Shell>
  );
}
