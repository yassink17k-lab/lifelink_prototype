import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  Camera,
  CheckCircle2,
  Fingerprint,
  IdCard,
  SearchCheck,
  ShieldQuestion,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import type { IdentificationRecord, NotificationRecord, Patient } from '../lib/types';
import { Card, PageHeader, PrimaryButton, SimulatedTag } from '../components/ui';

const methodLabels: Record<IdentificationRecord['method'], string> = {
  national_id: 'National ID',
  face: 'Face recognition',
  fingerprint: 'Fingerprint',
};

export default function HospitalDashboard() {
  const { user } = useSession();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [identifications, setIdentifications] = useState<IdentificationRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [p, i, n] = await Promise.all([
          api.listPatients(),
          api.listIdentifications(200),
          api.listNotifications(10),
        ]);
        setPatients(p);
        setIdentifications(i);
        setNotifications(n);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (user.role !== 'staff') {
    return (
      <div className="mx-auto max-w-md">
        <Card className="p-8 text-center">
          <ShieldQuestion size={40} className="mx-auto text-amber-500" />
          <h1 className="mt-3 text-xl font-bold text-navy">Access denied</h1>
          <p className="mt-2 text-sm text-slate-500">
            This dashboard is restricted to authorized hospital staff. Please sign in with a
            staff access code.
          </p>
          <PrimaryButton className="mt-5" onClick={() => navigate('/login/staff')}>
            Go to staff login
          </PrimaryButton>
        </Card>
      </div>
    );
  }

  const staff = user.session.staff;
  const successful = identifications.filter((i) => i.result === 'match').length;
  const unsuccessful = identifications.filter((i) => i.result === 'no_match').length;
  const verifiedCount = patients.filter((p) => p.verification_status === 'verified').length;

  const methodData = (['national_id', 'face', 'fingerprint'] as const).map((m) => ({
    name: methodLabels[m],
    Match: identifications.filter((i) => i.method === m && i.result === 'match').length,
    'No match': identifications.filter((i) => i.method === m && i.result === 'no_match').length,
  }));

  const pieData = [
    { name: 'Match', value: successful, color: '#2CBFAE' },
    { name: 'No match', value: unsuccessful, color: '#E46A6A' },
  ];

  const stats = [
    { label: 'Registered patients', value: patients.length, icon: <Users size={20} />, accent: 'bg-teal-50 text-teal-600' },
    { label: 'Verified patients', value: verifiedCount, icon: <CheckCircle2 size={20} />, accent: 'bg-emerald-50 text-emerald-600' },
    { label: 'Successful identifications', value: successful, icon: <SearchCheck size={20} />, accent: 'bg-sky-50 text-sky-600' },
    { label: 'Unsuccessful attempts', value: unsuccessful, icon: <XCircle size={20} />, accent: 'bg-red-50 text-red-500' },
  ];

  const methods = [
    { to: '/identify/national-id', icon: <IdCard size={20} />, title: 'National ID Search', desc: 'Look up by fictional ID number', tag: 'Implemented' },
    { to: '/identify/face', icon: <Camera size={20} />, title: 'Face Recognition', desc: 'Camera scanning demo', tag: 'Simulated' },
    { to: '/identify/fingerprint', icon: <Fingerprint size={20} />, title: 'Fingerprint Recognition', desc: 'Simulated sensor matching', tag: 'Simulated' },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Hospital Dashboard`}
        subtitle={`Signed in as ${staff.full_name} (${staff.staff_code}) — ${staff.role}. All statistics are from the fictional prototype database.`}
      />

      {error && <Card className="border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</Card>}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="flex items-center gap-4 p-5">
            <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.accent}`}>
              {s.icon}
            </span>
            <div>
              <p className="text-2xl font-extrabold text-navy">{loading ? '—' : s.value}</p>
              <p className="text-xs font-medium text-slate-500">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Identification methods */}
      <section>
        <h2 className="mb-3 font-bold text-navy">Identify a patient</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {methods.map((m) => (
            <Link key={m.to} to={m.to}>
              <Card className="group h-full p-5 transition hover:-translate-y-0.5 hover:shadow-card">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-teal transition group-hover:bg-teal group-hover:text-white">
                    {m.icon}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      m.tag === 'Implemented'
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {m.tag}
                  </span>
                </div>
                <h3 className="mt-3 font-bold text-navy">{m.title}</h3>
                <p className="mt-0.5 text-sm text-slate-500">{m.desc}</p>
                <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-teal-700">
                  Open <ArrowRight size={13} />
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Charts */}
      <section className="grid gap-5 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <h3 className="mb-4 font-bold text-navy">Identification attempts by method</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={methodData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EEF4" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#627D98' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#627D98' }} axisLine={false} tickLine={false} width={28} />
                <Tooltip cursor={{ fill: '#F3F8FC' }} />
                <Bar dataKey="Match" fill="#2CBFAE" radius={[6, 6, 0, 0]} />
                <Bar dataKey="No match" fill="#E46A6A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="flex flex-col p-5 lg:col-span-2">
          <h3 className="mb-2 font-bold text-navy">Match outcomes</h3>
          <div className="h-44">
            {successful + unsuccessful > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" innerRadius={45} outerRadius={70} paddingAngle={4}>
                    {pieData.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No identification attempts yet.
              </div>
            )}
          </div>
          <div className="mt-2 flex justify-center gap-5 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-teal" /> Match ({successful})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" /> No match ({unsuccessful})
            </span>
          </div>
        </Card>
      </section>

      {/* Recent activity */}
      <section className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="mb-3 flex items-center gap-2 font-bold text-navy">
            <SearchCheck size={17} className="text-teal-600" /> Recent searches
          </h3>
          {loading ? (
            <p className="text-sm text-slate-400">Loading…</p>
          ) : identifications.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">
              No searches recorded yet. Try one of the identification methods above.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {identifications.slice(0, 6).map((r) => (
                <li key={r.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-medium text-navy">
                      {r.searched_value || '—'}{' '}
                      <span className="text-xs font-normal text-slate-400">
                        via {methodLabels[r.method]}
                      </span>
                    </p>
                    <p className="text-xs text-slate-400">
                      {r.staff_name ?? '—'} · {new Date(r.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      r.result === 'match'
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-red-50 text-red-500'
                    }`}
                  >
                    {r.result === 'match' ? 'Match' : 'No match'}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/hospital/history" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
            View full access history <ArrowRight size={12} />
          </Link>
        </Card>

        <Card className="p-5">
          <h3 className="mb-3 flex items-center gap-2 font-bold text-navy">
            <BellRing size={17} className="text-teal-600" /> Recent notifications <SimulatedTag />
          </h3>
          {loading ? (
            <p className="text-sm text-slate-400">Loading…</p>
          ) : notifications.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">
              No simulated notifications sent yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {notifications.slice(0, 6).map((n) => (
                <li key={n.id} className="py-2.5">
                  <p className="text-sm font-medium text-navy">Simulated alert sent</p>
                  <p className="text-xs text-slate-400">
                    by {n.staff_name ?? '—'} · {new Date(n.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </div>
  );
}
