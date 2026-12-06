import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  BellRing,
  Camera,
  Fingerprint,
  IdCard,
  Phone,
  ShieldQuestion,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import type { EmergencyContact, InfoStatus, Patient } from '../lib/types';
import PatientRecord from '../components/PatientRecord';
import {
  Alert,
  Card,
  EmptyState,
  Field,
  PageHeader,
  PrimaryButton,
  StatusBadge,
  VerifyBadge,
  inputClass,
} from '../components/ui';

function EditMedical({
  patient,
  onSaved,
}: {
  patient: Patient;
  onSaved: (p: Patient) => void;
}) {
  const [bloodType, setBloodType] = useState(patient.blood_type ?? '');
  const [bloodStatus, setBloodStatus] = useState<InfoStatus>(patient.blood_type_status);
  const [allergies, setAllergies] = useState(patient.drug_allergies ?? '');
  const [allergyStatus, setAllergyStatus] = useState<InfoStatus>(patient.allergies_status);
  const [chronic, setChronic] = useState(patient.chronic_diseases ?? '');
  const [chronicStatus, setChronicStatus] = useState<InfoStatus>(patient.chronic_status);
  const [notes, setNotes] = useState(patient.medical_notes ?? '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await api.updatePatient(patient.id, {
        blood_type: bloodType || null,
        blood_type_status: bloodType ? bloodStatus : 'unknown',
        drug_allergies: allergies.trim() || null,
        allergies_status: allergies.trim() ? allergyStatus : 'unknown',
        chronic_diseases: chronic.trim() || null,
        chronic_status: chronic.trim() ? chronicStatus : 'unknown',
        medical_notes: notes.trim() || null,
      });
      onSaved(updated);
      setMessage('Medical information updated successfully.');
      await api.logActivity(
        patient.id,
        'patient',
        'medical_info_updated',
        `Patient ${patient.full_name} updated their medical information.`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="p-6">
      <h2 className="mb-4 font-bold text-navy">Update medical information</h2>
      {message && (
        <div className="mb-4">
          <Alert kind="success">{message}</Alert>
        </div>
      )}
      {error && (
        <div className="mb-4">
          <Alert kind="error">{error}</Alert>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Blood type">
          <div className="flex gap-2">
            <select className={inputClass} value={bloodType} onChange={(e) => setBloodType(e.target.value)}>
              <option value="">Not recorded</option>
              {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <select
              className={`${inputClass} max-w-36`}
              value={bloodStatus}
              onChange={(e) => setBloodStatus(e.target.value as InfoStatus)}
              disabled={!bloodType}
            >
              <option value="confirmed">Confirmed</option>
              <option value="unconfirmed">Unconfirmed</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </Field>
        <Field label="Drug allergies">
          <div className="flex gap-2">
            <input className={inputClass} value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="e.g. Penicillin" />
            <select
              className={`${inputClass} max-w-36`}
              value={allergyStatus}
              onChange={(e) => setAllergyStatus(e.target.value as InfoStatus)}
              disabled={!allergies.trim()}
            >
              <option value="confirmed">Confirmed</option>
              <option value="unconfirmed">Unconfirmed</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </Field>
        <Field label="Chronic diseases">
          <div className="flex gap-2">
            <input className={inputClass} value={chronic} onChange={(e) => setChronic(e.target.value)} placeholder="e.g. Asthma" />
            <select
              className={`${inputClass} max-w-36`}
              value={chronicStatus}
              onChange={(e) => setChronicStatus(e.target.value as InfoStatus)}
              disabled={!chronic.trim()}
            >
              <option value="confirmed">Confirmed</option>
              <option value="unconfirmed">Unconfirmed</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </Field>
        <Field label="Medical notes">
          <input className={inputClass} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
      </div>
      <PrimaryButton className="mt-4" onClick={save} disabled={saving}>
        {saving ? 'Saving…' : 'Save changes'}
      </PrimaryButton>
    </Card>
  );
}

function ContactsCard({ patient, onChange }: { patient: Patient; onChange: () => void }) {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [rel, setRel] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    try {
      setContacts(await api.listContacts(patient.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load contacts.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patient.id]);

  async function add() {
    setError(null);
    try {
      await api.addContact({
        patient_id: patient.id,
        full_name: name.trim(),
        relationship: rel.trim() || 'Relative',
        phone: phone.trim(),
        is_primary: contacts.length === 0,
      });
      setName('');
      setRel('');
      setPhone('');
      await refresh();
      onChange();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add contact.');
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await api.deleteContact(id);
      await refresh();
      onChange();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to remove contact.');
    }
  }

  return (
    <Card className="p-6">
      <h2 className="mb-4 flex items-center gap-2 font-bold text-navy">
        <BellRing size={18} className="text-teal-600" /> Emergency contacts
      </h2>
      {error && (
        <div className="mb-4">
          <Alert kind="error">{error}</Alert>
        </div>
      )}
      {loading ? (
        <p className="text-sm text-slate-400">Loading…</p>
      ) : contacts.length === 0 ? (
        <EmptyState icon={<Phone size={28} />} title="No emergency contacts yet">
          Add at least one person who should be notified in an emergency.
        </EmptyState>
      ) : (
        <ul className="mb-4 space-y-2">
          {contacts.map((c) => (
            <li key={c.id} className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5">
              <div>
                <p className="text-sm font-semibold text-navy">
                  {c.full_name}
                  {c.is_primary && (
                    <span className="ml-2 rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold uppercase text-teal">Primary</span>
                  )}
                </p>
                <p className="text-xs text-slate-500">{c.relationship} · {c.phone}</p>
              </div>
              <button
                onClick={() => remove(c.id)}
                className="rounded-lg p-1.5 text-slate-300 transition hover:bg-red-50 hover:text-red-500"
                aria-label={`Remove ${c.full_name}`}
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="grid gap-3 sm:grid-cols-3">
        <input className={inputClass} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className={inputClass} placeholder="Relationship" value={rel} onChange={(e) => setRel(e.target.value)} />
        <input className={inputClass} placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <PrimaryButton className="mt-3" onClick={add} disabled={!name.trim() || !phone.trim()}>
        <UserPlus size={15} /> Add contact
      </PrimaryButton>
    </Card>
  );
}

function VerifyDemo({
  patient,
  onVerified,
}: {
  patient: Patient;
  onVerified: (p: Patient) => void;
}) {
  const [step, setStep] = useState<'idle' | 'scanning' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setStep('scanning');
    setError(null);
    try {
      const updated = await api.updatePatient(patient.id, {
        verification_status: 'verified',
        face_enrolled: true,
        fingerprint_enrolled: true,
      });
      await new Promise((r) => setTimeout(r, 2200));
      await api.logActivity(
        patient.id,
        'patient',
        'identity_verification_demo',
        `Patient ${patient.full_name} completed the prototype identity verification demonstration.`
      );
      onVerified(updated);
      setStep('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Verification demo failed.');
      setStep('idle');
    }
  }

  return (
    <Card className="p-6">
      <h2 className="mb-1 flex items-center gap-2 font-bold text-navy">
        <ShieldQuestion size={18} className="text-teal-600" /> Identity verification demonstration
      </h2>
      <p className="mb-4 text-sm text-slate-500">
        Completing this simulated enrollment marks the profile as verified and enables the face
        and fingerprint demo matching for hospital staff.
      </p>
      {error && (
        <div className="mb-4">
          <Alert kind="error">{error}</Alert>
        </div>
      )}
      {step === 'done' ? (
        <Alert kind="success">
          Identity verification demonstration complete. This record is now marked{' '}
          <strong>Verified</strong>.
        </Alert>
      ) : step === 'scanning' ? (
        <div className="flex flex-col items-center gap-3 py-6">
          <div className="relative flex h-24 w-24 items-center justify-center">
            <span className="absolute inset-0 rounded-full border-2 border-teal-400 animate-pulse-ring" />
            <span className="absolute inset-0 rounded-full border-2 border-teal-400 animate-pulse-ring [animation-delay:0.6s]" />
            <BadgeCheck size={40} className="text-teal-500" />
          </div>
          <p className="text-sm font-medium text-slate-600">
            Simulated biometric enrollment in progress…
          </p>
        </div>
      ) : (
        <PrimaryButton onClick={run}>
          <BadgeCheck size={16} /> Run verification demonstration
        </PrimaryButton>
      )}
    </Card>
  );
}

export default function PatientDashboard() {
  const { user, signInPatient } = useSession();
  const navigate = useNavigate();
  const [version, setVersion] = useState(0);

  if (user.role !== 'patient') {
    return (
      <div className="mx-auto max-w-md">
        <Card className="p-8 text-center">
          <ShieldQuestion size={40} className="mx-auto text-amber-500" />
          <h1 className="mt-3 text-xl font-bold text-navy">Access denied</h1>
          <p className="mt-2 text-sm text-slate-500">
            Please sign in as a patient to view this page.
          </p>
          <PrimaryButton className="mt-5" onClick={() => navigate('/login/patient')}>
            Go to patient login
          </PrimaryButton>
        </Card>
      </div>
    );
  }

  const patient = user.session.patient;

  async function refreshPatient() {
    const fresh = await api.findPatientByNationalId(patient.national_id);
    if (fresh) signInPatient(fresh);
  }

  return (
    <div key={version} className="space-y-6">
      <PageHeader
        title="My LifeLink Record"
        subtitle="Your registration, medical information, and verification status. All data shown is fictional test data."
        actions={<VerifyBadge verified={patient.verification_status === 'verified'} />}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-3 p-4">
          <IdCard size={22} className="text-teal-600" />
          <div>
            <p className="text-xs text-slate-400">National ID</p>
            <p className="font-bold text-navy">{patient.national_id}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <Camera size={22} className="text-teal-600" />
          <div>
            <p className="text-xs text-slate-400">Face enrollment</p>
            <p className="font-bold text-navy">{patient.face_enrolled ? 'Enrolled' : 'Not enrolled'}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <Fingerprint size={22} className="text-teal-600" />
          <div>
            <p className="text-xs text-slate-400">Fingerprint enrollment</p>
            <p className="font-bold text-navy">{patient.fingerprint_enrolled ? 'Enrolled' : 'Not enrolled'}</p>
          </div>
        </Card>
      </div>

      <PatientRecord patient={patient} methodLabel="patient self-view" />

      <VerifyDemo
        patient={patient}
        onVerified={(p) => {
          signInPatient(p);
          setVersion((v) => v + 1);
        }}
      />

      <EditMedical
        patient={patient}
        onSaved={(p) => {
          signInPatient(p);
          setVersion((v) => v + 1);
        }}
      />

      <ContactsCard
        patient={patient}
        onChange={() => setVersion((v) => v + 1)}
      />

      <Card className="flex items-center justify-between gap-4 bg-navy p-5 text-white">
        <div className="flex items-center gap-3">
          <StatusBadge status={patient.blood_type_status} />
          <p className="text-sm text-slate-200">
            Blood type status shown above is what hospital staff will see.
          </p>
        </div>
      </Card>
    </div>
  );
}
