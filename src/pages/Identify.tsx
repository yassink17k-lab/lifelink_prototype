import { useNavigate } from 'react-router-dom';
import { Camera, Fingerprint, IdCard, ShieldQuestion } from 'lucide-react';
import { useSession } from '../lib/session';
import { Card, PageHeader, PrimaryButton, SimulatedTag } from '../components/ui';

export default function Identify() {
  const { user } = useSession();
  const navigate = useNavigate();

  if (user.role !== 'staff') {
    return (
      <div className="mx-auto max-w-md">
        <Card className="p-8 text-center">
          <ShieldQuestion size={40} className="mx-auto text-amber-500" />
          <h1 className="mt-3 text-xl font-bold text-navy">Access denied</h1>
          <p className="mt-2 text-sm text-slate-500">
            Patient identification is restricted to authorized hospital staff.
          </p>
          <PrimaryButton className="mt-5" onClick={() => navigate('/login/staff')}>
            Go to staff login
          </PrimaryButton>
        </Card>
      </div>
    );
  }

  const methods = [
    {
      to: '/identify/national-id',
      icon: <IdCard size={26} />,
      title: '1. National ID Search',
      desc: 'Type the patient\u2019s fictional 9-digit National ID and search the registered patient database. Fully implemented against the prototype database.',
      tag: null as string | null,
    },
    {
      to: '/identify/face',
      icon: <Camera size={26} />,
      title: '2. Face Recognition',
      desc: 'Use the camera scanning demonstration to compare against pre-enrolled fictional test profiles. No public face databases and no real facial data are used.',
      tag: 'Simulated demo',
    },
    {
      to: '/identify/fingerprint',
      icon: <Fingerprint size={26} />,
      title: '3. Fingerprint Recognition',
      desc: 'Run the simulated fingerprint scanner. A normal computer cannot read fingerprints without compatible sensor hardware.',
      tag: 'Simulated demo',
    },
  ];

  return (
    <div>
      <PageHeader
        title="Patient Identification"
        subtitle="Choose one of the three identification methods. All methods connect to the same patient database and return the same medical record structure. Every attempt is logged with your staff account."
      />
      <div className="grid gap-5 md:grid-cols-3">
        {methods.map((m) => (
          <Card key={m.to} className="group flex flex-col p-6 transition hover:-translate-y-1 hover:shadow-card">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 transition group-hover:bg-teal group-hover:text-white">
              {m.icon}
            </span>
            <h2 className="mt-4 font-bold text-navy">{m.title}</h2>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-500">{m.desc}</p>
            {m.tag && (
              <div className="mt-3">
                <SimulatedTag />
              </div>
            )}
            <PrimaryButton className="mt-4 w-full" onClick={() => navigate(m.to)}>
              Open method
            </PrimaryButton>
          </Card>
        ))}
      </div>
    </div>
  );
}
