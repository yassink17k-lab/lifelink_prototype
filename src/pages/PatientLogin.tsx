import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import {
  Alert,
  Card,
  Field,
  PageHeader,
  PrimaryButton,
  inputClass,
} from '../components/ui';

export default function PatientLogin() {
  const navigate = useNavigate();
  const { signInPatient } = useSession();
  const [nationalId, setNationalId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    if (!/^\d{9}$/.test(nationalId.trim())) {
      setError('Enter a 9-digit fictional National ID (e.g. 900112345).');
      return;
    }
    setLoading(true);
    try {
      const patient = await api.findPatientByNationalId(nationalId);
      if (!patient) {
        setError('No registered test patient matches this National ID.');
        return;
      }
      await api.logActivity(
        patient.id,
        'patient',
        'patient_login',
        `Patient ${patient.full_name} (${patient.national_id}) signed in to the prototype.`
      );
      signInPatient(patient);
      navigate('/patient/dashboard');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeader title="Patient Login" subtitle="Sign in with the fictional National ID you registered with." />
      <Card className="p-6">
        {error && (
          <div className="mb-4">
            <Alert kind="error">{error}</Alert>
          </div>
        )}
        <form onSubmit={submit} className="space-y-4">
          <Field label="Fictional National ID">
            <div className="relative">
              <KeyRound size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
              <input
                className={`${inputClass} pl-10`}
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value.replace(/\D/g, '').slice(0, 9))}
                placeholder="900112345"
                inputMode="numeric"
              />
            </div>
          </Field>
          <PrimaryButton type="submit" className="w-full" disabled={loading}>
            {loading ? 'Checking…' : 'Sign in'}
          </PrimaryButton>
        </form>
        <div className="mt-4 rounded-xl bg-skyblue-light px-4 py-3 text-xs leading-relaxed text-slate-600">
          <strong className="text-navy">Demo accounts:</strong> 900112345 (Amina Al-Rashid),
          900223456 (Yousef Haddad), 900334567 (Layla Mansour). Or{' '}
          <Link to="/register" className="font-semibold text-teal-700 underline">
            register a new test patient
          </Link>
          .
        </div>
      </Card>
    </div>
  );
}
