import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  Camera,
  Fingerprint,
  HeartPulse,
  IdCard,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Card } from '../components/ui';
import SetupBanner from '../components/SetupBanner';

const methods = [
  {
    icon: <IdCard size={22} />,
    title: 'National ID Search',
    desc: 'Staff look up a registered patient instantly by their fictional National ID number.',
    tag: 'Fully implemented',
  },
  {
    icon: <Camera size={22} />,
    title: 'Face Recognition',
    desc: 'Camera scanning demonstration matching pre-enrolled fictional test profiles only.',
    tag: 'Simulated demo',
  },
  {
    icon: <Fingerprint size={22} />,
    title: 'Fingerprint Recognition',
    desc: 'Simulated scanner matching — a normal computer cannot read fingerprints without hardware.',
    tag: 'Requires hardware',
  },
];

const workflow = [
  { step: 1, title: 'Patient registers', desc: 'Before any emergency, the patient creates a profile with medical information.' },
  { step: 2, title: 'Identity verification', desc: 'The patient completes the prototype verification demonstration.' },
  { step: 3, title: 'Secure storage', desc: 'Information is stored in the LifeLink prototype database.' },
  { step: 4, title: 'Identification', desc: 'In an emergency, staff identify the patient by ID, face, or fingerprint.' },
  { step: 5, title: 'Medical display', desc: 'Permitted medical information is shown with clear confidence statuses.' },
  { step: 6, title: 'Family notified', desc: 'Registered emergency contacts receive a simulated emergency alert.' },
];

export default function Home() {
  return (
    <div className="space-y-16">
      <SetupBanner />

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-navy px-6 py-14 text-white sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-skyblue/10 blur-3xl" />
        <div className="relative max-w-2xl">
          <span className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-teal/40 bg-teal/10 px-3 py-1 text-xs font-semibold text-teal">
            <HeartPulse size={13} /> Science Fair Prototype
          </span>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Identify unconscious patients. Notify their families. In seconds.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
            LifeLink is a proposed emergency patient identification and family notification
            system. It helps authorized hospital staff identify registered patients who cannot
            communicate — through National ID, face recognition, or fingerprint recognition —
            and alert their registered emergency contacts.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-teal px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-teal-600"
            >
              Register as Patient <ArrowRight size={16} />
            </Link>
            <Link
              to="/login/staff"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              <ShieldCheck size={16} /> Hospital Staff Login
            </Link>
          </div>
          <p className="mt-6 flex items-center gap-1.5 text-xs text-slate-400">
            <Lock size={12} /> All patient records in this prototype are fictional. No real
            personal or medical data is collected.
          </p>
        </div>
      </section>

      {/* Three methods */}
      <section>
        <h2 className="text-center text-2xl font-bold text-navy sm:text-3xl">
          Three ways to identify a patient
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500">
          Every method connects to the same patient database and the same medical record.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {methods.map((m) => (
            <Card key={m.title} className="group p-6 transition hover:-translate-y-1 hover:shadow-card">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 transition group-hover:bg-teal group-hover:text-white">
                {m.icon}
              </span>
              <h3 className="mt-4 font-bold text-navy">{m.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{m.desc}</p>
              <span className="mt-4 inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                {m.tag}
              </span>
            </Card>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section className="rounded-3xl bg-white px-6 py-12 shadow-card sm:px-12">
        <h2 className="text-center text-2xl font-bold text-navy sm:text-3xl">
          The LifeLink workflow
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500">
          From registration to family notification — the complete demonstration path.
        </p>
        <div className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {workflow.map((w) => (
            <div key={w.step} className="flex gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy text-sm font-bold text-teal">
                {w.step}
              </span>
              <div>
                <h3 className="font-semibold text-navy">{w.title}</h3>
                <p className="mt-0.5 text-sm leading-relaxed text-slate-500">{w.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Link
            to="/hospital/identify"
            className="inline-flex items-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-bold text-white transition hover:bg-navy/90"
          >
            Try the identification demo <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Roles */}
      <section className="grid gap-5 md:grid-cols-2">
        <Card className="p-7">
          <Users size={26} className="text-teal-600" />
          <h3 className="mt-3 text-lg font-bold text-navy">For patients</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
            Register before an emergency with your fictional test National ID, record your blood
            type, allergies, and chronic conditions, and add the family members who should be
            notified.
          </p>
          <div className="mt-5 flex gap-3">
            <Link to="/register" className="rounded-xl bg-teal px-4 py-2 text-sm font-bold text-white transition hover:bg-teal-600">
              Create account
            </Link>
            <Link to="/login/patient" className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-navy transition hover:bg-slate-50">
              Patient login
            </Link>
          </div>
        </Card>
        <Card className="p-7">
          <BellRing size={26} className="text-teal-600" />
          <h3 className="mt-3 text-lg font-bold text-navy">For hospital staff</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
            Access a secure dashboard, identify patients with three integrated methods, view
            permitted medical information, simulate emergency notifications, and review the full
            access history.
          </p>
          <div className="mt-5 flex gap-3">
            <Link to="/login/staff" className="rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white transition hover:bg-navy/90">
              Staff login
            </Link>
            <Link to="/about" className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-navy transition hover:bg-slate-50">
              How it works
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}
