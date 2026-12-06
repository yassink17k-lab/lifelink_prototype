import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BellRing, ShieldQuestion } from 'lucide-react';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import type { NotificationRecord, Patient } from '../lib/types';
import { Alert, Card, EmptyState, PageHeader, PrimaryButton, SimulatedTag } from '../components/ui';

export default function NotificationCenter() {
  const { user } = useSession();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user.role !== 'staff') return;
    (async () => {
      try {
        const [n, p] = await Promise.all([api.listNotifications(100), api.listPatients()]);
        setNotifications(n);
        setPatients(p);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load notifications.');
      } finally {
        setLoading(false);
      }
    })();
  }, [user.role]);

  if (user.role !== 'staff') {
    return (
      <div className="mx-auto max-w-md">
        <Card className="p-8 text-center">
          <ShieldQuestion size={40} className="mx-auto text-amber-500" />
          <h1 className="mt-3 text-xl font-bold text-navy">Access denied</h1>
          <p className="mt-2 text-sm text-slate-500">
            Emergency notifications are restricted to authorized hospital staff.
          </p>
          <PrimaryButton className="mt-5" onClick={() => navigate('/login/staff')}>
            Go to staff login
          </PrimaryButton>
        </Card>
      </div>
    );
  }

  const patientName = (id: string | null) =>
    id ? (patients.find((p) => p.id === id)?.full_name ?? 'Unknown patient') : 'Unknown patient';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Emergency Notification Center"
        subtitle="History of simulated emergency notifications. LifeLink never sends real SMS messages — every entry below is a demonstration event recorded in the prototype database."
        actions={<SimulatedTag />}
      />

      {error && <Alert kind="error">{error}</Alert>}

      {loading ? (
        <p className="text-sm text-slate-400">Loading…</p>
      ) : notifications.length === 0 ? (
        <EmptyState icon={<BellRing size={32} />} title="No simulated notifications yet">
          Identify a patient and press “Simulate Emergency Notification” on their record. The
          full walk-through lives on the hospital dashboard.
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card key={n.id} className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-navy">
                  Simulated alert — {patientName(n.patient_id)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Sent by {n.staff_name ?? '—'} · {new Date(n.created_at).toLocaleString()} ·
                  Status: {n.status}
                </p>
                <p className="mt-2 rounded-lg bg-skyblue-light px-3 py-2 text-xs text-slate-600">
                  “{n.message}”
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold uppercase text-amber-700">
                Simulated
              </span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
