import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';
import { useSession } from '../lib/session';

export default function Layout() {
  const { user, signOut } = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-teal-50 text-teal-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-navy'
    }`;

  const staffLinks = (
    <>
      <NavLink to="/hospital" className={linkClass} end>
        <LayoutDashboard size={15} className="mr-1.5 inline" />Dashboard
      </NavLink>
      <NavLink to="/hospital/identify" className={linkClass}>
        Identify Patient
      </NavLink>
      <NavLink to="/hospital/history" className={linkClass}>
        Access History
      </NavLink>
    </>
  );

  const patientLinks = (
    <NavLink to="/patient/dashboard" className={linkClass}>
      <UserRound size={15} className="mr-1.5 inline" />My Record
    </NavLink>
  );

  const publicLinks = (
    <>
      <NavLink to="/" className={linkClass} end>
        Home
      </NavLink>
      <NavLink to="/about" className={linkClass}>
        About
      </NavLink>
      <NavLink to="/privacy" className={linkClass}>
        Privacy &amp; Security
      </NavLink>
      <NavLink to="/testing" className={linkClass}>
        Testing
      </NavLink>
    </>
  );

  const sessionLabel =
    user.role === 'staff'
      ? `${user.session.staff.full_name}`
      : user.role === 'patient'
        ? user.session.patient.full_name
        : null;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-teal">
              <HeartPulse size={20} />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-navy">
              Life<span className="text-teal-600">Link</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {user.role === 'staff' && staffLinks}
            {user.role === 'patient' && patientLinks}
            {publicLinks}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            {user.role === 'visitor' ? (
              <>
                <Link
                  to="/login/patient"
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-navy transition hover:bg-slate-100"
                >
                  Patient Login
                </Link>
                <Link
                  to="/login/staff"
                  className="rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-navy/90"
                >
                  <ShieldCheck size={15} className="mr-1.5 inline" />
                  Staff Login
                </Link>
              </>
            ) : (
              <>
                <span className="text-xs font-medium text-slate-500">
                  Signed in as <span className="font-semibold text-navy">{sessionLabel}</span>
                </span>
                <button
                  onClick={() => {
                    signOut();
                    navigate('/');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  <LogOut size={15} /> Sign out
                </button>
              </>
            )}
          </div>

          <button
            className="rounded-lg p-2 text-navy lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {open && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {user.role === 'staff' && staffLinks}
              {user.role === 'patient' && patientLinks}
              {publicLinks}
              {user.role === 'visitor' ? (
                <div className="mt-2 flex gap-2">
                  <Link to="/login/patient" className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-center text-sm font-semibold text-navy">
                    Patient Login
                  </Link>
                  <Link to="/login/staff" className="flex-1 rounded-xl bg-navy px-3 py-2 text-center text-sm font-semibold text-white">
                    Staff Login
                  </Link>
                </div>
              ) : (
                <button
                  onClick={() => {
                    signOut();
                    navigate('/');
                  }}
                  className="mt-2 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600"
                >
                  <LogOut size={15} /> Sign out
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-xs text-slate-500 sm:flex-row sm:px-6 sm:text-left">
          <p className="flex items-center gap-1.5">
            <Activity size={13} className="text-teal-600" />
            LifeLink — science fair prototype. All patient data is fictional.
          </p>
          <p>
            Not a certified medical or security system. Notifications are simulated — no real
            SMS is sent.
          </p>
        </div>
      </footer>
    </div>
  );
}
