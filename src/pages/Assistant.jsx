import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shell, PageHead, Icon } from '../components.jsx';
import { useStore, currentUser, filesOf, set as setState, getState, getState as gs, medsOf, searchDoctors } from '../store.js';
import { ask, summarize } from '../ai.js';

function renderText(t) {
  return t.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g).map((p, j) =>
      p.startsWith('**') ? <b key={j}>{p.replace(/\*\*/g, '')}</b> : <span key={j}>{p}</span>);
    return <div key={i} style={{ minHeight: line ? undefined : 6 }}>{parts}</div>;
  });
}

export default function Assistant() {
  const st = useStore();
  const u = currentUser();
  const files = filesOf(u.id);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const bodyRef = useRef(null);
  const myChat = st.chats.find(c => c.userId === u.id);
  const messages = myChat?.messages || [];

  const push = (msg) => {
    setState(s => {
      const exists = s.chats.find(c => c.userId === u.id);
      const chats = exists
        ? s.chats.map(c => c.userId === u.id ? { ...c, messages: [...c.messages, msg] } : c)
        : [...s.chats, { userId: u.id, messages: [msg] }];
      return { ...s, chats };
    });
  };

  const send = (text) => {
    const q = (text ?? input).trim();
    if (!q) return;
    push({ role: 'me', text: q, at: Date.now() });
    setInput('');
    setThinking(true);
    setTimeout(() => {
      const r = ask(q, { files, meds: medsOf(u.id) });
      push({ role: 'ai', ...r, at: Date.now() });
      setThinking(false);
    }, 380);
  };

  useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight; }, [messages.length, thinking]);

  const quick = ['إيه معنى الكرياتينين؟', 'لخّص لي تحليل الدهون', 'عندي صداع مستمر، أروح لمين؟', 'استخرج أرقام آخر تحليل'];

  return (
    <Shell active="/assistant">
      <PageHead title="المساعد الذكي" sub="يشرح المصطلحات، يلخّص التقارير، يستخرج الأرقام من نص التحاليل، ويقترح التخصص المناسب." />

      <div className="note ai" style={{ marginBottom: 18 }}><Icon n="alert" s={17} />
        <div><b>المساعد مش بيشخّص.</b> وظيفته يشرح لك المصطلح، يلخّص التقرير، يستخرج الأرقام من نص التحليل، ويقولك التخصص المناسب. القرار والتشخيص دايمًا للطبيب، والمحتوى هنا للفهم فقط.</div></div>

      <div className="chat-wrap">
        <div className="stack" style={{ gap: 12 }}>
          <button className="btn ai wide" onClick={() => setState(s => ({ ...s, chats: s.chats.filter(c => c.userId !== u.id) }))}>
            <Icon n="plus" s={16} /> محادثة جديدة
          </button>
          <div className="card pad" style={{ padding: 12 }}>
            <div className="xs muted" style={{ padding: '0 6px 8px' }}>المحادثة الحالية</div>
            <div className="nav-i on" style={{ alignItems: 'flex-start' }}>
              <span className="av sm" style={{ background: 'var(--ai-soft)', color: '#5433D6' }}><Icon n="msg" s={14} /></span>
              <div className="fill"><div className="small b">{messages.length ? messages[0].text.slice(0, 26) : 'محادثة جديدة'}</div>
                <div className="xs muted">{messages.length} رسالة</div></div>
            </div>
          </div>
          <div className="card pad">
            <div className="b small">جاهز يساعدك في</div>
            <div className="stack mt12" style={{ gap: 9 }}>
              <div className="row small" style={{ gap: 8 }}><Icon n="check" s={14} /> شرح مصطلح طبي</div>
              <div className="row small" style={{ gap: 8 }}><Icon n="check" s={14} /> تلخيص تقرير</div>
              <div className="row small" style={{ gap: 8 }}><Icon n="check" s={14} /> استخراج أرقام من نص</div>
              <div className="row small" style={{ gap: 8 }}><Icon n="check" s={14} /> اقتراح التخصص</div>
            </div>
            <div className="hr-note mt12">مش بيقول تشخيص، ومش بيوصف دوا.</div>
          </div>
        </div>

        <div className="chat" style={{ height: 'auto' }}>
          <div className="card-h" style={{ background: '#fff' }}>
            <div className="row" style={{ gap: 10 }}>
              <span className="av c3" style={{ background: 'var(--ai-soft)', color: '#5433D6' }}><Icon n="sparkles" s={17} /></span>
              <div><div className="b small">مساعد MediConnect</div><div className="xs muted">متصل بملفك الطبي · {files.length} ملف</div></div>
            </div>
            <span className="pill ai">AI</span>
          </div>

          <div className="chat-body" ref={bodyRef} style={{ overflow: 'visible' }}>
            {!messages.length && (
              <div className="msg ai"><span className="av c3" style={{ background: 'var(--ai-soft)', color: '#5433D6' }}><Icon n="sparkles" s={15} /></span>
                <div className="bubble">
                  <div className="small" style={{ lineHeight: 1.9 }}>أهلًا {u.name.split(' ')[0]} — أقدر أشرح لك أي مصطلح في تحاليلك، ألخّص تقرير، أستخرج الأرقام من نص التحليل، وأقولك التخصص المناسب للحجز.</div>
                  <div className="hr-note mt8">جرّب واحدة من الاقتراحات تحت الشات.</div>
                </div></div>
            )}
            {messages.map((m, i) => (
              <div className={'msg ' + (m.role === 'me' ? 'me' : 'ai')} key={i}>
                <span className="av" style={m.role === 'me' ? { background: 'var(--brand-soft)', color: 'var(--brand-ink)' } : { background: 'var(--ai-soft)', color: '#5433D6' }}>
                  {m.role === 'me' ? u.name[0] : <Icon n="sparkles" s={15} />}
                </span>
                <div className="bubble" style={m.role === 'ai' ? { width: '100%' } : undefined}>
                  <div className="small" style={{ lineHeight: 1.95 }}>{renderText(m.text)}</div>

                  {(m.cards || []).map((c, j) => {
                    if (c.type === 'summary') return (
                      <div className="mt12" key={j}>
                        <div className="small b">{c.title}</div>
                        <div className="mt8">{c.bullets.map((b, k) => (
                          <div className="kv" key={k}><span className="k">{b.text.split(':')[0]}</span>
                            <span className="v">{b.text.split(':').slice(1).join(':').trim()}</span></div>
                        ))}</div>
                      </div>);
                    if (c.type === 'extract') return (
                      <div className="mt12" key={j}>
                        <div className="row between"><div className="small b">أرقام مستخرجة — {c.file}</div><span className="pill ai">محرّك القياسات</span></div>
                        {c.rows.map((r, k) => <div className="kv" key={k}><span className="k">{r.label}</span>
                          <span className="v">{r.value} {r.unit} {r.status === 'high' ? <span className="badge warn">أعلى</span> : r.status === 'low' ? <span className="badge warn">أقل</span> : <span className="badge ok">طبيعي</span>}</span></div>)}
                      </div>);
                    if (c.type === 'specialty') {
                      const docs = searchDoctors({ spec: c.spec }).slice(0, 2);
                      return (
                        <div className="mt12" key={j}>
                          <div className="row wrap" style={{ gap: 8 }}><span className="pill">التخصص المقترح: {c.spec}</span></div>
                          {docs.length ? <div className="mt8">{docs.map(d => (
                            <div className="row between mt8" key={d.id}>
                              <div className="row" style={{ gap: 9 }}><span className={'av sm ' + d.av}>{d.initials}</span>
                                <div><div className="small b">{d.name}</div><div className="xs muted">{d.spec} · {d.rating}</div></div></div>
                              <Link className="btn sm" to={`/doctor/${d.id}`}>احجز</Link>
                            </div>))}</div>
                            : <div className="xs muted mt8">مفيش طبيب معتمد في التخصص ده دلوقتي.</div>}
                        </div>);
                    }
                    if (c.type === 'value') return (
                      <div className="quote mt12" key={j}>آخر قراءة: <b>{c.row.value} {c.row.unit}</b> — {c.row.status === 'high' ? 'أعلى من المدى' : c.row.status === 'low' ? 'أقل من المدى' : 'داخل المدى'}</div>);
                    return null;
                  })}

                  {m.role === 'ai' && m.disclaimer && (
                    <div className="note warn mt12" style={{ fontSize: 11.5 }}><Icon n="alert" s={14} /><div>{m.disclaimer}</div></div>)}
                </div>
              </div>
            ))}
            {thinking && <div className="msg ai"><span className="av c3" style={{ background: 'var(--ai-soft)', color: '#5433D6' }}><Icon n="sparkles" s={15} /></span>
              <div className="bubble small muted">بيفكر…</div></div>}
          </div>

          <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input value={input} onChange={e => setInput(e.target.value)} placeholder="اكتب سؤالك… مثال: إيه معنى HbA1c؟" />
            <button className="btn ai" style={{ width: 44, padding: 0 }} aria-label="إرسال"><Icon n="send" /></button>
          </form>
          <div className="row wrap" style={{ gap: 7, padding: '0 14px 14px' }}>
            {quick.map(q => <button key={q} className="chip" onClick={() => send(q)}>{q}</button>)}
          </div>
        </div>
      </div>

      <div className="grid g3 mt24">
        <div className="card pad"><div className="row" style={{ gap: 9 }}><span className="av sm" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}><Icon n="doc2" s={15} /></span><div className="b small">بيقرأ ملفك</div></div>
          <p className="xs muted mt8" style={{ lineHeight: 1.9 }}>المساعد بيقرأ التحاليل والأدوية اللي في ملفك عشان يجاوب على سؤالك في سياقك، مش إجابات عامة.</p></div>
        <div className="card pad"><div className="row" style={{ gap: 9 }}><span className="av sm" style={{ background: 'var(--warn-soft)', color: 'var(--warn)' }}><Icon n="alert" s={15} /></span><div className="b small">حدود واضحة</div></div>
          <p className="xs muted mt8" style={{ lineHeight: 1.9 }}>مش بيشخّص، ومش بيوصف دوا، ومش بيقولك توقف علاج. أي قرار علاجي للطبيب المعالج.</p></div>
        <div className="card pad"><div className="row" style={{ gap: 9 }}><span className="av sm" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}><Icon n="lock" s={15} /></span><div className="b small">خصوصيتك</div></div>
          <p className="xs muted mt8" style={{ lineHeight: 1.9 }}>المحادثات وبياناتك محفوظة في المتصفح اللي بتستخدمه، وتقدر تمسح المحادثة في أي وقت.</p></div>
      </div>
    </Shell>
  );
}
