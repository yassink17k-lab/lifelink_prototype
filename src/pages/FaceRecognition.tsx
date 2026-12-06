import { useRef, useState } from 'react';
import { Camera, RefreshCw, ScanFace, ShieldQuestion, UserX } from 'lucide-react';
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

export default function FaceRecognition() {
  const { user } = useSession();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [demoMode, setDemoMode] = useState<'match' | 'no_match'>('match');
  const [cameraError, setCameraError] = useState<string | null>(null);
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

  async function startScan() {
    setCameraError(null);
    setMatch(null);
    setPhase('scanning');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    } catch {
      setCameraError(
        'Camera unavailable in this environment — continuing with the simulated scan frame.'
      );
    }
    // Simulated matching against enrolled fictional profiles
    await new Promise((r) => setTimeout(r, 3200));

    let result: Patient | null = null;
    try {
      const patients = await api.listPatients();
      const enrolled = patients.filter((p) => p.face_enrolled);
      result = demoMode === 'match' ? (enrolled[0] ?? null) : null;
      await api.recordIdentification(
        'face',
        result ? `enrolled profile: ${result.full_name}` : 'no enrolled profiles',
        result?.id ?? null,
        result ? 'match' : 'no_match',
        staff
      );
      await api.logActivity(
        staff.staff_code,
        'staff',
        'patient_identified_face',
        `${staff.full_name} ran the simulated face recognition demo — ${result ? `matched ${result.full_name}` : 'no match found'}.`
      );
    } catch (e) {
      setCameraError(e instanceof Error ? e.message : 'Matching failed.');
      setPhase('idle');
      stopCamera();
      return;
    }
    setMatch(result);
    setPhase(result ? 'match' : 'no_match');
    stopCamera();
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  function reset() {
    stopCamera();
    setPhase('idle');
    setMatch(null);
    setCameraError(null);
  }

  const scanning = phase === 'scanning';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Face Recognition"
        subtitle="Simulated demonstration. The camera frame is used for the scanning visual only — matching is performed against pre-enrolled fictional test profiles, never public face databases, and no facial data is stored."
        actions={<SimulatedTag />}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="relative aspect-[4/3] bg-navy">
            <video
              ref={videoRef}
              muted
              playsInline
              className={`h-full w-full object-cover ${scanning && !cameraError ? 'opacity-90' : 'hidden'}`}
            />
            {!scanning && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-300">
                {phase === 'match' && match ? (
                  <>
                    <ScanFace size={44} className="text-teal" />
                    <p className="text-sm font-semibold">Match found</p>
                  </>
                ) : phase === 'no_match' ? (
                  <>
                    <UserX size={44} className="text-red-400" />
                    <p className="text-sm font-semibold">No match found</p>
                  </>
                ) : (
                  <>
                    <Camera size={44} className="text-slate-500" />
                    <p className="max-w-xs px-6 text-center text-xs leading-relaxed text-slate-400">
                      Press “Start face scan” to begin the demonstration. If no camera is
                      available, a simulated scan frame is shown instead.
                    </p>
                  </>
                )}
              </div>
            )}
            {scanning && (
              <>
                <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-teal/70">
                  <div className="absolute left-1/2 h-0.5 w-[85%] -translate-x-1/2 bg-teal shadow-[0_0_12px_#2CBFAE] animate-scanline" />
                  <span className="absolute -left-1 -top-1 h-6 w-6 border-l-4 border-t-4 border-teal" />
                  <span className="absolute -right-1 -top-1 h-6 w-6 border-r-4 border-t-4 border-teal" />
                  <span className="absolute -bottom-1 -left-1 h-6 w-6 border-b-4 border-l-4 border-teal" />
                  <span className="absolute -bottom-1 -right-1 h-6 w-6 border-b-4 border-r-4 border-teal" />
                </div>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-navy/80 px-4 py-1.5 text-xs font-semibold text-teal">
                  Scanning — comparing against enrolled test profiles…
                </div>
              </>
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
              {scanning ? 'Scanning…' : 'Start face scan'}
            </PrimaryButton>
            <SecondaryButton onClick={reset} disabled={scanning}>
              <RefreshCw size={15} /> Reset
            </SecondaryButton>
          </div>
        </Card>

        <div className="space-y-4">
          {cameraError && <Alert kind="warning">{cameraError}</Alert>}
          {phase === 'match' && match && (
            <Alert kind="success">
              <strong>Match found.</strong> The captured frame matched the pre-enrolled fictional
              profile of {match.full_name}. This is a simulated result for demonstration.
            </Alert>
          )}
          {phase === 'no_match' && (
            <Alert kind="warning">
              <strong>No match.</strong> The captured frame did not match any enrolled fictional
              test profile. The attempt was recorded in the identification history.
            </Alert>
          )}
          {phase === 'match' && match && (
            <PatientRecord
              key={refreshKey}
              patient={match}
              staff={staff}
              methodLabel="Face recognition (simulated)"
              onSimulated={() => setRefreshKey((k) => k + 1)}
            />
          )}
          {phase === 'idle' && (
            <Card className="p-5 text-sm leading-relaxed text-slate-500">
              <h3 className="mb-2 font-bold text-navy">How this demonstration works</h3>
              <ul className="list-disc space-y-1.5 pl-4">
                <li>The camera shows a live preview for the scanning visual (if permitted).</li>
                <li>Choose “enrolled profile” or “unknown person” to demonstrate both outcomes.</li>
                <li>No frames or facial data are stored or transmitted.</li>
                <li>
                  Matching is simulated against pre-enrolled <strong>fictional</strong> test
                  profiles with face enrollment enabled (e.g. Amina Al-Rashid).
                </li>
                <li>A production system would require consented enrollment, trained models, and hardware review.</li>
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
