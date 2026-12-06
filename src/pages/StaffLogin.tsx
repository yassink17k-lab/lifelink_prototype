import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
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

const demoAccounts = [
  { code: 'LL-DOC-2049', label: 'Dr. Amira Hassan — Emergency Physician (authorized)' },
  { code: 'LL-NUR-1130', label: 'Nurse Salem Otieno — Triage Nurse (authorized)' },
  { code: 'LL-REC-0007', label: 'Rashid Camara — Receptionist (NOT authorized — access-denied demo)' },
];

export default function StaffLogin() {
  const navigate = useNavigate();
  const { signInStaff } = useSession();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    setDenied(false);
    if (!code.trim()) {
      setError('Enter your staff access code.');
      return;
    }
    setLoading(true);
    try {
      const staff = await api.listStaff();
      const match = staff.find((s) => s.staff_code.toLowerCase() === code.trim().toLowerCase());
      if (!match) {
        setError('Staff code not recognized in this prototype.');
        return;
      }
      if (!match.authorized) {
        setDenied(true);
        await api.logActivity(
          match.staff_code,
          'staff',
          'staff_login_denied',
          `Unauthorized staff account ${match.full_name} (${match.staff_code}) attempted to sign in. Access denied.`
        );
        return;
      }
      await api.logActivity(
        match.staff_code,
        'staff',
        'staff_login',
        `${match.full_name} (${match.staff_code}) signed in to the hospital dashboard.`
      );
      signInStaff(match);
      navigate('/hospital');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeader
        title="Hospital Staff Login"
        subtitle="Authorized staff access only. Every sign-in attempt is recorded in the activity log."
      />
      <Card className="p-6">
        {error && (
          <div className="mb-4">
            <Alert kind="error">{error}</Alert>
          </div>
        )}
        {denied && (
          <div className="mb-4">
            <Alert kind="warning">
              <strong>Access denied.</strong> This account is not authorized to access patient
              records. This attempt has been recorded in the activity and access history.
            </Alert>
          </div>
        )}
        <form onSubmit={submit} className="space-y-4">
          <Field label="Staff access code">
            <div className="relative">
              <ShieldCheck size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
              <input
                className={`${inputClass} pl-10`}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="LL-DOC-2049"
              />
            </div>
          </Field>
          <PrimaryButton type="submit" className="w-full" disabled={loading}>
            {loading ? 'Verifying…' : 'Sign in securely'}
          </PrimaryButton>
        </form>
        <div className="mt-4 rounded-xl bg-skyblue-light px-4 py-3 text-xs leading-relaxed text-slate-600">
          <strong className="text-navy">Demo accounts (fictional):</strong>
          <ul className="mt-1.5 space-y-1">
            {demoAccounts.map((a) => (
              <li key={a.code}>
                <button
                  type="button"
                  className="font-mono font-semibold text-teal-700 underline"
                  onClick={() => setCode(a.code)}
                >
                  {a.code}
                </button>{' '}
                — {a.label}
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
}
