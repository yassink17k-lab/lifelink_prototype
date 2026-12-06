import { CheckCircle2, Cog, Usb, Hammer } from 'lucide-react';
import { Card, PageHeader } from '../components/ui';

const categories = [
  {
    icon: <CheckCircle2 size={20} />,
    title: 'Fully implemented in this prototype',
    color: 'text-emerald-600',
    items: [
      'Patient registration with fictional National ID test data',
      'Patient login and dashboard with editable medical information',
      'Emergency contact management',
      'National ID search against the live prototype database',
      'Hospital staff login with authorized / unauthorized accounts',
      'Identification records, simulated notifications, and activity logs stored in the database',
      'Hospital dashboard statistics and charts from real prototype data',
    ],
  },
  {
    icon: <Cog size={20} />,
    title: 'Simulated (demo logic, not real matching)',
    color: 'text-amber-600',
    items: [
      'Face recognition matching — the camera shows a scanning visual only; matches are picked from pre-enrolled fictional profiles',
      'Fingerprint matching — no sensor exists on a normal computer; results are simulated',
      'Emergency notifications — no real SMS or phone call is ever sent',
      'Identity verification — a scripted enrollment demonstration',
    ],
  },
  {
    icon: <Usb size={20} />,
    title: 'Requires additional hardware in a real system',
    color: 'text-sky-600',
    items: [
      'Fingerprint scanner devices for biometric capture',
      'Controlled lighting and camera equipment for reliable face capture',
      'Secure on-site storage for biometric templates',
    ],
  },
  {
    icon: <Hammer size={20} />,
    title: 'Requires future development and testing',
    color: 'text-slate-600',
    items: [
      'Real biometric matching models and accuracy validation',
      'Integration with hospital medical record systems',
      'A real notification gateway (SMS/voice) with delivery guarantees',
      'Formal security audits and compliance review — this prototype makes no claim of medical or legal certification',
    ],
  },
];

export default function About() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="About LifeLink"
        subtitle="LifeLink is a proposed emergency patient identification and family notification system, built as a science fair prototype. It explores how authorized hospital staff could identify unconscious patients and reach their families faster."
      />

      <div className="prose-sm space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy">The problem</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            In an emergency, an unconscious patient may arrive without identification. Staff may
            not know their blood type, drug allergies, or chronic conditions — and their family
            may not know the emergency happened. LifeLink proposes a pre-registration system:
            patients store their information before an emergency, and staff access it through
            three identification methods when every second counts.
          </p>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy">The proposed workflow</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
            <li>The patient registers before any emergency and adds medical information and emergency contacts.</li>
            <li>The patient completes the prototype identity verification demonstration.</li>
            <li>Authorized hospital staff sign in and identify the patient by National ID, face recognition, or fingerprint recognition.</li>
            <li>The system displays permitted medical information with clear confidence statuses (Confirmed, Unconfirmed, Unknown).</li>
            <li>Staff simulate an emergency notification to the registered contacts.</li>
            <li>Every action is recorded in the identification history and activity log.</li>
          </ol>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy">What is real, simulated, or future work</h2>
          <p className="mt-1.5 text-xs text-slate-500">
            To keep the demonstration honest, every feature falls into one of four categories:
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {categories.map((c) => (
              <div key={c.title} className="rounded-xl border border-slate-200 p-4">
                <h3 className={`flex items-center gap-2 text-sm font-bold ${c.color}`}>
                  {c.icon} {c.title}
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-600">
                  {c.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>

        <Card className="border-amber-200 bg-amber-50 p-6">
          <h2 className="text-lg font-bold text-amber-900">Honest limitations</h2>
          <p className="mt-2 text-sm leading-relaxed text-amber-900">
            LifeLink has no hospital partnerships, uses no real patient data, and has not been
            deployed in any medical setting. All names, IDs, and medical details are fictional.
            No research results or performance statistics are claimed. The prototype does not
            meet — and does not claim to meet — any medical or legal security certification.
          </p>
        </Card>
      </div>
    </div>
  );
}
