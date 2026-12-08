// ---------------------------------------------------------------- rule-based medical assistant engine
// Everything here runs on the user's own data: real regex parsing, real range checks, real rules.
// It explains, summarises and suggests a specialty. It never diagnoses and never prescribes.
import { RANGES, TERMS, SYMPTOMS } from './data.js';

const norm = (s) => (s||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();

const ANALYTES = Object.entries(RANGES).map(([ar, v]) => ({ ar, ...v, keys:[norm(ar), norm(v.en)] }));

export function statusOf(label, value) {
  const key = norm(label);
  const a = ANALYTES.find(x => x.keys.some(k => key === k || key.includes(k) || k.includes(key)));
  if (!a) return { status:'unknown', min:null, max:null, unit:'' };
  const v = Number(value);
  let status = 'normal';
  if (a.max < 900 && v > a.max) status = 'high';
  if (a.min > 0 && v < a.min) status = 'low';
  return { status, min:a.min, max:a.max, unit:a.unit, ref:`${a.min} – ${a.max} ${a.unit}` };
}

// parse free text or pasted lab report into structured rows
export function parseLabText(text) {
  const rows = [];
  const lines = (text||'').split(/[\n\r]+/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    // "Creatinine 1.4 mg/dL (0.7-1.3)" | "كرياتينين: 1.4" | "LDL - 138 mg/dl"
    const m = line.match(/^([^\d:]{2,40}?)\s*[:=\-–]?\s*(-?\d+(?:[.,]\d+)?)\s*([^\d(]{0,14})/);
    if (!m) continue;
    const label = m[1].replace(/[•*\-–:]/g,' ').replace(/\s+/g,' ').trim();
    const value = Number(m[2].replace(',', '.'));
    if (!label || Number.isNaN(value)) continue;
    const st = statusOf(label, value);
    const known = ANALYTES.find(a => a.keys.some(k => norm(label).includes(k) || k.includes(norm(label))));
    if (!known) continue;                       // ignore lines we cannot map to a known analyte
    rows.push({ label: known.ar, value, unit: st.unit || m[3].trim(), status: st.status, ref: st.ref });
  }
  // de-duplicate by label, keep the first
  const seen = new Set();
  return rows.filter(r => (seen.has(r.label) ? false : (seen.add(r.label), true)));
}

export function analyzeValues(rows) {
  const abnormal = rows.filter(r => r.status === 'high' || r.status === 'low');
  return { abnormal, normal: rows.filter(r => r.status === 'normal'), unknown: rows.filter(r => r.status === 'unknown') };
}

export function summarize(rows, label) {
  const { abnormal, normal } = analyzeValues(rows);
  const bullets = [];
  for (const r of abnormal) {
    const dir = r.status === 'high' ? 'أعلى من المدى' : 'أقل من المدى';
    bullets.push({ kind:'warn', text:`${r.label}: ${r.value} ${r.unit||''} — ${dir} (${r.ref || 'راجع المدى في التقرير'})` });
  }
  for (const r of normal) bullets.push({ kind:'ok', text:`${r.label}: ${r.value} ${r.unit||''} — داخل المدى` });
  const specs = [...new Set(abnormal.map(r => {
    const t = TERMS.find(t => t.keys.some(k => norm(r.label).includes(norm(k)) || norm(k).includes(norm(r.label))));
    return t ? t.spec : null;
  }).filter(Boolean))];
  return {
    title: label ? `ملخص ${label}` : 'ملخص التحليل',
    bullets,
    abnormalCount: abnormal.length,
    specs,
    headline: abnormal.length
      ? `في ${abnormal.length} قياس بره المدى المعتاد، والباقي طبيعي.`
      : 'كل القياسات المعروفة داخل المدى المعتاد.',
  };
}

export function explainTerm(q) {
  const n = norm(q);
  const t = TERMS.find(t => t.keys.some(k => n.includes(norm(k))));
  if (!t) return null;
  // if the user's own file has this analyte, quote the latest value
  return t;
}

export function suggestSpecialty(text) {
  const n = norm(text);
  for (const s of SYMPTOMS) if (s.keys.some(k => n.includes(norm(k)))) return s;
  const term = TERMS.find(t => t.keys.some(k => n.includes(norm(k))));
  if (term) return { spec: term.spec, keys:[term.name] };
  return null;
}

// ------------------------------------------------------------------ chat
const DISCLAIMER = 'ده شرح للفهم فقط، مش تشخيص. القرار الطبي للطبيب.';

export function ask(question, ctx) {
  // ctx = { user, files, meds, doctors }
  const q = norm(question);
  const latest = (ctx.files || []).find(f => f.extracted && f.extracted.length);
  const replies = [];

  const wantsSummary = /(لخص|ملخص|اختصر|summary)/.test(q);
  const wantsExtract  = /(استخرج|استخراج|صورة|ocr|ارقام|أرقام)/.test(q);
  const wantsSpecialty = /(تخصص|دكتور ايه|أروح لمين|اروح لمين|مين اشوف|انسب تخصص)/.test(q);
  const wantsTerm = /(معني|معنى|ايه هو|إيه هو|اشرح|يعني ايه|يعنى ايه|فسر)/.test(q);

  const term = explainTerm(question);
  const spec = suggestSpecialty(question);

  if (wantsSummary && latest) {
    const s = summarize(latest.extracted, latest.name);
    return {
      text: `${s.headline} التحليل: ${latest.name} — ${latest.date}.`,
      cards: [{ type:'summary', ...s }],
      spec: s.specs[0] || null,
      disclaimer: DISCLAIMER,
    };
  }

  if (wantsExtract) {
    return {
      text: 'ارفع صورة التحليل أو الصق نصه في الملف الطبي، والمحرك يستخرج الأرقام ويقارنها بالمدى المعتاد. دي أرقام آخر تحليل عندك:',
      cards: latest ? [{ type:'extract', rows: latest.extracted, file: latest.name }] : [],
      disclaimer: DISCLAIMER,
    };
  }

  if (wantsSpecialty && spec) {
    return {
      text: `من اللي وصفته، التخصص المناسب للحجز هو «${spec.spec}». ده اقتراح للتخصص اللي تشوفه، مش تشخيص للحالة.`,
      cards: [{ type:'specialty', spec: spec.spec }],
      spec: spec.spec,
      disclaimer: DISCLAIMER,
    };
  }

  if (term) {
    const own = latest && latest.extracted.find(r => norm(r.label).includes(norm(term.keys[0])) || norm(term.keys[0]).includes(norm(r.label)));
    const parts = [`**${term.name}**`, term.body, `المدى المعتاد: ${term.ref}.`];
    if (own) parts.push(`آخر قراءة في ملفك: ${own.value} ${own.unit || ''} — ${own.status === 'high' ? 'أعلى من المدى' : own.status === 'low' ? 'أقل من المدى' : 'داخل المدى'}.`);
    parts.push(`التخصص اللي بيتابع القياس ده: ${term.spec}.`);
    return { text: parts.join('\n\n'), cards: own ? [{ type:'value', row: own, label: term.name }] : [], spec: term.spec, disclaimer: DISCLAIMER };
  }

  if (wantsTerm) {
    return { text:'اكتب اسم المصطلح أو القياس اللي عايز تفهمه (مثال: كرياتينين، HbA1c، LDL)، وأنا أشرحه بلغة بسيطة مع المدى المعتاد.', cards:[], disclaimer: DISCLAIMER };
  }

  // fallback: guide the user
  return {
    text: 'أقدر أساعدك في أربع حاجات: أشرح مصطلح طبي، ألخّص تحليل من ملفك، أستخرج الأرقام من صورة تحليل، وأقولك التخصص المناسب للحجز.\n\nمثال: «إيه معنى الكرياتينين؟» أو «لخّص لي تحليل الدهون» أو «عندي صداع مستمر، أروح لمين؟»',
    cards: [], disclaimer: DISCLAIMER,
  };
}

export { ANALYTES, DISCLAIMER };
