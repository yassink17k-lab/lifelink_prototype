import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileSearch, ShieldQuestion } from 'lucide-react';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import type { Patient } from '../lib/types';
import PatientRecord from '../components/PatientRecord';
import {
  Card,
  EmptyState,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  inputClass,
} from '../components/ui';

export default function PatientLookup() {
  const { user } = useSession();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [selected, setSelected] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (user.role !== 'staff') return;
    api
      .listPatients()
      .then(setPatients)
      .finally(() => setLoading(false));
  }, [user.role]);

  if (user.role !== 'staff') {
    return (
      <div className="mx-auto max-w-md">
        <Card className="p-8 text-center">
          <ShieldQuestion size={40} className="mx-auto text-amber-500" />
          <h1 className="mt-3 text-xl font-bold text-navy">Access denied</h1>
          <p className="mt-2 text-sm text-slate-500">
            Patient records are restricted to authorized hospital staff.
          </p>
          <PrimaryButton className="mt-5" onClick={() => navigate('/login/staff')}>
            Go to staff login
          </PrimaryButton>
        </Card>
      </div>
    );
  }

  const staff = user.session.staff;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patient Medical Record"
        subtitle="Open any registered test patient's record. The same record structure is shown regardless of which identification method was used."
        actions={
          <SecondaryButton onClick={() => navigate('/hospital/identify')}>
            <ArrowLeft size={15} /> Back to methods
          </SecondaryButton>
        }
      />

      <Card className="p-5">
        {loading ? (
          <p className="text-sm text-slate-400">Loading patients…</p>
        ) : patients.length === 0 ? (
          <p className="text-sm text-slate-400">No patients registered yet.</p>
        ) : (
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-navy">Select a patient</span>
            <select
              className={inputClass}
              value={selectedId}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setSelected(patients.find((p) => p.id === e.target.value) ?? null);
              }}
            >
              <option value="">— Choose a registered test patient —</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name} — {p.national_id}
                  {p.verification_status === 'verified' ? ' (verified)' : ' (unverified)'}
                </option>
              ))}
            </select>
          </label>
        )}
      </Card>

      {selected ? (
        <PatientRecord
          key={refreshKey}
          patient={selected}
          staff={staff}
          methodLabel="direct record access"
          onSimulated={() => setRefreshKey((k) => k + 1)}
        />
      ) : (
        <EmptyState icon={<FileSearch size={32} />} title="No patient selected">
          Choose a patient above, or identify one via{' '}
          <Link to="/hospital/identify" className="font-semibold text-teal-700 underline">
            the three identification methods
          </Link>
          .
        </EmptyState>
      )}
    </div>
  );
}
