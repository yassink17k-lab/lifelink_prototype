import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  Droplets,
  MailCheck,
  Phone,
  Pill,
  Stethoscope,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { api } from '../lib/api';
import type { EmergencyContact, Patient, StaffMember } from '../lib/types';
import {
  Alert,
  Card,
  EmptyState,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
  VerifyBadge,
  inputClass,
} from './ui';

function InfoRow({
  icon,
  label,
  value,
  status,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  status: Patient['blood_type_status'];
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-slate-100 py-3 last:border-0">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 text-teal-600">{icon}</span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
          <p className="mt-0.5 text-sm font-medium text-navy">{value}</p>
        </div>
      </div>
      <StatusBadge status={status} />
    </div>
  );
}

function NotificationPanel({
  patient,
  staff,
  onSimulated,
}: {
  patient: Patient;
  staff: StaffMember;
  onSimulated: () => void;
}) {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [history, setHistory] = useState<
    { id: string; contact_name: string; when: string }[]
  >([]);
  const [selected, setSelected] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRel, setNewRel] = useState('');
  const [newPhone, setNewPhone] = useState('');

  async function refresh() {
    try {
      const [c, n] = await Promise.all([
        api.listContacts(patient.id),
        api.listNotifications(200),
      ]);
      setContacts(c);
      setHistory(
        n
          .filter((x) => x.patient_id === patient.id)
          .map((x) => ({
            id: x.id,
            contact_name: c.find((ct) => ct.id === x.contact_id)?.full_name ?? 'Contact',
            when: new Date(x.created_at).toLocaleString(),
          }))
      );
      setSelected((prev) => prev || c[0]?.id || '');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load contacts');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setLoading(true);
    setSuccess(null);
    setError(null);
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patient.id]);

  async function send() {
    if (!selected) return;
    setSending(true);
    setError(null);
    setSuccess(null);
    try {
      const contact = contacts.find((c) => c.id === selected);
      await api.sendNotification(
        patient.id,
        selected,
        `EMERGENCY: ${patient.full_name} has been identified at a LifeLink-participating hospital and needs your presence. (Simulated demo notification — no real message was sent.)`,
        staff
      );
      await api.logActivity(
        `${staff.staff_code}`,
        'staff',
        'emergency_notification_simulated',
        `Simulated notification to ${contact?.full_name ?? 'contact'} for patient ${patient.full_name} (${patient.national_id})`
      );
      setSuccess(
        `Simulated emergency notification prepared for ${contact?.full_name ?? 'contact'} (${contact?.phone ?? '—'}). This is a demonstration only — no real SMS was sent.`
      );
      await refresh();
      onSimulated();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to send notification');
    } finally {
      setSending(false);
    }
  }

  async function addContact() {
    if (!newName.trim() || !newPhone.trim()) return;
    setError(null);
    try {
      await api.addContact({
        patient_id: patient.id,
        full_name: newName.trim(),
        relationship: newRel.trim() || 'Relative',
        phone: newPhone.trim(),
        is_primary: contacts.length === 0,
      });
      setNewName('');
      setNewRel('');
      setNewPhone('');
      setShowAdd(false);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add contact');
    }
  }

  async function removeContact(id: string) {
    setError(null);
    try {
      await api.deleteContact(id);
      if (selected === id) setSelected('');
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to remove contact');
    }
  }

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-bold text-navy">
          <BellRing size={18} className="text-teal-600" /> Emergency Contacts &amp; Notification
        </h3>
        <SecondaryButton className="!px-3 !py-1.5 text-xs" onClick={() => setShowAdd((v) => !v)}>
          <UserPlus size={14} /> {showAdd ? 'Cancel' : 'Add contact'}
        </SecondaryButton>
      </div>

      {error && (
        <div className="mb-4">
          <Alert kind="error">{error}</Alert>
        </div>
      )}
      {success && (
        <div className="mb-4">
          <Alert kind="success">
            <span className="flex items-center gap-1.5 font-semibold">
              <MailCheck size={15} /> Notification simulated successfully
            </span>
            <br />
            {success}
          </Alert>
        </div>
      )}

      {showAdd && (
        <div className="mb-4 grid gap-3 rounded-xl bg-skyblue-light p-4 sm:grid-cols-3">
          <input className={inputClass} placeholder="Full name" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <input className={inputClass} placeholder="Relationship" value={newRel} onChange={(e) => setNewRel(e.target.value)} />
          <input className={inputClass} placeholder="Phone" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} />
          <PrimaryButton className="sm:col-span-3" onClick={addContact} disabled={!newName.trim() || !newPhone.trim()}>
            Save contact
          </PrimaryButton>
        </div>
      )}

      {loading ? (
        <p className="py-4 text-sm text-slate-400">Loading contacts…</p>
      ) : contacts.length === 0 ? (
        <EmptyState icon={<Phone size={32} />} title="No emergency contacts registered">
          This patient has not added any emergency contacts yet.
        </EmptyState>
      ) : (
        <div className="space-y-2">
          {contacts.map((c) => (
            <div
              key={c.id}
              className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 transition ${
                selected === c.id
                  ? 'border-teal-400 bg-teal-50'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
              onClick={() => setSelected(c.id)}
            >
              <div className="flex items-center gap-3">
                <input type="radio" checked={selected === c.id} onChange={() => setSelected(c.id)} className="accent-teal-600" />
                <div>
                  <p className="text-sm font-semibold text-navy">
                    {c.full_name}
                    {c.is_primary && (
                      <span className="ml-2 rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold uppercase text-teal">Primary</span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500">
                    {c.relationship} · {c.phone}
                  </p>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeContact(c.id);
                }}
                className="rounded-lg p-1.5 text-slate-300 transition hover:bg-red-50 hover:text-red-500"
                aria-label={`Remove ${c.full_name}`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}

          <PrimaryButton className="mt-3 w-full" onClick={send} disabled={!selected || sending}>
            <BellRing size={16} />
            {sending ? 'Preparing…' : 'Simulate Emergency Notification'}
          </PrimaryButton>
          <p className="mt-1.5 text-center text-xs text-slate-400">
            Demonstration only — no real SMS or call is performed.
          </p>

          {history.length > 0 && (
            <div className="mt-4 rounded-xl bg-slate-50 p-3">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                Notification history (this patient)
              </p>
              <ul className="space-y-1.5">
                {history.slice(0, 6).map((h) => (
                  <li key={h.id} className="flex justify-between text-xs text-slate-600">
                    <span>Simulated alert to {h.contact_name}</span>
                    <span className="text-slate-400">{h.when}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

export default function PatientRecord({
  patient,
  staff,
  methodLabel,
  onSimulated,
}: {
  patient: Patient;
  staff?: StaffMember;
  methodLabel?: string;
  onSimulated?: () => void;
}) {
  const age = patient.date_of_birth
    ? Math.floor((Date.now() - new Date(patient.date_of_birth).getTime()) / 31557600000)
    : null;

  return (
    <div className="animate-fade-up space-y-5">
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-4 bg-navy px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal/20 text-2xl font-extrabold text-teal">
              {patient.full_name.charAt(0)}
            </span>
            <div>
              <h2 className="text-xl font-bold">{patient.full_name}</h2>
              <p className="text-sm text-slate-300">
                Patient ID {patient.id.slice(0, 8)} · National ID {patient.national_id}
                {age !== null && ` · ${age} yrs`} {patient.gender ? `· ${patient.gender}` : ''}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-start gap-1.5 sm:items-end">
            <VerifyBadge verified={patient.verification_status === 'verified'} />
            {methodLabel && (
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200">
                Identified via {methodLabel}
              </span>
            )}
          </div>
        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-2">
          <div>
            <h3 className="mb-2 flex items-center gap-2 font-bold text-navy">
              <Stethoscope size={18} className="text-teal-600" /> Medical Information
            </h3>
            <InfoRow
              icon={<Droplets size={17} />}
              label="Blood type"
              value={patient.blood_type ?? 'Not recorded'}
              status={patient.blood_type_status}
            />
            <InfoRow
              icon={<Pill size={17} />}
              label="Drug allergies"
              value={patient.drug_allergies ?? 'None recorded'}
              status={patient.allergies_status}
            />
            <InfoRow
              icon={<Stethoscope size={17} />}
              label="Chronic diseases"
              value={patient.chronic_diseases ?? 'None recorded'}
              status={patient.chronic_status}
            />
            {patient.medical_notes && (
              <p className="mt-3 rounded-xl bg-skyblue-light px-4 py-3 text-sm text-slate-600">
                <span className="font-semibold text-navy">Notes: </span>
                {patient.medical_notes}
              </p>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3">
              <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />
              <p className="text-xs leading-relaxed text-amber-900">
                <strong>Medical warning:</strong> the stored blood type is part of a prototype
                record and does not replace the lab tests and crossmatching that are required
                before any blood transfusion.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500">
              Record last updated {new Date(patient.updated_at).toLocaleString()}. Staff viewing
              this record: {staff ? `${staff.full_name} (${staff.staff_code})` : '—'}.
            </div>
          </div>
        </div>
      </Card>

      {staff && (
        <NotificationPanel patient={patient} staff={staff} onSimulated={onSimulated ?? (() => {})} />
      )}
    </div>
  );
}
