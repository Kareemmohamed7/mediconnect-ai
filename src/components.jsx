import React, { useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore, logout, currentUser, fileCompleteness, filesOf } from './store.js';

const P = {
 home:"M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
 search:"M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3",
 file:"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4",
 calendar:"M8 3v4M16 3v4M3 9h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z",
 pill:"M10.5 20.5 3.5 13.5a5 5 0 0 1 7-7l7 7a5 5 0 0 1-7 7zM7 17l10-10",
 sparkles:"M12 3l1.6 4.6L18 9l-4.4 1.4L12 15l-1.6-4.6L6 9l4.4-1.4zM18.5 15l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1L15 18l2.1-.9z",
 user:"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
 bell:"M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M13.7 21a2 2 0 0 1-3.4 0",
 settings:"M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.4-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.6a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.4l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4z",
 shield:"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4",
 steth:"M6 3v6a6 6 0 0 0 12 0V3M6 3H4M6 3h2M18 3h-2M18 3h2M12 15v3a4 4 0 0 0 8 0v-2",
 heart:"M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z",
 upload:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
 clock:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
 star:"M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
 check:"M20 6 9 17l-5-5",
 menu:"M3 6h18M3 12h18M3 18h18",
 plus:"M12 5v14M5 12h14",
 download:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
 map:"M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
 video:"M23 7l-7 5 7 5zM14 5H3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z",
 users:"M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
 chart:"M18 20V10M12 20V4M6 20v-6",
 alert:"M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
 msg:"M21 11.5a8.4 8.4 0 0 1-9 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 0 1 4 11.5 8.4 8.4 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.5z",
 logout:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
 send:"M22 2 11 13M22 2l-7 20-4-9-9-4z",
 lock:"M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4",
 scan:"M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10",
 doc2:"M9 3h6l4 4v14H5V3zM15 3v4h4",
 trash:"M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14",
 x:"M18 6 6 18M6 6l12 12",
};

export const Icon = ({ n, s = 18, w = "1.8" }) => (
  <svg className="ic" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"><path d={P[n] || P.heart} /></svg>
);

export const Ring = ({ pct, size = 74, cls = "", col = "var(--brand-2)" }) => {
  const r = 26, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
  return (
    <div className={`ring ${cls}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} fill="none" stroke="#EDF4F2" strokeWidth="7" />
        <circle cx="32" cy="32" r={r} fill="none" stroke={col} strokeWidth="7" strokeLinecap="round"
                strokeDasharray={c.toFixed(1)} strokeDashoffset={off.toFixed(1)} />
      </svg>
      <div className="val">{pct}%</div>
    </div>
  );
};

export const Stars = ({ v, n }) => (
  <span className="stars"><Icon n="star" s={13} /> {v}{n ? <span className="muted-2 xs"> ({n} تقييم)</span> : null}</span>
);

export const Brand = ({ to = "/", sub = "منصة طبية ذكية" }) => (
  <Link className="brand" to={to}>
    <span className="mark"><Icon n="heart" s={20} w="2" /></span>
    <span>MediConnect<span style={{ color: "var(--brand-2)" }}> AI</span><small>{sub}</small></span>
  </Link>
);

const PUBLIC_NAV = [["/", "الرئيسية"], ["/doctors", "ابحث عن طبيب"], ["/assistant", "المساعد الذكي"], ["/file", "الملف الطبي"], ["/doctor-dashboard", "للأطباء"]];

export function PublicShell({ children, active = "/" }) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <header className="site-head"><div className="wrap inner">
        <Brand />
        <nav className="site-nav">
          {PUBLIC_NAV.map(([to, label]) => (
            <NavLink key={to} to={to} style={({ isActive }) => (isActive || active === to ? { color: "var(--brand)", fontWeight: 700 } : undefined)}>{label}</NavLink>
          ))}
        </nav>
        <div className="site-actions">
          <Link className="btn ghost sm" to="/login">دخول</Link>
          <Link className="btn sm" to="/signup">احجز موعد</Link>
          <button className="icon-btn menu-btn" onClick={() => setOpen(!open)} aria-label="القائمة"><Icon n="menu" /></button>
        </div>
      </div></header>
      {open && (
        <div className="mobile-nav" style={{ display: "block" }}>
          {PUBLIC_NAV.map(([to, label]) => <Link key={to} to={to} onClick={() => setOpen(false)}>{label}</Link>)}
          <Link to="/signup" onClick={() => setOpen(false)}>إنشاء حساب</Link>
        </div>
      )}
      {children}
      <Footer />
    </>
  );
}

export function Footer() {
  return (
    <footer className="site-foot"><div className="wrap">
      <div className="cols">
        <div><Brand /><p className="small muted mt12" style={{ maxWidth: 280 }}>منصة تربط المرضى بالأطباء والمراكز الطبية، وتحفظ الملف الطبي في مكان واحد.</p></div>
        <div><h5>للمرضى</h5><Link to="/doctors">ابحث عن طبيب</Link><Link to="/home">حجوزاتي</Link><Link to="/file">الملف الطبي</Link><Link to="/prescription">الوصفات والتذكيرات</Link></div>
        <div><h5>للأطباء</h5><Link to="/doctor-dashboard">لوحة الطبيب</Link><Link to="/admin">لوحة الإدارة</Link></div>
        <div><h5>المنصة</h5><Link to="/assistant">المساعد الذكي</Link><Link to="/signup">إنشاء حساب</Link></div>
      </div>
      <div className="foot-bottom"><span>© 2026 MediConnect AI</span><span>المحتوى الطبي تعليمي فقط ولا يُغني عن استشارة الطبيب.</span></div>
    </div></footer>
  );
}

const NAVS = {
  patient: [["الرئيسية", "/home", "home"], ["الأطباء والحجز", "/doctors", "steth"], ["ملفي الطبي", "/file", "file"], ["الوصفات والتذكيرات", "/prescription", "pill"], ["المساعد الذكي", "/assistant", "sparkles"]],
  doctor: [["لوحة الطبيب", "/doctor-dashboard", "chart"], ["ملفات المرضى", "/file", "file"], ["الوصفات", "/prescription", "pill"], ["المساعد الذكي", "/assistant", "sparkles"]],
  admin: [["لوحة الإدارة", "/admin", "chart"], ["دليل الأطباء", "/doctors", "users"], ["الملف الطبي", "/file", "file"]],
};

export function Shell({ children, active }) {
  const st = useStore();
  const user = currentUser();
  const nav = useNavigate();
  const [open, setOpen] = React.useState(false);
  const role = user?.role || "patient";
  const navs = NAVS[role] || NAVS.patient;
  const unread = st.reminders.filter(r => r.patientId === user?.id && r.on).length;
  const initials = (user?.name || "؟").replace("د. ", "").trim()[0];

  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
    return () => document.body.classList.remove("nav-open");
  }, [open]);

  const doLogout = () => { document.body.classList.remove("nav-open"); logout(); nav("/"); };

  return (
    <div className="app">
      <aside className={`side${open ? " open" : ""}`}>
        <Brand to="/home" />
        <div className="lbl">القائمة</div>
        {navs.map(([label, to, ic]) => (
          <NavLink key={label} to={to} className={({ isActive }) => "nav-i" + (isActive || active === to ? " on" : "")} onClick={() => setOpen(false)}>
            <Icon n={ic} /><span>{label}</span>
            {to === "/prescription" && unread ? <span className="cnt">{unread}</span> : null}
          </NavLink>
        ))}
        <div className="lbl">المنصة</div>
        <Link className="nav-i" to="/"><Icon n="heart" /><span>صفحة الموقع</span></Link>
        <button className="nav-i" style={{ background: "none", border: 0, cursor: "pointer", width: "100%" }} onClick={doLogout}>
          <Icon n="logout" /><span>تسجيل الخروج</span>
        </button>
        <div className="side-foot">
          <div className="user-chip">
            <span className="av">{initials}</span>
            <div className="fill"><div style={{ fontSize: 12.5, fontWeight: 700 }}>{user?.name || "زائر"}</div>
              <div style={{ fontSize: 11, color: "var(--muted)" }}>{role === "patient" ? "مريض" : role === "doctor" ? "طبيب" : "مسؤول النظام"}</div></div>
            <Icon n="settings" s={16} />
          </div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="icon-btn side-toggle" onClick={() => setOpen(!open)} aria-label="القائمة"><Icon n="menu" /></button>
          <Link className="search" to="/doctors"><Icon n="search" s={16} /><input placeholder="ابحث عن طبيب أو تخصص" readOnly aria-label="بحث" /></Link>
          <div className="role-switch">
            <Link className={role === "patient" ? "on" : ""} to="/home">مريض</Link>
            <Link className={role === "doctor" ? "on" : ""} to="/doctor-dashboard">طبيب</Link>
            <Link className={role === "admin" ? "on" : ""} to="/admin">إدارة</Link>
          </div>
          <div className="top-user">
            <Link className="icon-btn" to="/prescription" aria-label="الإشعارات" style={{ position: "relative" }}>
              <Icon n="bell" /><span style={{ position: "absolute", top: 7, left: 8, width: 7, height: 7, borderRadius: "50%", background: "var(--bad)" }} />
            </Link>
            <div className="col" style={{ alignItems: "flex-end" }}>
              <div className="nm">{user?.name}</div><div className="rl">{role === "patient" ? "مريض" : role === "doctor" ? "طبيب" : "إدارة"}</div>
            </div>
            <span className="av">{initials}</span>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
    </div>
  );
}

export const PageHead = ({ title, sub, actions }) => (
  <div className="page-head">
    <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
    {actions && <div className="actions">{actions}</div>}
  </div>
);

export const Completeness = ({ user }) => {
  const files = filesOf(user.id);
  return <Ring pct={fileCompleteness(user, files)} />;
};
