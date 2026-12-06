import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IdCard, Search, ShieldQuestion } from 'lucide-react';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import type { Patient } from '../lib/types';
import PatientRecord from '../components/PatientRecord';
import {
  Alert,
  Card,
  EmptyState,
  PageHeader,
  PrimaryButton,
  SimulatedTag,
  inputClass,
} from '../components/ui';

export default function NationalIdSearch() {
  const { user } = useSession();
  const [nationalId, setNationalId] = useState('');
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [noMatch, setNoMatch] = useState(false);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  if (user.role !== 'staff') {
    return (
      <div className="mx-auto max-w-md">
        <Card className="p-8 text-center">
          <ShieldQuestion size={40} className="mx-auto text-amber-500" />
          <h1 className="mt-3 text-xl font-bold text-navy">Access denied</h1>
          <p className="mt-2 text-sm text-slate-500">
            Only authorized hospital staff can search patient records. Please sign in with a
            staff access code.
          </p>
          <PrimaryButton className="mt-5" onClick={() => (window.location.href = '/login/staff')}>
            Go to staff login
          </PrimaryButton>
        </Card>
      </div>
    );
  }

  const staff = user.session.staff;

  async function search(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    setNoMatch(false);
    setPatient(null);
    if (!/^\d{9}$/.test(nationalId.trim())) {
      setError('Enter a 9-digit fictional National ID (e.g. 900112345).');
      return;
    }
    setSearching(true);
    try {
      const found = await api.findPatientByNationalId(nationalId);
      await api.recordIdentification(
        'national_id',
        nationalId.trim(),
        found?.id ?? null,
        found ? 'match' : 'no_match',
        staff
      );
      await api.logActivity(
        staff.staff_code,
        'staff',
        'patient_identified_national_id',
        `${staff.full_name} searched National ID ${nationalId.trim()} — ${found ? `matched ${found.full_name}` : 'no registered patient found'}.`
      );
      if (found) {
        setPatient(found);
      } else {
        setNoMatch(true);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Search failed. Please try again.');
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="National ID Search"
        subtitle="Fully implemented against the prototype database. Try 900112345 for a match, or 999999999 for a no-record demonstration."
        actions={<SimulatedTag />}
      />

      <Card className="p-6">
        <form onSubmit={search} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <IdCard size={17} className="absolute left-3.5 top-3.5 text-slate-400" />
            <input
              className={`${inputClass} pl-10`}
              placeholder="Fictional National ID (e.g. 900112345)"
              value={nationalId}
              onChange={(e) => setNationalId(e.target.value.replace(/\D/g, '').slice(0, 9))}
              inputMode="numeric"
            />
          </div>
          <PrimaryButton type="submit" disabled={searching} className="sm:w-44">
            <Search size={16} /> {searching ? 'Searching…' : 'Search patient'}
          </PrimaryButton>
        </form>
        {error && (
          <div className="mt-4">
            <Alert kind="error">{error}</Alert>
          </div>
        )}
      </Card>

      {noMatch && (
        <Alert kind="warning">
          <strong>No record found.</strong> No registered patient matches National ID{' '}
          {nationalId}. This patient is not registered with LifeLink — the attempt has been
          recorded in the identification history.
        </Alert>
      )}

      {patient && (
        <PatientRecord
          key={refreshKey}
          patient={patient}
          staff={staff}
          methodLabel="National ID search"
          onSimulated={() => setRefreshKey((k) => k + 1)}
        />
      )}

      {!patient && !noMatch && (
        <EmptyState icon={<IdCard size={32} />} title="Search for a registered patient">
          Enter a fictional test National ID above. Demo IDs: 900112345, 900223456, 900334567.
          Use 999999999 to demonstrate the no-record case, or return to the{' '}
          <Link to="/hospital" className="font-semibold text-teal-700 underline">
            hospital dashboard
          </Link>
          .
        </EmptyState>
      )}
    </div>
  );
}
