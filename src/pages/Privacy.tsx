import { Database, EyeOff, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { Card, PageHeader } from '../components/ui';

const principles = [
  {
    icon: <UserCheck size={20} />,
    title: 'Role-based access',
    desc: 'Patients and hospital staff have separate permissions. Staff-only pages (dashboards, identification, records, history) show access-denied messages to anyone not signed in as authorized staff.',
  },
  {
    icon: <ShieldCheck size={20} />,
    title: 'Authorized staff only',
    desc: 'Every staff account carries an authorization flag. Unauthorized accounts are refused at login and the attempt is recorded in the activity log.',
  },
  {
    icon: <EyeOff size={20} />,
    title: 'No biometric data collected',
    desc: 'Face recognition is a visual demonstration only — no frames or facial data are stored or transmitted. Fingerprint scanning is fully simulated; no fingerprint data exists in the system.',
  },
  {
    icon: <Database size={20} />,
    title: 'Audited actions',
    desc: 'Identification attempts, sign-ins, simulated notifications, and record updates are all written to an activity log with the responsible account and a timestamp.',
  },
  {
    icon: <Lock size={20} />,
    title: 'Fictional test data only',
    desc: 'All patients, IDs, contacts, and medical details in this prototype are fictional. Never enter a real National ID, real medical record, real facial image, or real fingerprint.',
  },
];

export default function Privacy() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Privacy & Security Information"
        subtitle="How the LifeLink prototype handles data, who can access what, and the honest limits of this demonstration."
      />

      <div className="space-y-4">
        {principles.map((p) => (
          <Card key={p.title} className="flex gap-4 p-6">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              {p.icon}
            </span>
            <div>
              <h2 className="font-bold text-navy">{p.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{p.desc}</p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-6 border-red-200 bg-red-50 p-6">
        <h2 className="flex items-center gap-2 font-bold text-red-800">
          <ShieldCheck size={18} /> Important disclaimers
        </h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-red-800">
          <li>This is a science fair prototype. It is not a certified medical or security system and makes no claim of compliance with any healthcare regulation.</li>
          <li>Emergency notifications are simulated. No real SMS, call, or alert is ever delivered.</li>
          <li>Stored blood type information does not replace the medical tests and crossmatching required before blood transfusion.</li>
          <li>No real national ID numbers, medical records, facial images, or fingerprints may be entered into this prototype.</li>
          <li>No hospital partnerships, deployments, or research results are claimed or implied.</li>
        </ul>
      </Card>
    </div>
  );
}
