import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { useStore, currentUser, login } from './store.js';
import { DEMO_ACCOUNTS } from './data.js';
import { PublicShell, Icon } from './components.jsx';
import Landing from './pages/Landing.jsx';
import { Login, Signup } from './pages/Auth.jsx';
import Home from './pages/Home.jsx';
import Doctors from './pages/Doctors.jsx';
import Doctor from './pages/Doctor.jsx';
import Booking from './pages/Booking.jsx';
import FilePage from './pages/FilePage.jsx';
import Profile from './pages/Profile.jsx';
import Prescription from './pages/Prescription.jsx';
import Assistant from './pages/Assistant.jsx';
import DoctorDash from './pages/DoctorDash.jsx';
import Admin from './pages/Admin.jsx';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function RequireAuth({ children }) {
  useStore();
  const loc = useLocation();
  const user = currentUser();
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return children;
}

const ROLE_LABEL = { patient: 'مريض', doctor: 'طبيب', admin: 'مسؤول نظام' };

function RoleGate({ role, children }) {
  useStore();
  const [err, setErr] = React.useState('');
  const user = currentUser();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === role || (user.role === 'admin' && role !== 'doctor')) return children;
  const demo = DEMO_ACCOUNTS.find(d => d.role === role);
  const swap = async () => {
    const r = await login(demo.email, demo.password);
    if (!r.ok) setErr(r.error);
  };
  return (
    <PublicShell active="/">
      <section className="pad-y" style={{ maxWidth: 620, margin: '0 auto' }}>
        <div className="card pad center">
          <div className="ico lg" style={{ margin: '0 auto' }}><Icon n="shield" s={26} /></div>
          <h2 className="mt16">الشاشة دي لـ{ROLE_LABEL[role]}</h2>
          <p className="small muted mt8">انت داخل بحساب {ROLE_LABEL[user.role]} ({user.name}). جرّب الشاشة بحساب {ROLE_LABEL[role]} التجريبي، أو ارجع لصفحتك.</p>
          <div className="row mt20" style={{ gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn" onClick={swap}><Icon n="user" s={16} /> ادخل بحساب {ROLE_LABEL[role]} التجريبي</button>
            <Link className="btn ghost" to={user.role === 'doctor' ? '/doctor-dashboard' : user.role === 'admin' ? '/admin' : '/home'}>رجوع</Link>
          </div>
          {err && <div className="note bad mt16"><Icon n="x" s={15} /><div>{err}</div></div>}
          <div className="xs muted-2 mt16">{demo.email} · كلمة المرور {demo.password}</div>
        </div>
      </section>
    </PublicShell>
  );
}

export default function App() {
  useStore();
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/home" element={<RequireAuth><Home /></RequireAuth>} />
        <Route path="/doctors" element={<RequireAuth><Doctors /></RequireAuth>} />
        <Route path="/doctor/:id" element={<RequireAuth><Doctor /></RequireAuth>} />
        <Route path="/booking/:id" element={<RequireAuth><Booking /></RequireAuth>} />
        <Route path="/file" element={<RequireAuth><FilePage /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
        <Route path="/prescription" element={<RequireAuth><Prescription /></RequireAuth>} />
        <Route path="/assistant" element={<RequireAuth><Assistant /></RequireAuth>} />
        <Route path="/doctor-dashboard" element={<RoleGate role="doctor"><DoctorDash /></RoleGate>} />
        <Route path="/admin" element={<RoleGate role="admin"><Admin /></RoleGate>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
