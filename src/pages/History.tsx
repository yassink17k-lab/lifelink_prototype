import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, ScrollText, ShieldQuestion } from 'lucide-react';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import type { ActivityLog, IdentificationRecord } from '../lib/types';
import { Alert, Card, EmptyState, PageHeader, PrimaryButton } from '../components/ui';

const methodLabels: Record<IdentificationRecord['method'], string> = {
  national_id: 'National ID',
  face: 'Face recognition',
  fingerprint: 'Fingerprint',
};

export default function History() {
  const { user } = useSession();
  const navigate = useNavigate();
  const [identifications, setIdentifications] = useState<IdentificationRecord[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user.role !== 'staff') return;
    (async () => {
      try {
        const [i, l] = await Promise.all([api.listIdentifications(100), api.listActivity(100)]);
        setIdentifications(i);
        setLogs(l);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load history.');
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
            Access history is restricted to authorized hospital staff.
          </p>
          <PrimaryButton className="mt-5" onClick={() => navigate('/login/staff')}>
            Go to staff login
          </PrimaryButton>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity & Access History"
        subtitle="Every identification attempt, sign-in, notification, and record change is logged here with the responsible account."
      />

      {error && <Alert kind="error">{error}</Alert>}

      {loading ? (
        <p className="text-sm text-slate-400">Loading history…</p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="p-5">
            <h2 className="mb-3 flex items-center gap-2 font-bold text-navy">
              <ClipboardList size={17} className="text-teal-600" /> Identification attempts
            </h2>
            {identifications.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">No attempts recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-400">
                      <th className="py-2 pr-3">Method</th>
                      <th className="py-2 pr-3">Searched</th>
                      <th className="py-2 pr-3">Result</th>
                      <th className="py-2 pr-3">Staff</th>
                      <th className="py-2">When</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {identifications.map((r) => (
                      <tr key={r.id}>
                        <td className="py-2 pr-3 font-medium text-navy">{methodLabels[r.method]}</td>
                        <td className="py-2 pr-3 text-slate-500">{r.searched_value ?? '—'}</td>
                        <td className="py-2 pr-3">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              r.result === 'match'
                                ? 'bg-emerald-50 text-emerald-600'
                                : 'bg-red-50 text-red-500'
                            }`}
                          >
                            {r.result === 'match' ? 'Match' : 'No match'}
                          </span>
                        </td>
                        <td className="py-2 pr-3 text-slate-500">{r.staff_name ?? '—'}</td>
                        <td className="py-2 text-slate-400">
                          {new Date(r.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 flex items-center gap-2 font-bold text-navy">
              <ScrollText size={17} className="text-teal-600" /> System activity log
            </h2>
            {logs.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">No activity recorded yet.</p>
            ) : (
              <ul className="max-h-[28rem] space-y-2.5 overflow-y-auto pr-1">
                {logs.map((l) => (
                  <li key={l.id} className="rounded-xl bg-slate-50 px-4 py-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-teal-700">
                        {l.action.replace(/_/g, ' ')}
                      </p>
                      <p className="shrink-0 text-[11px] text-slate-400">
                        {new Date(l.created_at).toLocaleString()}
                      </p>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{l.detail}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Actor: {l.actor ?? 'system'} ({l.actor_type})
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
