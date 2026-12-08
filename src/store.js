// ---------------------------------------------------------------- app state, persistence, auth, data operations
import { useSyncExternalStore } from 'react';
import { DOCTORS, REVIEWS, SEED_COMPLAINTS, RANGES } from './data.js';

const KEY = 'mediconnect.state.v1';
const DAY = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const MONTH = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

export const iso = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`; };
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
export const todayISO = () => iso(new Date());
export const fmtDate = (isoStr) => { const d = new Date(isoStr+'T00:00:00'); return `${DAY[d.getDay()]} ${d.getDate()} ${MONTH[d.getMonth()]} ${d.getFullYear()}`; };
export const fmtDay = (isoStr) => { const d = new Date(isoStr+'T00:00:00'); return { day: DAY[d.getDay()], num: d.getDate() }; };
export const fmtTime = (hhmm) => { const [h,m] = hhmm.split(':').map(Number); const ap = h < 12 ? 'ص' : 'م'; const h12 = h % 12 === 0 ? 12 : h % 12; return `${h12}:${String(m).padStart(2,'0')} ${ap}`; };
export const nextWeekday = (wd) => { const d = new Date(); while (d.getDay() !== wd) d.setDate(d.getDate()+1); return iso(d); };
export const money = (n) => `${n.toLocaleString('en-US')} ج.م`;

// ---------------------------------------------------------------- hashing (real SHA-256, salted)
async function hash(pw, salt) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + '::' + pw));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2,'0')).join('');
}
const salt = () => Math.random().toString(36).slice(2, 10);

// ---------------------------------------------------------------- seed
function seed() {
  const apptDate = nextWeekday(3); // next Wednesday
  const logs = [];
  let k = 0;
  for (let i = 29; i >= 0; i--) {
    const d = iso(addDays(new Date(), -i));
    ['m1','m2','m3'].forEach((mid) => { k++; if (k % 15 !== 0) logs.push({ medId: mid, date: d, taken: true }); });
  }
  return {
    version: 1,
    users: [
      { id:'u1', role:'patient', name:'أحمد سامي عبد الله', email:'ahmed.samy@example.com', salt:'demo1', passHash:null,
        age:32, sex:'ذكر', city:'الدقي، الجيزة', phone:'0102 345 6789', blood:'O+', height:'176 سم', weight:'84 كجم',
        allergies:['بنسلين'], chronic:['ارتفاع ضغط الدم'], member:'ديسمبر 2026' },
      { id:'u2', role:'doctor', name:'د. هبة الشاذلي', email:'doctor@mediconnect.app', salt:'demo2', passHash:null, doctorId:'d1' },
      { id:'u3', role:'admin', name:'إدارة المنصة', email:'admin@mediconnect.app', salt:'demo3', passHash:null },
    ],
    session: null,
    doctors: DOCTORS.map(d => ({ ...d })),
    appointments: [
      { id:'a1', code:'MC-4821', patientId:'u1', patientName:'أحمد سامي عبد الله', doctorId:'d1', doctorName:'د. هبة الشاذلي',
        date: apptDate, time:'17:30', type:'كشف في العيادة', status:'مؤكد', fee:350, service:20, createdAt: new Date().toISOString(), note:'كرياتينين 1.4 — تحويل باطنة' },
      { id:'a2', code:'MC-4820', patientId:'u9', patientName:'منى عبد الرحمن', doctorId:'d1', doctorName:'د. هبة الشاذلي',
        date: apptDate, time:'08:30', type:'كشف في العيادة', status:'مؤكد', fee:350, service:20, createdAt: new Date().toISOString(), note:'ضغط مرتفع — متابعة أولى' },
      { id:'a3', code:'MC-4819', patientId:'u9', patientName:'محمود سيد', doctorId:'d1', doctorName:'د. هبة الشاذلي',
        date: apptDate, time:'09:00', type:'متابعة', status:'مكتمل', fee:150, service:20, createdAt: new Date().toISOString(), note:'إعادة قياس الضغط + تحليل' },
      { id:'a4', code:'MC-4818', patientId:'u9', patientName:'سارة حسن', doctorId:'d1', doctorName:'د. هبة الشاذلي',
        date: apptDate, time:'09:30', type:'قراءة تحليل', status:'مؤكد', fee:200, service:20, createdAt: new Date().toISOString(), note:'إيكو قلب — 20 سبتمبر' },
      { id:'a5', code:'MC-4817', patientId:'u9', patientName:'يوسف علي', doctorId:'d1', doctorName:'د. هبة الشاذلي',
        date: apptDate, time:'11:30', type:'كشف في العيادة', status:'مؤكد', fee:350, service:20, createdAt: new Date().toISOString(), note:'ألم صدر عند المجهود' },
    ],
    files: [
      { id:'f1', patientId:'u1', name:'تحليل دهون الدم', date:'2026-11-12', type:'PDF', size:'186 كيلوبايت', source:'معمل المختبر – الدقي',
        status:'analyzed', extracted:[
          { label:'كوليسترول كلي', value:214, unit:'مجم/دل', status:'high' },
          { label:'LDL', value:138, unit:'مجم/دل', status:'high' },
          { label:'HDL', value:42, unit:'مجم/دل', status:'normal' },
          { label:'دهون ثلاثية', value:156, unit:'مجم/دل', status:'high' },
        ] },
      { id:'f2', patientId:'u1', name:'صورة دم كاملة (CBC)', date:'2026-11-12', type:'PDF', size:'240 كيلوبايت', source:'معمل المختبر – الدقي',
        status:'analyzed', extracted:[
          { label:'هيموجلوبين', value:13.2, unit:'جم/دل', status:'normal' },
          { label:'كرياتينين', value:1.4, unit:'مجم/دل', status:'high' },
          { label:'سكر صائم', value:96, unit:'مجم/دل', status:'normal' },
        ] },
      { id:'f3', patientId:'u1', name:'وظائف كبد وكلى', date:'2026-10-03', type:'PDF', size:'152 كيلوبايت', source:'معمل ألفا – المهندسين',
        status:'analyzed', extracted:[
          { label:'ALT', value:38, unit:'U/L', status:'normal' },
          { label:'يوريا', value:41, unit:'مجم/دل', status:'normal' },
        ] },
      { id:'f4', patientId:'u1', name:'تقرير إيكو على القلب', date:'2026-09-20', type:'JPG', size:'1.1 ميجابايت', source:'مركز النيل الطبي',
        status:'uploaded', extracted:[] },
      { id:'f5', patientId:'u1', name:'أشعة صدر', date:'2026-08-14', type:'JPG', size:'980 كيلوبايت', source:'مستشفى الحياة',
        status:'uploaded', extracted:[] },
    ],
    meds: [
      { id:'m1', patientId:'u1', doctorId:'d1', doctorName:'د. هبة الشاذلي', name:'كونكور 5 مجم', dose:'قرص واحد صباحًا بعد الفطار', time:'08:00', days:30, started:'2026-11-12', kind:'ضغط الدم' },
      { id:'m2', patientId:'u1', doctorId:'d1', doctorName:'د. هبة الشاذلي', name:'أتورفاستاتين 20 مجم', dose:'قرص واحد مساءً قبل النوم', time:'22:00', days:30, started:'2026-11-12', kind:'الكوليسترول' },
      { id:'m3', patientId:'u1', doctorId:'d1', doctorName:'د. هبة الشاذلي', name:'فيتامين د 50000 وحدة', dose:'كبسولة كل يوم أحد', time:'09:00', days:56, started:'2026-10-03', kind:'فيتامين' },
    ],
    logs,
    reminders: [
      { id:'r1', patientId:'u1', title:'موعد مع د. هبة الشاذلي', detail:`${fmtDate(apptDate)} · 5:30 م`, icon:'calendar', on:true, freq:'قبل 24 ساعة + ساعة' },
      { id:'r2', patientId:'u1', title:'كونكور 5 مجم — جرعة الصبح', detail:'كل يوم 8:00 ص', icon:'pill', on:true, freq:'كل يوم' },
      { id:'r3', patientId:'u1', title:'أتورفاستاتين — جرعة المساء', detail:'كل يوم 10:00 م', icon:'pill', on:true, freq:'كل يوم' },
      { id:'r4', patientId:'u1', title:'فيتامين د 50000', detail:'كل يوم أحد 9:00 ص', icon:'pill', on:false, freq:'أسبوعيًا' },
      { id:'r5', patientId:'u1', title:'إعادة صرف الروشتة', detail:'بعد 12 يوم', icon:'doc', on:true, freq:'مرة واحدة' },
    ],
    reviews: REVIEWS.map(r => ({ ...r })),
    complaints: SEED_COMPLAINTS.map(c => ({ ...c })),
    chats: [],
    seq: { code: 4821 },
  };
}

// ---------------------------------------------------------------- store core
let state = null;
const listeners = new Set();
function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* quota */ } }
function emit() { listeners.forEach(l => l()); }
export function getState() { return state; }
export function subscribe(l) { listeners.add(l); return () => listeners.delete(l); }
export function set(mut) { const next = typeof mut === 'function' ? mut(state) : { ...state, ...mut }; state = next; persist(); emit(); }
export function useStore() { return useSyncExternalStore(subscribe, getState, getState); }

export async function init() {
  let loaded = null;
  try { const raw = localStorage.getItem(KEY); if (raw) loaded = JSON.parse(raw); } catch (e) { loaded = null; }
  state = loaded && loaded.version === 1 ? loaded : seed();
  // demo accounts get a real hash on first run
  if (!state.users.every(u => u.passHash)) {
    const pw = '12345678';
    for (const u of state.users) if (!u.passHash) u.passHash = await hash(pw, u.salt);
  }
  persist(); emit();
  return state;
}

// ---------------------------------------------------------------- auth
export async function signup({ name, email, password, role }) {
  email = email.trim().toLowerCase();
  if (!name.trim()) return { ok:false, error:'اكتب الاسم' };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { ok:false, error:'البريد الإلكتروني مش صحيح' };
  if ((password||'').length < 8) return { ok:false, error:'كلمة المرور لازم 8 حروف على الأقل' };
  if (state.users.some(u => u.email === email)) return { ok:false, error:'في حساب مسجل بالبريد ده' };
  const s = salt();
  const user = { id:'u'+Date.now(), role, name:name.trim(), email, salt:s, passHash:await hash(password, s),
    age:'', sex:'', city:'', phone:'', blood:'', allergies:[], chronic:[], member:'ديسمبر 2026' };
  set(st => ({ ...st, users:[...st.users, user], session:user.id }));
  return { ok:true, user };
}

export async function login(email, password) {
  email = (email||'').trim().toLowerCase();
  const u = state.users.find(x => x.email === email);
  if (!u) return { ok:false, error:'مفيش حساب بالبريد ده' };
  const h = await hash(password, u.salt);
  if (h !== u.passHash) return { ok:false, error:'كلمة المرور غلط' };
  set(st => ({ ...st, session:u.id }));
  return { ok:true, user:u };
}

export function logout() { set(st => ({ ...st, session:null })); }
export const currentUser = () => state.users.find(u => u.id === state.session) || null;

export function updateUser(patch) {
  set(st => ({ ...st, users: st.users.map(u => u.id === st.session ? { ...u, ...patch } : u) }));
}

// ---------------------------------------------------------------- doctors & booking
export function searchDoctors({ q='', spec='', city='', maxFee=0, minRating=0, todayOnly=false } = {}) {
  const t = q.trim();
  return state.doctors.filter(d => d.approved)
    .filter(d => !spec || d.spec === spec)
    .filter(d => !city || d.city === city)
    .filter(d => !maxFee || d.fee <= maxFee)
    .filter(d => !minRating || d.rating >= minRating)
    .filter(d => !todayOnly || freeSlots(d.id, todayISO()).length > 0)
    .filter(d => !t || d.name.includes(t) || d.spec.includes(t) || d.area.includes(t))
    .sort((a,b) => b.rating - a.rating);
}

export function doctorById(id) { return state.doctors.find(d => d.id === id) || null; }

// every 30 minutes inside working hours, minus already-booked slots, minus the past
export function freeSlots(doctorId, dateISO) {
  const d = doctorById(doctorId);
  if (!d) return [];
  const wd = new Date(dateISO+'T00:00:00').getDay();
  const h = d.hours[wd] || [];
  if (!h.length) return [];
  const [sh, sm] = h[0].split(':').map(Number);
  const [eh, em] = h[1].split(':').map(Number);
  const taken = new Set(state.appointments.filter(a => a.doctorId === doctorId && a.date === dateISO && a.status !== 'ملغي').map(a => a.time));
  const out = [];
  const now = new Date();
  for (let m = sh*60+sm; m + 30 <= eh*60+em; m += 30) {
    const hh = String(Math.floor(m/60)).padStart(2,'0');
    const mm = String(m%60).padStart(2,'0');
    const t = `${hh}:${mm}`;
    if (taken.has(t)) continue;
    const dt = new Date(`${dateISO}T${t}:00`);
    if (dt.getTime() < now.getTime() + 60*60*1000) continue;
    out.push(t);
  }
  return out;
}

export function nextFreeDate(doctorId) {
  for (let i = 0; i < 21; i++) {
    const d = iso(addDays(new Date(), i));
    if (freeSlots(doctorId, d).length) return d;
  }
  return null;
}

export function book({ doctorId, date, time, type = 'كشف في العيادة' }) {
  const d = doctorById(doctorId);
  const u = currentUser();
  if (!d || !u) return { ok:false, error:'لازم تسجل دخول الأول' };
  if (!freeSlots(doctorId, date).includes(time)) return { ok:false, error:'الميعاد ده اتحجز. اختار ميعاد تاني.' };
  const code = 'MC-' + (state.seq.code + 1);
  const fee = type === 'استشارة أونلاين' ? d.online : type === 'متابعة' ? d.follow : d.fee;
  const appt = { id:'a'+Date.now(), code, patientId:u.id, patientName:u.name, doctorId, doctorName:d.name,
    date, time, type, status:'مؤكد', fee, service:20, createdAt:new Date().toISOString(), note:'' };
  set(st => ({
    ...st,
    seq:{ code: st.seq.code + 1 },
    appointments:[appt, ...st.appointments],
    reminders:[{ id:'r'+Date.now(), patientId:u.id, title:`موعد مع ${d.name}`, detail:`${fmtDate(date)} · ${fmtTime(time)}`, icon:'calendar', on:true, freq:'قبل 24 ساعة + ساعة' }, ...st.reminders],
  }));
  return { ok:true, appointment:appt };
}

export function cancelAppointment(id) {
  set(st => ({ ...st, appointments: st.appointments.map(a => a.id === id ? { ...a, status:'ملغي' } : a) }));
}

export function appointmentsFor(patientId) {
  return state.appointments.filter(a => a.patientId === patientId).sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
}
export function upcomingFor(patientId) {
  return appointmentsFor(patientId).filter(a => a.status === 'مؤكد' && (a.date > todayISO() || (a.date === todayISO() && a.time > new Date().toTimeString().slice(0,5))));
}
export function appointmentsOfDoctor(doctorId) {
  return state.appointments.filter(a => a.doctorId === doctorId).sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
}

// ---------------------------------------------------------------- medical file
export function addFile({ name, type, size, source = 'رفع من الموبايل', dataUrl = null, extracted = [] }) {
  const u = currentUser();
  const f = { id:'f'+Date.now(), patientId:u.id, name, date: todayISO(), type, size, source, dataUrl,
    status: extracted.length ? 'analyzed' : 'uploaded', extracted };
  set(st => ({ ...st, files:[f, ...st.files] }));
  return f;
}
export function updateFileExtracted(id, extracted) {
  set(st => ({ ...st, files: st.files.map(f => f.id === id ? { ...f, extracted, status: extracted.length ? 'analyzed' : f.status } : f) }));
}
export function deleteFile(id) { set(st => ({ ...st, files: st.files.filter(f => f.id !== id) })); }
export function filesOf(patientId) { return state.files.filter(f => f.patientId === patientId).sort((a,b) => b.date.localeCompare(a.date)); }

// ---------------------------------------------------------------- meds, reminders, adherence
export const medsOf = (pid) => state.meds.filter(m => m.patientId === pid);
export const remindersOf = (pid) => state.reminders.filter(r => r.patientId === pid);
export function toggleReminder(id) { set(st => ({ ...st, reminders: st.reminders.map(r => r.id === id ? { ...r, on: !r.on } : r) })); }
export function addReminder({ title, detail, freq, icon = 'bell' }) {
  const u = currentUser();
  set(st => ({ ...st, reminders:[{ id:'r'+Date.now(), patientId:u.id, title, detail, freq, icon, on:true }, ...st.reminders] }));
}
export function removeReminder(id) { set(st => ({ ...st, reminders: st.reminders.filter(r => r.id !== id) })); }

export function logDose(medId, date = todayISO()) {
  set(st => {
    const has = st.logs.some(l => l.medId === medId && l.date === date);
    return { ...st, logs: has ? st.logs.filter(l => !(l.medId === medId && l.date === date)) : [...st.logs, { medId, date, taken:true }] };
  });
}
export const doseTaken = (medId, date = todayISO()) => state.logs.some(l => l.medId === medId && l.date === date);

export function adherence(patientId) {
  const meds = medsOf(patientId).map(m => m.id);
  if (!meds.length) return { pct:0, taken:0, missed:0 };
  const from = iso(addDays(new Date(), -29));
  const rows = state.logs.filter(l => meds.includes(l.medId) && l.date >= from);
  const expected = meds.length * 30;
  const taken = rows.filter(r => r.taken).length;
  return { pct: Math.round(taken / expected * 100), taken, missed: expected - taken };
}

export function medsLeft(med) {
  const start = new Date(med.started+'T00:00:00');
  const end = addDays(start, med.days);
  const left = Math.ceil((end - new Date()) / 86400000);
  return Math.max(0, left);
}

// ---------------------------------------------------------------- reviews, admin
export function reviewsFor(doctorId) { return state.reviews.filter(r => r.doctorId === doctorId); }
export function addReview({ doctorId, stars, text }) {
  const u = currentUser();
  set(st => ({ ...st, reviews:[{ doctorId, name:u?.name || 'مستخدم', stars, when:'النهاردة', text }, ...st.reviews] }));
}
export function approveDoctor(id) {
  set(st => ({ ...st, doctors: st.doctors.map(d => d.id === id ? { ...d, approved:true } : d) }));
}
export function resolveComplaint(id) {
  set(st => ({ ...st, complaints: st.complaints.map(c => c.id === id ? { ...c, state:'مغلق' } : c) }));
}
export function adminStats() {
  const month = todayISO().slice(0,7);
  const monthAppts = state.appointments.filter(a => a.date.startsWith(month));
  const all = state.appointments;
  return {
    bookings: monthAppts.length,
    bookingsAll: all.length,
    doctors: state.doctors.filter(d => d.approved).length,
    pending: state.doctors.filter(d => !d.approved).length,
    complaints: state.complaints.filter(c => c.state !== 'مغلق').length,
    patients: new Set(all.map(a => a.patientId)).size,
    files: state.files.length,
    cancelled: all.filter(a => a.status === 'ملغي').length,
    cancelRate: all.length ? Math.round(all.filter(a => a.status === 'ملغي').length / all.length * 1000)/10 : 0,
    revenue: all.filter(a => a.status !== 'ملغي').reduce((s,a) => s + a.fee, 0),
  };
}
export function fileCompleteness(user, files) {
  let score = 40;
  if (user.blood) score += 10;
  if ((user.allergies||[]).length) score += 10;
  if (files.some(f => f.status === 'analyzed')) score += 20;
  if (files.length >= 3) score += 10;
  if (user.height && user.weight) score += 10;
  return Math.min(100, score);
}
export { RANGES, DAY, MONTH };
