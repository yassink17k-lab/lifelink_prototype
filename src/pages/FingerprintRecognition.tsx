import { useState } from 'react';
import { Fingerprint, RefreshCw, ShieldQuestion, UserX } from 'lucide-react';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import type { Patient } from '../lib/types';
import PatientRecord from '../components/PatientRecord';
import {
  Alert,
  Card,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  SimulatedTag,
} from '../components/ui';

type Phase = 'idle' | 'scanning' | 'match' | 'no_match';

export default function FingerprintRecognition() {
  const { user } = useSession();
  const [phase, setPhase] = useState<Phase>('idle');
  const [demoMode, setDemoMode] = useState<'match' | 'no_match'>('match');
  const [error, setError] = useState<string | null>(null);
  const [match, setMatch] = useState<Patient | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  if (user.role !== 'staff') {
    return (
      <div className="mx-auto max-w-md">
        <Card className="p-8 text-center">
          <ShieldQuestion size={40} className="mx-auto text-amber-500" />
          <h1 className="mt-3 text-xl font-bold text-navy">Access denied</h1>
          <p className="mt-2 text-sm text-slate-500">
            Only authorized hospital staff can use patient identification.
          </p>
          <PrimaryButton className="mt-5" onClick={() => (window.location.href = '/login/staff')}>
            Go to staff login
          </PrimaryButton>
        </Card>
      </div>
    );
  }

  const staff = user.session.staff;
  const scanning = phase === 'scanning';

  async function startScan() {
    setError(null);
    setMatch(null);
    setPhase('scanning');
    await new Promise((r) => setTimeout(r, 3000));
    let result: Patient | null = null;
    try {
      const patients = await api.listPatients();
      const enrolled = patients.filter((p) => p.fingerprint_enrolled);
      result = demoMode === 'match' ? (enrolled[0] ?? null) : null;
      await api.recordIdentification(
        'fingerprint',
        result ? `enrolled profile: ${result.full_name}` : 'no enrolled profiles',
        result?.id ?? null,
        result ? 'match' : 'no_match',
        staff
      );
      await api.logActivity(
        staff.staff_code,
        'staff',
        'patient_identified_fingerprint',
        `${staff.full_name} ran the simulated fingerprint recognition demo — ${result ? `matched ${result.full_name}` : 'no match found'}.`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Matching failed.');
      setPhase('idle');
      return;
    }
    setMatch(result);
    setPhase(result ? 'match' : 'no_match');
  }

  function reset() {
    setPhase('idle');
    setMatch(null);
    setError(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fingerprint Recognition"
        subtitle="Simulated demonstration. A normal computer has no fingerprint sensor — matching is performed against pre-enrolled fictional test profiles. A real deployment would require compatible scanner hardware."
        actions={<SimulatedTag />}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="relative flex aspect-[4/3] flex-col items-center justify-center gap-4 bg-navy">
            <div className={`relative flex h-40 w-40 items-center justify-center rounded-3xl border-2 ${scanning ? 'border-teal/70' : 'border-slate-600'} ${phase === 'match' ? 'border-teal' : ''}`}>
              {scanning && (
                <span className="absolute inset-0 rounded-3xl border-2 border-teal animate-pulse-ring" />
              )}
              <Fingerprint
                size={96}
                className={
                  phase === 'match'
                    ? 'text-teal'
                    : phase === 'no_match'
                      ? 'text-red-400'
                      : scanning
                        ? 'text-teal animate-pulse'
                        : 'text-slate-500'
                }
              />
            </div>
            <p className="text-sm font-semibold text-slate-200">
              {scanning
                ? 'Simulated sensor active — scanning fingerprint…'
                : phase === 'match'
                  ? 'Fingerprint matched'
                  : phase === 'no_match'
                    ? 'No fingerprint match'
                    : 'Place finger on the simulated scanner'}
            </p>
            <div className="pointer-events-none absolute inset-x-8 top-1/2 h-0.5 -translate-y-24 bg-teal shadow-[0_0_12px_#2CBFAE] animate-scanline opacity-0 [animation:none]" />
            {scanning && (
              <div className="pointer-events-none absolute inset-x-8 h-0.5 bg-teal shadow-[0_0_12px_#2CBFAE] animate-scanline" />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 p-4">
            <div className="flex overflow-hidden rounded-xl border border-slate-200">
              <button
                className={`px-3.5 py-2 text-xs font-semibold transition ${demoMode === 'match' ? 'bg-teal text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}
                onClick={() => setDemoMode('match')}
                disabled={scanning}
              >
                Demo: enrolled profile
              </button>
              <button
                className={`px-3.5 py-2 text-xs font-semibold transition ${demoMode === 'no_match' ? 'bg-teal text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}
                onClick={() => setDemoMode('no_match')}
                disabled={scanning}
              >
                Demo: unknown person
              </button>
            </div>
            <PrimaryButton className="flex-1" onClick={startScan} disabled={scanning}>
              {scanning ? 'Scanning…' : 'Start fingerprint scan'}
            </PrimaryButton>
            <SecondaryButton onClick={reset} disabled={scanning}>
              <RefreshCw size={15} /> Reset
            </SecondaryButton>
          </div>
        </Card>

        <div className="space-y-4">
          {error && <Alert kind="error">{error}</Alert>}
          {phase === 'match' && match && (
            <Alert kind="success">
              <strong>Match found.</strong> The simulated scan matched the enrolled fictional
              profile of {match.full_name}. No fingerprint data was read or stored.
            </Alert>
          )}
          {phase === 'no_match' && (
            <Alert kind="warning">
              <strong>No match.</strong> The simulated scan did not match any enrolled fictional
              test profile. The attempt was recorded in the identification history.
            </Alert>
          )}
          {phase === 'match' && match && (
            <PatientRecord
              key={refreshKey}
              patient={match}
              staff={staff}
              methodLabel="Fingerprint recognition (simulated)"
              onSimulated={() => setRefreshKey((k) => k + 1)}
            />
          )}
          {phase === 'idle' && (
            <Card className="p-5 text-sm leading-relaxed text-slate-500">
              <h3 className="mb-2 font-bold text-navy">Hardware notice</h3>
              <ul className="list-disc space-y-1.5 pl-4">
                <li>This computer does not include a fingerprint sensor — the scan is <strong>simulated</strong>.</li>
                <li>Choose “enrolled profile” or “unknown person” to demonstrate both outcomes.</li>
                <li>Matching is against fictional test profiles with fingerprint enrollment enabled (e.g. Amina Al-Rashid).</li>
                <li>A real system would need biometric scanner hardware, secure template storage, and consented enrollment.</li>
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
